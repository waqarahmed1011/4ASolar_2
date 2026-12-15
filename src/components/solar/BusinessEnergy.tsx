"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* ──────────────────────────────────────────────────────────────────────────────
   "Solar for your business" interactive.
   A commercial building with a flat-roof array, a battery cabinet, EV chargers
   and the utility connection. Visitors pick a building type, size the array,
   switch battery peak shaving on and add chargers, then scrub a business day.
   Businesses pay for energy (kWh) and for their highest 30-minute demand (kW),
   so the model shows both. Rates and load shapes are illustrative, not a quote.
   ────────────────────────────────────────────────────────────────────────────── */

type Kind = "office" | "warehouse" | "community" | "restaurant";

const KINDS: { id: Kind; label: string; blurb: string }[] = [
  { id: "office", label: "Office", blurb: "Busy 8 to 6, air conditioning peaks mid-afternoon." },
  { id: "warehouse", label: "Warehouse", blurb: "Lighting, docks and equipment all shift long." },
  { id: "community", label: "Church / non-profit", blurb: "Light use by day, programs and events in the evening." },
  { id: "restaurant", label: "Restaurant", blurb: "Kitchens peak at lunch and again at dinner." },
];

const DEMAND_RATE = 15; // $ per kW of monthly peak demand (illustrative)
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
const kwf = (v: number) => `${Math.abs(v) < 0.5 ? "0" : Math.round(Math.abs(v))} kW`;
function clock(t: number) {
  const h = Math.floor(t) % 24;
  const m = Math.round((t - Math.floor(t)) * 60) % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
const C = { pv: "#ffb020", ac: "#ff5938", bat: "#22b07d", grid: "#5b7fa6" };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ── Building scene ───────────────────────────────────────────────────────── */
function Flow({ d, kw, color, reverse }: { d: string; kw: number; color: string; reverse?: boolean }) {
  const on = Math.abs(kw) > 0.5;
  const dur = clamp(40 / Math.max(Math.abs(kw), 4), 0.4, 5);
  return (
    <g>
      <path d={d} className="be-wire" />
      <path
        d={d}
        className={`be-dots ${on ? "is-on" : ""}`}
        style={{ stroke: color, strokeWidth: 3 + clamp(Math.abs(kw) / 40) * 4, animationDuration: `${dur}s`, animationDirection: reverse ? "reverse" : "normal" }}
      />
    </g>
  );
}

function Scene({ t, pv, load, grid, dis, soc, chargers, battery, size }: {
  t: number; pv: number; load: number; grid: number; dis: number; soc: number; chargers: number; battery: boolean; size: number;
}) {
  const day = clamp(Math.min(t - 5, 21 - t) / 1.6);
  const sky = day > 0.5 ? ["#6fb6f2", "#dcefff"] : day > 0 ? ["#f08a5d", "#ffc48a"] : ["#0b1430", "#1d2a52"];
  const theta = clamp((t - 5.5) / 15) * Math.PI;
  const sunX = 450 - 420 * Math.cos(theta);
  const sunY = 330 - 270 * Math.sin(theta);
  const rows = Math.max(1, Math.min(4, Math.round(size / 40)));
  const ev = Math.min(chargers, 4);
  const glow = clamp(pv / 120);
  return (
    <svg viewBox="0 0 900 430" className="be-svg" role="img" aria-label={`Business at ${clock(t)}: solar ${kwf(pv)}, building using ${kwf(load)}, ${grid >= 0 ? "drawing " + kwf(grid) + " from" : "sending " + kwf(grid) + " to"} the grid.`}>
      <defs>
        <linearGradient id="be-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <radialGradient id="be-sun">
          <stop offset="0" stopColor="#fff7d1" />
          <stop offset="0.45" stopColor="#ffd25a" />
          <stop offset="1" stopColor="#ffb020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="be-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c3a6b" />
          <stop offset="1" stopColor="#0a1a33" />
        </linearGradient>
      </defs>
      <rect width="900" height="430" fill="url(#be-sky)" style={{ transition: "fill .6s" }} />
      {t > 5.5 && t < 20.5 && (
        <g>
          <circle cx={sunX} cy={sunY} r={80} fill="url(#be-sun)" opacity={0.5 + glow * 0.5} />
          <circle cx={sunX} cy={sunY} r={24} fill="#ffd864" />
        </g>
      )}
      {/* skyline silhouette */}
      <g fill={day > 0.5 ? "#b9d2e8" : "#24304f"} opacity="0.7">
        <rect x="560" y="210" width="40" height="150" /><rect x="610" y="180" width="30" height="180" /><rect x="650" y="225" width="50" height="135" />
        <rect x="40" y="230" width="36" height="130" /><rect x="84" y="200" width="28" height="160" />
      </g>
      {/* ground + lot */}
      <rect y="360" width="900" height="70" fill={day > 0.5 ? "#7fae5c" : "#243022"} />
      <rect x="20" y="360" width="250" height="70" fill={day > 0.5 ? "#9aa1a6" : "#3a3f45"} />
      {[60, 120, 180, 240].map((x) => <rect key={x} x={x} y="372" width="3" height="46" fill="#fff" opacity="0.6" />)}

      {/* building */}
      <rect x="280" y="200" width="380" height="160" fill={day > 0.5 ? "#e8e1d8" : "#5c5650"} />
      <rect x="272" y="192" width="396" height="12" fill={day > 0.5 ? "#cfc6bb" : "#4a453f"} />
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 7 }).map((__, c) => (
          <rect key={`${r}-${c}`} x={300 + c * 50} y={218 + r * 40} width="34" height="24" rx="2"
            fill={load > 40 && day < 0.6 ? "#ffe6a3" : day > 0.5 ? "#8fb4d6" : "#2b3550"} />
        )),
      )}
      <rect x="452" y="322" width="36" height="38" fill="#4a4645" />
      {/* roof array: ballasted rows */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: 9 }).map((__, c) => (
          <g key={`${r}-${c}`} transform={`translate(${292 + c * 41} ${180 - r * 9})`}>
            <path d="M0 10 L36 10 L32 0 L4 0 Z" fill="url(#be-panel)" stroke="#9fb6d4" strokeWidth="0.6" />
            <path d="M6 2 L30 2" stroke="#fff" strokeOpacity={glow * 0.6} strokeWidth="1.2" />
          </g>
        )),
      )}
      {/* inverter */}
      <rect x="668" y="236" width="36" height="46" rx="4" fill="#f4f1ec" stroke="#1f1e1e" strokeOpacity="0.2" />
      <circle cx="686" cy="252" r="5" fill={pv > 1 ? "#22b07d" : "#c9c2bc"} />
      <text x="686" y="296" textAnchor="middle" className="be-lbl">Inverter</text>
      {/* battery cabinet */}
      <g opacity={battery ? 1 : 0.25}>
        <rect x="716" y="290" width="56" height="70" rx="5" fill="#f4f1ec" stroke="#1f1e1e" strokeOpacity="0.2" />
        <rect x="728" y={300 + 50 * (1 - soc / 100)} width="32" height={50 * (soc / 100)} rx="3" fill={C.bat} opacity="0.85" />
        <text x="744" y="378" textAnchor="middle" className="be-lbl">{battery ? `Battery ${Math.round(soc)}%` : "No battery"}</text>
      </g>
      {/* utility pole */}
      <rect x="840" y="110" width="7" height="250" fill="#6b4a2f" />
      <rect x="818" y="118" width="52" height="5" fill="#6b4a2f" />
      <rect x="826" y="140" width="22" height="26" rx="3" fill="#9aa1a6" />
      <text x="843" y="100" textAnchor="middle" className="be-lbl be-lbl-sky">ComEd grid</text>
      {/* EV chargers */}
      {Array.from({ length: ev }).map((_, i) => (
        <g key={i} transform={`translate(${40 + i * 60} 330)`}>
          <rect x="0" y="0" width="12" height="30" rx="2" fill="#f4f1ec" stroke="#1f1e1e" strokeOpacity="0.25" />
          <rect x="3" y="5" width="6" height="5" fill={evKw(1, t) > 0.5 ? C.bat : "#c9c2bc"} />
          <g transform="translate(16 32)">
            <rect x="0" y="0" width="38" height="16" rx="6" fill={["#d94b2b", "#3d6ea5", "#e8e1d8", "#2c2c2c"][i]} />
            <rect x="6" y="-8" width="24" height="10" rx="4" fill={["#d94b2b", "#3d6ea5", "#e8e1d8", "#2c2c2c"][i]} />
            <circle cx="8" cy="16" r="4" fill="#1f1e1e" /><circle cx="30" cy="16" r="4" fill="#1f1e1e" />
          </g>
        </g>
      ))}
      {chargers > 4 && <text x="145" y="318" textAnchor="middle" className="be-lbl be-lbl-sky">+{chargers - 4} more chargers</text>}

      {/* power flows */}
      <Flow d="M480 176 L686 176 L686 236" kw={pv} color={C.pv} />
      <Flow d="M668 262 L640 262" kw={pv} color={C.ac} />
      {battery && <Flow d="M744 290 L744 270 L704 270" kw={dis} color={C.bat} reverse={dis < 0} />}
      <Flow d="M840 150 Q760 175 668 210" kw={grid} color={grid >= 0 ? C.grid : C.ac} reverse={grid < 0} />
      {chargers > 0 && <Flow d="M280 340 L250 340 L250 326 L56 326" kw={evKw(chargers, t)} color={C.ac} />}
    </svg>
  );
}

/* ── Day chart ────────────────────────────────────────────────────────────── */
function Chart({ d, t, onScrub }: { d: Day; t: number; onScrub: (t: number) => void }) {
  const W = 640, H = 170, P = { l: 34, r: 8, t: 12, b: 22 };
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
          <text x={x(h)} y={H - 6} textAnchor="middle" className="be-ct">{h === 0 || h === 24 ? "12a" : h === 12 ? "12p" : h < 12 ? `${h}a` : `${h - 12}p`}</text>
        </g>
      ))}
      {[0, max / 2, max].map((v) => (
        <text key={v} x={P.l - 6} y={y(v) + 3} textAnchor="end" className="be-ct">{Math.round(v)}</text>
      ))}
      <text x={4} y={P.t + 2} className="be-ct">kW</text>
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
  const [size, setSize] = useState(80);
  const [battery, setBattery] = useState(true);
  const [chargers, setChargers] = useState(2);
  const [t, setT] = useState(14);
  const [playing, setPlaying] = useState(false);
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

  return (
    <div className="be" id={id}>
      <div className="be-stage">
        <div className="be-left">
          <div className="be-scene">
            <Scene t={t} pv={d.pv[i]} load={d.load[i]} grid={d.grid[i]} dis={d.dis[i]} soc={d.soc[i]} chargers={chargers} battery={battery} size={size} />
            <div className="be-clock" aria-hidden="true">{clock(t)}</div>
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
            <label htmlFor={`${id}-size`}>Rooftop solar <strong>{size} kW</strong></label>
            <input id={`${id}-size`} type="range" className="range" min={0} max={200} step={10} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </div>
          <div className="be-field">
            <label htmlFor={`${id}-ev`}>EV chargers for staff &amp; visitors <strong>{chargers}</strong></label>
            <input id={`${id}-ev`} type="range" className="range" min={0} max={8} step={1} value={chargers} onChange={(e) => setChargers(Number(e.target.value))} />
          </div>
          <label className="be-switch">
            <input type="checkbox" checked={battery} onChange={(e) => setBattery(e.target.checked)} />
            <span /> Battery peak shaving <small>({BATT_KW} kW / {BATT_KWH} kWh)</small>
          </label>
          <div className="be-field">
            <label htmlFor={`${id}-time`}>Time of day <strong>{clock(t)}</strong></label>
            <input id={`${id}-time`} type="range" className="range" min={0} max={23.75} step={0.25} value={t} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} />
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
            Illustrative: ${DEMAND_RATE}/kW demand, {Math.round(ENERGY_RATE * 100)}¢/kWh, solar averaged over a year. Demand savings count the battery only,
            since the month&apos;s peak can fall on a cloudy day. We model yours from 12 months of ComEd interval data.
          </p>
        </div>
      </div>

      <style>{`
        .be { --be-r: 24px; }
        .be-stage { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(320px, 1fr); gap: 20px; align-items: stretch; max-width: calc((100svh - 160px) * 1.85); margin-inline: auto; }
        .be-left { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
        .be-scene { position: relative; border-radius: var(--be-r); overflow: hidden; box-shadow: 0 30px 70px -30px rgba(15,20,30,0.45); }
        .be-svg { display: block; width: 100%; height: auto; }
        .be-clock { position: absolute; top: 14px; left: 14px; background: rgba(255,255,255,0.9); color: #1f1e1e; border-radius: 999px; padding: 6px 13px; font-size: 14px; font-variant-numeric: tabular-nums; }
        .be-lbl { font-size: 12px; fill: #1f1e1e; font-family: inherit; }
        .be-lbl-sky { fill: #1f1e1e; paint-order: stroke; stroke: rgba(255,255,255,0.75); stroke-width: 3px; }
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
        .be-fine { font-size: 12px; color: #9f908d; margin-top: 12px; line-height: 1.5; }
        @media (max-width: 1100px) { .be-stage { grid-template-columns: 1fr; max-width: none; } }
        @media (prefers-reduced-motion: reduce) { .be-dots { animation: none; stroke-dasharray: none; } }
      `}</style>
    </div>
  );
}
