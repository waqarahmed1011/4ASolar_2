import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { FAQ } from "@/components/page/FAQ";
import { PageHero, FeatureGrid, SplitSection, CTABand } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { CarbonCalculator } from "@/components/solar/CarbonCalculator";
import { pageMetadata, JsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { ARTICLES } from "@/content/articles";
import { CLIMATE } from "@/content/climate";

export const metadata = pageMetadata({
  title: "Our Climate Commitment — Solar, Sustainability & CO₂ Savings",
  description:
    "Why 4A Solar does this work: cutting carbon emissions and helping Chicagoland reach net-zero electricity. Calculate the CO₂ your solar system avoids and learn how clean solar really is.",
  path: "/sustainability",
  image: "/images/photos/aerial-home-pool.jpg",
});

const FAQS = [
  { q: "How much CO₂ does home solar save?", a: "A typical 8 kW Chicagoland system makes about 9,600 kWh a year. Using the EPA's average for grid electricity (about 0.7 metric tons of CO₂ per MWh), that's roughly 6.7 tons of CO₂ avoided every year, and well over 150 tons across its life." },
  { q: "Isn't making solar panels bad for the environment?", a: "Manufacturing does use energy, but a panel typically pays that energy back within its first few years of operation and then produces clean power for 25 years or more. Across their full lifecycle, NREL research puts solar at roughly 40 grams of CO₂ per kWh, compared with about 1,000 grams for coal and around 490 for natural gas." },
  { q: "Can solar panels be recycled?", a: "Yes. Panels are mostly glass and aluminum, with copper wiring and silicon cells, and most of that material can be recovered. Dedicated solar recycling programs are growing quickly in the US." },
  { q: "Can my home or business be carbon neutral with solar?", a: "Solar can cover most or all of your electricity use, which is often the biggest single piece of a home's or small business's carbon footprint. Pair it with a battery, an EV and efficient electric heating and you can get very close to net-zero." },
];

const FOSSIL = [
  { k: "Carbon dioxide", v: "420+ ppm", body: "CO₂ in the atmosphere is now above 420 parts per million, up from about 280 before the industrial era, according to NOAA. Most of that increase comes from burning fossil fuels." },
  { k: "Coal", v: "~1,000 g/kWh", body: "Coal is the most carbon-intensive way to make electricity, and burning it also releases mercury, sulfur dioxide and fine particles that harm air quality and health." },
  { k: "Natural gas & fracking", v: "80× methane", body: "Gas is mostly methane, which traps more than 80 times as much heat as CO₂ over 20 years (IPCC). Much of it is extracted by fracking, which uses large volumes of water and chemicals and can leak methane at wells and pipelines." },
  { k: "Sunlight", v: "0 fuel", body: "Solar burns nothing. Once installed, panels make electricity with no fuel, no emissions, no water use and no noise, for 25+ years." },
];

const SUSTAIN_ARTICLES = ARTICLES.filter((a) => a.tag === "Sustainability");

export default function SustainabilityPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Our Climate Commitment", path: "/sustainability" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Our climate commitment"
          title={["Cleaner air.", "Lower bills."]}
          intro="Climate change is the challenge of our lifetime, and electricity is one of the fastest places to cut emissions. We help Chicagoland homes, businesses and non-profits switch to clean power that cuts their energy bills and lasts for decades."
          image="/images/photos/aerial-home-pool.jpg"
          imageAlt="Home with rooftop solar seen from above"
          crumbs={[{ name: "Our Climate Commitment", href: "/sustainability" }]}
        />

        <SplitSection
          eyebrow="Why we do this"
          title={["Every roof is a", "small power plant."]}
          paragraphs={[
            "Most of the electricity in the Midwest still comes from burning fossil fuels. Every kilowatt-hour your panels make is one that doesn't have to be generated that way, quietly, every sunny day for 25 years or more.",
            "Illinois has set a goal of 100% clean energy by 2050. Getting there takes millions of rooftops, and we want Chicagoland's to be among the first. That's why we design every system to last, help non-profits and income-eligible families access Illinois Solar for All, and train the next generation of installers.",
          ]}
          image="/images/photos/crew-lifting-panel.jpg"
          imageAlt="Installers placing a solar panel"
        />

        <section className="section" style={{ background: "#1f1e1e" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>The problem with fossil fuels</p>
            <h2 className="h-section" style={{ color: "#fff", marginBottom: 18, maxWidth: 860 }}>
              Where power comes from <span style={{ color: "rgba(255,255,255,0.55)" }}>matters.</span>
            </h2>
            <p className="lead" style={{ color: "rgba(255,255,255,0.75)", maxWidth: 720, marginBottom: 40 }}>
              Burning coal, oil and natural gas is the main driver of climate change. Here&apos;s what the electricity you don&apos;t make yourself costs the planet.
            </p>
            <div className="ff-grid">
              {FOSSIL.map((c, i) => (
                <Reveal key={c.k} delay={i * 0.08} className="ff-card">
                  <span className="ff-k">{c.k}</span>
                  <span className="ff-v">{c.v}</span>
                  <p>{c.body}</p>
                </Reveal>
              ))}
            </div>
            <Link href="/resources/fossil-fuels-fracking-and-climate" className="virya-btn-outline" style={{ marginTop: 32 }}>
              Read: Fossil fuels, fracking &amp; CO₂ explained →
            </Link>
          </div>
        </section>

        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Carbon calculator</p>
            <h2 className="h-section" style={{ marginBottom: 28 }}>
              How much carbon <span style={{ color: "#9f908d" }}>could your roof save?</span>
            </h2>
            <CarbonCalculator />
          </div>
        </section>

        <FeatureGrid
          eyebrow="How we keep it sustainable"
          title={["Built to last.", "Designed to waste nothing."]}
          background="#ffffff"
          items={[
            { title: "Right-sized, never oversized", body: "Systems are engineered to your real usage, so every panel earns its place and no material is wasted." },
            { title: "Built for 25+ years", body: "Quality equipment and code-perfect installs mean your system keeps cutting carbon for decades, not just until the warranty runs out." },
            { title: "Repair before replace", body: "We diagnose and fix systems of any brand to keep working panels on the roof and out of the waste stream." },
            { title: "Clean energy for everyone", body: "We help non-profits and income-eligible households use Illinois Solar for All and Illinois Shines, so clean power isn't only for some." },
            { title: "Electrify the rest", body: "Batteries and EV charging let you run more of your life on your own sunshine, from your car to your evenings." },
            { title: "Training the workforce", body: "Sam has trained 200+ solar professionals. More skilled installers means more clean energy, done right." },
          ]}
        />

        <section className="section" style={{ background: "#0f4338" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ color: "#9fe3c4", marginBottom: 16 }}>How clean is solar, really?</p>
            <h2 className="h-section" style={{ color: "#fff", marginBottom: 32, maxWidth: 820 }}>
              Lifecycle emissions, <span style={{ color: "rgba(255,255,255,0.6)" }}>including manufacturing.</span>
            </h2>
            <div className="lca">
              {[
                { l: "Coal", v: 1000 },
                { l: "Natural gas", v: 490 },
                { l: "Solar PV", v: 40, hi: true },
              ].map((r, i) => (
                <Reveal key={r.l} delay={i * 0.1} className="lca-row">
                  <span className="lca-l">{r.l}</span>
                  <span className="lca-bar"><span style={{ width: `${(r.v / 1000) * 100}%`, background: r.hi ? "#9fe3c4" : "rgba(255,255,255,0.35)" }} /></span>
                  <span className="lca-v">~{r.v.toLocaleString()} g CO₂/kWh</span>
                </Reveal>
              ))}
            </div>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 13, marginTop: 20 }}>
              Approximate median lifecycle greenhouse-gas emissions from{" "}
              <a href={CLIMATE.sources.nrelLca} target="_blank" rel="noopener noreferrer" style={{ color: "#9fe3c4" }}>NREL&apos;s Life Cycle Assessment Harmonization</a>.
            </p>
          </div>
        </section>

        {SUSTAIN_ARTICLES.length > 0 && (
          <section className="section" style={{ background: "#ffffff" }}>
            <div className="wrap">
              <p className="eyebrow" style={{ marginBottom: 16 }}>Sustainability resources</p>
              <h2 className="h-section" style={{ marginBottom: 32 }}>Read more <span style={{ color: "#9f908d" }}>about solar and the climate.</span></h2>
              <div className="sus-grid">
                {SUSTAIN_ARTICLES.map((a) => (
                  <Link key={a.slug} href={`/resources/${a.slug}`} className="sus-card">
                    <span className="sus-tag">{a.tag} · {a.readMins} min read</span>
                    <span className="sus-title">{a.title}</span>
                    <span className="sus-desc">{a.description}</span>
                    <span className="sus-more">Read more →</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <FAQ title={["Solar & the climate,", "answered simply."]} items={FAQS} background="#eee8e2" />
        <CTABand title="Ready to run on sunshine?" body="Get a free, no-pressure design from a NABCEP-certified engineer, including your CO₂ savings." />
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .ff-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .ff-card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 24px; }
        .ff-card:last-child { background: rgba(159,227,196,0.1); border-color: rgba(159,227,196,0.35); }
        .ff-k { display: block; font-size: 12.5px; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,0.55); }
        .ff-v { display: block; font-size: clamp(28px, 2.4vw, 36px); color: #fff; letter-spacing: -0.02em; margin-top: 10px; }
        .ff-card:last-child .ff-v { color: #9fe3c4; }
        .ff-card p { color: rgba(255,255,255,0.72); font-size: 15px; line-height: 1.6; margin-top: 10px; }
        @media (max-width: 1024px) { .ff-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 600px) { .ff-grid { grid-template-columns: 1fr; } }
        .lca { display: grid; gap: 16px; max-width: 900px; }
        .lca-row { display: grid; grid-template-columns: 130px 1fr 170px; gap: 18px; align-items: center; }
        .lca-l { color: #fff; font-size: 17px; }
        .lca-bar { height: 14px; border-radius: 99px; background: rgba(255,255,255,0.08); overflow: hidden; }
        .lca-bar span { display: block; height: 100%; border-radius: 99px; }
        .lca-v { color: rgba(255,255,255,0.75); font-size: 14.5px; text-align: right; }
        .sus-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .sus-card { display: flex; flex-direction: column; gap: 10px; padding: 26px; border-radius: 20px; background: #eef5f2; text-decoration: none; transition: transform .3s ease, box-shadow .3s ease; }
        .sus-card:hover { transform: translateY(-4px); box-shadow: 0 20px 40px -20px rgba(15,67,56,0.4); }
        .sus-tag { font-size: 12.5px; letter-spacing: .08em; text-transform: uppercase; color: #185649; }
        .sus-title { font-size: 21px; color: #1f1e1e; line-height: 1.25; }
        .sus-desc { font-size: 15px; color: #4a4645; line-height: 1.55; flex: 1; }
        .sus-more { color: #ff5938; font-size: 15px; }
        @media (max-width: 900px) { .sus-grid { grid-template-columns: 1fr; } .lca-row { grid-template-columns: 1fr; gap: 6px; } .lca-v { text-align: left; } }
      `}</style>
    </>
  );
}
