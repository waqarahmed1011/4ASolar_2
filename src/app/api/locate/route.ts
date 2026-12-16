// Address -> coordinates. Returns a signed token that /api/roof-map and /api/roof-model require,
// so those endpoints only ever work for addresses looked up here.
import { geocodeFree, geocodeGoogle, type Geo, type Parts } from "@/lib/geocode";
import { takeGoogle } from "@/lib/googleUsage";
import { inServiceArea, rateLimited, round5, signCoords } from "@/lib/roofGuard";

const KEY = process.env.GOOGLE_MAPS_API_KEY;
const STATE = /\b(IL|WI|IN|MI)\b/;
const NAMES: Record<string, string> = { ILLINOIS: "IL", WISCONSIN: "WI", INDIANA: "IN", MICHIGAN: "MI" };

/** "30W171 Whitney Rd, West Chicago, IL 60185" -> parts, forgiving about commas and state names. */
function split(line: string): Parts | null {
  const zip = line.match(/\b(\d{5})(?:-\d{4})?\s*(?:,?\s*USA)?\s*$/i)?.[1] ?? "";
  const bits = line.replace(/,?\s*USA\s*$/i, "").split(",").map((s) => s.trim()).filter(Boolean);
  const tail = bits.slice(1).join(" ").toUpperCase();
  const state = tail.match(STATE)?.[1] ?? Object.entries(NAMES).find(([n]) => tail.includes(n))?.[1] ?? "IL";
  const city = bits.length > 1 ? bits[1].replace(/\b\d{5}(-\d{4})?\b/, "").replace(/\b(IL|WI|IN|MI)\b\s*$/, "").trim() : "";
  return bits[0] ? { street: bits[0].replace(new RegExp(`\\s*${zip || "$^"}\\s*$`), ""), city, state, zip } : null;
}

/** The Census geocoder answers in capitals: "233 S WACKER DR, CHICAGO, IL, 60606". */
function tidy(label: string) {
  const line = label.replace(/, USA$/, "").replace(/,\s*([A-Z]{2}),\s*(\d{5})/, ", $1 $2");
  if (line !== line.toUpperCase()) return line;
  return line.replace(/[A-Z]{2,}/g, (w, at: number) => (/^(IL|WI|IN|MI|NE|NW|SE|SW|US)$/.test(w) || /\d/.test(line[at - 1] ?? "") ? w : w[0] + w.slice(1).toLowerCase()));
}

async function placeDetails(id: string, session: string): Promise<Geo | null> {
  const r = await fetch(`https://places.googleapis.com/v1/places/${id}${session ? `?sessionToken=${session}` : ""}`, {
    headers: { "X-Goog-Api-Key": KEY ?? "", "X-Goog-FieldMask": "formattedAddress,location" },
    cache: "no-store",
  });
  if (!r.ok) return null;
  const j = (await r.json()) as { formattedAddress: string; location: { latitude: number; longitude: number } };
  return { lat: j.location.latitude, lng: j.location.longitude, label: j.formattedAddress };
}

export async function POST(request: Request) {
  if (rateLimited(request, 20, 60 * 60 * 1000, "locate")) {
    return Response.json({ error: "You've run several checks already. Please try again later, or call us for a free review." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const text = (k: string, n: number) => String(body?.[k] ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const typed = { street: text("street", 120), city: text("city", 60), state: text("state", 2).toUpperCase(), zip: text("zip", 5) };
  const address = typed.street ? [typed.street, typed.city, `${typed.state} ${typed.zip}`.trim()].filter(Boolean).join(", ") : text("address", 200);
  const placeId = text("placeId", 300).replace(/[^\w-]/g, "");
  if (address.length < 6 || !/\d/.test(address)) return Response.json({ error: "Please enter your street address, city and ZIP code." }, { status: 400 });
  const parts = typed.street ? { ...typed, state: typed.state || "IL" } : split(address);
  if (!placeId && !parts?.city && !parts?.zip) return Response.json({ error: "Please add your city or 5-digit ZIP code." }, { status: 400 });

  try {
    let geo: Geo | null = null;
    if (KEY) {
      if (placeId && (await takeGoogle("place"))) geo = await placeDetails(placeId, text("session", 36).replace(/[^\w-]/g, ""));
      if (!geo && (await takeGoogle("geocode"))) geo = await geocodeGoogle(address);
    }
    if (!geo) geo = await geocodeFree(parts, address);
    if (!geo) return Response.json({ error: "We couldn't find that address. Check the street and ZIP code, or call us and we'll look it up for you." }, { status: 404 });
    const lat = round5(geo.lat);
    const lng = round5(geo.lng);
    const label = tidy(geo.label);
    const state = label.toUpperCase().match(/\b(IL|WI|IN|MI)\b(?=[\s,]*\d{0,5}(-\d{4})?\s*$)/)?.[1] ?? (parts && STATE.test(parts.state) ? parts.state : "IL");
    if (!inServiceArea(lat, lng)) {
      return Response.json({ error: "That address is outside our service area. We serve Chicago and surrounding areas. Call us if you're nearby." }, { status: 422 });
    }
    const exp = Date.now() + 25 * 60 * 60 * 1000;
    const line = split(label);
    return Response.json({ address: label, street: line?.street ?? "", city: /\d/.test(line?.city ?? "") ? "" : (line?.city ?? ""), zip: line?.zip ?? "", state, approximate: Boolean(geo.approximate), lat, lng, exp, sig: signCoords(lat, lng, exp) });
  } catch {
    return Response.json({ error: "Our address lookup is busy right now. Please try again, or call us." }, { status: 502 });
  }
}
