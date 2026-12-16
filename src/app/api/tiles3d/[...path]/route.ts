// Google's Photorealistic 3D Tiles, passed through so the key never reaches the browser.
// Only the first request of a view (root.json) is billed: 1,000 free a month, then $6 per 1,000.
import { inServiceArea, rateLimited, takeGoogleBudget, verifyCoords } from "@/lib/roofGuard";

const KEY = process.env.GOOGLE_MAPS_API_KEY;
const PATH = /^datasets\/[\w-]+\/files\/[\w.-]+\.(glb|json)$/;

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!KEY) return new Response("Unavailable", { status: 503 });
  const path = (await params).path.join("/");
  const q = new URL(request.url).searchParams;
  const out = new URLSearchParams({ key: KEY });
  if (path === "root.json") {
    const [lat, lng] = [Number(q.get("lat")), Number(q.get("lng"))];
    if (!inServiceArea(lat, lng) || !verifyCoords(lat, lng, Number(q.get("exp")), q.get("sig") ?? "")) return new Response("Forbidden", { status: 403 });
    if (rateLimited(request, 30, 60 * 60 * 1000, "tiles") || !takeGoogleBudget(1)) return new Response("Too many requests", { status: 429 });
  } else {
    // Google hands out the session with root.json, so a request without one didn't start here.
    const session = q.get("session");
    if (!PATH.test(path) || !session) return new Response("Forbidden", { status: 403 });
    if (rateLimited(request, 12000, 60 * 60 * 1000, "tile-files")) return new Response("Too many requests", { status: 429 });
    out.set("session", session);
  }
  const r = await fetch(`https://tile.googleapis.com/v1/3dtiles/${path}?${out}`, { cache: "no-store", signal: request.signal }).catch(() => null);
  if (!r?.ok) return new Response("Unavailable", { status: r?.status === 404 ? 404 : 502 });
  return new Response(r.body, {
    headers: {
      "Content-Type": r.headers.get("Content-Type") ?? "application/octet-stream",
      "Cache-Control": path === "root.json" ? "no-store" : (r.headers.get("Cache-Control") ?? "private, max-age=3600"),
    },
  });
}
