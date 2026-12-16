// Roof facts and the 3D model for coordinates signed by /api/locate.
// Google Solar data when a key is set and budget remains; otherwise local sunlight only, and the
// browser draws an example house instead.
import { pvwattsYield } from "@/lib/geocode";
import { buildingInsights, googleRoofModel } from "@/lib/googleRoof";
import { takeGoogle } from "@/lib/googleUsage";
import { inServiceArea, rateLimited, verifyCoords } from "@/lib/roofGuard";
import type { RoofModel } from "@/lib/roofModel";

export const maxDuration = 30;
const KEY = process.env.GOOGLE_MAPS_API_KEY;
const cache = new Map<string, { at: number; body: RoofData }>();
const DAY = 24 * 60 * 60 * 1000;

export interface RoofData {
  /** AC kWh per kW of panels per year. */
  kwhPerKw: number;
  model: RoofModel | null;
  sunshineHours?: number;
  roofAreaSqft?: number;
  segments?: number;
  imageryDate?: string;
}

export async function POST(request: Request) {
  const b = (await request.json().catch(() => null)) as { lat?: number; lng?: number; exp?: number; sig?: string } | null;
  const [lat, lng] = [Number(b?.lat), Number(b?.lng)];
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inServiceArea(lat, lng) || (KEY && !verifyCoords(lat, lng, Number(b?.exp), String(b?.sig ?? "")))) {
    return Response.json({ error: "Please enter your address again." }, { status: 403 });
  }
  const key = `${lat},${lng}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < DAY) return Response.json(hit.body);
  if (rateLimited(request, 12, 60 * 60 * 1000, "model")) {
    return Response.json({ error: "You've run several estimates already. Please try again later, or call us for a free review." }, { status: 429 });
  }

  let body: RoofData | null = null;
  if (KEY && (await takeGoogle("insights"))) {
    try {
      const info = await buildingInsights(lat, lng);
      const sp = info?.solarPotential;
      if (info && sp?.solarPanels?.length && (await takeGoogle("model"))) {
        const model = await googleRoofModel(info);
        if (model) {
          const kw = (model.panels.length * model.panelWatts) / 1000;
          body = {
            kwhPerKw: Math.round(model.panels.reduce((s, p) => s + p.kwh, 0) / kw),
            model,
            sunshineHours: Math.round(sp.maxSunshineHoursPerYear ?? 0),
            roofAreaSqft: Math.round((sp.wholeRoofStats?.areaMeters2 ?? 0) * 10.764),
            segments: sp.roofSegmentStats?.length,
            imageryDate: info.imageryDate ? `${info.imageryDate.month}/${info.imageryDate.year}` : undefined,
          };
        }
      }
    } catch (e) {
      console.error("roof model failed", e instanceof Error ? e.message.replace(/key=[^&\s]+/g, "key=…") : "");
    }
  }
  // A failed lookup isn't cached, so a retry can still get the real roof.
  const found = Boolean(body);
  if (!body) body = { kwhPerKw: await pvwattsYield(lat, lng), model: null };
  if (found || !KEY) {
    if (cache.size > 150) cache.clear();
    cache.set(key, { at: Date.now(), body });
  }
  return Response.json(body);
}
