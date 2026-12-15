import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { PageHero, SplitSection, StatBand, FeatureGrid, CTABand, TrustStrip } from "@/components/page/blocks";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { REVIEWS } from "@/content/reviews";

export const metadata = pageMetadata({
  title: "About 4A Solar & Founder Sam Syed — NABCEP-Certified Engineer",
  description:
    "Meet Sam Syed: former Motorola Senior Electrical Engineer, NABCEP-certified installer, inspector and instructor with 15+ years of solar experience, 100+ systems installed and 200+ professionals trained.",
  path: "/about",
  image: "/images/stock/chicago-skyline.jpg",
});

const TIMELINE = [
  { year: "2000–2010", title: "Senior Electrical Engineer, Motorola", body: "A decade designing secure cryptographic hardware in Schaumburg, IL — supervising engineering teams in Malaysia and manufacturing teams in Mexico." },
  { year: "2010", title: "Founded a solar company in San Diego", body: "Designing, engineering and installing residential, commercial, off-grid and battery-based solar systems — and solar water pumping." },
  { year: "2012–2018", title: "Adjunct Faculty of Photovoltaics", body: "Taught PV system sizing, design, installation, testing and commissioning at Cuyamaca College and MiraCosta College." },
  { year: "2012–present", title: "Volunteer installer, GRID Alternatives", body: "Free technical and installation services helping low-income families own solar." },
  { year: "2015–present", title: "Education Committee, Solar Power International", body: "Developing training material and reviewing abstracts for the national solar conference." },
  { year: "Today", title: "4A Solar, Chicago", body: "Bringing 15+ years of engineering-first solar to Chicagoland, Wisconsin, Indiana and Michigan." },
];

const CREDENTIALS = [
  "NABCEP Certified PV Installation Professional",
  "NABCEP Certified PV System Inspector",
  "NABCEP Certified PV Technical Sales",
  "ETA Certified PV Installer",
  "OSHA Certified",
  "NEC Code for Photovoltaics — NFPA Certificate",
  "Solar Heating (Hot Water) — NST Certificate",
  "Wind Site Assessor & Wind Systems — MREA",
  "Lightning Protection Systems Installation — Harger",
  "B.S. Electronics & Communications Engineering",
];

export default function AboutPage() {
  const quotes = REVIEWS.filter((r) => ["William Bliss", "Charlie Johnson", "Daniel Scire"].includes(r.name));
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About Us", path: "/about" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Muqheet \"Sam\" Syed",
          jobTitle: "Founder, 4A Solar",
          worksFor: { "@type": "Organization", name: "4A Solar" },
          alumniOf: "Osmania University",
          knowsAbout: ["Photovoltaics", "Energy storage", "Electrical engineering", "Solar education"],
        }}
      />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="About us"
          title={["At 4A Solar, we like", "to keep things simple."]}
          intro="An engineer-led team that evaluates, designs, installs and maintains solar PV and energy storage systems — each one engineered for its site to maximize efficiency and savings."
          image="/images/stock/chicago-skyline.jpg"
          imageAlt="Chicago skyline at dusk"
          crumbs={[{ name: "About Us", href: "/about" }]}
        />
        <TrustStrip />

        <SplitSection
          eyebrow="Our mission"
          title={["Clean energy that's", "accessible to everyone."]}
          paragraphs={[
            "With a team of experienced professionals, we specialize in evaluating, designing, installing and maintaining cutting-edge solar PV and energy storage systems tailored to the unique needs of our customers. Our solutions are engineered for each individual site to maximize efficiency and savings while contributing to a cleaner planet.",
            "With a vision to make clean energy accessible to everyone, we provide tailored solutions that help individuals and businesses reduce their electricity bills and achieve energy independence. We also provide complete consultation services and solar designs — including solar plan sets for permitting.",
          ]}
          bullets={["Attention to detail", "Quality workmanship", "Dedication to customer satisfaction"]}
          image="/images/stock/installer-roof.jpg"
          imageAlt="4A Solar installer on a roof"
        />

        <StatBand
          stats={[
            { v: "15+", l: "Years of solar experience" },
            { v: "100+", l: "Solar PV systems installed" },
            { v: "200+", l: "Solar professionals trained" },
            { v: "100%", l: "Five-star customer satisfaction" },
          ]}
        />

        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap founder">
            <Reveal className="founder-card">
              <div className="founder-mono" aria-hidden="true">SS</div>
              <p style={{ fontSize: 26, color: "#1f1e1e", marginTop: 22 }}>Muqheet &ldquo;Sam&rdquo; Syed</p>
              <p style={{ fontSize: 15, color: "#9f908d", marginTop: 4 }}>Founder · Electrical Engineer · NABCEP Instructor</p>
              <div className="founder-badges">
                <Image src="/images/nabcep-installation.png" alt="NABCEP PV Installation Professional" width={140} height={140} style={{ width: 64, height: "auto" }} />
                <Image src="/images/nabcep-inspector.png" alt="NABCEP PV System Inspector" width={140} height={140} style={{ width: 64, height: "auto" }} />
                <Image src="/images/nabcep-logo.jpg" alt="NABCEP" width={300} height={114} style={{ width: 120, height: "auto" }} />
              </div>
              <ul className="founder-creds">
                {CREDENTIALS.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </Reveal>
            <div>
              <p className="eyebrow" style={{ marginBottom: 16 }}>Meet the founder</p>
              <SplitHeading
                className="h-section"
                lines={[
                  <span key="a" style={{ color: "#1f1e1e" }}>An engineer first.</span>,
                  <span key="b" style={{ color: "#9f908d" }}>A teacher always.</span>,
                ]}
              />
              <Reveal delay={0.1}>
                <p className="lead" style={{ marginTop: 20 }}>
                  Sam Syed brings fifteen years of solar electric and advanced energy storage design and installation experience.
                  Before solar, he spent a decade as a Senior Electrical Engineer at Motorola designing secure cryptographic
                  hardware. He has run highly respected solar companies in San Diego, California, and now brings that knowledge
                  and experience home to Illinois.
                </p>
                <p className="lead" style={{ marginTop: 18 }}>
                  Sam is NABCEP certified in installation, inspection and technical sales — a rare combination — and has taught
                  solar PV courses at community colleges in Southern California. He has trained 200+ solar professionals and
                  volunteers with GRID Alternatives, bringing solar to low-income families.
                </p>
                <p className="lead" style={{ marginTop: 18 }}>
                  That background is why every 4A Solar system is sized on engineering math — the right size for your actual
                  needs, no pressure, no guesswork.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section" style={{ background: "#1f1e1e" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Our story</p>
            <h2 className="h-section" style={{ color: "#fff", marginBottom: 48 }}>From Motorola to Midwest solar.</h2>
            <ol className="timeline">
              {TIMELINE.map((t, i) => (
                <Reveal as="li" key={t.title} delay={i * 0.06} className="timeline-item">
                  <span className="timeline-year">{t.year}</span>
                  <div>
                    <h3 style={{ fontSize: 22, fontWeight: 400, color: "#fff" }}>{t.title}</h3>
                    <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.6, marginTop: 6 }}>{t.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <FeatureGrid
          eyebrow="What we stand for"
          title={["Ethical sales. Quality installs.", "Integrity, always."]}
          items={[
            { title: "Engineering over upselling", body: "Systems are sized from your real usage and roof — never to hit a quota." },
            { title: "Straight answers", body: "Clear explanations so you can make a well-informed decision and get a fair price." },
            { title: "We're here after install", body: "Monitoring, maintenance and repairs from the same team that designed your system." },
          ]}
        />

        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap">
            <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 36 }}>
              In their words<span style={{ color: "#9f908d" }}>.</span>
            </h2>
            <div className="about-quotes">
              {quotes.map((q, i) => (
                <Reveal key={q.name} delay={i * 0.08} className="card-soft" >
                  <figure style={{ padding: 30 }}>
                    <blockquote style={{ fontSize: 16.5, lineHeight: 1.65, color: "#3d3a39" }}>&ldquo;{q.quote}&rdquo;</blockquote>
                    <figcaption style={{ marginTop: 20 }}>
                      <span style={{ display: "block", color: "#1f1e1e" }}>{q.name}</span>
                      <span style={{ fontSize: 14, color: "#9f908d" }}>{q.title}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
            <Link href="/testimonials" className="virya-btn-ghost" style={{ marginTop: 28 }}>Read all testimonials →</Link>
          </div>
        </section>

        <CTABand title="Let's keep your solar simple." body="Talk with Sam about your home, business or organization." />
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .founder { display: grid; grid-template-columns: 0.9fr 1.2fr; gap: 72px; align-items: start; }
        .founder-card { background: #eee8e2; border-radius: 28px; padding: 36px; }
        .founder-mono { width: 96px; height: 96px; border-radius: 50%; display: grid; place-items: center; font-size: 34px; letter-spacing: 0.04em; color: #fff; background: linear-gradient(135deg, #FF5938, #08426E); }
        .founder-badges { display: flex; gap: 10px; align-items: center; margin: 24px 0; flex-wrap: wrap; }
        .founder-badges img { background: #fff; border-radius: 10px; padding: 6px; }
        .founder-creds { display: grid; gap: 8px; }
        .founder-creds li { font-size: 14.5px; color: #3d3a39; padding-left: 18px; position: relative; }
        .founder-creds li::before { content: ""; position: absolute; left: 0; top: 9px; width: 6px; height: 6px; border-radius: 50%; background: #FF5938; }
        .timeline { display: grid; gap: 0; }
        .timeline-item { display: grid; grid-template-columns: 180px 1fr; gap: 32px; padding: 26px 0; border-top: 1px solid rgba(255,255,255,0.12); }
        .timeline-year { color: #FF5938; font-size: 15px; letter-spacing: 0.04em; padding-top: 4px; }
        .about-quotes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        @media (max-width: 900px) { .founder, .about-quotes { grid-template-columns: 1fr; gap: 32px; } .timeline-item { grid-template-columns: 1fr; gap: 8px; } }
      `}</style>
    </>
  );
}
