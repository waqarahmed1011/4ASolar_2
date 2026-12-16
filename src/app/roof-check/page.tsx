import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SolarCalculator } from "@/components/calculator/SolarCalculator";
import { FAQ } from "@/components/page/FAQ";
import { FeatureGrid, CTABand } from "@/components/page/blocks";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { ROOF_CHECK_FAQS } from "@/content/pageFaqs";

export const metadata = pageMetadata({
  title: "Solar Calculator: See Your Roof in 3D",
  description: "See your roof in 3D with solar panels on it, plus system size, typical costs, payment options and 25-year savings. Free solar calculator for Chicago and surrounding areas.",
  path: "/roof-check",
  image: "/images/photos/aerial-home-pool.jpg",
});

export default function RoofCheckPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(ROOF_CHECK_FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Roof Check", path: "/roof-check" }])} />
      <SiteHeader />
      <main id="main">
        <section className="rk">
          <div className="wrap">
            <div className="rk-head">
              <h1 className="h-display" style={{ color: "#1f1e1e" }}>
                See your roof <span style={{ color: "#9f908d" }}>with solar on it.</span>
              </h1>
              <p className="lead" style={{ marginTop: 18 }}>
                Answer a few questions to see your panels in 3D, what they could cost and what you could save.
              </p>
            </div>
            <SolarCalculator />
          </div>
          <style>{`
            .rk { padding: calc(var(--topbar-h) + 128px) 0 100px; background: radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%); }
            .rk-head { max-width: 860px; margin: 0 auto 40px; text-align: center; } .rk-head .lead { max-width: 620px; margin-left: auto; margin-right: auto; }
            .rk:has(.er) .rk-head { display: none; }
            .rk:has(.er) { padding-bottom: 28px; } .rk + .section { padding-top: clamp(44px, 5vw, 72px); }
            @media (max-width: 640px) { .rk { padding: calc(var(--topbar-h) + 92px) 0 72px; } .rk-head { margin-bottom: 28px; } }
          `}</style>
        </section>
        <FeatureGrid
          eyebrow="What we look at"
          title={["The four things", "that matter most."]}
          columns={4}
          items={[
            { title: "Sun exposure", body: "Annual sunshine hours and orientation of each roof plane." },
            { title: "Usable area", body: "How many panels fit after vents, chimneys and setbacks." },
            { title: "Shading", body: "Trees and nearby buildings across every season." },
            { title: "Roof condition", body: "Age and material — and whether roof work should come first." },
          ]}
        />
        <FAQ items={ROOF_CHECK_FAQS} title={["Roof check", "questions."]} />
        <CTABand title="Want an engineer to look at it?" body="Book a free consultation and we'll review your roof, bills and incentives." />
      </main>
      <SiteFooter />
    </>
  );
}
