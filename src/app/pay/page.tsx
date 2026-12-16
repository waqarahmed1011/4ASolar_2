import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PayForm } from "@/components/PayForm";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { toCents } from "@/lib/pay";
import { isLocal } from "@/lib/netlifyForms";
import { SITE } from "@/lib/site";
import { MAX_CENTS, paymentsReady, testMode } from "@/lib/stripe";

export const metadata = pageMetadata({
  title: "Make a Payment",
  description: "Pay a 4A Solar invoice, deposit or service bill online. Payments are handled securely by Stripe.",
  path: "/pay",
  image: "/images/photos/installer-sunny-roof.jpg",
});

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Sam can send a ready-filled link, for example /pay?invoice=1042&amount=2500 */
export default async function PayPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const invoice = one(q.invoice).replace(/[^\w #/.-]/g, "").slice(0, 60);
  const amount = toCents(one(q.amount)) === null ? "" : one(q.amount).trim();
  const ready = paymentsReady();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }, { name: "Make a Payment", path: "/pay" }])} />
      <SiteHeader />
      <main id="main" className="py">
        <div className="wrap py-grid">
          <div>
            <h1 className="h-display" style={{ color: "#1f1e1e" }}>Make a <span style={{ color: "#9f908d" }}>payment.</span></h1>
            <p className="lead" style={{ marginTop: 20, maxWidth: 460 }}>Pay an invoice, deposit or service bill online. You&apos;ll get a receipt by email.</p>
            <p className="py-help">
              Not sure about the amount or invoice number? Check with us before you pay.<br />
              <a href={SITE.phoneHref}>{SITE.phone}</a> or <a href={SITE.emailHref}>{SITE.email}</a><br />
              {SITE.hours.map((h) => `${h.days} ${h.time}`).join(", ")}
            </p>
          </div>
          <div>
            {one(q.canceled) && <p className="py-note" role="status">Your payment was canceled and you haven&apos;t been charged. You can try again below.</p>}
            {testMode() && <p className="py-note">Test mode is on. No real money will move.</p>}
            {ready || isLocal ? (
              <>
                {!ready && <p className="py-note">Preview only: the Stripe key hasn&apos;t been added yet, so the last step won&apos;t open.</p>}
                <PayForm amount={amount} reference={invoice} maxCents={MAX_CENTS} />
              </>
            ) : (
              <div className="py-off">
                <h2>Online payments are coming soon</h2>
                <p>For now, please call us and we&apos;ll help you pay.</p>
                <a href={SITE.phoneHref} className="virya-btn-primary">Call {SITE.phone}</a>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
      <style>{`
        .py { padding: calc(var(--topbar-h) + 138px) 0 110px; background: radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%); }
        .py-grid { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: clamp(40px, 6vw, 96px); align-items: start; } .py-grid > * { min-width: 0; }
        .py-help { margin-top: 30px; font-size: 17px; line-height: 1.65; color: #5a5453; max-width: 420px; } .py-help a { color: #b93412; text-decoration: underline; text-underline-offset: 3px; }
        .py-note { background: #08426E; color: #fff; border-radius: 16px; padding: 14px 20px; font-size: 16px; line-height: 1.45; margin-bottom: 14px; }
        .py-off { background: #fff; border-radius: 24px; padding: clamp(28px, 4vw, 44px); border: 1px solid rgba(31,30,30,0.08); } .py-off h2 { font-size: 30px; font-weight: 400; letter-spacing: -0.02em; color: #1f1e1e; } .py-off p { margin: 12px 0 24px; font-size: 17px; color: #5a5453; }
        @media (max-width: 900px) { .py { padding: calc(var(--topbar-h) + 100px) 0 72px; } .py-grid { grid-template-columns: minmax(0, 1fr); gap: 32px; } .py-help { margin-top: 18px; } }
      `}</style>
    </>
  );
}
