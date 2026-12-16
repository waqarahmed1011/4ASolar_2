// Starts a Stripe Checkout session and returns its address.
import { PURPOSES, dollars, toCents } from "@/lib/pay";
import { rateLimited } from "@/lib/roofGuard";
import { isLocal } from "@/lib/netlifyForms";
import { SITE } from "@/lib/site";
import { MAX_CENTS, MIN_CENTS, createCheckout, paymentsReady } from "@/lib/stripe";

/** Where Stripe sends people back to: this site, its Netlify previews, or local development. */
function originOf(request: Request) {
  const o = request.headers.get("origin") ?? "";
  const site = process.env.SITE_NAME; // set by Netlify
  const preview = Boolean(site) && o.startsWith("https://") && (o === `https://${site}.netlify.app` || o.endsWith(`--${site}.netlify.app`));
  const own = o === SITE.url || o === "https://www.4asolar.com" || o === process.env.URL || preview;
  const local = isLocal && /^http:\/\/localhost:\d+$/.test(o);
  return own || local ? o : (process.env.URL ?? SITE.url);
}

export async function POST(request: Request) {
  const fail = (error: string, status: number) => Response.json({ error }, { status });
  if (!request.headers.get("content-type")?.includes("application/json")) return fail("Bad request.", 415);
  // Low limit: payment forms attract people testing stolen cards.
  if (rateLimited(request, 10, 60 * 60 * 1000, "pay")) return fail(`Too many attempts. Please wait an hour, or call us at ${SITE.phone}.`, 429);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const text = (k: string, n: number) => String(body?.[k] ?? "").replace(/[\s\u0000-\u001f]+/g, " ").trim().slice(0, n);
  const purpose = PURPOSES.find((p) => p === body?.purpose);
  const [name, email, reference, attempt] = [text("name", 100), text("email", 200), text("reference", 60), text("attempt", 60)];
  const cents = toCents(text("amount", 20));
  if (!purpose || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please check your name and email.", 400);
  if (purpose === "Invoice" && !reference) return fail("Please add your invoice number.", 400);
  if (cents === null || cents < MIN_CENTS) return fail("Please enter the amount, like 250 or 1,250.50.", 400);
  if (cents > MAX_CENTS) return fail(`Online payments go up to ${dollars(MAX_CENTS)}. Please call ${SITE.phone} for larger amounts.`, 400);
  if (!/^[\w-]{16,60}$/.test(attempt)) return fail("Please reload the page and try again.", 400);
  if (!paymentsReady()) return fail(`Online payments aren't switched on yet. Please call ${SITE.phone} to pay.`, 503);
  try {
    const s = await createCheckout({ cents, purpose, reference, name, email, attempt, origin: originOf(request) });
    if (!s.url) throw new Error("no checkout url");
    return Response.json({ url: s.url });
  } catch (e) {
    console.error("checkout failed:", e instanceof Error ? e.message : "");
    return fail(`We couldn't open the payment page, and you haven't been charged. Please try again, or call ${SITE.phone}.`, 502);
  }
}
