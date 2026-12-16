import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { PageHero, SplitSection, StatBand, FeatureGrid, CTABand, TrustStrip } from "@/components/page/blocks";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { REVIEWS } from "@/content/reviews";
import { CREDENTIAL_LINKS } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About 4A Solar & Founder Sam Syed — NABCEP-Certified Engineer",
  description:
    "Meet Sam Syed: former Motorola Senior Electrical Engineer, NABCEP-certified installer, inspector and instructor with 15+ years of solar experience, 100+ systems installed and 200+ professionals trained.",
  path: "/about",
  image: "/images/stock/chicago-skyline.jpg",
});


const CREDENTIALS = [
  "NABCEP Certified PV Installation Professional",
  "NABCEP Certified PV Technical Sales",
  "NABCEP Certified PV System Inspector",
  "ETA Certified PV Installer",
  "NEC Code for Photovoltaics — NFPA Certificate",
  "OSHA Certified",
  "Solar Heating (Hot Water) — NST Certificate",
  "Wind Site Assessor — MREA Certificate",
  "Wind Systems — MREA Certificate",
  "Lightning Protection Systems Installation — Harger Certificate",
  "LEED O&M Rating System Certificate",
  "B.S. Electronics & Communications Engineering",
];

const EXPERTISE = [
  "Photovoltaic (solar electric) systems designer, engineer, inventor and installer",
  "Off-grid, battery-based solar electric systems designer, builder and installer",
  "Solar electric systems consultant",
];

const BADGES = [
  { src: "/images/nabcep-installation.png", alt: "NABCEP Board Certified PV Installation Professional — verify on Credly", w: 140, h: 140, show: 64, href: CREDENTIAL_LINKS.installation },
  { src: "/images/nabcep-inspector.png", alt: "NABCEP Board Certified PV System Inspector — verify on Credly", w: 140, h: 140, show: 64, href: CREDENTIAL_LINKS.inspector },
  { src: "/images/nabcep-logo.jpg", alt: "North American Board of Certified Energy Practitioners — nabcep.org", w: 300, h: 114, show: 120, href: CREDENTIAL_LINKS.nabcep },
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
          image: "https://4asolar.com/images/sam-syed.jpg",
          knowsAbout: ["Photovoltaics", "Off-grid battery systems", "Energy storage", "Electrical engineering", "Solar education"],
          hasCredential: [
            { "@type": "EducationalOccupationalCredential", name: "NABCEP Certified PV Installation Professional", url: CREDENTIAL_LINKS.installation, recognizedBy: { "@type": "Organization", name: "NABCEP", url: CREDENTIAL_LINKS.nabcep } },
            { "@type": "EducationalOccupationalCredential", name: "NABCEP Certified PV System Inspector", url: CREDENTIAL_LINKS.inspector, recognizedBy: { "@type": "Organization", name: "NABCEP", url: CREDENTIAL_LINKS.nabcep } },
            ...CREDENTIALS.slice(1, 2).concat(CREDENTIALS.slice(3)).map((name) => ({ "@type": "EducationalOccupationalCredential", name })),
          ],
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
            "With a vision to make clean energy accessible to everyone in Illinois, we provide tailored solutions that help individuals and businesses reduce their electricity bills and achieve energy independence. We also provide complete consultation services and solar designs — including solar plan sets for permitting.",
          ]}
          bullets={["Attention to detail", "Quality workmanship", "Dedication to customer satisfaction"]}
          image="/images/photos/installer-sunny-roof.jpg"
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
              <div className="founder-photo">
                <Image
                  src="/images/sam-syed.jpg"
                  alt="Sam Syed, founder of 4A Solar, on a lift beside a commercial solar array he installed"
                  fill
                  sizes="(max-width: 900px) 92vw, 640px"
                  quality={90}
                  style={{ objectFit: "contain" }}
                  priority
                />
              </div>
              <div className="founder-body">
                <p style={{ fontSize: 26, color: "#1f1e1e" }}>Muqheet &ldquo;Sam&rdquo; Syed</p>
                <p style={{ fontSize: 15, color: "#9f908d", marginTop: 4 }}>Engineer and solar energy professional · Founder</p>
                <div className="founder-badges">
                  {BADGES.map((b) => (
                    <a key={b.src} href={b.href} target="_blank" rel="noopener noreferrer" aria-label={`${b.alt} (opens in a new tab)`}>
                      <Image src={b.src} alt={b.alt} width={b.w} height={b.h} style={{ width: b.show, height: "auto" }} />
                    </a>
                  ))}
                </div>
              </div>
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
                  hardware. He has run two successful, highly respected solar companies in San Diego, California, and now brings that knowledge
                  and experience home to Illinois.
                </p>
                <p className="lead" style={{ marginTop: 18 }}>
                  Sam is NABCEP certified in installation, inspection and technical sales — a rare combination. He also holds ETA, NFPA,
                  OSHA, Harger lightning protection and LEED O&M certificates, and has taught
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

          <div className="wrap founder-lists">
            <Reveal className="founder-box">
              <h3>Certifications</h3>
              <ul className="founder-creds is-two">
                {CREDENTIALS.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </Reveal>
            <Reveal delay={0.08} className="founder-box">
              <h3>Expertise</h3>
              <ul className="founder-creds">
                {EXPERTISE.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </Reveal>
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
        .founder { display: grid; grid-template-columns: 0.85fr 1.25fr; gap: 64px; align-items: start; }
        .founder-card { background: #eee8e2; border-radius: 28px; overflow: hidden; position: sticky; top: 110px; }
        .founder-photo { position: relative; aspect-ratio: 2000 / 1676; background: #d9d2cb; }
        .founder-body { padding: 30px 36px 36px; }
        .founder-badges { display: flex; gap: 10px; align-items: center; margin: 22px 0 6px; flex-wrap: wrap; }
        .founder-badges a { display: block; border-radius: 10px; transition: transform .25s var(--ease-out), box-shadow .25s ease; }
        .founder-badges a:hover { transform: translateY(-3px); box-shadow: 0 14px 28px -16px rgba(15,20,30,0.45); }
        .founder-badges a:focus-visible { outline: 2px solid #ff5938; outline-offset: 3px; }
        .founder-badges img { background: #fff; border-radius: 10px; padding: 6px; display: block; }
        .founder-lists { display: grid; grid-template-columns: 1.7fr 1fr; gap: 20px; margin-top: 64px; }
        .founder-box { background: #f8f5f2; border-radius: 24px; padding: clamp(24px, 3vw, 40px); }
        .founder-box h3 { font-size: clamp(24px, 2vw, 30px); font-weight: 400; letter-spacing: -0.02em; color: #1f1e1e; margin-bottom: 20px; }
        .founder-creds { display: grid; gap: 12px 32px; align-content: start; }
        .founder-creds.is-two { display: block; columns: 2; column-gap: 32px; } .founder-creds.is-two li { break-inside: avoid; margin-bottom: 12px; }
        @media (max-width: 900px) { .founder-lists { grid-template-columns: 1fr; margin-top: 40px; } }
        @media (max-width: 560px) { .founder-creds.is-two { columns: 1; } }
        .founder-creds li { font-size: 16px; line-height: 1.45; color: #3d3a39; padding-left: 20px; position: relative; }
        .founder-creds li::before { content: ""; position: absolute; left: 0; top: 8px; width: 6px; height: 6px; border-radius: 50%; background: #FF5938; }
        .timeline { display: grid; gap: 0; }
        .timeline-item { display: grid; grid-template-columns: 180px 1fr; gap: 32px; padding: 26px 0; border-top: 1px solid rgba(255,255,255,0.12); }
        .timeline-year { color: #FF5938; font-size: 15px; letter-spacing: 0.04em; padding-top: 4px; }
        .about-quotes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        @media (max-width: 900px) { .founder-card { position: static; } .founder-body { padding: 24px; } .founder, .about-quotes { grid-template-columns: 1fr; gap: 32px; } .timeline-item { grid-template-columns: 1fr; gap: 8px; } }
      `}</style>
    </>
  );
}
