import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CareersForm } from "@/components/CareersForm";
import { PageHero, FeatureGrid } from "@/components/page/blocks";
import { FAQ } from "@/components/page/FAQ";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, faqJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Solar Jobs & Careers in Chicago — Second Chance Hiring Welcome",
  description:
    "Join 4A Solar. Paid, hands-on solar installer training in Chicagoland — including Second Chance positions for returning citizens. Learn from a NABCEP instructor who has trained 200+ solar professionals.",
  path: "/careers",
  image: "/images/photos/crew-three-installers.jpg",
});

interface Job {
  id: string;
  title: string;
  type: string;
  badge?: string;
  summary: string;
  duties: string[];
  requirements: string[];
}

const JOBS: Job[] = [
  {
    id: "second-chance-installer",
    title: "Solar Installer Trainee — Second Chance Program",
    type: "Full-time · Paid training · Chicagoland",
    badge: "Returning citizens encouraged to apply",
    summary:
      "A paid, entry-level path into the solar industry for people returning home from incarceration or with a criminal record. No experience needed — we'll train you on the job, side by side with a NABCEP-certified instructor.",
    duties: [
      "Help install solar panels, racking and wiring on homes and businesses",
      "Learn electrical basics, solar system design and safety practices",
      "Load, move and organize equipment and materials on job sites",
      "Work as part of a crew and follow safety procedures every day",
    ],
    requirements: [
      "18 or older and ready to learn a skilled trade",
      "Comfortable working outdoors, at heights and lifting up to 50 lbs",
      "Reliable and on time — transportation help may be discussed",
      "A conviction history does not disqualify you. We review every applicant individually",
      "Graduates or participants of the Illinois Returning Residents Clean Jobs Training Program are especially welcome",
    ],
  },
  {
    id: "solar-installer",
    title: "Solar PV Installer",
    type: "Full-time · Chicagoland",
    summary:
      "Install residential and commercial solar, battery and EV charging systems with a team that cares about craftsmanship.",
    duties: ["Install PV arrays, racking, inverters and batteries", "Run conduit and wiring to code", "Commission systems and keep job sites clean and safe"],
    requirements: ["Solar or construction experience preferred", "OSHA 10 a plus; NABCEP PV Associate a plus", "Valid driver's license preferred"],
  },
  {
    id: "electrician",
    title: "Licensed Electrician / Electrician Apprentice",
    type: "Full-time · Chicagoland",
    summary: "Lead or support the electrical side of solar, battery and EV charger installations.",
    duties: ["Service panel upgrades, interconnections and tie-ins", "EV charger circuits and load management", "Troubleshooting and repair of PV systems"],
    requirements: ["Electrical license or active apprenticeship", "Commitment to NEC code and safety", "Solar experience a plus — we'll train the rest"],
  },
  {
    id: "roofer",
    title: "Roofing Technician",
    type: "Full-time · Chicagoland",
    summary: "Handle roof repairs and solar remove-and-reinstall projects with a crew skilled in both roofing and solar.",
    duties: ["Roof repairs, flashing and leak fixes", "Support solar removal and reinstallation", "Prepare roofs for new solar installations"],
    requirements: ["Roofing experience preferred", "Comfortable working at heights", "Safety-first attitude"],
  },
];

const FAQS = [
  { q: "I have a criminal record. Can I still apply?", a: "Yes. 4A Solar is a second-chance employer. A conviction history does not automatically disqualify anyone — we look at each person individually and focus on who you are today and your willingness to learn." },
  { q: "Why does 4A Solar hire returning citizens?", a: "Illinois' clean energy law (CEJA) and the Illinois Shines Equity Accountability System encourage solar companies to build a workforce that includes equity eligible persons — including returning residents and graduates of state clean jobs training programs. We believe in it: solar is a career that can change lives." },
  { q: "Do I need experience or a résumé?", a: "No. For the Second Chance Installer Trainee role, we provide paid on-the-job training. If you don't have a résumé, just tell us about yourself in the application." },
  { q: "What could my career path look like?", a: "Trainees can grow into installer, lead installer and electrical roles, with support toward industry certifications like OSHA 10 and NABCEP PV Associate. Our founder has trained 200+ solar professionals — teaching is in our DNA." },
];

const positions = JOBS.map((j) => j.title).concat("General application");

export default function CareersPage() {
  const jobPostings = JOBS.map((j) => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    description: `<p>${j.summary}</p><ul>${j.duties.map((d) => `<li>${d}</li>`).join("")}</ul>`,
    datePosted: "2026-12-14",
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: SITE.name, sameAs: SITE.url, logo: `${SITE.url}/images/4asolar-logo.png` },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: "Chicago", addressRegion: "IL", addressCountry: "US" } },
    directApply: true,
  }));

  return (
    <>
      {jobPostings.map((jp) => (
        <JsonLd key={jp.title} data={jp} />
      ))}
      <JsonLd data={faqJsonLd(FAQS)} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Jobs / Careers"
          title={["Build a career", "in clean energy."]}
          intro="Join a team led by a NABCEP instructor who has trained 200+ solar professionals. Paid training, real skills, and a second chance for people ready to build something new."
          image="/images/photos/crew-three-installers.jpg"
          imageAlt="Crew working on a construction site"
          crumbs={[{ name: "Careers", href: "/careers" }]}
          primaryCta={{ label: "See open positions", href: "#positions" }}
        />

        <section className="section" style={{ background: "#1f1e1e" }}>
          <div className="wrap second-chance">
            <div>
              <p className="eyebrow" style={{ marginBottom: 16 }}>Second Chance hiring</p>
              <SplitHeading
                className="h-section"
                lines={[
                  <span key="a" style={{ color: "#fff" }}>Your past doesn&apos;t</span>,
                  <span key="b" style={{ color: "rgba(255,255,255,0.5)" }}>define your future.</span>,
                ]}
              />
            </div>
            <Reveal delay={0.1}>
              <p className="lead" style={{ color: "rgba(255,255,255,0.8)" }}>
                4A Solar proudly hires returning citizens. Illinois&apos; Climate and Equitable Jobs Act and the Illinois Shines
                Equity Accountability System encourage solar contractors to hire equity eligible persons — including people
                returning home from incarceration and graduates of the state&apos;s Returning Residents Clean Jobs Training Program.
              </p>
              <p className="lead" style={{ color: "rgba(255,255,255,0.8)", marginTop: 18 }}>
                We go further than the requirement. Our Second Chance Installer Trainee role offers paid, hands-on training and a
                real path to a skilled career — no experience or résumé required.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
                <a href="#second-chance-installer" className="virya-btn-primary">View the Second Chance role →</a>
                <a href="https://illinoisshines.com/equity-accountability-system-hub/" target="_blank" rel="noopener noreferrer" className="virya-btn-outline">
                  Illinois Shines equity program ↗
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <FeatureGrid
          eyebrow="Why work with us"
          title={["Learn from the best.", "Grow with us."]}
          columns={4}
          items={[
            { title: "Paid training", body: "Earn while you learn on real job sites with experienced installers." },
            { title: "Certification support", body: "Guidance toward OSHA 10, NABCEP PV Associate and beyond." },
            { title: "Career path", body: "Grow from trainee to installer, lead installer and electrical roles." },
            { title: "A team that teaches", body: "Our founder taught solar at the college level and trained 200+ pros." },
          ]}
        />

        <section id="positions" className="section" style={{ background: "#ffffff" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Open positions</p>
            <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 40 }}>Find your role.</h2>
            <div style={{ display: "grid", gap: 18 }}>
              {JOBS.map((j, i) => (
                <Reveal key={j.id} delay={i * 0.05}>
                  <article id={j.id} className={`card-soft job ${j.badge ? "is-featured" : ""}`}>
                    <div className="job-head">
                      <div>
                        {j.badge && <span className="job-badge">{j.badge}</span>}
                        <h3 className="job-title">{j.title}</h3>
                        <p className="job-type">{j.type}</p>
                      </div>
                      <a href="#apply" className="virya-btn-primary btn-sm">Apply now</a>
                    </div>
                    <p className="feature-body" style={{ marginTop: 14 }}>{j.summary}</p>
                    <div className="job-cols">
                      <div>
                        <p className="job-sub">What you&apos;ll do</p>
                        <ul className="check-list" style={{ marginTop: 10 }}>
                          {j.duties.map((d) => <li key={d}>{d}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="job-sub">What we&apos;re looking for</p>
                        <ul className="check-list" style={{ marginTop: 10 }}>
                          {j.requirements.map((d) => <li key={d}>{d}</li>)}
                        </ul>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="apply" className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap apply-grid">
            <div>
              <p className="eyebrow" style={{ marginBottom: 16 }}>Apply</p>
              <h2 className="h-section" style={{ color: "#1f1e1e" }}>Start your application.</h2>
              <p className="lead" style={{ marginTop: 18 }}>
                It takes two minutes. Prefer to talk? Call <a href={SITE.phoneHref} style={{ color: "#FF5938" }}>{SITE.phone}</a> or
                email <a href={SITE.emailHref} style={{ color: "#FF5938" }}>{SITE.email}</a>.
              </p>
              <p style={{ fontSize: 13.5, color: "#9f908d", marginTop: 18, lineHeight: 1.6 }}>
                4A Solar is an equal opportunity employer. We consider qualified applicants with criminal histories in a manner
                consistent with applicable law.
              </p>
            </div>
            <Reveal className="card-soft" delay={0.1}>
              <div style={{ padding: "clamp(24px, 4vw, 40px)" }}>
                <CareersForm positions={positions} />
              </div>
            </Reveal>
          </div>
        </section>

        <FAQ items={FAQS} title={["Hiring questions,", "answered honestly."]} />
      </main>
      <SiteFooter />
      <style>{`
        .second-chance { display: grid; grid-template-columns: 1fr 1.2fr; gap: 64px; align-items: start; }
        .job { padding: clamp(24px, 3vw, 36px); }
        .job.is-featured { border-color: rgba(255,89,56,0.4); box-shadow: 0 20px 50px rgba(255,89,56,0.08); }
        .job-head { display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; flex-wrap: wrap; }
        .job-badge { display: inline-block; background: #FF5938; color: #fff; font-size: 12px; letter-spacing: 0.04em; padding: 6px 12px; border-radius: 999px; margin-bottom: 12px; }
        .job-title { font-size: clamp(22px, 2vw, 28px); font-weight: 400; color: #1f1e1e; letter-spacing: -0.01em; }
        .job-type { font-size: 14px; color: #9f908d; margin-top: 4px; }
        .job-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 22px; }
        .job-sub { font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; color: #9f908d; }
        .apply-grid { display: grid; grid-template-columns: 0.9fr 1.2fr; gap: 56px; align-items: start; }
        @media (max-width: 900px) { .second-chance, .job-cols, .apply-grid { grid-template-columns: 1fr; gap: 32px; } }
      `}</style>
    </>
  );
}
