import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { SITE } from "@/lib/site";

/* ---------------------------------- Page hero ---------------------------------- */

interface PageHeroProps {
  eyebrow: string;
  title: [string, string];
  intro: string;
  image: string;
  imageAlt: string;
  crumbs?: { name: string; href: string }[];
  primaryCta?: { label: string; href: string };
}

export function PageHero({ eyebrow, title, intro, image, imageAlt, crumbs = [], primaryCta }: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="page-hero-bg">
        <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="page-hero-img" />
      </div>
      <div className="page-hero-overlay" />
      <div className="page-hero-inner">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="page-crumbs">
            <Link href="/">Home</Link>
            {crumbs.map((c) => (
              <span key={c.href}>
                <span aria-hidden="true"> / </span>
                <Link href={c.href}>{c.name}</Link>
              </span>
            ))}
          </nav>
        )}
        <p className="eyebrow" style={{ color: "#ffb39f" }}>{eyebrow}</p>
        <SplitHeading
          as="h1"
          className="h-display page-hero-title"
          lines={[
            <span key="a">{title[0]}</span>,
            ...(title[1] ? [<span key="b" style={{ color: "rgba(255,255,255,0.62)" }}>{title[1]}</span>] : []),
          ]}
        />
        <Reveal delay={0.25}>
          <p className="page-hero-intro">{intro}</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
            <Link href={primaryCta?.href ?? "/request-a-quote"} className="virya-btn-primary">
              {primaryCta?.label ?? "Get a Free Quote"} →
            </Link>
            <a href={SITE.phoneHref} className="virya-btn-outline">Call {SITE.phone}</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------- Intro / split ---------------------------------- */

interface SplitSectionProps {
  eyebrow?: string;
  title: [string, string];
  paragraphs: string[];
  image: string;
  imageAlt: string;
  reverse?: boolean;
  background?: string;
  children?: ReactNode;
  bullets?: string[];
}

export function SplitSection({
  eyebrow,
  title,
  paragraphs,
  image,
  imageAlt,
  reverse = false,
  background = "#ffffff",
  children,
  bullets,
}: SplitSectionProps) {
  return (
    <section className="section" style={{ background }}>
      <div className={`split ${reverse ? "is-reverse" : ""}`}>
        <div>
          {eyebrow && <p className="eyebrow" style={{ marginBottom: 16 }}>{eyebrow}</p>}
          <SplitHeading
            className="h-section"
            lines={[
              <span key="a" style={{ color: "#1f1e1e" }}>{title[0]}</span>,
              <span key="b" style={{ color: "#9f908d" }}>{title[1]}</span>,
            ]}
          />
          <Reveal delay={0.15}>
            {paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="lead" style={{ marginTop: 20 }}>{p}</p>
            ))}
            {bullets && (
              <ul className="check-list">
                {bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {children}
          </Reveal>
        </div>
        <Reveal variant="image" className="split-img">
          <Image src={image} alt={imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: "cover" }} />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------- Feature grid ---------------------------------- */

export interface Feature {
  title: string;
  body: string;
  icon?: string;
}

interface FeatureGridProps {
  eyebrow?: string;
  title: [string, string];
  intro?: string;
  items: Feature[];
  background?: string;
  columns?: 2 | 3 | 4;
}

export function FeatureGrid({ eyebrow, title, intro, items, background = "#eee8e2", columns = 3 }: FeatureGridProps) {
  return (
    <section className="section" style={{ background }}>
      <div className="wrap">
        <div style={{ maxWidth: 760, marginBottom: 52 }}>
          {eyebrow && <p className="eyebrow" style={{ marginBottom: 16 }}>{eyebrow}</p>}
          <SplitHeading
            className="h-section"
            lines={[
              <span key="a" style={{ color: "#1f1e1e" }}>{title[0]}</span>,
              <span key="b" style={{ color: "#9f908d" }}>{title[1]}</span>,
            ]}
          />
          {intro && <Reveal delay={0.1}><p className="lead" style={{ marginTop: 20 }}>{intro}</p></Reveal>}
        </div>
        <div className={`feature-grid cols-${columns}`}>
          {items.map((f, i) => (
            <Reveal key={f.title} delay={(i % columns) * 0.08} className="card-soft feature-card">
              <span className="icon-bubble" aria-hidden="true">{f.icon ?? String(i + 1).padStart(2, "0")}</span>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-body">{f.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- Process steps ---------------------------------- */

interface ProcessProps {
  title?: [string, string];
  steps: { title: string; body: string }[];
  background?: string;
}

export function Process({ title = ["How it works.", "Simple, start to finish."], steps, background = "#1f1e1e" }: ProcessProps) {
  return (
    <section className="section" style={{ background }}>
      <div className="wrap">
        <p className="eyebrow" style={{ marginBottom: 16 }}>Our process</p>
        <SplitHeading
          className="h-section"
          lines={[
            <span key="a" style={{ color: "#ffffff" }}>{title[0]}</span>,
            <span key="b" style={{ color: "rgba(255,255,255,0.5)" }}>{title[1]}</span>,
          ]}
        />
        <ol className="process">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.1} className="process-step">
              <span className="process-n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="process-title">{s.title}</h3>
              <p className="process-body">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------- Trust strip ---------------------------------- */

// NABCEP badges open the enlarged view (BadgeLightbox); program logos link to their sites.
const BADGES: { src: string; alt: string; w: number; href?: string }[] = [
  { src: "/images/nabcep-installation.png", alt: "NABCEP Board Certified PV Installation Professional", w: 70 },
  { src: "/images/nabcep-inspector.png", alt: "NABCEP Board Certified PV System Inspector", w: 70 },
  { src: "/images/nabcep-logo.jpg", alt: "North American Board of Certified Energy Practitioners", w: 150 },
  { src: "/images/illinois-shines-logo.webp", alt: "Illinois Shines", w: 170, href: "https://illinoisshines.com/" },
  { src: "/images/brand_assets/ILSFAlogo2.png", alt: "Illinois Solar for All", w: 130, href: "https://www.illinoissfa.com/" },
];

export function TrustStrip() {
  return (
    <section style={{ background: "#ffffff", padding: "48px 0", borderBottom: "1px solid rgba(31,30,30,0.06)" }}>
      <div className="wrap trust-strip">
        <p style={{ fontSize: 14, color: "#9f908d", maxWidth: 240, lineHeight: 1.5 }}>
          Certified, licensed and trusted across 15+ years of solar work.
        </p>
        <div className="trust-logos">
          {BADGES.map((b) => {
            const img = <Image src={b.src} alt={b.alt} width={b.w * 2} height={140} style={{ width: b.w, height: "auto", display: "block" }} />;
            return b.href ? (
              <a key={b.src} href={b.href} target="_blank" rel="noopener noreferrer" className="trust-link" aria-label={`${b.alt} (opens in a new tab)`}>{img}</a>
            ) : (
              <span key={b.src}>{img}</span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- Stat band ---------------------------------- */

export function StatBand({ stats }: { stats: { v: string; l: string }[] }) {
  return (
    <section style={{ background: "#08426E", padding: "64px 0" }}>
      <div className="wrap stat-band">
        {stats.map((s, i) => (
          <Reveal key={s.l} delay={i * 0.08}>
            <p className="stat-band-v">{s.v}</p>
            <p className="stat-band-l">{s.l}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------- Related links ---------------------------------- */

export function RelatedLinks({ title = "Related services", links }: { title?: string; links: { label: string; href: string; body: string }[] }) {
  return (
    <section className="section" style={{ background: "#eee8e2" }}>
      <div className="wrap">
        <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 36 }}>{title}</h2>
        <div className="related">
          {links.map((l, i) => (
            <Reveal key={l.href} delay={i * 0.08}>
              <Link href={l.href} className="card-soft related-card">
                <span className="related-title">{l.label}</span>
                <span className="related-body">{l.body}</span>
                <span className="related-arrow" aria-hidden="true">→</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- CTA band ---------------------------------- */

export function CTABand({ title, body, cta }: { title: string; body: string; cta?: { label: string; href: string } }) {
  return (
    <section style={{ background: "#ffffff", padding: "0 0 96px" }}>
      <div className="wrap">
        <Reveal className="cta-band">
          <Image src="/images/photos/commercial-racking.jpg" alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
          <div className="cta-band-inner">
            <h2 className="h-section" style={{ color: "#fff", maxWidth: 680 }}>{title}</h2>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 18, marginTop: 14, maxWidth: 560, lineHeight: 1.55 }}>{body}</p>
            <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
              <Link href={cta?.href ?? "/request-a-quote"} className="virya-btn-primary">{cta?.label ?? "Get a Free Quote"} →</Link>
              <a href={SITE.phoneHref} className="virya-btn-outline">Call {SITE.phone}</a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------- Prose ---------------------------------- */

export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose-4a">{children}</div>;
}
