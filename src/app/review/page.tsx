import type { Metadata } from "next";
import Image from "next/image";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { REVIEW_PLATFORMS, SITE } from "@/lib/site";

// Short link to send customers after install: 4asolar.com/review
export const metadata: Metadata = {
  title: "Leave a Review",
  description: "Thank you for choosing 4A Solar. Share your experience on Google, Yelp or Facebook.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/review" },
};

const COPY: Record<string, string> = {
  Google: "Helps Chicagoland neighbors find us on Google Search and Maps.",
  Yelp: "Share your experience with the Yelp community.",
  Facebook: "Recommend us to friends and family.",
};

export default function ReviewPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" style={{ background: "radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%)", minHeight: "100svh" }}>
        <section style={{ padding: "calc(var(--topbar-h) + 150px) 0 110px" }}>
          <div className="wrap" style={{ maxWidth: 860, textAlign: "center" }}>
            <Image src="/images/4asolar-logo-dark-tagline.png" alt="4A Solar" width={1760} height={537} style={{ width: 260, height: "auto", margin: "0 auto" }} />
            <h1 className="h-display" style={{ color: "#1f1e1e", marginTop: 36 }}>Thank you for going solar<br /><span style={{ color: "#9f908d" }}>with us.</span></h1>
            <p className="lead" style={{ marginTop: 20, maxWidth: 560, marginLeft: "auto", marginRight: "auto" }}>
              We&apos;re a small, engineer-led team, and reviews from customers like you are how neighbors find us. It takes about a minute.
            </p>
            <div className="rv-grid">
              {REVIEW_PLATFORMS.map((p) => (
                <a key={p.name} href={p.href} target="_blank" rel="noopener noreferrer" className="rv-card">
                  <span className="rv-stars" aria-hidden="true">★★★★★</span>
                  <span className="rv-name">Review us on {p.name}</span>
                  <span className="rv-desc">{COPY[p.name]}</span>
                  <span className="rv-go">Write a review →</span>
                </a>
              ))}
            </div>
            <p style={{ marginTop: 36, fontSize: 15, color: "#6b6463" }}>
              Something not right? Please tell us first — call <a href={SITE.phoneHref} style={{ color: "#FF5938" }}>{SITE.phone}</a> or email{" "}
              <a href={SITE.emailHref} style={{ color: "#FF5938" }}>{SITE.email}</a> and we&apos;ll make it right.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <style>{`
        .rv-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 48px; text-align: left; }
        .rv-card { display: flex; flex-direction: column; gap: 8px; padding: 26px; background: #fff; border-radius: 22px; border: 1px solid rgba(31,30,30,0.08); text-decoration: none; transition: transform .35s var(--ease-out), box-shadow .35s ease; }
        .rv-card:hover { transform: translateY(-4px); box-shadow: 0 24px 50px -20px rgba(15,20,30,0.25); }
        .rv-stars { color: #FF5938; letter-spacing: 2px; }
        .rv-name { font-size: 20px; color: #1f1e1e; }
        .rv-desc { font-size: 14.5px; color: #6b6463; line-height: 1.5; }
        .rv-go { margin-top: 8px; color: #FF5938; font-size: 15px; }
        @media (max-width: 760px) { .rv-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
