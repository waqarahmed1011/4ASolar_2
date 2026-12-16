import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HubCards } from "@/components/page/HubPage";
import { PageHero, CTABand } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { pageMetadata } from "@/lib/seo";
import { ARTICLES } from "@/content/articles";

export const metadata = pageMetadata({
  title: "Solar Resources — Guides for Chicagoland Homeowners & Businesses",
  description: "Plain-English solar guides from a NABCEP-certified engineer: how solar works, going solar in Illinois, and net metering after 2025.",
  path: "/resources",
  image: "/images/photos/aerial-home-pool.jpg",
});

export default function ResourcesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Solar resources"
          title={["Learn solar,", "the simple way."]}
          intro="Straight answers from an engineer who has taught solar at the college level and trained 200+ solar professionals."
          image="/images/photos/aerial-home-pool.jpg"
          imageAlt="Aerial view of solar panels"
          crumbs={[{ name: "Resources", href: "/resources" }]}
        />
        <HubCards
          title="Choose a topic to explore"
          cards={[
            { title: "How Solar Works", href: "/how-solar-works", image: "/images/photos/installer-sunny-roof.jpg", imageAlt: "Installer working on a sunny solar roof", body: "An interactive walkthrough, from sunlight to your outlets.", action: "Start the walkthrough" },
            { title: "Home Solar Graphic", href: "/how-solar-works#home", image: "/images/photos/blue-house-solar.jpg", imageAlt: "Blue house with rooftop solar", body: "Click through a house: panels, inverter, battery, grid and outages.", action: "Explore the home" },
            { title: "Business Solar Graphic", href: "/how-solar-works#business", image: "/images/photos/commercial-rooftop-sunset.jpg", imageAlt: "Crew on a commercial solar roof at sunset", body: "Pick a building, size the solar and watch a full working day.", action: "Explore the building" },
            { title: "About Solar", href: "/about-solar", image: "/images/photos/tile-roof-home.jpg", imageAlt: "Sun reflecting off rooftop solar panels", body: "Benefits, costs and common myths, in plain English.", action: "Learn the basics" },
            { title: "Solar & Sustainability", href: "/sustainability", image: "/images/photos/panels-trees.jpg", imageAlt: "Solar panels in front of trees", body: "Our climate commitment and the CO₂ our systems avoid.", action: "See the impact" },
            { title: "Guides & Articles", href: "#guides", image: "/images/photos/reading-guide.jpg", imageAlt: "Person reading a book outdoors", body: "Going solar in Illinois, net metering, incentives and more.", action: "Browse guides" },
          ]}
        />
        <section className="section" id="guides" style={{ background: "#ffffff", scrollMarginTop: 80 }}>
          <div className="wrap"><h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 36 }}>Guides <span style={{ color: "#9f908d" }}>and articles</span></h2></div>
          <div className="wrap"><div className="even-3 even-rows">
            {ARTICLES.map((a, i) => (
              <Reveal key={a.slug} delay={i * 0.08}>
                <Link href={`/resources/${a.slug}`} className="card-soft res-card">
                  <div className="res-img"><Image src={a.image} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" style={{ objectFit: "cover" }} /></div>
                  <div style={{ padding: 26 }}>
                    <span className="pill">{a.tag}</span>
                    <h3 className="feature-title">{a.title}</h3>
                    <p className="feature-body">{a.description}</p>
                    <p style={{ marginTop: 16, color: "#FF5938", fontSize: 15 }}>Read · {a.readMins} min →</p>
                  </div>
                </Link>
              </Reveal>
            ))}
            <Reveal delay={0.2}>
              <Link href="/solar-incentives" className="card-soft res-card">
                <div className="res-img"><Image src="/images/photos/illinois-capitol.jpg" alt="" fill sizes="(max-width: 760px) 100vw, 33vw" style={{ objectFit: "cover" }} /></div>
                <div style={{ padding: 26 }}>
                  <span className="pill">Incentives</span>
                  <h3 className="feature-title">Illinois Solar Incentives Guide</h3>
                  <p className="feature-body">Illinois Shines, ComEd rebates, Illinois Solar for All and tax credits.</p>
                  <p style={{ marginTop: 16, color: "#FF5938", fontSize: 15 }}>Explore →</p>
                </div>
              </Link>
            </Reveal>
          </div></div>
        </section>
        <CTABand title="Have a question we didn't answer?" body="Call or send us a note — you'll hear back from an engineer." />
      </main>
      <SiteFooter />
      <style>{`
        .res-card { display: block; height: 100%; overflow: hidden; text-decoration: none; }
        .res-img { position: relative; aspect-ratio: 16 / 10; overflow: hidden; }
        .res-img img { transition: transform .8s var(--ease-out); }
        .res-card:hover .res-img img { transform: scale(1.05); }
      `}</style>
    </>
  );
}
