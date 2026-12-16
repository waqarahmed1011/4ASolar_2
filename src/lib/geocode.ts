// Address lookup. Google when a key is set, otherwise the free US Census geocoder with
// OpenStreetMap as a backup for addresses Census can't parse (DuPage/Kane grid addresses).
// Server only.

const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;
const NREL_KEY = process.env.NREL_API_KEY || "DEMO_KEY";

export async function geocodeGoogle(address: string): Promise<Geo | null> {
  const r = await fetch(`https://geocode.googleapis.com/v4/geocode/address/${encodeURIComponent(address)}?regionCode=US`, {
    headers: { "X-Goog-Api-Key": GOOGLE_KEY ?? "", "X-Goog-FieldMask": "results.location,results.formattedAddress,results.granularity" },
    cache: "no-store",
  });
  if (!r.ok) return null;
  const j = (await r.json()) as { results?: { location: { latitude: number; longitude: number }; formattedAddress: string; granularity?: string }[] };
  const hit = j.results?.[0];
  if (!hit) return null;
  return { lat: hit.location.latitude, lng: hit.location.longitude, label: hit.formattedAddress, approximate: hit.granularity === "GEOMETRIC_CENTER" || hit.granularity === "APPROXIMATE" };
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

export interface Parts { street: string; city: string; state: string; zip: string }
export interface Geo { lat: number; lng: number; label: string; approximate?: boolean }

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

export async function geocodeFree(p: Parts | null, oneLine: string): Promise<Geo | null> {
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

export async function pvwattsYield(lat: number, lng: number): Promise<number> {
  const u = `https://developer.nlr.gov/api/pvwatts/v8.json?api_key=${NREL_KEY}&lat=${lat}&lon=${lng}&system_capacity=1&azimuth=180&tilt=25&array_type=1&module_type=0&losses=14`;
  try {
    const r = await fetch(u, { cache: "no-store" });
    const j = await r.json();
    const v = Number(j.outputs?.ac_annual);
    if (Number.isFinite(v) && v > 0) return Math.round(v);
  } catch {
    /* fall through */
  }
  return 1200; // conservative Chicagoland average if the sunlight service is unavailable
}
