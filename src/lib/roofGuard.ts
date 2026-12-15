// Server-only guards for the roof-check endpoints, which can call paid Google APIs.
import { createHmac, timingSafeEqual } from "node:crypto";

// Service area: Chicagoland plus the neighboring region we occasionally serve.
const BOUNDS = { minLat: 40.0, maxLat: 44.5, minLng: -91.5, maxLng: -84.5 };

export function inServiceArea(lat: number, lng: number) {
  return lat >= BOUNDS.minLat && lat <= BOUNDS.maxLat && lng >= BOUNDS.minLng && lng <= BOUNDS.maxLng;
}

export const round5 = (n: number) => Math.round(n * 1e5) / 1e5;

// Best-effort per-IP rate limit (per server instance). Pair with Google Cloud quotas on the key.
// Only Netlify's own client-IP header is trusted (Netlify sets and overwrites it); otherwise the
// right-most X-Forwarded-For hop, which is the one added by the nearest proxy, not the client.
const MAX_TRACKED = 5000;
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const nf = request.headers.get("x-nf-client-connection-ip");
  if (nf) return nf.trim();
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",").pop()!.trim();
  return "unknown";
}

export function rateLimited(request: Request, limit: number, windowMs: number): boolean {
  const ip = clientIp(request);
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.delete(ip); // re-insert so Map order = least recently seen first
  hits.set(ip, list);
  while (hits.size > MAX_TRACKED) hits.delete(hits.keys().next().value as string); // evict oldest, never clear all
  return list.length > limit;
}

// Global budget on outbound paid Google calls per server instance, regardless of client IP.
const GOOGLE_BUDGET_PER_HOUR = Number(process.env.ROOF_GOOGLE_BUDGET_PER_HOUR || 60);
let googleCalls: number[] = [];
export function takeGoogleBudget(cost = 1): boolean {
  const now = Date.now();
  googleCalls = googleCalls.filter((t) => now - t < 60 * 60 * 1000);
  if (googleCalls.length + cost > GOOGLE_BUDGET_PER_HOUR) return false;
  for (let i = 0; i < cost; i++) googleCalls.push(now);
  return true;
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
