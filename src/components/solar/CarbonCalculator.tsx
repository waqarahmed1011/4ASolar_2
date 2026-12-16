"use client";

import { useState } from "react";
import { SavePdfButton } from "@/components/SavePdfButton";
import { Range } from "@/components/Range";
import { CLIMATE, avoidedTonnes } from "@/content/climate";

const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

export function CarbonCalculator() {
  const [size, setSize] = useState(8);
  const yearKwh = size * CLIMATE.kwhPerKw;
  const year = avoidedTonnes(size);
  const life = avoidedTonnes(size, 25);
  const trees = Math.round(year / CLIMATE.tonnesPerTree10yr);
  const pdf = () => ({
    title: "Your carbon savings estimate",
    subject: `${fmt(size, 1)} kW solar system`,
    figures: [
      { label: "CO2 avoided every year", value: `${fmt(year, 1)} t` },
      { label: "CO2 avoided over 25 years", value: `${fmt(life)} t` },
      { label: "Clean electricity a year", value: `${fmt(yearKwh)} kWh` },
    ],
    sections: [],
    notes: [`Assumes ${fmt(CLIMATE.kwhPerKw)} kWh per kW a year in Chicagoland and the EPA's average of about ${CLIMATE.tonnesPerMwh} metric tons of CO2 per MWh of grid electricity avoided.`, `One year of savings is like growing ${fmt(trees)} tree seedlings for 10 years.`],
    file: "4A-Solar-carbon-estimate",
  });
  return (
    <div className="cc" id="carbon-calculator">
      <div className="cc-in">
        <label htmlFor="cc-size">System size <strong>{fmt(size, 1)} kW</strong></label>
        <Range id="cc-size" min={3} max={20} step={0.5} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        <div className="cc-ticks" aria-hidden="true"><span>3 kW</span><span>Typical home: 6–10 kW</span><span>20 kW (50 panels)</span></div>
      </div>
      <div className="cc-out" aria-live="polite">
        <div><strong>{fmt(yearKwh)}</strong><span>kWh of clean electricity a year</span></div>
        <div><strong>{fmt(year, 1)} t</strong><span>CO₂ avoided every year</span></div>
        <div><strong>{fmt(life)} t</strong><span>CO₂ avoided over 25 years</span></div>
        <div><strong>{fmt(trees)}</strong><span>tree seedlings grown for 10 years, each year</span></div>
      </div>
      <p className="cc-fine">
        <strong>This is only an estimate, not an official quote.</strong> It uses {fmt(CLIMATE.kwhPerKw)} kWh per kW per year in Chicagoland, and the EPA&apos;s average of about {CLIMATE.tonnesPerMwh} metric tons of CO₂ per MWh of grid electricity
        avoided (<a href={CLIMATE.sources.epa} target="_blank" rel="noopener noreferrer">EPA Greenhouse Gas Equivalencies Calculator</a>).
      </p>
      <SavePdfButton make={pdf} tone="light" />
      <style>{`
        .cc-fine strong { font-weight: 600; color: #1f1e1e; }
        .cc { background: #fff; border-radius: 24px; padding: clamp(24px, 3vw, 40px); border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 30px 70px -40px rgba(15,20,30,0.35); }
        .cc-in label { display: flex; justify-content: space-between; font-size: 15px; color: #6b6361; margin-bottom: 10px; }
        .cc-in strong { color: #1f1e1e; font-weight: 400; font-size: 20px; }
        .cc-ticks { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; color: #6b6361; margin-top: 8px; }
        .cc-out { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 28px; }
        .cc-out > div { background: #eef5f2; border-radius: 18px; padding: 20px; }
        .cc-out strong { display: block; font-size: clamp(28px, 2.6vw, 38px); font-weight: 400; color: #185649; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .cc-out span { display: block; font-size: 14px; color: #4a4645; margin-top: 4px; line-height: 1.45; }
        .cc-fine { font-size: 14px; color: #5a5453; margin-top: 18px; line-height: 1.55; }
        .cc-fine a { color: #185649; }
        @media (max-width: 800px) { .cc-out { grid-template-columns: 1fr 1fr; } }
      `}</style>
    </div>
  );
}
