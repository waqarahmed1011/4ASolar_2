import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { ProjectGallery } from "@/components/ProjectGallery";
import { PageHero, StatBand, CTABand } from "@/components/page/blocks";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Solar Projects & Case Studies",
  description: "Residential, commercial, off-grid and utility-scale solar projects designed and installed by 4A Solar founder Sam Syed — with the challenge, solution and result for each.",
  path: "/projects",
  image: "/images/photos/aerial-home-pool.jpg",
});

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Projects"
          title={["Real projects.", "Real results."]}
          intro="From single-family homes to an international solar power plant, here's how our engineering-first approach plays out in the field."
          image="/images/photos/aerial-home-pool.jpg"
          imageAlt="Aerial view of a large solar array"
          crumbs={[{ name: "Projects", href: "/projects" }]}
        />
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap">
            <ProjectGallery />
          </div>
        </section>
        <StatBand stats={[{ v: "100+", l: "Solar PV systems installed" }, { v: "200+", l: "Solar professionals trained" }, { v: "15+", l: "Years of solar experience" }, { v: "100%", l: "Five-star customer satisfaction" }]} />
        <section style={{ background: "#ffffff", paddingTop: 96 }}>
          <CTABand title="Your project could be next." body="Tell us about your home or business — we'll design the right system." />
        </section>
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
