import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, SplitSection, FeatureGrid, Process, TrustStrip, CTABand } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { CITIES, CITY_BY_SLUG, type City } from "@/content/cities";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const c = CITY_BY_SLUG[city];
  if (!c) return {};
  return pageMetadata({
    title: `Solar Panel Installation in ${c.name}, IL`,
    description: `Engineer-designed solar, battery storage, EV chargers and solar repair in ${c.name}, IL (${c.county}). NABCEP-certified, 15+ years of experience, Illinois Shines participating contractor. Free consultation.`,
    path: `/solar/${c.slug}`,
    image: c.image,
  });
}

function faqsFor(c: City) {
  const isComEd = c.utility === "ComEd";
  return [
    {
      q: `Is solar worth it in ${c.name}?`,
      a: `For most ${c.name} homes with reasonable sun exposure, yes. A typical Chicagoland system produces roughly 1,100–1,300 kWh per kW of panels each year. Your savings depend on usage, roof orientation, shading and your electric rate — we'll model it from your actual bills for free.`,
    },
    {
      q: `Who is the electric utility in ${c.name}?`,
      a: isComEd
        ? `${c.name} is served by ComEd. New ComEd solar customers can qualify for ComEd's distributed generation rebate and receive supply-rate credits for exported energy. We handle the interconnection application for you.`
        : `${c.name} is served by its own municipal electric utility rather than ComEd, so ComEd rebates and net metering rules don't apply. We design and file interconnection paperwork according to the city utility's own rules.`,
    },
    {
      q: `Can I get Illinois Shines incentives in ${c.name}?`,
      a: `Generally, yes. Illinois Shines (the Adjustable Block Program) is available statewide, and 4A Solar is a participating contractor. We'll confirm eligibility and current incentive values for your project.`,
    },
    {
      q: `Do I need a permit for solar in ${c.name}?`,
      a: `Yes. Solar installations require a building/electrical permit from the local authority${c.slug === "chicago" ? " — in Chicago, the Department of Buildings" : ""}. We prepare the complete solar plan set and handle the permit process.`,
    },
    {
      q: `How quickly can you get to ${c.name}?`,
      a: `${c.name} is within our core Chicagoland service area, so consultations, installs and service calls are quick to schedule. Call ${SITE.phone} or book online.`,
    },
  ];
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const c = CITY_BY_SLUG[city];
  if (!c) notFound();
  const faqs = faqsFor(c);
  const nearby = c.nearby.map((n) => CITY_BY_SLUG[n]).filter(Boolean);
  const path = `/solar/${c.slug}`;

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Service Area", path: "/service-area" }, { name: c.name, path }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: "Solar panel installation",
          name: `Solar installation in ${c.name}, IL`,
          provider: { "@type": "Electrician", name: SITE.name, telephone: "+1-773-502-1529", url: SITE.url },
          areaServed: { "@type": "City", name: `${c.name}, IL` },
          url: `${SITE.url}${path}`,
        }}
      />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow={`${c.name}, IL · ${c.county}`}
          title={[`Solar in ${c.name},`, "kept simple."]}
          intro={c.intro}
          image={c.image}
          imageAlt={`Solar installation representative of ${c.name}, IL homes`}
          crumbs={[{ name: "Service Area", href: "/service-area" }, { name: c.name, href: path }]}
          primaryCta={{ label: `Get a free ${c.name} quote`, href: "#contact" }}
        />
        <TrustStrip />
        <SplitSection
          eyebrow={`Solar for ${c.name}`}
          title={["Designed for", `${c.name} homes.`]}
          paragraphs={[
            c.housing,
            `Every ${c.name} system is sized by Sam Syed — a former Motorola Senior Electrical Engineer and NABCEP-certified installer, inspector and instructor — from your actual usage, so you never pay for panels you don't need.`,
          ]}
          bullets={c.local}
          image="/images/photos/installer-sunny-roof.jpg"
          imageAlt="Installer mounting solar panels"
        >
          {c.neighborhoods && (
            <div style={{ marginTop: 26 }}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>Neighborhoods we serve</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {c.neighborhoods.map((n) => <span key={n} className="pill">{n}</span>)}
              </div>
            </div>
          )}
        </SplitSection>
        <FeatureGrid
          eyebrow={`Services in ${c.name}`}
          title={["Everything solar,", "one local team."]}
          columns={4}
          items={[
            { title: "Residential solar", body: `Custom systems for ${c.name} homes, sized to your real usage.` },
            { title: "Battery storage", body: "Backup power for outages and smarter use of your solar." },
            { title: "EV chargers", body: "Level 2 home and workplace charging, solar-ready." },
            { title: "Repair & maintenance", body: "Inspections, cleaning and repairs — any brand, any installer." },
            { title: "Commercial solar", body: `Lower operating costs for ${c.name} businesses.` },
            { title: "Roof repair", body: "Roof work and solar remove-and-reinstall by one crew." },
            { title: "Incentives", body: c.utility === "ComEd" ? "Illinois Shines and ComEd rebates, handled for you." : "Illinois Shines and local utility programs, handled for you." },
            { title: "Financing", body: "Cash, loan and lease options explained clearly." },
          ]}
        />
        <Process
          steps={[
            { title: "Free consultation", body: `We review your bills and roof — at your ${c.name} home or online.` },
            { title: "Engineered design", body: "A right-sized system with clear savings and incentives." },
            { title: "Permits & paperwork", body: `Permits, ${c.utility === "ComEd" ? "ComEd" : "utility"} interconnection and Illinois Shines handled.` },
            { title: "Install & support", body: "Professional install, then monitoring and service for life." },
          ]}
        />
        <section style={{ background: "#ffffff", padding: "96px 0 0" }}>
          <SavingsCalculator compact />
        </section>
        <FAQ items={faqs} title={[`${c.name} solar`, "questions."]} background="#eee8e2" />
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap">
            <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 32 }}>
              Nearby areas we serve<span style={{ color: "#9f908d" }}>.</span>
            </h2>
            <div className="related">
              {nearby.slice(0, 3).map((n, i) => (
                <Reveal key={n.slug} delay={i * 0.08}>
                  <Link href={`/solar/${n.slug}`} className="card-soft related-card">
                    <span className="related-title">Solar in {n.name}</span>
                    <span className="related-body">{n.county}</span>
                    <span className="related-arrow" aria-hidden="true">→</span>
                  </Link>
                </Reveal>
              ))}
            </div>
            <Link href="/service-area" className="virya-btn-ghost" style={{ marginTop: 28 }}>All service areas →</Link>
          </div>
        </section>
        <CTABand title={`Ready to go solar in ${c.name}?`} body="Free, no-pressure consultation with a NABCEP-certified engineer." />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
