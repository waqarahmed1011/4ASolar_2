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

export function rateLimited(request: Request, limit: number, windowMs: number, bucket = ""): boolean {
  const ip = `${bucket}:${clientIp(request)}`;
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.delete(ip); // re-insert so Map order = least recently seen first
  hits.set(ip, list);
  while (hits.size > MAX_TRACKED) hits.delete(hits.keys().next().value as string); // evict oldest, never clear all
  return list.length > limit;
}

// Optional cap on outbound paid Google calls per server instance, regardless of client IP.
// No cap unless ROOF_GOOGLE_BUDGET_PER_HOUR is set. Address suggestions fire on typing and cost far less, so they have their own larger allowance.
const PER_HOUR = {
  roof: Number(process.env.ROOF_GOOGLE_BUDGET_PER_HOUR || Infinity),
  suggest: Number(process.env.ROOF_GOOGLE_BUDGET_PER_HOUR || Infinity) * 10,
};
const googleCalls: Record<keyof typeof PER_HOUR, number[]> = { roof: [], suggest: [] };
export function takeGoogleBudget(cost = 1, kind: keyof typeof PER_HOUR = "roof"): boolean {
  if (PER_HOUR[kind] === Infinity) return true;
  const now = Date.now();
  googleCalls[kind] = googleCalls[kind].filter((t) => now - t < 60 * 60 * 1000);
  if (googleCalls[kind].length + cost > PER_HOUR[kind]) return false;
  for (let i = 0; i < cost; i++) googleCalls[kind].push(now);
  return true;
}

// Optional monthly cap on 3D roof models, the only expensive call (ROOF_GOOGLE_BUDGET_PER_MONTH). Kept in Netlify Blobs so every server
// instance shares one count; falls back to a per-instance count when Blobs isn't available.
const MODELS_PER_MONTH = Number(process.env.ROOF_GOOGLE_BUDGET_PER_MONTH || Infinity);
const localCount = new Map<string, number>();
export async function takeMonthlyModel(): Promise<boolean> {
  if (MODELS_PER_MONTH === Infinity) return true;
  const month = new Date().toISOString().slice(0, 7);
  let used = localCount.get(month) ?? 0;
  let save = async (n: number) => void localCount.set(month, n);
  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore("roof-usage");
    used = Math.max(used, Number((await store.get(month)) ?? 0));
    const keepLocal = save;
    save = async (n) => {
      await keepLocal(n);
      await store.set(month, String(n));
    };
  } catch {
    /* not on Netlify */
  }
  if (used >= MODELS_PER_MONTH) return false;
  try {
    await save(used + 1);
  } catch {
    localCount.set(month, used + 1);
  }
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

// Google's 3D tile sessions, signed so the tile route only passes on views that started on this site.
// Format: <google session>.<expiry>.<signature>
const SESSION_MS = 3 * 60 * 60 * 1000;
const sessionSig = (session: string, exp: number) => createHmac("sha256", secret()).update(`tiles:${session}:${exp}`).digest("hex").slice(0, 32);
export function sealSession(session: string) {
  const exp = Date.now() + SESSION_MS;
  return `${session}.${exp}.${sessionSig(session, exp)}`;
}
/** Returns Google's session, or null if this site didn't sign it or it has expired. */
export function openSession(sealed: string): string | null {
  const m = /^(.+)\.(\d{13})\.([0-9a-f]{32})$/.exec(sealed);
  if (!m || !secret() || Number(m[2]) < Date.now()) return null;
  return timingSafeEqual(Buffer.from(sessionSig(m[1], Number(m[2]))), Buffer.from(m[3])) ? m[1] : null;
}
