import { Car, PlugZap, Route, Fuel, Droplet, Mountain, Lightbulb, House } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { CLIMATE, INSTALLED_BASE, avoidedTonnes } from "@/content/climate";

const ICONS = { car: Car, ev: PlugZap, miles: Route, gasoline: Fuel, diesel: Droplet, coal: Mountain, electricity: Lightbulb, home: House };

/** Three significant figures: these are estimates, so don't imply more precision. */
const tidy = (v: number) => Math.round(Number(v.toPrecision(3))).toLocaleString("en-US");

export function ImpactGrid() {
  const tonnes = avoidedTonnes(INSTALLED_BASE.systems * INSTALLED_BASE.avgKw);
  return (
    <div>
      <ul className="ig-grid">
        {CLIMATE.equivalents.map((e, i) => {
          const Icon = ICONS[e.icon];
          return (
            <Reveal as="li" key={e.label} delay={(i % 4) * 0.06} className="ig-card">
              <span className="ig-icon" aria-hidden="true"><Icon size={26} strokeWidth={1.6} /></span>
              <strong>{tidy(tonnes * e.perTonne)}</strong>
              <span className="ig-label">{e.label}</span>
            </Reveal>
          );
        })}
      </ul>
      <p className="ig-note">
        Estimated yearly impact: {INSTALLED_BASE.systems}+ systems installed by our team, assuming an average of {INSTALLED_BASE.avgKw} kW each, avoid about{" "}
        {Number(tonnes.toPrecision(2)).toLocaleString("en-US")} metric tons of CO₂ a year. Each card shows the same savings in a different way, so they don&apos;t add together. Based on the{" "}
        <a href={CLIMATE.sources.epa} target="_blank" rel="noopener noreferrer">EPA&apos;s equivalencies calculator</a>.
      </p>
      <style>{`
        .ig-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .ig-card { background: #eef5f2; border-radius: 20px; padding: 28px 22px; text-align: center; display: flex; flex-direction: column; align-items: center; }
        .ig-icon { width: 60px; height: 60px; border-radius: 50%; display: grid; place-items: center; background: #185649; color: #fff; }
        .ig-card strong { font-weight: 400; font-size: clamp(28px, 2.6vw, 40px); letter-spacing: -0.02em; line-height: 1.1; color: #1f1e1e; margin-top: 18px; font-variant-numeric: tabular-nums; }
        .ig-label { font-size: 15px; line-height: 1.45; color: #4a4645; margin-top: 8px; }
        .ig-note { font-size: 13.5px; line-height: 1.6; color: #6b6361; margin-top: 22px; max-width: 860px; }
        .ig-note a { color: #185649; text-decoration: underline; }
        @media (max-width: 1024px) { .ig-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 480px) { .ig-grid { gap: 10px; } .ig-card { padding: 20px 10px; } .ig-label { font-size: 13.5px; } .ig-card strong { font-size: 24px; } }
      `}</style>
    </div>
  );
}
