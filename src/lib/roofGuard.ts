// Server-only guards for the roof-check endpoints, which can call paid Google APIs.
import { createHmac, timingSafeEqual } from "node:crypto";

// Service area: Chicagoland plus the neighboring region we occasionally serve.
const BOUNDS = { minLat: 40.0, maxLat: 44.5, minLng: -91.5, maxLng: -84.5 };

export function inServiceArea(lat: number, lng: number) {
  return lat >= BOUNDS.minLat && lat <= BOUNDS.maxLat && lng >= BOUNDS.minLng && lng <= BOUNDS.maxLng;
}

export const round5 = (n: number) => Math.round(n * 1e5) / 1e5;

// Best-effort per-IP rate limit (per server instance). Pair with Google Cloud quotas on the key.
const hits = new Map<string, number[]>();
export function rateLimited(request: Request, limit: number, windowMs: number): boolean {
  const ip = (request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > limit;
}

// Signed coordinates: /api/roof-map only serves imagery for coordinates /api/roof-check produced.
function secret() {
  return process.env.ROOF_SIGNING_SECRET || process.env.GOOGLE_MAPS_API_KEY || "";
}
export function signCoords(lat: number, lng: number, exp: number) {
  return createHmac("sha256", secret()).update(`${lat},${lng},${exp}`).digest("hex").slice(0, 32);
}
export function verifyCoords(lat: number, lng: number, exp: number, sig: string) {
  if (!secret() || !sig || exp < Date.now()) return false;
  const expected = Buffer.from(signCoords(lat, lng, exp));
  const got = Buffer.from(sig);
  return expected.length === got.length && timingSafeEqual(expected, got);
}
