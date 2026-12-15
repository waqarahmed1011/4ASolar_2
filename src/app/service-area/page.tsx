import Link from "next/link";
import Image from "next/image";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { PageHero, CTABand } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { CITIES, REGIONS } from "@/content/cities";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Service Area — Solar Installers for Chicago & Chicagoland Suburbs",
  description:
    "4A Solar is based in Chicago and serves the surrounding Chicagoland suburbs: Evanston, Skokie, Oak Park, Naperville, Schaumburg, Arlington Heights, Glenview and more.",
  path: "/service-area",
  image: "/images/stock/chicago-skyline.jpg",
});

export default function ServiceAreaPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Service Area", path: "/service-area" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Service area"
          title={["Based in Chicago.", "Rooted in Chicagoland."]}
          intro="We focus on Chicago and its surrounding suburbs, so we're always close by — for your consultation, your install and every service call after."
          image="/images/stock/chicago-skyline.jpg"
          imageAlt="Chicago skyline"
          crumbs={[{ name: "Service Area", href: "/service-area" }]}
        />
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap" style={{ display: "grid", gap: 56 }}>
            {REGIONS.map((r) => {
              const list = CITIES.filter((c) => c.region === r);
              if (!list.length) return null;
              return (
                <div key={r}>
                  <p className="eyebrow" style={{ marginBottom: 18 }}>{r}</p>
                  <div className="city-grid">
                    {list.map((c, i) => (
                      <Reveal key={c.slug} delay={(i % 4) * 0.06}>
                        <Link href={`/solar/${c.slug}`} className="city-card">
                          <span className="city-img">
                            <Image src={c.image} alt="" fill sizes="(max-width: 700px) 100vw, 25vw" style={{ objectFit: "cover" }} />
                          </span>
                          <span className="city-body">
                            <span className="city-name">{c.name}</span>
                            <span className="city-meta">{c.county} · {c.utility}</span>
                          </span>
                        </Link>
                      </Reveal>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="card-soft" style={{ padding: 28, background: "#eee8e2", maxWidth: 760 }}>
              <p style={{ fontSize: 18, color: "#1f1e1e" }}>Outside Chicagoland?</p>
              <p className="feature-body" style={{ marginTop: 8 }}>
                {SITE.areaFootnote} Call <a href={SITE.phoneHref} style={{ color: "#FF5938" }}>{SITE.phone}</a> to see if your project is a fit.
              </p>
            </div>
          </div>
        </section>
        <CTABand title="Don't see your town?" body="If you're in Chicagoland, we likely serve you. Ask us." />
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .city-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .city-card { display: block; border-radius: 20px; overflow: hidden; background: #fff; border: 1px solid rgba(31,30,30,0.08); text-decoration: none; transition: transform .4s var(--ease-out), box-shadow .4s ease; }
        .city-card:hover { transform: translateY(-4px); box-shadow: 0 24px 50px rgba(15,20,30,0.12); }
        .city-img { position: relative; display: block; aspect-ratio: 16 / 10; overflow: hidden; }
        .city-img img { transition: transform .8s var(--ease-out); }
        .city-card:hover .city-img img { transform: scale(1.06); }
        .city-body { display: block; padding: 16px 18px 18px; }
        .city-name { display: block; font-size: 20px; color: #1f1e1e; }
        .city-meta { display: block; font-size: 13px; color: #9f908d; margin-top: 4px; }
        @media (max-width: 1024px) { .city-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 700px) { .city-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 420px) { .city-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
