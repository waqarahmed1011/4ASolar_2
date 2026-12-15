"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SITE } from "@/lib/site";

const SLIDES = [
  { src: "/images/stock/installer-roof.jpg", alt: "Installer placing a solar panel on a residential roof" },
  { src: "/images/stock/modern-home.jpg", alt: "Modern home at dusk" },
  { src: "/images/stock/commercial-rooftop.jpg", alt: "Commercial rooftop solar array at sunset" },
  { src: "/images/stock/array-sky.jpg", alt: "Rows of solar panels under a blue sky" },
];

const SLIDE_MS = 6000;

export function HeroSection() {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(0);
  // Only fade to a slide once its image has actually loaded — prevents black frames.
  const [loaded, setLoaded] = useState<boolean[]>(() => SLIDES.map(() => false));

  const markLoaded = useCallback((i: number) => {
    setLoaded((prev) => (prev[i] ? prev : prev.map((v, j) => (j === i ? true : v))));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => {
        const next = (i + 1) % SLIDES.length;
        return loaded[next] ? next : i;
      });
    }, SLIDE_MS);
    return () => clearInterval(id);
  }, [loaded]);

  return (
    <section className="hero" aria-label="4A Solar — Keep It Simple">
      <div className={`hero-content ${mounted ? "is-in" : ""}`}>
        <Image
          src="/images/4asolar-logo.png"
          width={880}
          height={283}
          alt="4A Solar — Keep It Simple"
          priority
          sizes="(max-width: 1024px) 86vw, 620px"
          className="hero-logo"
        />

        <h1 className="hero-title">
          Solar, done right. <span>Kept simple.</span>
        </h1>
        <p className="hero-sub">
          Engineer-designed solar, battery storage and EV charging for Chicagoland homes,
          businesses and non-profits — from a NABCEP-certified team with 15+ years of experience.
        </p>

        <div className="hero-ctas">
          <Link href="/#contact" className="virya-btn-primary">
            Get a Free Quote <span aria-hidden="true">→</span>
          </Link>
          <Link href="/roof-check" className="hero-btn-ghost">
            Check my roof
          </Link>
          <a href={SITE.phoneHref} className="hero-phone">
            or call {SITE.phone}
          </a>
        </div>

        <ul className="hero-proof" aria-label="Highlights">
          <li><strong>15+</strong> years in solar</li>
          <li><strong>100+</strong> systems installed</li>
          <li><strong>5.0</strong> ★ customer rating</li>
        </ul>
      </div>

      <div className={`hero-media ${mounted ? "is-in" : ""}`}>
        <div className="hero-slides" aria-hidden="true">
          {SLIDES.map((s, i) => (
            <div
              key={s.src}
              className={`hero-slide ${i === active ? "is-active" : ""}`}
            >
              <Image
                src={s.src}
                alt=""
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="hero-slide-img"
                onLoad={() => markLoaded(i)}
              />
            </div>
          ))}
        </div>
        <div className="hero-media-shade" />
        <div className="hero-badge">
          <Image src="/images/illinois-shines-logo.webp" alt="Illinois Shines" width={240} height={80} style={{ width: 120, height: "auto" }} />
          <span>Participating contractor</span>
        </div>
        <div className="hero-dots" role="tablist" aria-label="Hero images">
          {SLIDES.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1}`}
              className={`hero-dot ${i === active ? "is-active" : ""}`}
              onClick={() => loaded[i] && setActive(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
