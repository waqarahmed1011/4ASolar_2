// Proxies a Google Static Maps satellite image so the API key never reaches the browser.
// Only serves coordinates signed by /api/roof-check, inside the service area.
import { inServiceArea, rateLimited, takeGoogleBudget, verifyCoords } from "@/lib/roofGuard";

const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;

export async function GET(request: Request) {
  if (!GOOGLE_KEY) return new Response("Not configured", { status: 404 });
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const exp = Number(searchParams.get("exp"));
  const sig = searchParams.get("sig") ?? "";
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inServiceArea(lat, lng) || !verifyCoords(lat, lng, exp, sig)) {
    return new Response("Forbidden", { status: 403 });
  }
  if (rateLimited(request, 20, 60 * 60 * 1000) || !takeGoogleBudget(1)) return new Response("Too many requests", { status: 429 });
  const u = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=20&size=640x400&scale=2&maptype=satellite&key=${GOOGLE_KEY}`;
  const r = await fetch(u);
  if (!r.ok) return new Response("Unavailable", { status: 502 });
  return new Response(r.body, {
    headers: { "Content-Type": r.headers.get("Content-Type") ?? "image/png", "Cache-Control": "public, max-age=86400" },
  });
}
