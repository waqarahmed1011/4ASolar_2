import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { PageHero, Prose, CTABand } from "@/components/page/blocks";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { ARTICLES } from "@/content/articles";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.description, path: `/resources/${a.slug}`, image: a.image });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = ARTICLES.filter((x) => x.slug !== a.slug);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.description,
          image: `${SITE.url}${a.image}`,
          author: { "@type": "Person", name: "Muqheet \"Sam\" Syed" },
          publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: `${SITE.url}/images/4asolar-logo.png` } },
          mainEntityOfPage: `${SITE.url}/resources/${a.slug}`,
        }}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }, { name: a.title, path: `/resources/${a.slug}` }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow={`${a.tag} · ${a.readMins} min read`}
          title={[a.title, ""]}
          intro={a.description}
          image={a.image}
          imageAlt=""
          crumbs={[{ name: "Resources", href: "/resources" }, { name: a.tag, href: `/resources/${a.slug}` }]}
        />
        <section className="section" style={{ background: "#ffffff" }}>
          <div className="wrap article-grid">
            <Prose>
              {a.sections.map((s) => (
                <div key={s.h}>
                  <h2>{s.h}</h2>
                  {s.p.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
                  {s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
                </div>
              ))}
              <div className="callout">
                <p style={{ margin: 0 }}>
                  Written by Sam Syed, NABCEP Certified PV Installation Professional, PV System Inspector and former solar
                  instructor. Incentive details change — <Link href="/solar-incentives">see our incentives guide</Link> or call {SITE.phone}.
                </p>
              </div>
            </Prose>
            <aside className="article-aside">
              <p className="eyebrow" style={{ marginBottom: 14 }}>Keep reading</p>
              {others.map((o) => (
                <Link key={o.slug} href={`/resources/${o.slug}`} className="article-link">{o.title} →</Link>
              ))}
              <Link href="/#calculator" className="virya-btn-primary" style={{ marginTop: 20 }}>Estimate my savings</Link>
            </aside>
          </div>
        </section>
        <CTABand title="Ready to see what solar can do for you?" body="Free, no-pressure consultation with a NABCEP-certified engineer." />
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .article-grid { display: grid; grid-template-columns: 1fr 300px; gap: 72px; align-items: start; }
        .article-aside { position: sticky; top: 120px; display: flex; flex-direction: column; gap: 4px; }
        .article-link { padding: 14px 0; border-bottom: 1px solid rgba(31,30,30,0.1); color: #1f1e1e; text-decoration: none; font-size: 16px; line-height: 1.4; }
        .article-link:hover { color: #FF5938; }
        @media (max-width: 900px) { .article-grid { grid-template-columns: 1fr; } .article-aside { position: static; } }
      `}</style>
    </>
  );
}
