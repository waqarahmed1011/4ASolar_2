// Proxies a Google Static Maps satellite image so the API key never reaches the browser.
const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;

export async function GET(request: Request) {
  if (!GOOGLE_KEY) return new Response("Not configured", { status: 404 });
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return new Response("Bad request", { status: 400 });
  }
  const u = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=20&size=640x400&scale=2&maptype=satellite&key=${GOOGLE_KEY}`;
  const r = await fetch(u);
  if (!r.ok) return new Response("Unavailable", { status: 502 });
  return new Response(r.body, {
    headers: { "Content-Type": r.headers.get("Content-Type") ?? "image/png", "Cache-Control": "public, max-age=86400" },
  });
}
