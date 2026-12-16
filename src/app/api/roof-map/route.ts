// Satellite image of a looked-up address, proxied so the Google key never reaches the browser.
// Falls back to free USGS aerial imagery when there is no key or the Google allowance is used up.
import { takeGoogle } from "@/lib/googleUsage";
import { inServiceArea, rateLimited, verifyCoords } from "@/lib/roofGuard";

const KEY = process.env.GOOGLE_MAPS_API_KEY;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const [lat, lng, exp] = [Number(q.get("lat")), Number(q.get("lng")), Number(q.get("exp"))];
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inServiceArea(lat, lng) || (KEY && !verifyCoords(lat, lng, exp, q.get("sig") ?? ""))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (rateLimited(request, 40, 60 * 60 * 1000, "map")) return new Response("Too many requests", { status: 429 });
  const google = KEY && (await takeGoogle("map")) ? `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=19&size=640x320&scale=2&maptype=satellite&key=${KEY}` : null;
  const dy = 0.001; // USGS photos get blocky any closer than this
  const dx = (dy * 2) / Math.cos((lat * Math.PI) / 180);
  const usgs = `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox=${lng - dx},${lat - dy},${lng + dx},${lat + dy}&bboxSR=4326&imageSR=3857&size=1280,640&format=jpg&f=image`;
  for (const u of [google, usgs]) {
    if (!u) continue;
    const r = await fetch(u).catch(() => null);
    if (r?.ok && r.headers.get("Content-Type")?.startsWith("image/")) {
      return new Response(r.body, {
        headers: { "Content-Type": r.headers.get("Content-Type") ?? "image/jpeg", "Cache-Control": "private, max-age=86400", "X-Imagery": u === google ? "google" : "usgs" },
      });
    }
  }
  return new Response("Unavailable", { status: 502 });
}
