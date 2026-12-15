"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useInView, fadeUp } from "@/hooks/useInView";
import { SplitHeading } from "@/components/motion/Reveal";

// Planning assumptions for northern Illinois. Shown to visitors in the footnote.
const RATE = 0.17; // $/kWh blended ComEd residential rate (supply + delivery)
const COMMERCIAL_RATE = 0.14;
const YIELD = 1200; // kWh produced per kW of panels per year in Chicagoland
const ESCALATION = 0.03; // utility price growth per year
const YEARS = 25;
const DEGRADATION = 0.005;
const CO2_LB_PER_KWH = 0.85;

const SHADE = [
  { key: "full", label: "Full sun", factor: 1 },
  { key: "partial", label: "Some shade", factor: 0.85 },
  { key: "heavy", label: "Heavy shade", factor: 0.7 },
] as const;

type Shade = (typeof SHADE)[number]["key"];

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export function SavingsCalculator({ compact = false }: { compact?: boolean }) {
  const [bill, setBill] = useState(180);
  const [offset, setOffset] = useState(90);
  const [shade, setShade] = useState<Shade>("full");
  const [type, setType] = useState<"home" | "business">("home");
  const { ref, inView } = useInView();

  const r = useMemo(() => {
    const rate = type === "home" ? RATE : COMMERCIAL_RATE;
    const shadeF = SHADE.find((s) => s.key === shade)?.factor ?? 1;
    const annualUse = (bill * 12) / rate;
    const target = annualUse * (offset / 100);
    const systemKw = target / (YIELD * shadeF);
    const panels = Math.ceil((systemKw * 1000) / 420);
    const firstYear = target * rate * 0.92; // allow for supply-only export credits
    let lifetime = 0;
    for (let y = 0; y < YEARS; y++) {
      lifetime += firstYear * Math.pow(1 + ESCALATION, y) * Math.pow(1 - DEGRADATION, y);
    }
    const co2Tons = (target * CO2_LB_PER_KWH * YEARS) / 2000;
    return { systemKw, panels, firstYear, monthly: firstYear / 12, lifetime, co2Tons, annualUse };
  }, [bill, offset, shade, type]);

  const billPct = ((bill - 50) / (1500 - 50)) * 100;
  const offsetPct = ((offset - 50) / (110 - 50)) * 100;

  return (
    <section id="calculator" className="calc" aria-labelledby="calc-heading">
      <div ref={ref} style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
        {!compact && (
          <div style={{ maxWidth: 720, marginBottom: 48, ...fadeUp(inView) }}>
            <p className="eyebrow" style={{ marginBottom: 16 }}>Solar savings calculator</p>
            <SplitHeading
              className="h-section"
              lines={[
                <span key="a" id="calc-heading" style={{ color: "#1f1e1e" }}>See what solar could</span>,
                <span key="b" style={{ color: "#9f908d" }}>save you in 30 seconds.</span>,
              ]}
            />
          </div>
        )}

        <div className="calc-grid" style={fadeUp(inView, 0.1)}>
          <div className="calc-inputs">
            <div className="calc-toggle" role="radiogroup" aria-label="Property type">
              {(["home", "business"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={type === t}
                  className={type === t ? "is-on" : ""}
                  onClick={() => setType(t)}
                >
                  {t === "home" ? "Home" : "Business / Non-profit"}
                </button>
              ))}
            </div>

            <label className="calc-label" htmlFor="calc-bill">
              <span>Average monthly electric bill</span>
              <strong>{money(bill)}</strong>
            </label>
            <input
              id="calc-bill"
              type="range"
              min={50}
              max={1500}
              step={10}
              value={bill}
              onChange={(e) => setBill(Number(e.target.value))}
              className="range"
              style={{ "--p": `${billPct}%` } as React.CSSProperties}
            />
            <div className="calc-scale"><span>$50</span><span>$1,500+</span></div>

            <label className="calc-label" htmlFor="calc-offset">
              <span>How much of your bill to offset</span>
              <strong>{offset}%</strong>
            </label>
            <input
              id="calc-offset"
              type="range"
              min={50}
              max={110}
              step={5}
              value={offset}
              onChange={(e) => setOffset(Number(e.target.value))}
              className="range"
              style={{ "--p": `${offsetPct}%` } as React.CSSProperties}
            />
            <div className="calc-scale"><span>50%</span><span>110%</span></div>

            <p className="calc-label" style={{ marginTop: 28 }}><span>Roof sun exposure</span></p>
            <div className="calc-chips" role="radiogroup" aria-label="Roof sun exposure">
              {SHADE.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  role="radio"
                  aria-checked={shade === s.key}
                  className={`pill ${shade === s.key ? "is-on" : ""}`}
                  onClick={() => setShade(s.key)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="calc-results" aria-live="polite">
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Estimated 25-year savings
            </p>
            <p className="calc-big">{money(Math.round(r.lifetime / 100) * 100)}</p>
            <div className="calc-stats">
              <div>
                <span className="calc-stat-v">{money(r.monthly)}</span>
                <span className="calc-stat-l">per month, year one</span>
              </div>
              <div>
                <span className="calc-stat-v">{r.systemKw.toFixed(1)} kW</span>
                <span className="calc-stat-l">system size (~{r.panels} panels)</span>
              </div>
              <div>
                <span className="calc-stat-v">{Math.round(r.annualUse).toLocaleString()} kWh</span>
                <span className="calc-stat-l">your est. yearly usage</span>
              </div>
              <div>
                <span className="calc-stat-v">{Math.round(r.co2Tons)} tons</span>
                <span className="calc-stat-l">CO₂ avoided over 25 years</span>
              </div>
            </div>
            <Link href="/#contact" className="virya-btn-primary" style={{ marginTop: 28, justifyContent: "center", width: "100%" }}>
              Get my exact numbers — free →
            </Link>
            <p className="calc-note">
              Estimate only. Assumes ~{YIELD.toLocaleString()} kWh/kW/yr Chicagoland production, a blended utility rate of $
              {(type === "home" ? RATE : COMMERCIAL_RATE).toFixed(2)}/kWh rising {ESCALATION * 100}%/yr, and 0.5%/yr panel
              degradation. Illinois Shines REC payments and ComEd rebates can improve these numbers. Sam will run a free
              engineering analysis on your actual bills and roof.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .calc { background: #ffffff; padding: ${compact ? "0" : "110px 0"}; }
        .calc-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 0; border-radius: 28px; overflow: hidden; box-shadow: 0 30px 80px rgba(15,20,30,0.1); border: 1px solid rgba(31,30,30,0.06); }
        .calc-inputs { padding: clamp(28px, 4vw, 52px); background: #f8f5f2; }
        .calc-results { padding: clamp(28px, 4vw, 52px); background: linear-gradient(160deg, #08426E 0%, #0b2f4f 100%); color: #fff; position: relative; overflow: hidden; }
        .calc-results::before { content: ""; position: absolute; right: -90px; top: -90px; width: 260px; height: 260px; border-radius: 50%; background: radial-gradient(circle, rgba(255,89,56,0.45), transparent 70%); }
        .calc-toggle { display: inline-flex; background: #fff; border-radius: 999px; padding: 4px; border: 1px solid rgba(31,30,30,0.08); margin-bottom: 32px; }
        .calc-toggle button { border: 0; background: none; padding: 10px 18px; border-radius: 999px; font-size: 14px; color: #1f1e1e; cursor: pointer; transition: background .25s, color .25s; font-family: inherit; }
        .calc-toggle button.is-on { background: #1f1e1e; color: #fff; }
        .calc-label { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: 15px; color: #4a4645; margin: 8px 0 14px; }
        .calc-label strong { font-weight: 400; font-size: 28px; color: #1f1e1e; letter-spacing: -0.02em; }
        .calc-scale { display: flex; justify-content: space-between; font-size: 12px; color: #9f908d; margin: 10px 0 20px; }
        .calc-chips { display: flex; gap: 8px; flex-wrap: wrap; }
        .calc-chips .pill { cursor: pointer; font-family: inherit; transition: background .2s, color .2s, border-color .2s; }
        .calc-chips .pill.is-on { background: #FF5938; border-color: #FF5938; color: #fff; }
        .calc-big { position: relative; font-size: clamp(48px, 6vw, 80px); letter-spacing: -0.03em; line-height: 1; margin: 12px 0 32px; color: #fff; font-variant-numeric: tabular-nums; }
        .calc-stats { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 22px 18px; padding-top: 26px; border-top: 1px solid rgba(255,255,255,0.14); }
        .calc-stat-v { display: block; font-size: 24px; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
        .calc-stat-l { display: block; font-size: 13px; color: rgba(255,255,255,0.6); margin-top: 4px; }
        .calc-note { position: relative; font-size: 12px; line-height: 1.55; color: rgba(255,255,255,0.5); margin-top: 18px; }
        @media (max-width: 900px) { .calc-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
