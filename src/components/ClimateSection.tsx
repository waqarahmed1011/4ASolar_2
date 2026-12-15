import Image from "next/image";
import Link from "next/link";
import { SplitHeading, Reveal } from "@/components/motion/Reveal";
import { avoidedTonnes } from "@/content/climate";

const STATS = [
  { v: `≈${avoidedTonnes(8).toFixed(1)} t`, l: "CO₂ kept out of the air each year by a typical 8 kW home system" },
  { v: "25+ yrs", l: "of clean electricity from a single, well-built installation" },
  { v: "~40 g", l: "lifecycle CO₂ per kWh for solar, vs. about 1,000 g for coal (NREL)" },
];

export function ClimateSection() {
  return (
    <section className="climate" aria-labelledby="climate-h">
      <div className="climate-bg" aria-hidden="true">
        <Image src="/images/photos/aerial-home-pool.jpg" alt="" fill sizes="100vw" quality={85} style={{ objectFit: "cover" }} />
      </div>
      <div className="climate-inner">
        <div className="climate-copy">
          <p className="eyebrow" style={{ color: "#9fe3c4", marginBottom: 16 }}>Our climate commitment</p>
          <SplitHeading
            className="h-section"
            lines={[
              <span key="a" style={{ color: "#ffffff" }}>Clean power for a</span>,
              <span key="b" style={{ color: "rgba(255,255,255,0.6)" }}>carbon-neutral Chicagoland.</span>,
            ]}
          />
          <p id="climate-h" className="climate-lead">
            We got into solar because climate change is real and the fix is on our roofs. Every system we design replaces
            fossil-fuel electricity with clean power from the sun, for decades. Our goal is simple: help Chicago homes,
            businesses and non-profits get to net-zero electricity, one roof at a time, while cutting
            their energy bills for decades. Go green, and let your home start paying you back.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
            <Link href="/sustainability" className="virya-btn-primary">Our climate commitment →</Link>
            <Link href="/sustainability#carbon-calculator" className="virya-btn-outline">Calculate your CO₂ savings</Link>
          </div>
        </div>
        <ul className="climate-stats">
          {STATS.map((s, i) => (
            <Reveal as="li" key={s.v} delay={i * 0.08} className="climate-stat">
              <strong>{s.v}</strong>
              <span>{s.l}</span>
            </Reveal>
          ))}
        </ul>
      </div>
      <style>{`
        .climate { position: relative; overflow: hidden; background: #0f4338; padding: clamp(90px, 10vw, 140px) 0; isolation: isolate; }
        .climate-bg { position: absolute; inset: 0; z-index: -2; opacity: .22; }
        .climate::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(110deg, #0f4338 0%, rgba(15,67,56,0.92) 45%, rgba(24,86,73,0.7) 100%); }
        .climate-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; display: grid; grid-template-columns: 1.3fr 1fr; gap: 64px; align-items: center; }
        @media (min-width: 1024px) { .climate-inner { padding: 0 40px; } }
        .climate-lead { color: rgba(255,255,255,0.82); font-size: clamp(17px, 1.3vw, 19px); line-height: 1.7; margin-top: 22px; max-width: 620px; }
        .climate-stats { display: grid; gap: 14px; }
        .climate-stat { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 22px 24px; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
        .climate-stat strong { display: block; font-size: clamp(32px, 3vw, 44px); font-weight: 400; color: #fff; letter-spacing: -0.02em; }
        .climate-stat span { display: block; margin-top: 4px; color: rgba(255,255,255,0.7); font-size: 15px; line-height: 1.5; }
        @media (max-width: 900px) { .climate-inner { grid-template-columns: 1fr; gap: 40px; } }
      `}</style>
    </section>
  );
}
