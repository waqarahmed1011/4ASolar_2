import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { BusinessEnergy } from "@/components/solar/BusinessEnergy";
import { SplitHeading } from "@/components/motion/Reveal";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, SplitSection, FeatureGrid, Process, TrustStrip, StatBand, RelatedLinks, CTABand } from "@/components/page/blocks";
import { JsonLd, faqJsonLd, serviceJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { SERVICE_SUMMARIES, type ServicePageData } from "@/content/services";

export function ServicePage({ data }: { data: ServicePageData }) {
  const path = `/${data.slug}`;
  return (
    <>
      <JsonLd data={serviceJsonLd(data.navLabel, data.metaDescription, path)} />
      <JsonLd data={faqJsonLd(data.faqs)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: data.navLabel, path }])} />
      <SiteHeader />
      <main id="main">
        <PageHero {...data.hero} crumbs={[{ name: data.navLabel, href: path }]} />
        <TrustStrip />
        <SplitSection {...data.intro} />
        <FeatureGrid {...data.features} />
        <Process steps={data.process} />
        {data.secondary && <SplitSection {...data.secondary} reverse background="#ffffff" />}
        {data.stats && <StatBand stats={data.stats} />}
        {data.business && (
          <section className="section" style={{ background: "#eee8e2" }} aria-label="How solar pays off for a business">
            <div className="wrap">
              <div style={{ maxWidth: 760, marginBottom: 36 }}>
                <p className="eyebrow" style={{ marginBottom: 16 }}>See it work</p>
                <SplitHeading
                  className="h-section"
                  lines={[
                    <span key="a" style={{ color: "#1f1e1e" }}>How solar pays off</span>,
                    <span key="b" style={{ color: "#9f908d" }}>for a business.</span>,
                  ]}
                />
                <p className="lead" style={{ marginTop: 18 }}>
                  Businesses pay for the energy they use and for their highest spike in demand. Pick a building, size the array,
                  add a battery and EV chargers, and watch both costs come down.
                </p>
              </div>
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
          <CTABand {...data.cta} />
        </section>
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
