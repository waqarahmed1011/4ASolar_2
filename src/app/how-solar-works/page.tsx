import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, RelatedLinks, CTABand } from "@/components/page/blocks";
import { HowSolarWorks } from "@/components/solar/HowSolarWorks";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How Solar Works — Interactive Step-by-Step Guide",
  description:
    "Click through how a home solar system works: panels, inverter, main panel, battery, net metering and outages, plus a 24-hour simulation. Explained by a NABCEP-certified engineer.",
  path: "/how-solar-works",
  image: "/images/photos/gable-roof-solar.jpg",
});

const FAQS = [
  { q: "How do solar panels make electricity?", a: "Silicon solar cells absorb sunlight, which frees electrons. The cell's built-in electric field pushes those electrons in one direction, creating direct current (DC) electricity. An inverter then converts it to the alternating current (AC) your home uses." },
  { q: "Do solar panels work at night or on cloudy days?", a: "Panels produce nothing at night and less on heavy overcast days. At night your home runs on a battery (if you have one) and the grid. Over a year, sunny-day production and net-metering credits balance that out." },
  { q: "Will my solar panels work during a power outage?", a: "Not on their own. Grid-tied inverters shut off when the grid goes down so they can't send power onto lines crews are repairing (anti-islanding). With a battery and backup gateway, your home disconnects from the grid and keeps essential circuits running." },
  { q: "What's the difference between a string inverter and microinverters?", a: "A string inverter is one box on the wall that converts power for a series of panels: cost-effective for open, unshaded roofs. Microinverters sit under each panel, so shade on one doesn't reduce the others, and you get panel-level monitoring." },
  { q: "What happens to the extra power my panels make?", a: "It charges your battery first if you have one, then flows to the ComEd grid through a bi-directional meter. Exported energy earns bill credits through net metering." },
  { q: "How much electricity does solar produce in Chicago?", a: "A typical Chicagoland system produces roughly 1,100–1,300 kWh per year for every kilowatt of panels, so an 8 kW system makes about 9,000–10,000 kWh a year." },
];

export default function HowSolarWorksPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }, { name: "How Solar Works", path: "/how-solar-works" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="How solar works"
          title={["From sunlight to socket,", "one step at a time."]}
          intro="Click through each part of a home solar system, or play a full day and watch power move between your panels, battery, home and the grid."
          image="/images/photos/gable-roof-solar.jpg"
          imageAlt="Home with rooftop solar panels"
          crumbs={[{ name: "Resources", href: "/resources" }, { name: "How Solar Works", href: "/how-solar-works" }]}
        />
        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <HowSolarWorks />
          </div>
        </section>
        <FAQ title={["Solar questions,", "answered simply."]} items={FAQS} />
        <RelatedLinks
          title="Keep learning"
          links={[
            { label: "About Solar", href: "/about-solar", body: "Benefits, batteries and common myths." },
            { label: "Solar & the climate", href: "/sustainability", body: "How much carbon your system keeps out of the air." },
            { label: "Check your roof", href: "/roof-check", body: "See what solar could produce on your home." },
          ]}
        />
        <CTABand title="Want to see it on your own roof?" body="A NABCEP-certified engineer will design your system for free, no pressure." />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
