import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, SplitSection, FeatureGrid, Process, CTABand, TrustStrip } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { ARTICLES } from "@/content/articles";
import { HowSolarWorks } from "@/components/solar/HowSolarWorks";

export const metadata = pageMetadata({
  title: "About Solar — How It Works, Benefits & Myths for Illinois",
  description:
    "Everything Chicagoland homeowners and businesses should know about solar: how it works, the benefits, batteries, incentives and common myths, explained by a NABCEP-certified engineer.",
  path: "/about-solar",
  image: "/images/photos/brick-home-solar.jpg",
});

const MYTHS = [
  { q: "Myth: Solar doesn't work in Chicago.", a: "Fact: Germany — far cloudier than Illinois — is a world leader in solar. Panels run on light, not heat, and work more efficiently in cold weather. Chicagoland gets plenty of sun for solar to pay off." },
  { q: "Myth: Snow ruins solar panels.", a: "Fact: Panels are rated for heavy snow loads. Snow usually slides off tilted panels quickly, and winter is only a small share of annual production anyway." },
  { q: "Myth: Solar panels damage your roof.", a: "Fact: Properly flashed mounts protect your roof, and panels shade it from UV and weather. Our team is skilled in both roofing and solar, so penetrations are done right." },
  { q: "Myth: Solar requires a lot of maintenance.", a: "Fact: Solar has no moving parts. Occasional inspections and cleaning keep it at peak output — and monitoring alerts you if anything changes." },
  { q: "Myth: Bigger is always better.", a: "Fact: Since 2025, ComEd credits exports at the supply rate, so oversizing wastes money. The right size, based on your real usage, delivers the best return." },
];

export default function AboutSolarPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(MYTHS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About Solar", path: "/about-solar" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="About solar"
          title={["Solar, explained", "without the jargon."]}
          intro="What solar is, how it works, what it can save you, and what to watch out for — from an engineer who has taught solar at the college level."
          image="/images/photos/brick-home-solar.jpg"
          imageAlt="Brick home with rooftop solar panels"
          crumbs={[{ name: "About Solar", href: "/about-solar" }]}
        />
        <TrustStrip />
        <SplitSection
          eyebrow="The basics"
          title={["Sunlight in.", "Savings out."]}
          paragraphs={[
            "Solar panels turn sunlight into electricity. An inverter converts it into the power your home or business uses, and any surplus flows to the grid for bill credits. With a battery, you can store that surplus for the evening or an outage.",
            "A well-designed system can cover a large share of your electricity for 25+ years — with very little maintenance.",
          ]}
          image="/images/photos/gable-roof-solar.jpg"
          imageAlt="Home with solar panels on a gable roof"
        >
          <Link href="/how-solar-works" className="virya-btn-ghost" style={{ marginTop: 24 }}>Interactive: How solar works →</Link>
        </SplitSection>
        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Step by step</p>
            <h2 className="h-section" style={{ marginBottom: 32 }}>Click through a <span style={{ color: "#9f908d" }}>solar-powered home.</span></h2>
            <HowSolarWorks id="how-solar-about" />
          </div>
        </section>
        <FeatureGrid
          eyebrow="Why go solar"
          title={["The benefits", "add up."]}
          items={[
            { title: "Lower electric bills", body: "Produce your own power and buy less from the utility, year after year." },
            { title: "Protection from rising rates", body: "Lock in a big share of your energy cost while utility rates climb." },
            { title: "Energy independence", body: "Add a battery to keep essentials running when the grid goes down." },
            { title: "Higher home value", body: "Owned solar is an upgrade that makes your home more efficient and appealing." },
            { title: "Cleaner air", body: "Every kilowatt-hour from your roof avoids fossil-fuel emissions." },
            { title: "Illinois incentives", body: "Illinois Shines REC payments and ComEd rebates reduce your net cost." },
          ]}
        />
        <Process
          title={["Going solar", "in four steps."]}
          steps={[
            { title: "Consult", body: "We review your bills, roof and goals — free." },
            { title: "Design", body: "An engineered system sized to your usage." },
            { title: "Permit", body: "Permits, incentives and interconnection handled." },
            { title: "Install", body: "Professional install, inspection and power-on." },
          ]}
        />
        <section style={{ background: "#ffffff", padding: "96px 0 0" }}>
          <SavingsCalculator compact />
        </section>
        <FAQ items={MYTHS} title={["Solar myths,", "busted."]} background="#eee8e2" id="myths" />
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap">
            <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 32 }}>Keep learning<span style={{ color: "#9f908d" }}>.</span></h2>
            <div className="related">
              {ARTICLES.map((a, i) => (
                <Reveal key={a.slug} delay={i * 0.08}>
                  <Link href={`/resources/${a.slug}`} className="card-soft related-card">
                    <span className="related-title">{a.title}</span>
                    <span className="related-body">{a.readMins} min read</span>
                    <span className="related-arrow" aria-hidden="true">→</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <CTABand title="Curious what solar could do for you?" body="Get a free, engineer-designed proposal." />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
