// Stripe Checkout through its REST API. Server only. Card and bank details are entered on
// Stripe's own page and never reach this site.
import { SITE } from "@/lib/site";

export const MIN_CENTS = 100;
/** Largest single payment. Raise with PAY_MAX_DOLLARS if invoices run higher. */
export const MAX_CENTS = Math.round(Number(process.env.PAY_MAX_DOLLARS || 50_000) * 100);

const key = () => process.env.STRIPE_SECRET_KEY ?? "";
export const paymentsReady = () => Boolean(key());
export const testMode = () => /^(sk|rk)_test_/.test(key());

export interface Session {
  id: string;
  url: string | null;
  status: "open" | "complete" | "expired";
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number;
  metadata: Record<string, string>;
}

async function call(path: string, body?: URLSearchParams, idempotencyKey?: string): Promise<Session> {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${key()}`, ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const j = (await r.json()) as Session & { error?: { code?: string; type?: string } };
  if (!r.ok) throw new Error(`stripe ${r.status} ${j.error?.code ?? j.error?.type ?? ""}`);
  return j;
}

export interface Payment { cents: number; purpose: string; reference: string; name: string; email: string; attempt: string; origin: string }

export function createCheckout(p: Payment) {
  const label = `${p.purpose}${p.reference ? ` (${p.reference})` : ""}`;
  const b = new URLSearchParams({
    mode: "payment",
    submit_type: "pay",
    customer_email: p.email,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(p.cents),
    "line_items[0][price_data][product_data][name]": `${SITE.name}: ${label}`,
    // Emails the customer a receipt and shows Sam what the payment is for.
    "payment_intent_data[receipt_email]": p.email,
    "payment_intent_data[description]": `${label}, ${p.name}`,
    success_url: `${p.origin}/pay/thank-you?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${p.origin}/pay?canceled=1`,
  });
  for (const [k, v] of Object.entries({ purpose: p.purpose, reference: p.reference, customer_name: p.name })) {
    if (!v) continue;
    b.set(`metadata[${k}]`, v);
    b.set(`payment_intent_data[metadata][${k}]`, v);
  }
  return call("checkout/sessions", b, p.attempt);
}

export const getSession = (id: string) => call(`checkout/sessions/${encodeURIComponent(id)}`);
