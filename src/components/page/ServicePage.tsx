import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { BusinessEnergy } from "@/components/solar/BusinessEnergy";
import { HowSolarWorks } from "@/components/solar/HowSolarWorks";
import { SplitHeading } from "@/components/motion/Reveal";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, SplitSection, FeatureGrid, Process, TrustStrip, StatBand, RelatedLinks, CTABand } from "@/components/page/blocks";
import { JsonLd, faqJsonLd, serviceJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import type { FormKey } from "@/content/forms";
import { SERVICE_SUMMARIES, type ServicePageData } from "@/content/services";

const FORM_CTA: Record<FormKey, string> = {
  quote: "Get a Free Quote",
  service: "Request Service",
  ev: "Get a Charger Estimate",
  removal: "Request a Quote",
  referral: "Make a Referral",
};

export function ServicePage({ data }: { data: ServicePageData }) {
  const path = `/${data.slug}`;
  const form = data.form ?? "quote";
  const cta = { label: FORM_CTA[form], href: "#contact" };
  const who = data.business === "community" ? "a non-profit" : "a business";
  return (
    <>
      <JsonLd data={serviceJsonLd(data.navLabel, data.metaDescription, path)} />
      <JsonLd data={faqJsonLd(data.faqs)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: data.navLabel, path }])} />
      <SiteHeader />
      <main id="main">
        <PageHero {...data.hero} crumbs={[{ name: "Services", href: "/services" }, { name: data.navLabel, href: path }]} primaryCta={cta} />
        <TrustStrip />
        <SplitSection {...data.intro} />
        <FeatureGrid {...data.features} />
        <Process steps={data.process} />
        {data.secondary && <SplitSection {...data.secondary} reverse background="#ffffff" />}
        {data.stats && <StatBand stats={data.stats} />}
        {data.home && (
          <section className="section" style={{ background: "#eee8e2" }} aria-label="How solar powers your home">
            <div className="wrap">
              <div style={{ maxWidth: 760, marginBottom: 36 }}>
                <p className="eyebrow" style={{ marginBottom: 16 }}>See it work</p>
                <SplitHeading
                  className="h-section"
                  lines={[
                    <span key="a" style={{ color: "#1f1e1e" }}>How solar runs</span>,
                    <span key="b" style={{ color: "#9f908d" }}>a Chicagoland home.</span>,
                  ]}
                />
                <p className="lead" style={{ marginTop: 18 }}>
                  Follow the power from your roof to your outlets, battery, car and the ComEd grid, or play a full day and see what it makes.
                </p>
              </div>
            </div>
            <div className="wrap wrap-wide">
              <HowSolarWorks id={`hsw-${data.slug}`} />
            </div>
          </section>
        )}
        {data.business && (
          <section className="section" style={{ background: "#eee8e2" }} aria-label={`How solar pays off for ${who}`}>
            <div className="wrap">
              <div style={{ maxWidth: 760, marginBottom: 36 }}>
                <p className="eyebrow" style={{ marginBottom: 16 }}>See it work</p>
                <SplitHeading
                  className="h-section"
                  lines={[
                    <span key="a" style={{ color: "#1f1e1e" }}>How solar pays off</span>,
                    <span key="b" style={{ color: "#9f908d" }}>for {who}.</span>,
                  ]}
                />
                <p className="lead" style={{ marginTop: 18 }}>
                  {data.business === "community"
                    ? "Many larger non-profit buildings pay for the energy they use and for their highest spike in demand, often during evening programs. Size the array, add a battery and EV chargers, and watch both costs come down."
                    : "Businesses pay for the energy they use and for their highest spike in demand. Pick a building, size the array, add a battery and EV chargers, and watch both costs come down."}
                </p>
              </div>
            </div>
            <div className="wrap wrap-wide">
              <BusinessEnergy id={`be-${data.slug}`} defaultKind={data.business} />
            </div>
          </section>
        )}
        {data.calculator && (
          <section style={{ background: "#ffffff", padding: "96px 0 0" }}>
            <SavingsCalculator compact />
          </section>
        )}
        <FAQ items={data.faqs} />
        <RelatedLinks links={data.related.map((r) => SERVICE_SUMMARIES[r]).filter(Boolean)} />
        <section style={{ background: "#ffffff", paddingTop: 96 }}>
          <CTABand {...data.cta} cta={cta} />
        </section>
        <ContactSection form={form} />
      </main>
      <SiteFooter />
    </>
  );
}
