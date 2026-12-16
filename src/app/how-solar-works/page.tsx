import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, RelatedLinks, CTABand } from "@/components/page/blocks";
import { HowSolarWorks } from "@/components/solar/HowSolarWorks";
import { BusinessEnergy } from "@/components/solar/BusinessEnergy";
import { SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { HOW_SOLAR_WORKS_FAQS } from "@/content/pageFaqs";

export const metadata = pageMetadata({
  title: "How Solar Works — Interactive Step-by-Step Guide",
  description:
    "Click through how a home solar system works: panels, inverter, main panel, battery, net metering and outages, plus a 24-hour simulation. Explained by a NABCEP-certified engineer.",
  path: "/how-solar-works",
  image: "/images/photos/gable-roof-solar.jpg",
});

export default function HowSolarWorksPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(HOW_SOLAR_WORKS_FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }, { name: "How Solar Works", path: "/how-solar-works" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="How solar works"
          title={["From sunlight to socket,", "one step at a time."]}
          intro="Click through each part of a home solar system, play a full day, then see how the same pieces cut costs for a business."
          image="/images/photos/gable-roof-solar.jpg"
          imageAlt="Home with rooftop solar panels"
          crumbs={[{ name: "Resources", href: "/resources" }, { name: "How Solar Works", href: "/how-solar-works" }]}
        />
        <section id="home" className="section" style={{ background: "#eee8e2", scrollMarginTop: 60 }} aria-label="How solar works for a home">
          <div className="wrap wrap-wide">
            <HowSolarWorks />
          </div>
        </section>
        <section id="business" className="section" style={{ background: "#ffffff", scrollMarginTop: 20 }} aria-label="How solar works for a business">
          <div className="wrap">
            <div style={{ maxWidth: 760, marginBottom: 36 }}>
              <p className="eyebrow" style={{ marginBottom: 16 }}>For businesses &amp; non-profits</p>
              <SplitHeading
                className="h-section"
                lines={[
                  <span key="a" style={{ color: "#1f1e1e" }}>Solar, storage and EV charging</span>,
                  <span key="b" style={{ color: "#9f908d" }}>for a commercial building.</span>,
                ]}
              />
              <p className="lead" style={{ marginTop: 18 }}>
                Commercial customers pay for energy and for their highest spike in demand. Pick a building type, size the array,
                add battery peak shaving and EV chargers, then play the day.
              </p>
            </div>
          </div>
          <div className="wrap wrap-wide">
            <BusinessEnergy id="be-hsw" />
          </div>
        </section>
        <FAQ title={["Solar questions,", "answered simply."]} items={HOW_SOLAR_WORKS_FAQS} />
        <RelatedLinks
          title="Keep learning"
          links={[
            { label: "About Solar", href: "/about-solar", body: "Benefits, batteries and common myths." },
            { label: "Solar & the climate", href: "/sustainability", body: "How much carbon your system keeps out of the air." },
            { label: "Check your roof", href: "/roof-check", body: "See what solar could produce on your home." },
          ]}
        />
        <section style={{ background: "#ffffff", paddingTop: 96 }}>
          <CTABand title="Want to see it on your own roof?" body="A NABCEP-certified engineer will design your system for free, no pressure." />
        </section>
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
