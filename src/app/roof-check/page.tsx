import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RoofCheck } from "@/components/RoofCheck";
import { FAQ } from "@/components/page/FAQ";
import { FeatureGrid, CTABand } from "@/components/page/blocks";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Is My Roof Good for Solar? Free Roof Solar Potential Check",
  description: "Enter your address to see your roof's solar potential, recommended system size, panel count and estimated savings — free, in seconds. Chicagoland homes and businesses.",
  path: "/roof-check",
  image: "/images/photos/aerial-home-pool.jpg",
});

const FAQS = [
  { q: "How accurate is the roof check?", a: "It's a quick estimate. Where satellite roof data is available, it uses your actual roof area, pitch and sun exposure; otherwise it uses sunlight data for your location. Your free engineer-reviewed report confirms shading, roof condition and the exact layout." },
  { q: "What makes a roof good for solar?", a: "South-, west- or east-facing roof planes with little shade, enough open area for panels, and a roof with at least 10–15 years of life left. Flat roofs work well too with tilt racking." },
  { q: "My roof is old. Can I still go solar?", a: "Yes — our team handles roof work too. If your roof is near the end of its life, we'll recommend replacing it first or coordinate the timing, so you don't pay to remove panels later." },
  { q: "What if my roof is shaded?", a: "Partial shade can often be managed with microinverters or optimizers and smart panel placement. In some cases a ground mount or a smaller, well-placed system is the better choice." },
];

export default function RoofCheckPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Roof Check", path: "/roof-check" }])} />
      <SiteHeader />
      <main id="main">
        <section style={{ padding: "calc(var(--topbar-h) + 150px) 0 100px", background: "radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%)" }}>
          <div className="wrap" style={{ maxWidth: 1000 }}>
            <p className="eyebrow" style={{ marginBottom: 16 }}>Free roof check</p>
            <h1 className="h-display" style={{ color: "#1f1e1e" }}>
              Is my roof a good fit<br /><span style={{ color: "#9f908d" }}>for solar?</span>
            </h1>
            <p className="lead" style={{ marginTop: 20, maxWidth: 620 }}>
              Type your address to see your roof&apos;s solar potential, the system size you&apos;d need and what it could save — in seconds.
            </p>
            <div style={{ marginTop: 40 }}>
              <RoofCheck />
            </div>
          </div>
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
        <FAQ items={FAQS} title={["Roof check", "questions."]} />
        <CTABand title="Want an engineer to look at it?" body="Book a free consultation and we'll review your roof, bills and incentives." />
      </main>
      <SiteFooter />
    </>
  );
}
