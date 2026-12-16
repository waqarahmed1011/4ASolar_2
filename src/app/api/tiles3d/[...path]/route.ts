// Google's Photorealistic 3D Tiles, passed through so the key never reaches the browser.
// Only the first request of a view (root.json) is billed: 1,000 free a month, then $6 per 1,000.
import { takeGoogle } from "@/lib/googleUsage";
import { inServiceArea, openSession, rateLimited, sealSession, verifyCoords } from "@/lib/roofGuard";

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
    if (rateLimited(request, 30, 60 * 60 * 1000, "tiles") || !(await takeGoogle("view"))) return new Response("Too many requests", { status: 429 });
  } else {
    // Only sessions this site signed when it served root.json are accepted.
    const session = openSession(q.get("session") ?? "");
    if (!PATH.test(path) || !session) return new Response("Forbidden", { status: 403 });
    if (rateLimited(request, 12000, 60 * 60 * 1000, "tile-files")) return new Response("Too many requests", { status: 429 });
    out.set("session", session);
  }
  const r = await fetch(`https://tile.googleapis.com/v1/3dtiles/${path}?${out}`, { cache: "no-store", signal: request.signal }).catch(() => null);
  if (!r?.ok) return new Response("Unavailable", { status: r?.status === 404 ? 404 : 502 });
  if (path.endsWith(".json")) {
    // Tile lists carry Google's session in their links, so hand out the signed version instead.
    const body = (await r.text()).replace(/([?&]session=)([\w.~%-]+)/g, (_, k: string, v: string) => k + sealSession(v));
    return new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  return new Response(r.body, {
    headers: {
      "Content-Type": r.headers.get("Content-Type") ?? "application/octet-stream",
      "Cache-Control": r.headers.get("Cache-Control") ?? "private, max-age=3600",
    },
  });
}
