import Image from "next/image";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { IllinoisShinesSection } from "@/components/IllinoisShinesSection";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, FeatureGrid, CTABand, TrustStrip } from "@/components/page/blocks";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Illinois Solar Incentives 2026 — Illinois Shines, ComEd Rebates & Tax Credits",
  description:
    "A plain-English guide to Illinois solar incentives: Illinois Shines REC payments, Illinois Solar for All, ComEd distributed generation and storage rebates, net metering, and federal tax credits.",
  path: "/solar-incentives",
  image: "/images/photos/brick-home-solar.jpg",
});

const PROGRAMS = [
  {
    title: "Illinois Shines (Adjustable Block Program)",
    tag: "State incentive",
    body: "Illinois utilities purchase the Renewable Energy Credits (RECs) your system generates. As a participating contractor, 4A Solar handles the application and the incentive value is typically passed to you up front. REC prices depend on project type, size and location, and step down as program blocks fill.",
    link: { label: "illinoisshines.com", href: "https://illinoisshines.com/" },
  },
  {
    title: "Illinois Solar for All (ILSFA)",
    tag: "Income-eligible",
    body: "Brings solar to income-eligible households and qualifying non-profit and public facilities across Illinois at little to no upfront cost. 4A Solar is a participating contractor.",
    link: { label: "illinoissfa.com", href: "https://www.illinoissfa.com/" },
  },
  {
    title: "ComEd Distributed Generation Rebate",
    tag: "Utility rebate",
    body: "ComEd offers an upfront rebate for eligible new solar systems (up to $300 per kW of generating capacity under current program rules). Systems interconnected after January 1, 2025 receive supply-side credits for exported energy instead of full retail net metering.",
    link: { label: "ComEd", href: "https://www.comed.com/" },
  },
  {
    title: "ComEd Storage Rebate",
    tag: "Battery rebate",
    body: "Eligible battery storage systems may qualify for a ComEd rebate, typically requiring enrollment in a time-based rate or demand response program. New state legislation effective June 2026 expands storage incentives — we'll confirm what applies to you.",
    link: { label: "ComEd", href: "https://www.comed.com/" },
  },
  {
    title: "Federal Investment Tax Credit (Commercial)",
    tag: "Federal · Businesses",
    body: "Eligible commercial solar projects may still claim the Section 48E Investment Tax Credit. Under current law, solar projects that did not begin construction by July 4, 2026 generally must be placed in service by December 31, 2027. Energy storage follows separate rules.",
  },
  {
    title: "MACRS Depreciation (Commercial)",
    tag: "Federal · Businesses",
    body: "Businesses can typically depreciate solar equipment on an accelerated schedule, improving after-tax returns. Ask your tax advisor how it applies to your situation.",
  },
];

const FAQS = [
  { q: "Can homeowners still get the 30% federal solar tax credit?", a: "No. The federal residential clean energy credit (Section 25D) ended for homeowner-owned systems with installation completed after December 31, 2025. Illinois Shines REC payments and ComEd rebates are still available and can meaningfully reduce your net cost." },
  { q: "How do Illinois Shines payments work?", a: "Your solar system earns one REC for every megawatt-hour it produces. Through Illinois Shines, utilities buy those RECs under a multi-year contract. The payment flows through your approved vendor and is commonly passed to you as an upfront incentive or price reduction." },
  { q: "What changed with ComEd net metering in 2025?", a: "Systems interconnected before January 1, 2025 kept full retail net metering. Newer systems receive credits for the supply portion of exported electricity, plus access to ComEd's distributed generation rebate. That makes right-sizing and battery storage more important than ever." },
  { q: "Do incentives ever change?", a: "Yes — often. Program capacity, prices and rules are updated regularly. We track the latest Illinois Power Agency and ComEd updates and will show you exactly what's available at the time of your project. This page is educational and not tax advice." },
];

export default function SolarIncentivesPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Solar Incentives", path: "/solar-incentives" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Solar incentives"
          title={["Every dollar you're owed.", "Explained simply."]}
          intro="Illinois has some of the strongest solar incentives in the Midwest. We'll walk you through every program you qualify for — and handle the paperwork."
          image="/images/photos/brick-home-solar.jpg"
          imageAlt="Solar panels in a field under a cloudy sky"
          crumbs={[{ name: "Solar Incentives", href: "/solar-incentives" }]}
        />
        <TrustStrip />
        <IllinoisShinesSection />

        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>2026 incentive guide</p>
            <SplitHeading
              className="h-section"
              lines={[
                <span key="a" style={{ color: "#1f1e1e" }}>Programs that lower</span>,
                <span key="b" style={{ color: "#9f908d" }}>your cost of solar.</span>,
              ]}
            />
            <div className="incentive-grid">
              {PROGRAMS.map((p, i) => (
                <Reveal key={p.title} delay={(i % 2) * 0.08} className="card-soft incentive-card">
                  <span className="pill" style={{ borderColor: "rgba(255,89,56,0.3)", color: "#FF5938" }}>{p.tag}</span>
                  <h3 className="feature-title">{p.title}</h3>
                  <p className="feature-body">{p.body}</p>
                  {p.link && (
                    <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="incentive-link">
                      {p.link.label} ↗
                    </a>
                  )}
                </Reveal>
              ))}
            </div>
            <p style={{ fontSize: 13, color: "#9f908d", marginTop: 24, maxWidth: 760, lineHeight: 1.6 }}>
              Incentive information is educational, current as of December 2026, and subject to change by the Illinois Power
              Agency, ComEd and federal law. It is not tax advice — consult a tax professional for your situation.
            </p>
          </div>
        </section>

        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap" style={{ display: "grid", gap: 40 }}>
            <div className="split-lite">
              <div>
                <p className="eyebrow" style={{ marginBottom: 16 }}>Commercial owners</p>
                <h2 className="h-section" style={{ color: "#1f1e1e" }}>
                  The commercial tax credit window is <span style={{ color: "#FF5938" }}>closing.</span>
                </h2>
              </div>
              <Reveal>
                <p className="lead">
                  Businesses that want to capture the federal Investment Tax Credit should plan now: under current law,
                  solar projects that didn&apos;t begin construction by July 4, 2026 generally need to be placed in service by
                  December 31, 2027. We can help you build a timeline that works.
                </p>
              </Reveal>
            </div>
            <Reveal variant="image" className="wide-img">
              <Image src="/images/photos/commercial-crew.jpg" alt="Commercial rooftop solar" fill sizes="100vw" style={{ objectFit: "cover" }} />
            </Reveal>
          </div>
        </section>

        <FeatureGrid
          eyebrow="Our incentives consulting"
          title={["We do the paperwork.", "You keep the savings."]}
          columns={4}
          items={[
            { title: "Eligibility review", body: "We identify every program your home, business or non-profit qualifies for." },
            { title: "Applications", body: "Illinois Shines, ILSFA and ComEd rebate applications prepared and submitted." },
            { title: "Savings modeling", body: "A clear picture of your net cost, payback and long-term savings." },
            { title: "Plan sets & permits", body: "Complete solar plan sets for permitting and utility interconnection." },
          ]}
        />

        <section style={{ background: "#ffffff", padding: "96px 0 0" }}>
          <SavingsCalculator compact />
        </section>
        <FAQ items={FAQS} />
        <CTABand title="Find out what you qualify for." body="Free incentive review and savings estimate — no obligation." />
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .incentive-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; margin-top: 48px; }
        .incentive-card { padding: 30px; display: flex; flex-direction: column; align-items: flex-start; }
        .incentive-link { margin-top: auto; padding-top: 16px; font-size: 14px; color: #08426E; text-decoration: none; }
        .incentive-link:hover { color: #FF5938; }
        .split-lite { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: end; }
        .wide-img { position: relative; aspect-ratio: 21 / 8; border-radius: 28px; }
        .wide-img img { border-radius: 28px; }
        @media (max-width: 900px) { .incentive-grid, .split-lite { grid-template-columns: 1fr; } .wide-img { aspect-ratio: 4 / 3; } }
      `}</style>
    </>
  );
}
