import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { LoanCalculator } from "@/components/LoanCalculator";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, CTABand, TrustStrip } from "@/components/page/blocks";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Solar Financing in Chicago — Loans, Leases, PPAs & Cash",
  description: "Compare ways to pay for solar in Illinois: cash, solar loans, leases and PPAs, commercial C-PACE and Illinois Solar for All. Use our payment calculator and get clear, honest guidance.",
  path: "/financing",
  image: "/images/photos/brick-home-solar.jpg",
});

const OPTIONS = [
  {
    name: "Cash purchase",
    tag: "Best long-term value",
    own: "You own it",
    upfront: "Full cost, less incentives",
    incentives: "You receive Illinois Shines REC value and ComEd rebates",
    best: "Homeowners and businesses who want the highest lifetime savings",
  },
  {
    name: "Solar loan",
    tag: "Most popular",
    own: "You own it",
    upfront: "$0 down options often available",
    incentives: "You receive Illinois Shines REC value and ComEd rebates",
    best: "Owning solar without paying up front — payments often near your current bill",
  },
  {
    name: "Lease or PPA",
    tag: "Lowest upfront",
    own: "A third party owns it",
    upfront: "Typically $0",
    incentives: "Owner keeps incentives; you pay a fixed monthly or per-kWh rate",
    best: "Customers who want savings without ownership or maintenance",
  },
  {
    name: "Commercial C-PACE",
    tag: "Businesses & non-profits",
    own: "You own it",
    upfront: "Up to 100% financed",
    incentives: "You keep tax benefits (where eligible) and incentives",
    best: "Commercial properties in participating Illinois jurisdictions — repaid through a property assessment",
  },
];

const FAQS = [
  { q: "Should I buy or lease solar?", a: "If you can use the incentives and want the most savings over the system's life, owning (cash or loan) usually wins. A lease or PPA can make sense if you want little upfront cost and no responsibility for maintenance. We'll show you both side by side." },
  { q: "Can I finance solar with $0 down?", a: "Often, yes. Many solar loans offer $0-down options, subject to credit approval. We'll help you compare rates and terms so you understand exactly what you're signing." },
  { q: "Does financing affect my Illinois Shines incentive?", a: "With a cash purchase or loan, you own the system and the REC incentive value comes to you. With a lease or PPA, the system owner receives it and passes the value on through your rate." },
  { q: "Is there financing for low-income households?", a: "Yes. Illinois Solar for All offers solar for income-eligible households with no upfront cost and guaranteed savings. 4A Solar is a participating contractor — ask us whether you qualify." },
  { q: "How do businesses finance solar?", a: "Options include cash, equipment loans, leases/PPAs and C-PACE where available. Eligible commercial projects may also benefit from federal tax credits and accelerated depreciation — talk to your tax advisor about your specifics." },
];

export default function FinancingPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Financing", path: "/financing" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Financing"
          title={["Go solar your way.", "Pay the simple way."]}
          intro="Cash, loan, lease or PPA — we'll lay out every option honestly, so you can choose what's best for your home or business."
          image="/images/photos/brick-home-solar.jpg"
          imageAlt="Homeowners reviewing a solar proposal"
          crumbs={[{ name: "Financing", href: "/financing" }]}
          primaryCta={{ label: "Book a consultation", href: "/book" }}
        />
        <TrustStrip />
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Compare options</p>
            <SplitHeading className="h-section" lines={[<span key="a" style={{ color: "#1f1e1e" }}>Four ways to pay.</span>, <span key="b" style={{ color: "#9f908d" }}>One honest comparison.</span>]} />
            <div className="fin-grid">
              {OPTIONS.map((o, i) => (
                <Reveal key={o.name} delay={i * 0.07} className={`card-soft fin-card ${i === 1 ? "is-pop" : ""}`}>
                  <span className="pill" style={i === 1 ? { background: "#FF5938", color: "#fff", borderColor: "#FF5938" } : undefined}>{o.tag}</span>
                  <h3 className="feature-title">{o.name}</h3>
                  <dl className="fin-dl">
                    <dt>Ownership</dt><dd>{o.own}</dd>
                    <dt>Upfront</dt><dd>{o.upfront}</dd>
                    <dt>Incentives</dt><dd>{o.incentives}</dd>
                    <dt>Best for</dt><dd>{o.best}</dd>
                  </dl>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Payment calculator</p>
            <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 40 }}>What would solar cost per month?</h2>
            <LoanCalculator />
          </div>
        </section>
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap fin-ilsfa">
            <div>
              <p className="eyebrow" style={{ marginBottom: 16 }}>Income-eligible households</p>
              <h2 className="h-section" style={{ color: "#1f1e1e" }}>Illinois Solar for All: <span style={{ color: "#9f908d" }}>solar with no upfront cost.</span></h2>
            </div>
            <Reveal>
              <p className="lead">
                Illinois Solar for All helps income-eligible homeowners, renters (through community solar) and qualifying non-profits
                access solar with no upfront cost and guaranteed savings. As a participating contractor, we&apos;ll check your eligibility and handle the paperwork.
              </p>
              <a href="https://www.illinoissfa.com/" target="_blank" rel="noopener noreferrer" className="virya-btn-ghost" style={{ marginTop: 22 }}>Learn about ILSFA ↗</a>
            </Reveal>
          </div>
        </section>
        <FAQ items={FAQS} title={["Financing questions,", "answered plainly."]} background="#eee8e2" />
        <section style={{ background: "#ffffff", paddingTop: 96 }}>
          <CTABand title="Let's find the right fit." body="We'll compare cash, loan and lease options using your real numbers." />
        </section>
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .fin-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 48px; }
        .fin-card { padding: 28px; height: 100%; }
        .fin-card.is-pop { border-color: rgba(255,89,56,0.4); box-shadow: 0 24px 60px -24px rgba(255,89,56,0.35); }
        .fin-dl { margin-top: 18px; display: grid; gap: 4px; }
        .fin-dl dt { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #9f908d; margin-top: 12px; }
        .fin-dl dd { font-size: 15.5px; color: #3d3a39; line-height: 1.5; }
        .fin-ilsfa { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; }
        @media (max-width: 1100px) { .fin-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 760px) { .fin-grid, .fin-ilsfa { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
