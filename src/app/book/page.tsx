import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BookingCalendar } from "@/components/BookingCalendar";
import { Reveal } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Book a Free Solar Consultation",
  description: "Pick a time for a free, no-pressure solar consultation with a NABCEP-certified engineer — by phone, video or an in-person site visit anywhere in Chicagoland.",
  path: "/book",
  image: "/images/photos/crew-lifting-panel.jpg",
});

const WHAT = [
  { t: "Bill review", b: "Bring 12 months of electric bills (or a recent one) — we'll size from real usage." },
  { t: "Roof & site look", b: "Orientation, shading, roof age and your electrical panel." },
  { t: "Incentives", b: "Illinois Shines, ComEd rebates and financing options explained." },
  { t: "Zero pressure", b: "Straight answers from an engineer. No scripts, no hard sell." },
];

export default function BookPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Book a Consultation", path: "/book" }])} />
      <SiteHeader />
      <main id="main" style={{ background: "radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%)" }}>
        <section style={{ padding: "calc(var(--topbar-h) + 140px) 0 110px" }}>
          <div className="wrap book-grid">
            <div>
              <p className="eyebrow" style={{ marginBottom: 16 }}>Free consultation</p>
              <h1 className="h-display" style={{ color: "#1f1e1e" }}>
                Book a time.<br /><span style={{ color: "#9f908d" }}>We&apos;ll keep it simple.</span>
              </h1>
              <p className="lead" style={{ marginTop: 22, maxWidth: 460 }}>
                Choose a phone call, a video call or a site visit. You&apos;ll talk directly with our NABCEP-certified team.
              </p>
              <ul style={{ display: "grid", gap: 18, marginTop: 36 }}>
                {WHAT.map((w, i) => (
                  <Reveal as="li" key={w.t} delay={i * 0.06} className="book-what">
                    <span className="book-what-n">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span style={{ display: "block", color: "#1f1e1e", fontSize: 17 }}>{w.t}</span>
                      <span style={{ display: "block", color: "#6b6463", fontSize: 15, lineHeight: 1.5, marginTop: 2 }}>{w.b}</span>
                    </span>
                  </Reveal>
                ))}
              </ul>
              <p style={{ marginTop: 32, fontSize: 15, color: "#6b6463" }}>
                Prefer to talk now? <a href={SITE.phoneHref} style={{ color: "#FF5938" }}>{SITE.phone}</a> · Mon–Fri 8am–6pm, Sat 9am–3pm
              </p>
            </div>
            <Reveal delay={0.1}>
              <BookingCalendar />
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
      <style>{`
        .book-grid { display: grid; grid-template-columns: 0.8fr 1.3fr; gap: clamp(40px, 5vw, 80px); align-items: start; }
        .book-what { display: flex; gap: 16px; align-items: flex-start; }
        .book-what-n { font-size: 13px; color: #FF5938; letter-spacing: .06em; padding-top: 3px; }
        @media (max-width: 1024px) { .book-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
