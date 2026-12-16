import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHero, CTABand } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export interface HubCard {
  title: string;
  body: string;
  href: string;
  action: string;
  icon?: LucideIcon;
  image?: string;
  imageAlt?: string;
}

export function HubCards({ title, cards, columns = 3 }: { title: string; cards: HubCard[]; columns?: 2 | 3 }) {
  return (
    <section className="section" style={{ background: "#eee8e2" }}>
      <div className="wrap">
        <h2 className="h-section hub-title">{title}</h2>
        <ul className={`hub-grid even-rows even-${columns}`}>
          {cards.map(({ title: t, body, href, action, icon: Icon, image, imageAlt }, i) => {
            const inner = (
              <>
                {image && (
                  <span className="hub-img">
                    <Image src={image} alt={imageAlt ?? ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" quality={90} style={{ objectFit: "cover" }} />
                  </span>
                )}
                <span className="hub-body">
                  {Icon && <span className="hub-icon" aria-hidden="true"><Icon size={26} strokeWidth={1.6} /></span>}
                  <span className="hub-name">{t}</span>
                  <span className="hub-text">{body}</span>
                  <span className="hub-go">{action}</span>
                </span>
              </>
            );
            return (
              <Reveal as="li" key={href} delay={(i % columns) * 0.07}>
                {/^(tel|mailto|https?):/.test(href) ? <a href={href} className="hub-card">{inner}</a> : <Link href={href} className="hub-card">{inner}</Link>}
              </Reveal>
            );
          })}
        </ul>
      </div>
      <style>{`
        .hub-title { color: #1f1e1e; text-align: center; margin-bottom: clamp(30px, 4vw, 52px); }
        .hub-grid.even-2 { max-width: 980px; margin: 0 auto; }
        .hub-grid > li { height: 100%; min-width: 0; }
        .hub-card { display: flex; flex-direction: column; height: 100%; background: #fff; border-radius: 20px; overflow: hidden; text-decoration: none; color: #1f1e1e; transition: transform .5s var(--ease-out), box-shadow .4s ease; }
        .hub-card:hover { transform: translateY(-5px); box-shadow: 0 26px 50px -20px rgba(31,30,30,0.25); }
        .hub-card:focus-visible { outline: 3px solid #FF5938; outline-offset: 3px; }
        .hub-img { position: relative; display: block; aspect-ratio: 16 / 10; overflow: hidden; } .hub-img img { transition: transform 1s var(--ease-out); } .hub-card:hover .hub-img img { transform: scale(1.04); }
        .hub-body { display: flex; flex-direction: column; flex: 1; align-items: center; text-align: center; padding: 30px 28px 28px; }
        .hub-icon { width: 60px; height: 60px; border-radius: 50%; background: rgba(255,89,56,0.1); color: #e0431f; display: grid; place-items: center; margin-bottom: 18px; }
        .hub-name { font-size: 23px; letter-spacing: -0.01em; line-height: 1.2; }
        .hub-text { font-size: 16px; line-height: 1.5; color: #5a5453; margin: 10px 0 24px; max-width: 34ch; }
        .hub-go { margin-top: auto; width: 100%; border-radius: 999px; padding: 13px 20px; background: #1f1e1e; color: #fff; font-size: 16px; transition: background .25s; } .hub-card:hover .hub-go { background: #FF5938; }
      `}</style>
    </section>
  );
}

interface HubPageProps {
  name: string;
  path: string;
  hero: { title: [string, string]; intro: string; image: string; imageAlt: string; primaryCta?: { label: string; href: string } };
  heading: string;
  cards: HubCard[];
  columns?: 2 | 3;
  children?: ReactNode;
  cta: { title: string; body: string; cta?: { label: string; href: string } };
}

/** Overview page behind each main menu heading. */
export function HubPage({ name, path, hero, heading, cards, columns, children, cta }: HubPageProps) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name, path }])} />
      <SiteHeader />
      <main id="main">
        <PageHero eyebrow={name} {...hero} crumbs={[{ name, href: path }]} />
        <HubCards title={heading} cards={cards} columns={columns} />
        {children}
        <section style={{ background: "#ffffff", paddingTop: 96 }}><CTABand {...cta} /></section>
      </main>
      <SiteFooter />
    </>
  );
}
