"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

const SLIDES = [
  { src: "/images/stock/installer-roof.jpg", alt: "Installer placing a solar panel on a residential roof" },
  { src: "/images/stock/commercial-rooftop.jpg", alt: "Commercial rooftop solar array at sunset" },
  { src: "/images/stock/building-sunset.jpg", alt: "Solar array in front of a modern building at dusk" },
  { src: "/images/stock/array-sky.jpg", alt: "Rows of solar panels under a blue sky" },
];

const SLIDE_MS = 6000;

export function HeroSection() {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setActive((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="hero" aria-label="4A Solar — Keep It Simple">
      <div className="hero-slides" aria-hidden="true">
        {SLIDES.map((s, i) => (
          <div key={s.src} className={`hero-slide ${i === active ? "is-active" : ""}`}>
            <Image
              src={s.src}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className="hero-slide-img"
            />
          </div>
        ))}
      </div>
      <div className="hero-overlay" />

      <div className={`hero-content ${mounted ? "is-in" : ""}`}>
        <div className="hero-logo-card">
          <Image
            src="/images/4asolar-logo.png"
            width={880}
            height={283}
            alt="4A Solar logo"
            priority
            sizes="(max-width: 768px) 80vw, 560px"
            className="w-full h-auto"
          />
        </div>

        <h1 className="hero-title">Keep It Simple.</h1>
        <p className="hero-sub">
          Engineer-designed solar, battery storage and EV charging for Chicagoland homes,
          businesses and non-profits — from a NABCEP-certified team with 15+ years of experience.
        </p>

        <div className="hero-ctas">
          <Link href="/#contact" className="hero-btn-light">
            Get a Free Quote <span aria-hidden="true">→</span>
          </Link>
          <a href={SITE.phoneHref} className="virya-btn-outline">
            Call {SITE.phone}
          </a>
        </div>
      </div>

      <div className="hero-dots" role="tablist" aria-label="Hero images">
        {SLIDES.map((s, i) => (
          <button
            key={s.src}
            role="tab"
            aria-selected={i === active}
            aria-label={`Show image ${i + 1}`}
            className={`hero-dot ${i === active ? "is-active" : ""}`}
            onClick={() => setActive(i)}
          />
        ))}
      </div>

      <a href="#services" className="hero-scroll" aria-label="Scroll to services">
        <span />
      </a>
    </section>
  );
}
