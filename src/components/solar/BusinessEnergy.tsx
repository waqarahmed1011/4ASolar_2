"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SavePdfButton } from "@/components/SavePdfButton";
import { Range } from "@/components/Range";
import { BIZ as C, BusinessScene, kwf, type BizPart, type Kind } from "@/components/solar/BusinessScene";
import { clamp, clock } from "@/components/solar/sceneUtils";

/* ──────────────────────────────────────────────────────────────────────────────
   "Solar for your business" interactive.
   A commercial building with a flat-roof array, a battery cabinet, EV chargers
   and the utility connection. Visitors pick a building type, size the array,
   switch battery peak shaving on and add chargers, then scrub a business day.
   Businesses pay for energy (kWh) and for their highest 30-minute demand (kW),
   so the model shows both. Rates and load shapes are illustrative, not a quote.
   ────────────────────────────────────────────────────────────────────────────── */

/** `maxKw` is about what a typical roof of that kind holds, at roughly 100 sq ft per kW. */
const KINDS: { id: Kind; label: string; blurb: string; maxKw: number }[] = [
  { id: "office", label: "Office", blurb: "Busy 8 to 6, air conditioning peaks mid-afternoon.", maxKw: 120 },
  { id: "warehouse", label: "Warehouse", blurb: "Lighting, docks and equipment all shift long.", maxKw: 200 },
  { id: "community", label: "Church / non-profit", blurb: "Light use by day, programs and events in the evening.", maxKw: 80 },
  { id: "restaurant", label: "Restaurant", blurb: "Kitchens peak at lunch and again at dinner.", maxKw: 50 },
];

// ComEd's 2026 delivery charge per kW of monthly peak demand: $12.92 up to 100 kW, $13.02 from 101 to 400 kW.
// Source: ComEd, "A Guide to the Retail Customer's Billed Delivery Service Charges", June 2026.
const DEMAND_RATE = 13;
const ENERGY_RATE = 0.11; // $ per kWh (illustrative commercial supply + delivery)
const BATT_KW = 40;
const BATT_KWH = 120;
const CHARGER_KW = 7.2;
const KWH_PER_KW_YEAR = 1200; // typical Chicagoland yearly output per kW of panels

const g = (t: number, mu: number, s: number) => Math.exp(-((t - mu) ** 2) / (2 * s * s));
const plateau = (t: number, a: number, b: number, edge = 0.6) =>
  1 / (1 + Math.exp(-(t - a) / (edge / 4))) - 1 / (1 + Math.exp(-(t - b) / (edge / 4)));

function loadKw(kind: Kind, t: number) {
  switch (kind) {
    case "office":
      return 22 + 58 * plateau(t, 7.5, 18) + 26 * g(t, 15, 1.8);
    case "warehouse":
      return 28 + 62 * plateau(t, 6, 16.5, 0.4) + 8 * g(t, 11, 2.5);
    case "community":
      return 12 + 14 * plateau(t, 8, 17) + 58 * g(t, 19, 1.4);
    case "restaurant":
      return 18 + 46 * g(t, 12.2, 1.1) + 68 * g(t, 18.6, 1.5) + 10 * plateau(t, 10, 22);
  }
}
const evKw = (n: number, t: number) => n * CHARGER_KW * plateau(t, 8.5, 12.5, 0.5);
const solarKw = (size: number, t: number) =>
  t > 5.5 && t < 20.5 ? size * 0.82 * Math.sin((Math.PI * (t - 5.5)) / 15) ** 1.5 : 0;

const STEPS = 96;
const DT = 24 / STEPS;

interface Day {
  t: number[];
  load: number[]; // building + EV
  pv: number[];
  grid: number[]; // after solar and battery; negative = exporting
  dis: number[]; // battery discharge (kW)
  soc: number[]; // %
  peakBefore: number;
  peakAfter: number;
  solarKwh: number;
}

function simulate(kind: Kind, size: number, battery: boolean, chargers: number): Day {
  const t = Array.from({ length: STEPS + 1 }, (_, i) => i * DT);
  const load = t.map((x) => loadKw(kind, x) + evKw(chargers, x));
  const pv = t.map((x) => solarKw(size, x));
  const net = load.map((l, i) => l - pv[i]);
  const peakBefore = Math.max(...load);

  // Find the lowest grid limit the battery can hold for the whole day.
  let limit = Math.max(...net);
  if (battery) {
    let lo = 0;
    let hi = limit;
    for (let k = 0; k < 40; k++) {
      const mid = (lo + hi) / 2;
      let need = 0;
      let ok = true;
      for (const n of net) {
        if (n > mid) {
          if (n - mid > BATT_KW) { ok = false; break; }
          need += (n - mid) * DT;
        }
      }
      if (ok && need <= BATT_KWH * 0.9) hi = mid;
      else lo = mid;
    }
    limit = hi;
  }

  let soc = 100;
  const dis: number[] = [];
  const socs: number[] = [];
  const grid = net.map((n) => {
    let d = 0;
    if (battery && n > limit) d = Math.min(n - limit, BATT_KW);
    else if (battery && n < 0 && soc < 100) d = Math.max(n, -BATT_KW); // recharge from surplus solar
    soc = Math.max(0, Math.min(100, soc - ((d * DT) / BATT_KWH) * 100));
    dis.push(d);
    socs.push(soc);
    return n - d;
  });
  const peakAfter = Math.max(0, ...grid);
  const solarKwh = pv.slice(0, STEPS).reduce((a, v) => a + v * DT, 0);
  return { t, load, pv, grid, dis, soc: socs, peakBefore, peakAfter, solarKwh };
}

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

/** Shown when a numbered part of the drawing is picked. */
const PARTS: Record<BizPart, { title: string; body: string }> = {
  panels: { title: "Rooftop array", body: "On flat roofs, panels usually sit in weighted racks, so there are few or no holes in the roof. Rows are spaced so they don't shade each other." },
  inverter: { title: "Inverters", body: "They turn the panels' DC power into the AC your building runs on, and report production so problems show up early." },
  switchgear: { title: "Switchgear", body: "The building's main electrical gear. Solar, battery and grid power meet here and feed lights, HVAC, equipment and chargers." },
  battery: { title: "Battery peak shaving", body: "The battery discharges during your highest-use minutes, so the grid never sees the full spike that sets your demand charge." },
  meter: { title: "Utility meter", body: "It records two things: the energy you use (kWh) and your highest demand (kW). Solar trims the first, a battery trims the second." },
  grid: { title: "ComEd grid", body: "The grid covers whatever solar and the battery don't. When the roof makes more than the building needs, the extra flows out for credit." },
  ev: { title: "EV chargers", body: "Staff and visitors mostly plug in during the morning. Midday solar offsets much of that load, and managed charging keeps it from adding to your peak." },
};

/* ── Day chart ────────────────────────────────────────────────────────────── */
function Chart({ d, t, onScrub }: { d: Day; t: number; onScrub: (t: number) => void }) {
  const W = 880, H = 168, P = { l: 46, r: 8, t: 12, b: 22 };
  const max = Math.max(60, Math.ceil((Math.max(...d.load, ...d.pv) * 1.08) / 20) * 20);
  const min = Math.min(0, Math.floor(Math.min(...d.grid) / 20) * 20);
  const x = (v: number) => P.l + (v / 24) * (W - P.l - P.r);
  const y = (v: number) => P.t + ((max - v) / (max - min)) * (H - P.t - P.b);
  const line = (arr: number[]) => arr.map((v, i) => `${i ? "L" : "M"}${x(d.t[i]).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = (arr: number[]) => `${line(arr)} L${x(24)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const drag = useRef(false);
  const scrub = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const v = clamp(((e.clientX - r.left) / r.width) * W, P.l, W - P.r);
    onScrub((Math.round(((v - P.l) / (W - P.l - P.r)) * 96) / 4) % 24);
  };
  const i = Math.min(STEPS, Math.round(t / DT));
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="be-chart"
      aria-hidden="true"
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); scrub(e); }}
      onPointerMove={(e) => { if (drag.current) scrub(e); }}
      onPointerUp={() => { drag.current = false; }}
    >
      {[0, 6, 12, 18, 24].map((h) => (
        <g key={h}>
          <line x1={x(h)} x2={x(h)} y1={P.t} y2={H - P.b} stroke="rgba(31,30,30,0.07)" />
          <text x={x(h)} y={H - 5} textAnchor={h === 24 ? "end" : "middle"} className="be-ct">{h === 0 || h === 24 ? "12a" : h === 12 ? "12p" : h < 12 ? `${h}a` : `${h - 12}p`}</text>
        </g>
      ))}
      {[0, max / 2, max].map((v) => (
        <text key={v} x={P.l - 6} y={y(v) + 3} textAnchor="end" className="be-ct">{Math.round(v)}{v === max && <tspan className="be-unit"> kW</tspan>}</text>
      ))}
      <line x1={P.l} x2={W - P.r} y1={y(0)} y2={y(0)} stroke="rgba(31,30,30,0.2)" />
      <path d={area(d.load)} fill="rgba(107,99,97,0.13)" />
      <path d={line(d.load)} fill="none" stroke="#6b6361" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d={area(d.pv)} fill="rgba(255,176,32,0.28)" />
      <path d={line(d.pv)} fill="none" stroke={C.pv} strokeWidth="2" />
      <path d={line(d.grid)} fill="none" stroke={C.ac} strokeWidth="2.4" />
      <line x1={P.l} x2={W - P.r} y1={y(d.peakBefore)} y2={y(d.peakBefore)} stroke="#6b6361" strokeDasharray="2 4" />
      <line x1={P.l} x2={W - P.r} y1={y(d.peakAfter)} y2={y(d.peakAfter)} stroke={C.ac} strokeDasharray="2 4" />
      <text x={W - P.r - 2} y={y(d.peakBefore) - 4} textAnchor="end" className="be-ct">peak before {Math.round(d.peakBefore)} kW</text>
      {d.peakBefore - d.peakAfter > 2 && (
        <text x={W - P.r - 2} y={y(d.peakAfter) + 12} textAnchor="end" className="be-ct be-ct-acc">peak after {Math.round(d.peakAfter)} kW</text>
      )}
      <line x1={x(t)} x2={x(t)} y1={P.t - 4} y2={H - P.b} stroke="#1f1e1e" strokeWidth="1.5" />
      <circle cx={x(t)} cy={y(d.grid[i])} r="4.5" fill="#fff" stroke={C.ac} strokeWidth="2.5" />
    </svg>
  );
}

/* ── Main component ───────────────────────────────────────────────────────── */
export function BusinessEnergy({ id = "business-energy", defaultKind = "office" }: { id?: string; defaultKind?: Kind }) {
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [wanted, setSize] = useState(80);
  const maxKw = KINDS.find((x) => x.id === kind)?.maxKw ?? 100;
  const size = Math.min(wanted, maxKw);
  const [battery, setBattery] = useState(true);
  const [chargers, setChargers] = useState(2);
  const [t, setT] = useState(14);
  const [playing, setPlaying] = useState(false);
  const [part, setPart] = useState<BizPart | null>(null);
  const raf = useRef<number | null>(null);

  const d = useMemo(() => simulate(kind, size, battery, chargers), [kind, size, battery, chargers]);
  const base = useMemo(() => simulate(kind, 0, false, chargers), [kind, chargers]);
  // Demand charges follow the month's worst spike, which can land on a cloudy day,
  // so only the battery's cut counts toward demand savings.
  const cloudy = useMemo(() => simulate(kind, 0, battery, chargers), [kind, battery, chargers]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => (v + dt * 1.6) % 24);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [playing]);

  const i = Math.min(STEPS, Math.round(t / DT));
  const demandSave = (base.peakBefore - cloudy.peakAfter) * DEMAND_RATE;
  const monthlyKwh = (size * KWH_PER_KW_YEAR) / 12;
  const energySave = monthlyKwh * ENERGY_RATE;
  const monthly = Math.max(0, demandSave) + energySave;
  const k = KINDS.find((x) => x.id === kind)!;

  const pdf = () => ({
    title: "Your business solar estimate",
    subject: k.label,
    figures: [
      { label: "Monthly savings", value: money(monthly) },
      { label: "Rooftop solar", value: `${size} kW` },
      { label: "Solar per month", value: `${Math.round(monthlyKwh).toLocaleString("en-US")} kWh` },
    ],
    sections: [{
      title: "Your numbers",
      rows: [
        ["Battery", battery ? `${BATT_KW} kW / ${BATT_KWH} kWh` : "None"],
        ["EV chargers", String(chargers)],
        ["Billed peak demand", `${Math.round(base.peakBefore)} kW before, ${Math.round(cloudy.peakAfter)} kW after`],
        ["Demand charge savings", `${money(Math.max(0, demandSave))} a month`],
        ["Energy savings", `${money(energySave)} a month`],
      ] as [string, string][],
    }],
    notes: [`Assumes about $${DEMAND_RATE} per kW of demand (ComEd's 2026 delivery charge) and ${Math.round(ENERGY_RATE * 100)} cents per kWh, with a typical load for this kind of building. Solar is averaged over a year.`, "Demand savings count the battery only, since the month's peak can fall on a cloudy day. Savings are before the cost of the system."],
    file: "4A-Solar-business-estimate",
  });

  return (
    <div className="be" id={id}>
      <div className="be-stage">
        <div className="be-left">
          <div className="be-scene">
            <BusinessScene
              kind={kind} t={t} pv={d.pv[i]} load={d.load[i]} ev={evKw(chargers, t)} grid={d.grid[i]} dis={d.dis[i]} soc={d.soc[i]}
              chargers={chargers} battery={battery} size={size} focus={part} onPick={(p) => setPart((cur) => (cur === p ? null : p))}
            />
            <div className="be-clock" aria-hidden="true">{clock(t)}</div>
            {part && (
              <div className="be-info" role="status">
                <button type="button" onClick={() => setPart(null)} aria-label="Close">×</button>
                <strong>{PARTS[part].title}</strong>
                <p>{PARTS[part].body}</p>
              </div>
            )}
            <dl className="be-readout">
              <div><dt>Solar</dt><dd style={{ color: "#c98400" }}>{kwf(d.pv[i])}</dd></div>
              <div><dt>Building + EV</dt><dd>{kwf(d.load[i])}</dd></div>
              <div><dt>Battery</dt><dd style={{ color: "#1d8a5f" }}>{battery ? `${Math.round(d.soc[i])}%` : "Off"}{battery && Math.abs(d.dis[i]) > 0.5 && <small> {d.dis[i] > 0 ? "↓" : "↑"} {kwf(d.dis[i])}</small>}</dd></div>
              <div><dt>{d.grid[i] < -0.5 ? "Sending to grid" : "From grid"}</dt><dd style={{ color: d.grid[i] < -0.5 ? C.ac : C.grid }}>{kwf(d.grid[i])}</dd></div>
            </dl>
          </div>
          <div className="be-chart-wrap">
            <Chart d={d} t={t} onScrub={(v) => { setPlaying(false); setT(v); }} />
            <div className="be-chart-foot">
              <ul className="be-key" aria-hidden="true">
                <li><i className="is-dash" /> Building use</li>
                <li><i style={{ background: C.pv }} /> Solar</li>
                <li><i style={{ background: C.ac }} /> Drawn from grid</li>
              </ul>
              <button type="button" className="be-play" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the day" : "Play the day"}>
                {playing ? "❚❚ Pause" : "▶ Play the day"}
              </button>
            </div>
          </div>
        </div>

        <div className="be-panel">
          <p className="be-k">Your building</p>
          <div className="be-kinds" role="radiogroup" aria-label="Building type">
            {KINDS.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={kind === x.id} className={kind === x.id ? "is-on" : ""} onClick={() => setKind(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
          <p className="be-blurb">{k.blurb}</p>

          <div className="be-field">
            <label htmlFor={`${id}-size`}>Rooftop solar <small>(up to {maxKw} kW)</small> <strong>{size} kW</strong></label>
            <Range id={`${id}-size`} min={0} max={maxKw} step={10} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </div>
          <div className="be-field">
            <label htmlFor={`${id}-ev`}>EV chargers for staff &amp; visitors <strong>{chargers}</strong></label>
            <Range id={`${id}-ev`} min={0} max={8} step={1} value={chargers} onChange={(e) => setChargers(Number(e.target.value))} />
          </div>
          <label className="be-switch">
            <input type="checkbox" checked={battery} onChange={(e) => setBattery(e.target.checked)} />
            <span /> Battery peak shaving <small>({BATT_KW} kW / {BATT_KWH} kWh)</small>
          </label>
          <div className="be-field">
            <label htmlFor={`${id}-time`}>Time of day <strong>{clock(t)}</strong></label>
            <Range id={`${id}-time`} min={0} max={23.75} step={0.25} value={t} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} />
          </div>

          <div className="be-results" aria-live="polite">
            <div>
              <span>Billed peak demand</span>
              <strong>{Math.round(base.peakBefore)} → {Math.round(cloudy.peakAfter)} kW</strong>
            </div>
            <div>
              <span>Solar per month</span>
              <strong>{Math.round(monthlyKwh).toLocaleString("en-US")} kWh</strong>
            </div>
            <div className="be-total">
              <span>Estimated monthly savings</span>
              <strong>{money(monthly)}</strong>
              <em>{money(Math.max(0, demandSave))} demand charges · {money(energySave)} energy</em>
            </div>
          </div>
          <p className="be-fine">
            <strong>This is only an estimate, not an official quote.</strong> It assumes ${DEMAND_RATE}/kW demand, {Math.round(ENERGY_RATE * 100)}¢/kWh, solar averaged over a year. Demand savings count the battery only,
            since the month&apos;s peak can fall on a cloudy day. We model yours from 12 months of ComEd interval data.
          </p>
          <Link href="/request-a-quote" className="virya-btn-primary be-cta">Get my exact numbers →</Link>
          <SavePdfButton make={pdf} tone="light" />
        </div>
      </div>

      <style>{`
        .be { --be-r: 24px; }
        .be-stage { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(360px, 1fr); gap: 20px; align-items: stretch; }
        .be-left { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
        .be-scene { position: relative; display: flex; flex-direction: column; flex: 1 1 auto; border-radius: var(--be-r); overflow: hidden; background: #0b1430; box-shadow: 0 30px 70px -30px rgba(15,20,30,0.45); }
        .be-svg { display: block; width: 100%; flex: 1 1 0; min-height: 0; aspect-ratio: 1200 / 560; overflow: visible; }
        .be-readout { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); background: #fff; }
        .be-readout > div { padding: 9px 16px; min-width: 0; }
        .be-readout > div + div { border-left: 1px solid rgba(31,30,30,0.08); }
        .be-readout dt { font-size: 11.5px; letter-spacing: .06em; text-transform: uppercase; color: #9f908d; white-space: nowrap; }
        .be-readout dd { font-size: 19px; color: #1f1e1e; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .be-readout small { font-size: 13px; color: #6b6361; }
        .be-info { position: absolute; top: 14px; right: 14px; width: min(320px, calc(100% - 28px)); background: rgba(255,255,255,0.97); border-radius: 16px; padding: 14px 40px 14px 16px; box-shadow: 0 18px 40px -18px rgba(15,20,30,0.5); z-index: 1; }
        .be-info strong { font-weight: 400; font-size: 17px; color: #1f1e1e; }
        .be-info p { font-size: 14px; line-height: 1.5; color: #4a4645; margin-top: 4px; }
        .be-info button { position: absolute; top: 6px; right: 8px; width: 32px; height: 32px; border: 0; background: transparent; font-size: 22px; line-height: 1; color: #6b6361; cursor: pointer; }
        .be-part { transition: opacity .4s ease; }
        .be-part.is-muted { opacity: .4; }
        .be-tag { cursor: pointer; }
        .be-tag > rect { fill: rgba(255,255,255,0.94); stroke: rgba(31,30,30,0.12); transition: fill .2s; }
        .be-tag text { font-size: 14px; fill: #1f1e1e; font-family: inherit; }
        .be-tag circle { fill: #1f1e1e; }
        .be-tag .be-tag-nt { fill: #fff; font-size: 12px; }
        .be-tag.is-active circle, .be-tag:hover circle { fill: #ff5938; }
        .be-tag:hover > rect, .be-tag:focus-visible > rect { fill: #fff3ef; stroke: #ff5938; }
        .be-tag:focus { outline: none; }
        .be-lcd { font-size: 9.5px; fill: #7ff0b8; font-family: ui-monospace, monospace; }
        .be-soc { font-size: 15px; fill: #1f1e1e; font-weight: 600; font-family: inherit; }
        .be-sign { font-size: 12px; letter-spacing: .08em; fill: #fff; font-family: inherit; }
        .be-star { animation: beBlink 3s ease-in-out infinite; }
        .be-blink { animation: beBlink 1.5s ease-in-out infinite; }
        @keyframes beBlink { 50% { opacity: .35; } }
        .be-cloud { animation: beDrift 100s linear infinite; }
        @keyframes beDrift { from { transform: translateX(-260px); } to { transform: translateX(1300px); } }
        .be-fan { animation: beSpin 1.2s linear infinite; transform-origin: 886px 185px; }
        .be-needle { animation: beSpin 2.4s linear infinite; transform-origin: 911px 343px; }
        @keyframes beSpin { to { transform: rotate(360deg); } }
        .be-fork { animation: beFork 7s ease-in-out infinite; }
        @keyframes beFork { 50% { transform: translateX(-14px); } }
        .be-steam { fill: none; stroke: rgba(255,255,255,0.85); stroke-width: 3; stroke-linecap: round; animation: beSteam 2.4s ease-out infinite; }
        @keyframes beSteam { from { opacity: 0; transform: translateY(8px); } 40% { opacity: .8; } to { opacity: 0; transform: translateY(-12px); } }
        .be-clock { position: absolute; top: 14px; left: 14px; background: rgba(255,255,255,0.9); color: #1f1e1e; border-radius: 999px; padding: 6px 13px; font-size: 14px; font-variant-numeric: tabular-nums; }
        .be-wire { fill: none; stroke: rgba(40,40,40,0.25); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
        .be-dots { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 16; opacity: 0; transition: opacity .4s; animation: beFlow linear infinite; }
        .be-dots.is-on { opacity: 1; }
        @keyframes beFlow { to { stroke-dashoffset: -34; } }
        .be-chart-wrap { background: #fff; border-radius: 18px; border: 1px solid rgba(31,30,30,0.08); padding: 12px 14px 10px; }
        .be-chart { width: 100%; height: auto; display: block; cursor: ew-resize; touch-action: none; }
        .be-ct { font-size: 10.5px; fill: #9f908d; font-family: inherit; }
        .be-ct-acc { fill: #d94b2b; }
        .be-chart-foot { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 4px; }
        .be-key { display: flex; gap: 14px; font-size: 12.5px; color: #6b6361; flex-wrap: wrap; }
        .be-key li { display: inline-flex; align-items: center; gap: 6px; }
        .be-key i { width: 14px; height: 3px; border-radius: 2px; display: inline-block; }
        .be-key i.is-dash { background: repeating-linear-gradient(90deg, #6b6361 0 4px, transparent 4px 7px); }
        .be-play { border: 1px solid rgba(31,30,30,0.18); background: #fff; border-radius: 999px; padding: 7px 14px; font-size: 13.5px; color: #1f1e1e; cursor: pointer; }
        .be-play:hover { border-color: #1f1e1e; }
        .be-panel { background: #fff; border-radius: var(--be-r); border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 30px 70px -40px rgba(15,20,30,0.35); padding: clamp(20px, 2vw, 28px); display: flex; flex-direction: column; }
        .be-k { font-size: 12.5px; letter-spacing: .1em; text-transform: uppercase; color: #ff5938; }
        .be-kinds { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
        .be-kinds button { border: 1px solid rgba(31,30,30,0.16); background: #fff; border-radius: 999px; padding: 8px 14px; font-size: 14px; color: #1f1e1e; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
        .be-kinds button.is-on { background: #1f1e1e; border-color: #1f1e1e; color: #fff; }
        .be-kinds button:focus-visible, .be-play:focus-visible { outline: 2px solid #ff5938; outline-offset: 2px; }
        .be-blurb { font-size: 14px; color: #6b6361; margin-top: 10px; line-height: 1.5; }
        .be-field { margin-top: 14px; }
        .be-field label { display: flex; justify-content: space-between; font-size: 14px; color: #6b6361; margin-bottom: 6px; gap: 10px; }
        .be-field strong { color: #1f1e1e; font-weight: 400; font-variant-numeric: tabular-nums; white-space: nowrap; }
        .be-switch { display: inline-flex; align-items: center; gap: 10px; font-size: 14.5px; color: #1f1e1e; cursor: pointer; margin-top: 16px; flex-wrap: wrap; }
        .be-switch small { color: #9f908d; font-size: 12.5px; }
        .be-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
        .be-switch span { width: 40px; height: 24px; border-radius: 99px; background: #d9d2cb; position: relative; transition: background .2s; flex-shrink: 0; }
        .be-switch span::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform .2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
        .be-switch input:checked + span { background: #ff5938; }
        .be-switch input:checked + span::after { transform: translateX(16px); }
        .be-switch input:focus-visible + span { outline: 2px solid #ff5938; outline-offset: 2px; }
        .be-results { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 16px; margin-top: 18px; padding: 16px; background: #f8f5f2; border-radius: 16px; }
        .be-results span { display: block; font-size: 11.5px; letter-spacing: .08em; text-transform: uppercase; color: #9f908d; }
        .be-results strong { font-weight: 400; font-size: 20px; color: #1f1e1e; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .be-total { grid-column: span 2; border-top: 1px solid rgba(31,30,30,0.08); padding-top: 12px; }
        .be-total strong { font-size: 34px; color: #1d8a5f; display: block; line-height: 1.1; margin-top: 2px; }
        .be-total em { font-style: normal; font-size: 13px; color: #6b6361; }
        .be-cta { margin-top: 16px; width: 100%; justify-content: center; }
        .be-fine { font-size: 12px; color: #9f908d; margin-top: 12px; line-height: 1.5; }
        @media (min-width: 1025px) and (max-height: 820px) {
          .be-panel { padding: 16px 20px; }
          .be-kinds { margin-top: 6px; gap: 6px; } .be-kinds button { padding: 6px 12px; font-size: 13px; }
          .be-blurb { margin-top: 6px; font-size: 13.5px; } .be-field { margin-top: 8px; } .be-switch { margin-top: 10px; }
          .be-results { margin-top: 10px; padding: 12px 14px; gap: 8px 14px; } .be-total { padding-top: 8px; } .be-total strong { font-size: 27px; }
          .be-fine { margin-top: 8px; font-size: 11.5px; line-height: 1.4; }
        }
        @media (max-width: 1024px) {
          .be-stage { grid-template-columns: minmax(0, 1fr); }
          .be-svg { flex: none; height: auto; }
        }
        @media (max-width: 640px) {
          .be-svg { aspect-ratio: 1200 / 760; }
          .be-readout { grid-template-columns: 1fr 1fr; }
          .be-readout > div:nth-child(3) { border-left: 0; }
          .be-readout > div:nth-child(n+3) { border-top: 1px solid rgba(31,30,30,0.08); }
          .be-tag > rect, .be-tag > text { display: none; }
          .be-tag-dot { transform: scale(2.7); transform-box: fill-box; transform-origin: center; }
          .be-ct { font-size: 20px; } .be-unit { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .be-dots { animation: none; stroke-dasharray: none; }
          .be-star, .be-blink, .be-cloud, .be-fan, .be-needle, .be-fork, .be-steam { animation: none; }
        }
      `}</style>
    </div>
  );
}
