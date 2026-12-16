// Google Solar API -> 3D roof model. Server only.
import { fromArrayBuffer } from "geotiff";
import { encode } from "jpeg-js";
import { DC_TO_AC, buildRoofModel, type Raster, type RoofModel, type RoofSegment } from "@/lib/roofModel";

const KEY = () => process.env.GOOGLE_MAPS_API_KEY ?? "";
const API = "https://solar.googleapis.com/v1";

interface LatLng { latitude: number; longitude: number }
interface Segment { pitchDegrees?: number; azimuthDegrees?: number; center: LatLng; planeHeightAtCenterMeters: number; boundingBox?: { sw: LatLng; ne: LatLng } }
export interface Insights {
  center: LatLng;
  boundingBox?: { sw: LatLng; ne: LatLng };
  imageryDate?: { year: number; month: number };
  solarPotential?: {
    maxArrayPanelsCount?: number;
    panelCapacityWatts?: number;
    panelHeightMeters?: number;
    panelWidthMeters?: number;
    maxSunshineHoursPerYear?: number;
    wholeRoofStats?: { areaMeters2?: number };
    roofSegmentStats?: Segment[];
    solarPanels?: { center: LatLng; orientation: string; yearlyEnergyDcKwh: number; segmentIndex?: number }[];
  };
}

export async function buildingInsights(lat: number, lng: number): Promise<Insights | null> {
  const u = `${API}/buildingInsights:findClosest?location.latitude=${lat}&location.longitude=${lng}&requiredQuality=MEDIUM&key=${KEY()}`;
  const r = await fetch(u, { cache: "no-store" });
  return r.ok ? ((await r.json()) as Insights) : null;
}

/** WGS84 -> UTM metres, plus the angle between grid north and true north. */
export function utm(lat: number, lng: number, zone: number) {
  const f = 1 / 298.257223563;
  const a = 6378137;
  const e2 = f * (2 - f);
  const ep2 = e2 / (1 - e2);
  const p = (lat * Math.PI) / 180;
  const dl = ((lng - (zone * 6 - 183)) * Math.PI) / 180;
  const n = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2);
  const t = Math.tan(p) ** 2;
  const c = ep2 * Math.cos(p) ** 2;
  const A = dl * Math.cos(p);
  const m =
    a *
    ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * p -
      ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * p) +
      ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * p) -
      ((35 * e2 ** 3) / 3072) * Math.sin(6 * p));
  return {
    e: 500000 + 0.9996 * n * (A + ((1 - t + c) * A ** 3) / 6 + ((5 - 18 * t + t ** 2 + 72 * c - 58 * ep2) * A ** 5) / 120),
    n: 0.9996 * (m + n * Math.tan(p) * (A ** 2 / 2 + ((5 - t + 9 * c + 4 * c ** 2) * A ** 4) / 24 + ((61 - 58 * t + t ** 2 + 600 * c - 330 * ep2) * A ** 6) / 720)),
    convergence: (Math.atan(Math.tan(dl) * Math.sin(p)) * 180) / Math.PI,
  };
}

/** Sea level against the GPS ellipsoid (EGM96), metres, per degree: 45..40 north by -92..-84 east. */
const SEA_LEVEL = [
  [-31, -31.4, -33.8, -35.9, -36.7, -37.2, -36.1, -35, -36.4],
  [-30.5, -32.9, -35.5, -36.8, -36.1, -35.8, -34.5, -33.7, -35.5],
  [-30.9, -32.4, -34.3, -34.8, -35.2, -34.7, -34, -33.8, -34],
  [-31.8, -32.9, -33.4, -33.5, -34.1, -34.3, -33.9, -34.1, -35.2],
  [-33.3, -33.5, -33.3, -33, -33.1, -34.3, -34.6, -34, -35.9],
  [-33.1, -33.2, -33.3, -32.8, -32.7, -34, -34.7, -34.5, -33.8],
];
function seaLevel(lat: number, lng: number) {
  const [y, x] = [Math.max(0, Math.min(4.999, 45 - lat)), Math.max(0, Math.min(7.999, lng + 92))];
  const [j, i] = [Math.floor(y), Math.floor(x)];
  const row = (r: number[]) => r[i] * (1 - (x - i)) + r[i + 1] * (x - i);
  return row(SEA_LEVEL[j]) * (1 - (y - j)) + row(SEA_LEVEL[j + 1]) * (y - j);
}

interface Tiff { w: number; h: number; x0: number; y0: number; res: number; zone: number; bands: ArrayLike<number>[] }

async function tiff(buf: ArrayBuffer): Promise<Tiff> {
  const img = await (await fromArrayBuffer(buf)).getImage();
  const [x0, y0] = img.getOrigin();
  const bands = (await img.readRasters()) as unknown as ArrayLike<number>[];
  const epsg = Number((img.getGeoKeys() as { ProjectedCSTypeGeoKey?: number } | null)?.ProjectedCSTypeGeoKey ?? 0);
  return { w: img.getWidth(), h: img.getHeight(), x0, y0, res: Math.abs(img.getResolution()[0]), zone: epsg % 100, bands };
}

async function layer(url: string) {
  const r = await fetch(`${url}${url.includes("?") ? "&" : "?"}key=${KEY()}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`geotiff ${r.status}`);
  return tiff(await r.arrayBuffer());
}

export async function googleRoofModel(b: Insights): Promise<RoofModel | null> {
  const sp = b.solarPotential;
  if (!sp?.solarPanels?.length || !sp.roofSegmentStats?.length) return null;
  const box = b.boundingBox;
  const half = box ? Math.hypot(((box.ne.latitude - box.sw.latitude) * 111320) / 2, ((box.ne.longitude - box.sw.longitude) * 111320 * Math.cos((b.center.latitude * Math.PI) / 180)) / 2) : 14;
  const radius = Math.round(Math.min(75, Math.max(22, half + 10)));
  const fine = radius <= 40;
  const q = `location.latitude=${b.center.latitude}&location.longitude=${b.center.longitude}&radiusMeters=${radius}&view=IMAGERY_LAYERS&requiredQuality=MEDIUM&pixelSizeMeters=${fine ? 0.1 : 0.25}&key=${KEY()}`;
  const r = await fetch(`${API}/dataLayers:get?${q}`, { cache: "no-store" });
  if (!r.ok) return null;
  const urls = (await r.json()) as { dsmUrl: string; rgbUrl: string; maskUrl: string };
  const [dsm, rgb, mask] = await Promise.all([layer(urls.dsmUrl), layer(urls.rgbUrl), layer(urls.maskUrl)]);
  return assemble(b, radius, dsm, rgb, mask);
}

/** Aerial photo of the square around the house: enlarged smoothly, sharpened and brightened a little. */
function photo(rgb: Tiff, half: number, c: { e: number; n: number }) {
  const side = Math.min(1400, Math.round((half * 4) / rgb.res));
  const step = (half * 2) / side;
  const soft = new Float32Array(side * side * 3);
  const seen = new Uint32Array(256);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const u = (c.e - half + (i + 0.5) * step - rgb.x0) / rgb.res - 0.5;
      const v = (rgb.y0 - (c.n + half - (j + 0.5) * step)) / rgb.res - 0.5;
      const [i0, j0] = [Math.max(0, Math.min(rgb.w - 2, Math.floor(u))), Math.max(0, Math.min(rgb.h - 2, Math.floor(v)))];
      const [fu, fv] = [Math.max(0, Math.min(1, u - i0)), Math.max(0, Math.min(1, v - j0))];
      let light = 0;
      for (let band = 0; band < 3; band++) {
        const b = rgb.bands[band];
        const k = j0 * rgb.w + i0;
        const value = (b[k] * (1 - fu) + b[k + 1] * fu) * (1 - fv) + (b[k + rgb.w] * (1 - fu) + b[k + rgb.w + 1] * fu) * fv;
        soft[(j * side + i) * 3 + band] = value;
        light += value / 3;
      }
      seen[Math.max(0, Math.min(255, Math.round(light)))]++;
    }
  const at = (share: number) => {
    let sum = 0;
    for (let v = 0; v < 256; v++) if ((sum += seen[v]) >= side * side * share) return v;
    return 255;
  };
  const [dark, bright, mid] = [at(0.005), at(0.998), at(0.5)];
  const range = Math.max(90, bright - dark);
  // Lift gloomy photos towards mid grey without washing out sunny ones.
  const gamma = Math.max(0.72, Math.min(1, Math.log(0.45) / Math.log(Math.max(0.05, Math.min(0.95, (mid - dark) / range)))));
  // One gain for all three colours, so brightening never shifts the hue.
  const gain = Float32Array.from({ length: 256 }, (_, v) => (255 * Math.pow(Math.max(0, Math.min(1, (v - dark * 0.3) / range)), gamma)) / Math.max(8, v));
  const px = new Uint8Array(side * side * 4);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const [l, r, t, b] = [Math.max(0, i - 2), Math.min(side - 1, i + 2), Math.max(0, j - 2), Math.min(side - 1, j + 2)];
      const at3 = (j * side + i) * 3;
      const up = gain[Math.max(0, Math.min(255, Math.round((soft[at3] + soft[at3 + 1] + soft[at3 + 2]) / 3)))];
      for (let band = 0; band < 3; band++) {
        const v = soft[(j * side + i) * 3 + band];
        const blur = (soft[(j * side + l) * 3 + band] + soft[(j * side + r) * 3 + band] + soft[(t * side + i) * 3 + band] + soft[(b * side + i) * 3 + band]) / 4;
        // Open shade photographs blue from the air; pull it most of the way back to neutral.
        const grey = (soft[at3] + soft[at3 + 1] + soft[at3 + 2]) / 3;
        const shade = soft[at3 + 2] > soft[at3] ? 0.65 * Math.min(1, Math.max(0, (190 - grey) / 90)) : 0.08;
        px[(j * side + i) * 4 + band] = Math.max(0, Math.min(255, Math.round((v + (grey - v) * shade + (v - blur) * 0.12) * up)));
      }
      px[(j * side + i) * 4 + 3] = 255;
    }
  return encode({ data: px, width: side, height: side }, 80);
}

/** Split out so it can be tested without calling Google. */
export function assemble(b: Insights, radius: number, dsm: Tiff, rgb: Tiff, mask: Tiff): RoofModel | null {
  const sp = b.solarPotential;
  if (!sp) return null;
  const c = utm(b.center.latitude, b.center.longitude, dsm.zone);
  const local = (p: LatLng) => {
    const u = utm(p.latitude, p.longitude, dsm.zone);
    return { x: u.e - c.e, z: c.n - u.n };
  };
  const sample = (t: Tiff, band: number, x: number, z: number) => {
    const i = Math.floor((c.e + x - t.x0) / t.res);
    const j = Math.floor((t.y0 - (c.n - z)) / t.res);
    return i < 0 || j < 0 || i >= t.w || j >= t.h ? NaN : t.bands[band][j * t.w + i];
  };

  const res = Math.max(0.2, (radius * 2) / 280);
  const n = Math.round((radius * 2) / res);
  const raster: Raster = { w: n, h: n, res, heights: new Float32Array(n * n), mask: new Uint8Array(n * n) };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * res;
      const z = (j + 0.5 - n / 2) * res;
      const y = sample(dsm, 0, x, z);
      raster.heights[j * n + i] = Number.isFinite(y) ? y : -9999;
      raster.mask[j * n + i] = Number.isFinite(y) && y > -500 && sample(mask, 0, x, z) > 0 ? 1 : 0;
    }

  const jpg = photo(rgb, (n * res) / 2, c);

  const turn = (az: number) => az - c.convergence;
  const segments: RoofSegment[] = (sp.roofSegmentStats ?? []).map((s) => {
    const bb = s.boundingBox ? [local(s.boundingBox.sw), local(s.boundingBox.ne)] : null;
    return {
      ...local(s.center),
      height: s.planeHeightAtCenterMeters,
      pitch: s.pitchDegrees ?? 0,
      azimuth: turn(s.azimuthDegrees ?? 0),
      bbox: bb ? { x0: bb[0].x, x1: bb[1].x, z0: bb[1].z, z1: bb[0].z } : undefined,
    };
  });
  return buildRoofModel({
    raster,
    segments,
    panels: (sp.solarPanels ?? []).map((p) => {
      const s = segments[p.segmentIndex ?? 0];
      return { ...local(p.center), azimuth: s?.azimuth ?? 180, pitch: s?.pitch ?? 0, portrait: p.orientation === "PORTRAIT", kwh: p.yearlyEnergyDcKwh * DC_TO_AC, segment: p.segmentIndex ?? 0 };
    }),
    panelW: sp.panelWidthMeters ?? 1.045,
    panelH: sp.panelHeightMeters ?? 1.879,
    panelWatts: sp.panelCapacityWatts ?? 400,
    color: (x, z) => {
      const sum = [0, 0, 0];
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) sum.forEach((_, band) => (sum[band] += (sample(rgb, band, x + i * 0.4, z + j * 0.4) || 0) / 25));
      return sum.map(Math.round) as [number, number, number];
    },
    locate: (ground) => ({ lat: b.center.latitude, lng: b.center.longitude, height: ground + seaLevel(b.center.latitude, b.center.longitude), turn: c.convergence }),
    texture: `data:image/jpeg;base64,${Buffer.from(jpg.data).toString("base64")}`,
  });
}
