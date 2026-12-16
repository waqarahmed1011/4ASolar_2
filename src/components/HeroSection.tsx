"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { HERO_EVENT, ROOF_PREFILL_KEY } from "@/lib/hero";

// TEMPORARY: three banner options so the client can compare. Visitors can switch with
// the pill at the bottom of the banner; the choice is remembered on their device.
// To ship one, set DEFAULT_VARIANT and set SHOW_SWITCHER to false.
export type HeroVariant = "a" | "b" | "c";
const DEFAULT_VARIANT: HeroVariant = "a";
const SHOW_SWITCHER = true;
const STORAGE_KEY = "4a-hero-variant";

const VARIANTS: { id: HeroVariant; label: string; hint: string }[] = [
  { id: "a", label: "A", hint: "Full-screen photos, centered logo" },
  { id: "b", label: "B", hint: "Split layout (previous)" },
  { id: "c", label: "C", hint: "Photo + roof-check address bar" },
];

const FULL_SLIDES = [
  { src: "/images/photos/crew-lifting-panel.jpg", pos: "center 35%" },
  { src: "/images/photos/installer-sunny-roof.jpg", pos: "center" },
  { src: "/images/photos/commercial-crew.jpg", pos: "center 40%" },
  { src: "/images/photos/aerial-home-pool.jpg", pos: "center" },
];

const SPLIT_SLIDES = [
  { src: "/images/photos/installer-sunny-roof.jpg", pos: "center" },
  { src: "/images/photos/blue-house-solar.jpg", pos: "center" },
  { src: "/images/photos/commercial-crew.jpg", pos: "center" },
  { src: "/images/photos/tile-roof-home.jpg", pos: "center" },
];

const SLIDE_MS = 6000;

function useSlideshow(count: number) {
  const [active, setActive] = useState(0);
  // Only advance to a slide once its image has loaded — prevents black frames.
  const [loaded, setLoaded] = useState<boolean[]>(() => Array.from({ length: count }, () => false));
  const markLoaded = useCallback((i: number) => {
    setLoaded((prev) => (prev[i] ? prev : prev.map((v, j) => (j === i ? true : v))));
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => {
        const next = (i + 1) % count;
        return loaded[next] ? next : i;
      });
    }, SLIDE_MS);
    return () => clearInterval(id);
  }, [loaded, count]);
  const go = (i: number) => {
    if (loaded[i]) setActive(i);
  };
  return { active, markLoaded, go };
}

interface Slide { src: string; pos: string }

function Slides({ slides, active, onLoad, sizes }: { slides: Slide[]; active: number; onLoad: (i: number) => void; sizes: string }) {
  return (
    <div className="hero-slides" aria-hidden="true">
      {slides.map((s, i) => (
        <div key={s.src} className={`hero-slide ${i === active ? "is-active" : ""}`}>
          <Image
            src={s.src}
            alt=""
            fill
            priority={i === 0}
            loading={i === 0 ? undefined : "eager"}
            sizes={sizes}
            quality={90}
            className="hero-slide-img"
            style={{ objectPosition: s.pos }}
            onLoad={() => onLoad(i)}
          />
        </div>
      ))}
    </div>
  );
}

function Dots({ count, active, go }: { count: number; active: number; go: (i: number) => void }) {
  return (
    <div className="hero-dots" role="tablist" aria-label="Banner images">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === active}
          aria-label={`Show image ${i + 1}`}
          className={`hero-dot ${i === active ? "is-active" : ""}`}
          onClick={() => go(i)}
        />
      ))}
    </div>
  );
}

/* ── A: full-screen photos, logo centered, two buttons ─────────────────────── */
function HeroFull({ mounted }: { mounted: boolean }) {
  const { active, markLoaded, go } = useSlideshow(FULL_SLIDES.length);
  return (
    <section className="heroA" aria-label="4A Solar — Keep It Simple">
      <Slides slides={FULL_SLIDES} active={active} onLoad={markLoaded} sizes="100vw" />
      <div className="heroA-shade" />
      <div className={`heroA-center ${mounted ? "is-in" : ""}`}>
        <h1 className="sr-only">4A Solar — engineer-led solar installer proudly serving Chicago and surrounding areas. Keep it simple.</h1>
        {/* The same file twice: each copy shows one part, so the navy gets a light edge and the white tagline a dark one. */}
        <div className="heroA-logo">
          <Image src="/images/4asolar-logo-white-tagline.png" width={1760} height={537} alt="4A Solar — Keep It Simple" priority sizes="(max-width: 768px) 86vw, 680px" className="heroA-mark" />
          <Image src="/images/4asolar-logo-white-tagline.png" width={1760} height={537} alt="" priority sizes="(max-width: 768px) 86vw, 680px" className="heroA-tagline" />
        </div>
        <div className="heroA-ctas">
          <Link href="/#contact" className="virya-btn-primary heroA-btn">
            Get a Free Quote <span aria-hidden="true">→</span>
          </Link>
          <a href={SITE.phoneHref} className="heroA-btn btn-black">
            Call Us
          </a>
        </div>
      </div>
      <Dots count={FULL_SLIDES.length} active={active} go={go} />
    </section>
  );
}

/* ── B: split layout (previous version, kept for comparison) ───────────────── */
function HeroSplit({ mounted }: { mounted: boolean }) {
  const { active, markLoaded, go } = useSlideshow(SPLIT_SLIDES.length);
  return (
    <section className="hero" aria-label="4A Solar — Keep It Simple">
      <div className={`hero-content ${mounted ? "is-in" : ""}`}>
        <Image
          src="/images/4asolar-logo-dark-tagline.png"
          width={1760}
          height={537}
          alt="4A Solar — Keep It Simple"
          priority
          sizes="(max-width: 1024px) 86vw, 620px"
          className="hero-logo"
        />
        <h1 className="hero-title">
          Solar, done right. <span>Kept simple.</span>
        </h1>
        <p className="hero-sub">
          Engineer-designed solar, battery storage and EV charging for homes, businesses and
          non-profits — from a NABCEP-certified team with 15+ years of experience.
        </p>
        <div className="hero-ctas">
          <Link href="/#contact" className="virya-btn-primary">
            Get a Free Quote <span aria-hidden="true">→</span>
          </Link>
          <Link href="/roof-check" className="hero-btn-ghost">
            Check my roof
          </Link>
          <a href={SITE.phoneHref} className="btn-black">
            Call Us
          </a>
        </div>
        <ul className="hero-proof" aria-label="Highlights">
          <li><strong>15+</strong> years in solar</li>
          <li><strong>100+</strong> systems installed</li>
          <li><strong>5.0</strong> ★ customer rating</li>
        </ul>
      </div>
      <div className={`hero-media ${mounted ? "is-in" : ""}`}>
        <Slides slides={SPLIT_SLIDES} active={active} onLoad={markLoaded} sizes="(max-width: 1024px) 100vw, 55vw" />
        <div className="hero-media-shade" />
        <div className="hero-badge">
          <a href="https://illinoisshines.com/" target="_blank" rel="noopener noreferrer" aria-label="Illinois Shines (opens in a new tab)">
            <Image src="/images/illinois-shines-logo.webp" alt="Illinois Shines" width={240} height={80} style={{ width: 120, height: "auto", display: "block" }} />
          </a>
          <span>Participating contractor</span>
        </div>
        <Dots count={SPLIT_SLIDES.length} active={active} go={go} />
      </div>
    </section>
  );
}

/* ── C: full-bleed photo, address bar straight into the roof check ─────────── */
function HeroAddress({ mounted }: { mounted: boolean }) {
  const router = useRouter();
  const [street, setStreet] = useState("");
  const [zip, setZip] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Hand the address to the roof check without putting it in the URL.
      sessionStorage.setItem(ROOF_PREFILL_KEY, JSON.stringify({ street: street.trim(), zip: zip.trim() }));
    } catch {
      /* storage blocked — the roof check page still works */
    }
    router.push("/roof-check");
  };
  return (
    <section className="heroC" aria-label="See what solar can do for your roof">
      <div className="heroC-bg" aria-hidden="true">
        <Image src="/images/photos/blue-house-solar.jpg" alt="" fill priority sizes="100vw" quality={90} className="heroC-img" />
      </div>
      <div className="heroC-shade" />
      <div className={`heroC-inner ${mounted ? "is-in" : ""}`}>
        <p className="heroC-eyebrow">Engineer-led solar · Chicago &amp; surrounding areas</p>
        <h1 className="heroC-title">
          See what solar can do <span>for your roof.</span>
        </h1>
        <p className="heroC-sub">
          Enter your address for a free, instant estimate of system size, panel count and savings —
          then talk to a NABCEP-certified engineer, not a salesperson.
        </p>
        <form className="heroC-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="heroC-street">Street address</label>
          <input id="heroC-street" className="heroC-input" placeholder="Street address" autoComplete="address-line1" value={street} onChange={(e) => setStreet(e.target.value)} />
          <label className="sr-only" htmlFor="heroC-zip">ZIP code</label>
          <input id="heroC-zip" className="heroC-input heroC-zip" placeholder="ZIP" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={zip} onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))} />
          <button type="submit" className="virya-btn-primary heroC-go">Check my roof →</button>
        </form>
        <div className="heroC-alt">
          <Link href="/#contact">Get a free quote instead</Link>
          <span aria-hidden="true">·</span>
          <a href={SITE.phoneHref}>Call {SITE.phone}</a>
        </div>
      </div>
      <div className={`heroC-strip ${mounted ? "is-in" : ""}`}>
        <div className="heroC-strip-inner">
          <div className="heroC-badges">
            <Image src="/images/nabcep-installation.png" alt="NABCEP Board Certified PV Installation Professional" width={120} height={120} />
            <Image src="/images/nabcep-inspector.png" alt="NABCEP Board Certified PV System Inspector" width={120} height={120} />
            <a href="https://illinoisshines.com/" target="_blank" rel="noopener noreferrer" aria-label="Illinois Shines (opens in a new tab)">
              <Image src="/images/illinois-shines-logo.webp" alt="Illinois Shines participating contractor" width={240} height={80} className="heroC-shines" />
            </a>
          </div>
          <ul className="heroC-stats">
            <li><strong>15+</strong> years in solar</li>
            <li><strong>100+</strong> systems installed</li>
            <li><strong>200+</strong> installers trained</li>
            <li><strong>5.0 ★</strong> customer rating</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function readStoredVariant(): HeroVariant {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "a" || v === "b" || v === "c") return v;
  } catch {
    /* ignore */
  }
  return DEFAULT_VARIANT;
}

export function HeroSection() {
  const [variant, setVariant] = useState<HeroVariant>(DEFAULT_VARIANT);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      if (SHOW_SWITCHER) setVariant(readStoredVariant());
      setMounted(true);
    }, 40);
    return () => clearTimeout(t);
  }, []);

  // Tell the header which banner is showing (it styles itself to match).
  useEffect(() => {
    document.documentElement.dataset.hero = variant;
    window.dispatchEvent(new CustomEvent(HERO_EVENT, { detail: variant }));
    return () => {
      delete document.documentElement.dataset.hero;
      window.dispatchEvent(new CustomEvent(HERO_EVENT, { detail: null }));
    };
  }, [variant]);

  const choose = (v: HeroVariant) => {
    setVariant(v);
    try {
      localStorage.setItem(STORAGE_KEY, v);
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {variant === "a" && <HeroFull mounted={mounted} />}
      {variant === "b" && <HeroSplit mounted={mounted} />}
      {variant === "c" && <HeroAddress mounted={mounted} />}
      {SHOW_SWITCHER && (
        <div className="hero-switch" role="group" aria-label="Preview banner versions">
          <span className="hero-switch-label">Banner</span>
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`hero-switch-btn ${variant === v.id ? "is-on" : ""}`}
              aria-pressed={variant === v.id}
              title={v.hint}
              onClick={() => choose(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
