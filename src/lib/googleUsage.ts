// Keeps every paid Google service inside its free monthly amount. Server only.
// Counts live in the company database, so all servers share them. Until that is set up they live in
// Netlify Blobs, and on a local computer in memory.
import { after } from "next/server";
import { db, dbReady } from "@/lib/server/db";
import { escapeHtml, sendMail, teamInbox } from "@/lib/server/mail";
import { takeGoogleBudget } from "@/lib/roofGuard";

/** Google's free monthly amounts, checked December 2026: https://developers.google.com/maps/billing-and-pricing/pricing */
const SERVICES = {
  model: { label: "3D roof models", free: 1000, costly: true },
  view: { label: "3D photo views", free: 1000, costly: true },
  insights: { label: "Roof lookups", free: 10000, costly: false },
  geocode: { label: "Address searches", free: 10000, costly: false },
  place: { label: "Address details", free: 10000, costly: false },
  suggest: { label: "Address suggestions", free: 10000, costly: false },
  map: { label: "Map images", free: 10000, costly: false },
} as const;
export type GoogleService = keyof typeof SERVICES;

const SAFE_SHARE = 0.95;
const own = Number(process.env.ROOF_GOOGLE_BUDGET_PER_MONTH);

/** The two expensive services follow ROOF_GOOGLE_BUDGET_PER_MONTH when it's set. Going over 950 there means paying Google. */
export function limitFor(service: GoogleService) {
  const s = SERVICES[service];
  return s.costly && Number.isFinite(own) && own > 0 ? Math.floor(own) : Math.floor(s.free * SAFE_SHARE);
}

/** Google's billing month runs on Pacific time. */
export const billingMonth = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit" }).format(now).slice(0, 7);

interface Count { ok: boolean; used: number; alert: number }
interface Saved { used: number; alerted: number }

function step({ used, alerted }: Saved, limit: number): { next: Saved; result: Count } {
  const ok = used < limit;
  const n = ok ? used + 1 : used;
  const alert = n >= limit && alerted < 100 ? 100 : n >= Math.ceil(limit * 0.8) && alerted < 80 ? 80 : 0;
  return { next: { used: n, alerted: Math.max(alerted, alert) }, result: { ok, used: n, alert } };
}

const memory = new Map<string, Saved>();
function countInMemory(key: string, limit: number): Count {
  const { next, result } = step(memory.get(key) ?? { used: 0, alerted: 0 }, limit);
  memory.set(key, next);
  return result;
}

async function countInBlobs(key: string, limit: number): Promise<Count> {
  const { getStore } = await import("@netlify/blobs");
  let store;
  try {
    store = getStore({ name: "google-usage", consistency: "strong" });
  } catch {
    return countInMemory(key, limit); // not on Netlify
  }
  // Only writes if nobody else wrote in between, otherwise reads again.
  for (let i = 0; i < 6; i++) {
    const cur = await store.getWithMetadata(key, { type: "json" });
    const { next, result } = step((cur?.data as Saved | undefined) ?? { used: 0, alerted: 0 }, limit);
    const w = await store.setJSON(key, next, cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (w.modified) return result;
  }
  throw new Error("count busy");
}

function warn(service: GoogleService, level: number, limit: number, month: string) {
  const { label, free } = SERVICES[service];
  const full = level >= 100;
  const subject = full ? `Google limit reached: ${label}` : `Google usage at 80%: ${label}`;
  const lines = [
    full
      ? `The website has used ${limit.toLocaleString("en-US")} ${label.toLowerCase()} this month, so it has stopped asking Google for more.`
      : `The website has used 80% of its ${limit.toLocaleString("en-US")} ${label.toLowerCase()} for this month.`,
    `Google's free amount is ${free.toLocaleString("en-US")} a month.`,
    full
      ? "Visitors can still get an estimate. Until the 1st of next month (Pacific time), the site uses its free options where this service was used."
      : "Nothing has changed on the site yet. You'll get one more email if the limit is reached.",
  ];
  return sendMail({
    to: teamInbox(),
    subject,
    key: `google-${month}-${service}-${level}`,
    text: lines.join("\n\n"),
    html: `<div style="font:16px/1.55 Arial,sans-serif;color:#1f1e1e;max-width:560px"><h1 style="font-size:22px;font-weight:400">${escapeHtml(subject)}</h1>${lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("")}</div>`,
  });
}

/** Call right before a paid Google request. False means don't make it: use the free option instead. */
export async function takeGoogle(service: GoogleService): Promise<boolean> {
  if (!takeGoogleBudget(service === "model" ? 2 : 1, service === "suggest" ? "suggest" : "roof")) return false;
  const month = billingMonth();
  const limit = limitFor(service);
  let c: Count;
  try {
    c = dbReady()
      ? await db<Count>("rpc/take_google", { method: "POST", body: { p_month: month, p_service: service, p_limit: limit }, timeoutMs: 2500 })
      : await countInBlobs(`${month}/${service}`, limit);
  } catch (e) {
    console.error("google counter unavailable:", e instanceof Error ? e.message : "");
    // Without a shared count, the expensive services stop. The cheap ones carry on with this server's own count.
    if (SERVICES[service].costly) return false;
    c = countInMemory(`${month}/${service}`, Math.floor(limit / 20));
  }
  if (c.alert) after(() => warn(service, c.alert, limit, month));
  return c.ok;
}
