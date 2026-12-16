import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { dollars } from "@/lib/pay";
import { SITE } from "@/lib/site";
import { getSession, type Session } from "@/lib/stripe";

export const metadata: Metadata = { title: "Payment status", robots: { index: false, follow: false } };

const call = <a href={SITE.phoneHref}>{SITE.phone}</a>;

function content(s: Session | null) {
  // Never claim a payment went through unless Stripe says so.
  if (!s) return { icon: TriangleAlert, color: "#b93412", title: "We couldn't check your payment", body: <>Please don&apos;t pay again yet. If you get a receipt by email, it went through. You can also call us at {call}.</> };
  const amount = dollars(s.amount_total);
  const what = s.metadata.reference ? `${s.metadata.purpose} ${s.metadata.reference}` : s.metadata.purpose;
  if (s.payment_status === "paid") return { icon: CircleCheck, color: "#185649", title: "Thank you. Your payment went through.", body: <>We received {amount}{what ? ` for ${what}` : ""}. Your receipt is on its way by email.</> };
  if (s.status === "complete") return { icon: Clock, color: "#08426E", title: "Your payment is on its way", body: <>Bank payments usually take a few business days to clear. You don&apos;t need to do anything else. We&apos;ll contact you if there&apos;s a problem with the {amount} payment.</> };
  return { icon: TriangleAlert, color: "#b93412", title: "This payment isn't finished", body: <>You haven&apos;t been charged. <Link href="/pay">Try again</Link>, or call us at {call}.</> };
}

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const raw = (await searchParams).session_id;
  const id = typeof raw === "string" && /^cs_(test|live)_\w{10,200}$/.test(raw) ? raw : null;
  const session = id ? await getSession(id).catch(() => null) : null;
  const { icon: Icon, color, title, body } = content(session);
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt">
        <div>
          <Icon size={54} strokeWidth={1.5} color={color} aria-hidden="true" />
          <h1>{title}</h1>
          <p>{body}</p>
          <Link href="/" className="btn-black">Back to home</Link>
        </div>
      </main>
      <SiteFooter />
      <style>{`
        .pt { padding: calc(var(--topbar-h) + 170px) 24px 130px; background: #f7f3ee; } .pt > div { max-width: 620px; margin: 0 auto; background: #fff; border-radius: 24px; padding: clamp(32px, 6vw, 60px); border: 1px solid rgba(31,30,30,0.08); }
        .pt h1 { font-size: clamp(30px, 4.4vw, 44px); font-weight: 400; letter-spacing: -0.02em; line-height: 1.12; color: #1f1e1e; margin-top: 20px; } .pt p { margin: 16px 0 28px; font-size: 18px; line-height: 1.55; color: #4a4645; } .pt p a { color: #b93412; text-decoration: underline; text-underline-offset: 3px; }
        @media (max-width: 640px) { .pt { padding: calc(var(--topbar-h) + 104px) 20px 72px; } }
      `}</style>
    </>
  );
}
