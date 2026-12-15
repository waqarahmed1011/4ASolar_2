// Roof solar-potential lookup.
// 1. With GOOGLE_MAPS_API_KEY: Google Geocoding + Google Solar API (roof-specific, from satellite imagery).
// 2. Without it: US Census geocoder (then OpenStreetMap Nominatim for addresses Census can't parse,
//    such as DuPage/Kane grid addresses like "30W171 Whitney Rd") + NREL PVWatts (location-based
//    sunlight estimate). NREL_API_KEY is recommended; the public DEMO_KEY works for light traffic only.

import { inServiceArea, rateLimited, round5, signCoords, takeGoogleBudget } from "@/lib/roofGuard";

const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;
const cache = new Map<string, { at: number; body: unknown }>();
const CACHE_MS = 24 * 60 * 60 * 1000;
const NREL_KEY = process.env.NREL_API_KEY || "DEMO_KEY";
const PANEL_WATTS = 400;
const DC_TO_AC = 0.86;

interface Result {
  source: "google-solar" | "nrel-pvwatts";
  address: string;
  /** true when only the street or ZIP could be located (sunlight estimate is still local). */
  approximate?: boolean;
  lat: number;
  lng: number;
  roofSpecific: boolean;
  maxPanels?: number;
  maxKw?: number;
  roofAreaSqft?: number;
  sunshineHours?: number;
  segments?: number;
  kwhPerKw: number;
  maxAnnualKwh?: number;
  imagery?: string;
}

async function geocodeGoogle(address: string) {
  const u = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&components=country:US&key=${GOOGLE_KEY}`;
  const r = await fetch(u, { cache: "no-store" });
  const j = await r.json();
  const hit = j.results?.[0];
  if (!hit) return null;
  return { lat: hit.geometry.location.lat as number, lng: hit.geometry.location.lng as number, label: hit.formatted_address as string };
}

async function geocodeCensus(address: string) {
  const u = `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=${encodeURIComponent(address)}&benchmark=Public_AR_Current&format=json`;
  const r = await fetch(u, { cache: "no-store" });
  if (!r.ok) return null;
  const j = await r.json();
  const hit = j.result?.addressMatches?.[0];
  if (!hit) return null;
  return { lat: hit.coordinates.y as number, lng: hit.coordinates.x as number, label: hit.matchedAddress as string };
}

interface Parts { street: string; city: string; state: string; zip: string }
interface Geo { lat: number; lng: number; label: string; approximate?: boolean }

async function geocodeCensusParts(p: Parts): Promise<Geo | null> {
  const q = new URLSearchParams({ street: p.street, city: p.city, state: p.state, zip: p.zip, benchmark: "Public_AR_Current", format: "json" });
  const r = await fetch(`https://geocoding.geo.census.gov/geocoder/locations/address?${q}`, { cache: "no-store" });
  if (!r.ok) return null;
  const j = await r.json();
  const hit = j.result?.addressMatches?.[0];
  if (!hit) return null;
  return { lat: hit.coordinates.y as number, lng: hit.coordinates.x as number, label: hit.matchedAddress as string };
}

// OpenStreetMap Nominatim: free, 1 request/second policy. Results are cached 24h and the
// endpoint is rate limited per visitor, which keeps us well inside that policy.
const NOMINATIM_UA = "4A-Solar-RoofCheck/1.0 (+https://4asolar.com)";
async function nominatim(params: Record<string, string>): Promise<{ lat: number; lng: number; name: string } | null> {
  const q = new URLSearchParams({ format: "jsonv2", countrycodes: "us", limit: "1", ...params });
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { cache: "no-store", headers: { "User-Agent": NOMINATIM_UA, "Accept-Language": "en" } });
  if (!r.ok) return null;
  const j = (await r.json()) as { lat: string; lon: string; display_name: string }[];
  const hit = j?.[0];
  if (!hit) return null;
  return { lat: Number(hit.lat), lng: Number(hit.lon), name: hit.display_name };
}

async function geocodeFree(p: Parts | null, oneLine: string): Promise<Geo | null> {
  if (p) {
    const exact = await geocodeCensusParts(p);
    if (exact) return exact;
  }
  const line = await geocodeCensus(oneLine);
  if (line) return line;
  if (!p) return null;
  const label = `${p.street}, ${p.city}, ${p.state} ${p.zip}`.replace(/\s+,/g, ",").trim();
  const full = await nominatim({ street: p.street, city: p.city, state: p.state, postalcode: p.zip });
  if (full) return { lat: full.lat, lng: full.lng, label };
  // Grid-style or brand-new addresses: locate the street, then the ZIP. Sunlight barely changes
  // over a few miles, so the estimate stays accurate; we just flag it as approximate.
  const streetOnly = p.street.replace(/^[0-9a-z]*\d[0-9a-z]*\s+/i, "");
  if (streetOnly && streetOnly !== p.street) {
    const st = await nominatim({ street: streetOnly, ...(p.city ? { city: p.city } : {}), state: p.state, ...(p.zip ? { postalcode: p.zip } : {}) });
    if (st) return { lat: st.lat, lng: st.lng, label, approximate: true };
  }
  if (p.zip) {
    const z = await nominatim({ postalcode: p.zip });
    if (z) return { lat: z.lat, lng: z.lng, label, approximate: true };
  }
  return null;
}

async function pvwattsYield(lat: number, lng: number): Promise<number> {
  const u = `https://developer.nrel.gov/api/pvwatts/v8.json?api_key=${NREL_KEY}&lat=${lat}&lon=${lng}&system_capacity=1&azimuth=180&tilt=25&array_type=1&module_type=0&losses=14`;
  try {
    const r = await fetch(u, { cache: "no-store" });
    const j = await r.json();
    const v = Number(j.outputs?.ac_annual);
    if (Number.isFinite(v) && v > 0) return Math.round(v);
  } catch {
    /* fall through */
  }
  return 1200; // conservative Chicagoland average if NREL is unavailable
}

async function googleSolar(lat: number, lng: number) {
  for (const quality of ["HIGH", "MEDIUM"]) {
    const u = `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${lat}&location.longitude=${lng}&requiredQuality=${quality}&key=${GOOGLE_KEY}`;
    const r = await fetch(u, { cache: "no-store" });
    if (r.ok) return r.json();
  }
  return null;
}

export async function POST(request: Request) {
  if (rateLimited(request, 8, 60 * 60 * 1000)) {
    return Response.json({ error: "You've run several checks already. Please try again later, or call us for a free review." }, { status: 429 });
  }
  let address = "";
  let parts: Parts | null = null;
  try {
    const body = await request.json();
    const f = (k: string, n: number) => String(body?.[k] ?? "").replace(/\s+/g, " ").trim().slice(0, n);
    if (body?.street !== undefined) {
      parts = { street: f("street", 120), city: f("city", 60), state: f("state", 2).toUpperCase(), zip: f("zip", 5).replace(/\D/g, "") };
      address = `${parts.street}, ${parts.city}, ${parts.state} ${parts.zip}`;
    } else {
      address = f("address", 200);
    }
  } catch {
    /* ignore */
  }
  if (parts) {
    if (parts.street.length < 3) return Response.json({ error: "Please enter your street address." }, { status: 400 });
    if (!parts.city && parts.zip.length !== 5) return Response.json({ error: "Please add your city or 5-digit ZIP code." }, { status: 400 });
    if (!/^(IL|WI|IN|MI)$/.test(parts.state)) return Response.json({ error: "Please choose a state." }, { status: 400 });
  } else if (address.length < 8) {
    return Response.json({ error: "Please enter a full street address, city and ZIP." }, { status: 400 });
  }

  const key = address.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return Response.json(hit.body);
  if (cache.size > 2000) cache.clear();

  try {
    // Google geocode + up to 2 Solar calls; fall back to the free Census/NREL path when the budget is spent.
    const useGoogle = Boolean(GOOGLE_KEY) && takeGoogleBudget(3);
    let geo: Geo | null = useGoogle ? await geocodeGoogle(address) : null;
    if (!geo) geo = await geocodeFree(parts, address);
    if (!geo) return Response.json({ error: "We couldn't find that address. Check the street and ZIP code, or call us and we'll look it up for you." }, { status: 404 });
    geo.lat = round5(geo.lat);
    geo.lng = round5(geo.lng);
    if (!inServiceArea(geo.lat, geo.lng)) {
      return Response.json({ error: "That address is outside our service area. We serve Chicago and surrounding areas — call us if you're nearby." }, { status: 422 });
    }

    if (useGoogle) {
      const b = await googleSolar(geo.lat, geo.lng);
      const sp = b?.solarPotential;
      if (sp?.maxArrayPanelsCount) {
        const configs: { panelsCount: number; yearlyEnergyDcKwh: number }[] = sp.solarPanelConfigs ?? [];
        const max = configs[configs.length - 1];
        const watts = sp.panelCapacityWatts ?? PANEL_WATTS;
        const maxKw = (sp.maxArrayPanelsCount * watts) / 1000;
        const maxAnnualKwh = max ? Math.round(max.yearlyEnergyDcKwh * DC_TO_AC) : Math.round(maxKw * 1200);
        const result: Result = {
          source: "google-solar",
          address: geo.label,
          lat: geo.lat,
          lng: geo.lng,
          roofSpecific: true,
          maxPanels: sp.maxArrayPanelsCount,
          maxKw: Math.round(maxKw * 10) / 10,
          roofAreaSqft: Math.round((sp.wholeRoofStats?.areaMeters2 ?? sp.maxArrayAreaMeters2 ?? 0) * 10.764),
          sunshineHours: Math.round(sp.maxSunshineHoursPerYear ?? 0),
          segments: sp.roofSegmentStats?.length,
          kwhPerKw: Math.round(maxAnnualKwh / maxKw),
          maxAnnualKwh,
          imagery: (() => {
            const exp = Date.now() + 25 * 60 * 60 * 1000; // outlives the 24h result cache
            return `/api/roof-map?lat=${geo.lat}&lng=${geo.lng}&exp=${exp}&sig=${signCoords(geo.lat, geo.lng, exp)}`;
          })(),
        };
        cache.set(key, { at: Date.now(), body: result });
        return Response.json(result);
      }
    }

    const kwhPerKw = await pvwattsYield(geo.lat, geo.lng);
    const result: Result = { source: "nrel-pvwatts", address: geo.label, approximate: geo.approximate, lat: geo.lat, lng: geo.lng, roofSpecific: false, kwhPerKw };
    cache.set(key, { at: Date.now(), body: result });
    return Response.json(result);
  } catch {
    return Response.json({ error: "Our roof lookup is busy right now. Please try again, or call us." }, { status: 502 });
  }
}
