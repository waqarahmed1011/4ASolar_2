import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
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
