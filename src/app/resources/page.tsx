import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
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
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap res-grid">
            {ARTICLES.map((a, i) => (
              <Reveal key={a.slug} delay={i * 0.08}>
                <Link href={`/resources/${a.slug}`} className="card-soft res-card">
                  <div className="res-img"><Image src={a.image} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" style={{ objectFit: "cover" }} /></div>
                  <div style={{ padding: 26 }}>
                    <span className="pill">{a.tag}</span>
                    <h2 className="feature-title">{a.title}</h2>
                    <p className="feature-body">{a.description}</p>
                    <p style={{ marginTop: 16, color: "#FF5938", fontSize: 15 }}>Read · {a.readMins} min →</p>
                  </div>
                </Link>
              </Reveal>
            ))}
            <Reveal delay={0.2}>
              <Link href="/about-solar" className="card-soft res-card res-alt">
                <div style={{ padding: 26 }}>
                  <span className="pill">Start here</span>
                  <h2 className="feature-title">About Solar: everything you need to know</h2>
                  <p className="feature-body">Benefits, costs, incentives and common myths — all in one place.</p>
                  <p style={{ marginTop: 16, color: "#FF5938", fontSize: 15 }}>Explore →</p>
                </div>
              </Link>
            </Reveal>
            <Reveal delay={0.26}>
              <Link href="/solar-incentives" className="card-soft res-card res-alt">
                <div style={{ padding: 26 }}>
                  <span className="pill">Incentives</span>
                  <h2 className="feature-title">Illinois solar incentives guide</h2>
                  <p className="feature-body">Illinois Shines, ComEd rebates, Illinois Solar for All and tax credits.</p>
                  <p style={{ marginTop: 16, color: "#FF5938", fontSize: 15 }}>Explore →</p>
                </div>
              </Link>
            </Reveal>
          </div>
        </section>
        <CTABand title="Have a question we didn't answer?" body="Call or send us a note — you'll hear back from an engineer." />
      </main>
      <SiteFooter />
      <style>{`
        .res-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .res-grid > div { height: 100%; }
        .res-card { display: block; height: 100%; overflow: hidden; text-decoration: none; }
        .res-img { position: relative; aspect-ratio: 16 / 10; overflow: hidden; }
        .res-img img { transition: transform .8s var(--ease-out); }
        .res-card:hover .res-img img { transform: scale(1.05); }
        .res-alt { background: #eee8e2; }
        @media (max-width: 900px) { .res-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
