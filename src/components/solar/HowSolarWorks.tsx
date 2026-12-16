"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Range } from "@/components/Range";
import { clamp, clock, mix } from "@/components/solar/sceneUtils";

/* ──────────────────────────────────────────────────────────────────────────────
   Interactive "How solar works" walkthrough.
   A hand-drawn SVG home with live power flows. Visitors click through eight steps,
   or switch to "Explore a day" and scrub 24 hours of production, use and storage.
   The model is a typical clear summer day for an ~8 kW Chicagoland system with a
   13.5 kWh battery. Numbers are illustrative, not a quote.
   ────────────────────────────────────────────────────────────────────────────── */

type FlowId = "pv" | "bat" | "ac" | "home" | "ev" | "grid";
type PartId = "sun" | "panels" | "inverter" | "battery" | "mainpanel" | "home" | "ev" | "meter" | "grid";
type Mini = "cell" | "micro" | "wave" | "circuits" | "battery" | "meter" | "night" | "outage";

interface Step {
  title: string;
  short: string;
  body: string;
  note: string;
  time: number;
  focus: PartId[];
  flows: FlowId[];
  soc?: number;
  outage?: boolean;
  mini: Mini;
}

const STEPS: Step[] = [
  {
    title: "Sunlight hits the panels",
    short: "Sunlight",
    body: "Each panel is made of silicon solar cells. When sunlight strikes a cell, it knocks electrons loose and the cell's built-in electric field pushes them in one direction. That steady push of electrons is direct current (DC) electricity. No moving parts, no fuel, no noise.",
    note: "Modern panels turn about 20–22% of the sunlight that hits them into electricity. They actually run more efficiently when it's cold, which is one reason solar works well in Chicago.",
    time: 12.5,
    focus: ["sun", "panels"],
    flows: [],
    mini: "cell",
  },
  {
    title: "DC power travels to the inverter",
    short: "Wiring",
    body: "Panels are wired together and the DC power runs through protected conduit down to the inverter. With a string inverter, panels connect in series to one inverter on the wall. With microinverters, every panel gets its own small inverter on the roof, so shade on one panel doesn't drag the others down.",
    note: "The electrical code caps residential DC at 600 volts and requires rapid shutdown, so the array can be de-energized within seconds for firefighters. We design every system to both rules.",
    time: 12.5,
    focus: ["panels", "inverter"],
    flows: ["pv"],
    mini: "micro",
  },
  {
    title: "The inverter turns DC into AC",
    short: "Inverter",
    body: "Your home and the grid run on alternating current (AC), which reverses direction 60 times per second. The inverter converts the panels' DC into clean AC that matches the grid exactly. It also tracks the panels' best operating point all day long to squeeze out every watt.",
    note: "A good inverter is about 97% efficient. It's also the brain of the system: it logs production, reports problems, and shuts itself off automatically if the grid goes down.",
    time: 12.5,
    focus: ["inverter"],
    flows: ["pv", "ac"],
    mini: "wave",
  },
  {
    title: "Your main panel powers the home",
    short: "Your home",
    body: "AC from the inverter feeds your main electrical panel through its own breaker, and from there it flows to whatever is running: lights, the fridge, air conditioning, the EV charger. Your home always uses solar power first, before anything comes from the grid.",
    note: "We check your panel and service size before designing. The code's 120% rule limits how much solar a panel can take, so sometimes a panel upgrade or a supply-side connection is the right call.",
    time: 12.5,
    focus: ["mainpanel", "home", "ev"],
    flows: ["pv", "ac", "home", "ev"],
    mini: "circuits",
  },
  {
    title: "Extra energy charges your battery",
    short: "Battery",
    body: "Around midday, panels usually make more than the house needs. With a battery, that surplus is stored instead of sent away, ready for the evening, a cloudy stretch, or an outage.",
    note: "Most home batteries today use lithium iron phosphate (LFP) chemistry: very stable, and rated for thousands of cycles. A typical unit stores about 13.5 kWh, enough to run the essentials overnight.",
    time: 13,
    soc: 55,
    focus: ["battery"],
    flows: ["pv", "bat", "ac", "home", "ev"],
    mini: "battery",
  },
  {
    title: "Surplus flows to the grid",
    short: "Net metering",
    body: "Once the battery is full (or if you don't have one), extra power flows out through a bi-directional meter to the ComEd grid. Your meter runs backward, and the exported energy earns credits on your bill through net metering.",
    note: "ComEd installs the bi-directional meter after your interconnection is approved; we file that paperwork for you. Since 2025, new Illinois customers are credited at the energy-supply rate, which is why we size systems to your real usage rather than as big as possible.",
    time: 13.5,
    soc: 100,
    focus: ["meter", "grid"],
    flows: ["pv", "ac", "home", "grid"],
    mini: "meter",
  },
  {
    title: "At night, battery and grid take over",
    short: "Night",
    body: "After sunset the panels rest. Your battery powers the house first, then the grid fills in whatever is left. You never notice a switch: the power is simply always there.",
    note: "Your bill nets out over the month: credits earned on sunny afternoons offset the power you draw at night. Monitoring shows you exactly how each day balanced out.",
    time: 21,
    soc: 62,
    focus: ["battery", "meter", "grid", "home"],
    flows: ["bat", "ac", "home", "grid"],
    mini: "night",
  },
  {
    title: "When the grid goes down",
    short: "Outage",
    body: "A grid-tied system without storage shuts off in an outage, so it can't send power onto lines utility crews are repairing. With a battery, a transfer switch isolates your home from the grid and the battery keeps your essential circuits running. The next morning, the panels recharge it.",
    note: "This safety feature is called anti-islanding, and every inverter we install is certified to it (UL 1741). We help you choose which circuits to back up: typically the fridge, furnace, sump pump, lights and internet.",
    time: 19.5,
    soc: 80,
    outage: true,
    focus: ["battery", "home", "grid"],
    flows: ["pv", "bat", "ac", "home"],
    mini: "outage",
  },
];

const PART_STEP: Record<PartId, number> = {
  sun: 0, panels: 0, inverter: 2, battery: 4, mainpanel: 3, home: 3, ev: 3, meter: 5, grid: 5,
};

/* ── Simple day model ─────────────────────────────────────────────────────── */
const BATT_KWH = 13.5;
const BATT_KW = 5;
const RESERVE = 10;
const gauss = (t: number, mu: number, s: number) => Math.exp(-((t - mu) ** 2) / (2 * s * s));
const solarKw = (t: number) => (t > 5.5 && t < 20.5 ? 6.8 * Math.sin((Math.PI * (t - 5.5)) / 15) ** 1.5 : 0);
const evKw = (t: number) => (t >= 11 && t < 13 ? 2.4 : 0);
const houseKw = (t: number) => 0.45 + 1.1 * gauss(t, 7.4, 0.9) + 0.9 * gauss(t, 15, 2.6) + 2.1 * gauss(t, 19.3, 1.6);

interface Flows {
  t: number;
  pv: number;
  house: number;
  ev: number;
  charge: number; // + charging, − discharging
  grid: number; // + exporting, − importing
  soc: number;
  outage: boolean;
  curtailed: number;
}

function flowsAt(t: number, soc: number, outage: boolean): Flows {
  let pv = solarKw(t);
  let house = houseKw(t);
  let ev = evKw(t);
  if (outage) {
    ev = 0; // EV charging paused during backup
    house = Math.min(house, 1.6); // essential circuits only
  }
  const load = house + ev;
  let charge = 0;
  let grid = 0;
  let curtailed = 0;
  const net = pv - load;
  if (net >= 0) {
    charge = soc < 99.5 ? Math.min(net, BATT_KW) : 0;
    const extra = net - charge;
    if (outage) {
      curtailed = extra;
      pv -= extra;
    } else grid = extra;
  } else {
    const need = -net;
    const dis = soc > RESERVE ? Math.min(need, BATT_KW) : 0;
    charge = -dis;
    grid = outage ? 0 : -(need - dis);
  }
  return { t, pv, house, ev, charge, grid, soc, outage, curtailed };
}

function simulateSoc(): number[] {
  const dt = 0.25;
  const out: number[] = [];
  let soc = 40;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < 96; i++) {
      const f = flowsAt(i * dt, soc, false);
      if (pass === 2) out.push(soc);
      soc = Math.max(RESERVE, Math.min(100, soc + ((f.charge * dt) / BATT_KWH) * 100));
    }
  }
  return out;
}

const SOC_BY_QUARTER = simulateSoc();

/* ── Colours & helpers ────────────────────────────────────────────────────── */
const C = { dc: "#ffb020", ac: "#ff5938", bat: "#22b07d", grid: "#5b7fa6", off: "#c9c2bc" };

const kw = (v: number) => `${Math.abs(v) < 0.05 ? "0.0" : Math.abs(v).toFixed(1)} kW`;
/* ── Scene pieces ─────────────────────────────────────────────────────────── */
function FlowPath({ id, d, power, color, show, dim, reverse }: { id: string; d: string; power: number; color: string; show: boolean; dim: boolean; reverse?: boolean }) {
  const on = show && Math.abs(power) > 0.05;
  const dur = clamp(2.6 / Math.max(Math.abs(power), 0.25), 0.35, 6);
  return (
    <g className={`hsw-flow ${dim ? "is-dim" : ""}`} data-flow={id}>
      <path d={d} className="hsw-wire" />
      <path
        d={d}
        className={`hsw-dots ${on ? "is-on" : ""}`}
        style={{
          stroke: color,
          animationDuration: `${dur}s`,
          animationDirection: (reverse ? power > 0 : power < 0) ? "reverse" : "normal",
          strokeWidth: 4 + clamp(Math.abs(power) / 7) * 4,
        }}
      />
    </g>
  );
}

function Tag({ x, y, n, label, part, active, onPick, anchor = "middle" }: { x: number; y: number; n: number; label: string; part: PartId; active: boolean; onPick: (p: PartId) => void; anchor?: "start" | "middle" | "end" }) {
  const w = label.length * 7.4 + 40;
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return (
    <g
      className={`hsw-tag ${active ? "is-active" : ""}`}
      transform={`translate(${left} ${y - 15})`}
      role="button"
      tabIndex={0}
      aria-label={`${label}: open this step`}
      onClick={() => onPick(part)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(part);
        }
      }}
    >
      <rect width={w} height={30} rx={15} />
      <g className="hsw-tag-dot">
        <circle cx={16} cy={15} r={10} className="hsw-tag-n" />
        <text x={16} y={19.5} textAnchor="middle" className="hsw-tag-nt">{n}</text>
      </g>
      <text x={32} y={20}>{label}</text>
    </g>
  );
}

function Scene({ f, micro, focus, flows, onPick, walkthrough }: { f: Flows; micro: boolean; focus: PartId[]; flows: FlowId[]; onPick: (p: PartId) => void; walkthrough: boolean }) {
  const t = f.t;
  const day = clamp(Math.sin((Math.PI * (t - 5)) / 16) * 1.6);
  const dusk = clamp(1 - Math.abs(t - 6) / 1.6) + clamp(1 - Math.abs(t - 19.6) / 1.6);
  const skyTop = mix(mix("0b1430", "6fb6f2", day), "f08a5d", clamp(dusk * 0.55));
  const skyBot = mix(mix("1d2a52", "dcefff", day), "ffc48a", clamp(dusk * 0.7));
  const theta = clamp((t - 5.5) / 15) * Math.PI;
  const sunX = 600 - 560 * Math.cos(theta);
  const sunY = 640 - 556 * Math.sin(theta);
  const sunUp = t > 5.5 && t < 20.5;
  const glow = clamp(f.pv / 6.8);
  const night = 1 - day;
  const lights = f.house > 1.2 && night > 0.35 ? 1 : f.house > 2 ? 0.6 : 0;
  const active = (p: PartId) => !walkthrough || focus.includes(p);
  const show = (id: FlowId) => !walkthrough || flows.includes(id);
  const dim = (id: FlowId) => walkthrough && !flows.includes(id);
  const evOn = f.ev > 0.05;
  const socH = 132 * (f.soc / 100);

  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax meet" className="hsw-svg" role="img" aria-label={`Illustration at ${clock(t)}: solar ${kw(f.pv)}, home using ${kw(f.house + f.ev)}, battery ${Math.round(f.soc)}%, grid ${f.outage ? "down" : f.grid > 0.05 ? "receiving " + kw(f.grid) : f.grid < -0.05 ? "supplying " + kw(f.grid) : "idle"}.`}>
      <defs>
        <linearGradient id="hsw-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="640">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
        <radialGradient id="hsw-sun">
          <stop offset="0" stopColor="#fff7d1" />
          <stop offset="0.45" stopColor="#ffd25a" />
          <stop offset="1" stopColor="#ffb020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsw-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c3a6b" />
          <stop offset="0.55" stopColor="#0f2547" />
          <stop offset="1" stopColor="#0a1a33" />
        </linearGradient>
        <linearGradient id="hsw-glint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hsw-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix("2a3b2c", "8fbf6a", day)} />
          <stop offset="1" stopColor={mix("1b261c", "5f9446", day)} />
        </linearGradient>
        <radialGradient id="hsw-lamp">
          <stop offset="0" stopColor="#ffe6a3" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffe6a3" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky, stars, sun, moon */}
      <rect x="-1200" y="-1400" width="3600" height="2100" fill="url(#hsw-sky)" />
      <g opacity={clamp(night * 1.4 - 0.3)}>
        {[[90, 60], [210, 120], [330, 50], [470, 95], [720, 40], [860, 110], [980, 70], [1120, 130], [640, 140], [1040, 30]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2 : 1.4} fill="#fff" className="hsw-star" style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
        <g transform="translate(1010 92)">
          <circle r="26" fill="#f4f1e6" />
          <circle r="26" cx="12" cy="-6" fill={skyTop} />
        </g>
      </g>
      {sunUp && (
        <g className={`hsw-part ${active("sun") ? "" : "is-muted"}`}>
          <circle cx={sunX} cy={sunY} r={110} fill="url(#hsw-sun)" opacity={0.55 + glow * 0.45} />
          <circle cx={sunX} cy={sunY} r={34} fill="#ffd864" />
          {walkthrough && focus.includes("panels") && glow > 0.2 && (
            <g className="hsw-rays">
              {[0, 1, 2].map((i) => (
                <line key={i} x1={sunX} y1={sunY} x2={430 + i * 90} y2={235} className="hsw-ray" style={{ animationDelay: `${i * 0.35}s` }} />
              ))}
            </g>
          )}
        </g>
      )}

      {/* Drifting clouds (fade out at night) */}
      <g opacity={0.25 + day * 0.65} aria-hidden="true">
        {[
          { x: 120, y: 120, k: 1, d: 0 },
          { x: 760, y: 70, k: 0.8, d: -24 },
          { x: 420, y: 170, k: 0.6, d: -48 },
        ].map((c, i) => (
          <g key={i} className="hsw-cloud" style={{ animationDelay: `${c.d}s` }}>
            <g transform={`translate(${c.x} ${c.y}) scale(${c.k})`} fill={mix("3a4766", "ffffff", day)}>
              <ellipse cx="0" cy="0" rx="58" ry="22" />
              <ellipse cx="-34" cy="6" rx="34" ry="16" />
              <ellipse cx="38" cy="4" rx="40" ry="18" />
              <ellipse cx="6" cy="-16" rx="32" ry="20" />
            </g>
          </g>
        ))}
      </g>

      {/* Ground */}
      <rect x="-1200" y="600" width="3600" height="100" fill="url(#hsw-ground)" />
      <rect x="-1200" y="600" width="3600" height="3" fill="rgba(0,0,0,0.12)" />

      {/* Utility pole & transformer */}
      <g className={`hsw-part ${active("grid") ? "" : "is-muted"}`}>
        <rect x="1106" y="200" width="9" height="400" fill="#6b5442" />
        <rect x="1060" y="218" width="100" height="7" rx="2" fill="#6b5442" />
        <rect x="1118" y="250" width="30" height="48" rx="6" fill={f.outage ? "#8a8f96" : "#9aa7b4"} />
        <line x1="1133" y1="250" x2="1133" y2="225" stroke="#55606b" strokeWidth="3" />
        {f.outage && (
          <g className="hsw-outage" transform="translate(1133 175)">
            <circle r="20" fill="#e04a2f" />
            <path d="M-5 -11 L4 -1 L-2 1 L5 11" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>

      {/* Garage */}
      <g className={`hsw-part ${active("ev") ? "" : "is-muted"}`}>
        <polygon points="52,426 160,368 268,426" fill="#3a3838" />
        <rect x="68" y="424" width="182" height="176" fill="#efe9e2" />
        <rect x="68" y="424" width="182" height="176" fill="none" stroke="#d8cfc6" strokeWidth="2" />
        {/* EV */}
        <g transform="translate(104 540)">
          <path d="M0 40 Q2 18 22 14 L44 2 Q58 -4 86 -2 L108 2 Q124 6 134 22 Q142 26 142 40 Z" fill="#2e4d6b" />
          <path d="M48 6 L64 2 L84 2 L98 6 L100 18 L46 18 Z" fill="#a9c6e2" opacity="0.8" />
          <circle cx="32" cy="42" r="13" fill="#1f1e1e" /><circle cx="32" cy="42" r="5" fill="#9aa" />
          <circle cx="112" cy="42" r="13" fill="#1f1e1e" /><circle cx="112" cy="42" r="5" fill="#9aa" />
          {evOn && <rect x="60" y="24" width="24" height="10" rx="2" fill={C.bat} className="hsw-pulse" />}
        </g>
        {/* Wall charger */}
        <rect x="80" y="478" width="18" height="40" rx="5" fill="#3b3a3a" />
        <circle cx="89" cy="490" r="3.5" fill={evOn ? C.bat : "#777"} className={evOn ? "hsw-pulse" : ""} />
        <path d="M89 518 Q92 545 120 556" stroke="#3b3a3a" strokeWidth="3" fill="none" />
      </g>

      {/* House */}
      <g className={`hsw-part ${active("home") || active("mainpanel") ? "" : "is-muted"}`}>
        <rect x="250" y="332" width="512" height="268" fill="#f6f1eb" />
        <rect x="250" y="332" width="512" height="268" fill="none" stroke="#d8cfc6" strokeWidth="2" />
        <line x1="250" y1="466" x2="762" y2="466" stroke="#d8cfc6" strokeWidth="5" />
        <line x1="506" y1="332" x2="506" y2="466" stroke="#e3dbd2" strokeWidth="4" />
        <line x1="470" y1="466" x2="470" y2="600" stroke="#e3dbd2" strokeWidth="4" />
        {/* lamp glow */}
        <circle cx="330" cy="400" r="70" fill="url(#hsw-lamp)" opacity={lights} />
        <circle cx="590" cy="400" r="70" fill="url(#hsw-lamp)" opacity={lights * 0.8} />
        <circle cx="360" cy="520" r="80" fill="url(#hsw-lamp)" opacity={lights} />
        {/* upstairs: bed + lamp, desk */}
        <rect x="282" y="430" width="96" height="22" rx="6" fill="#c9b8a6" />
        <rect x="282" y="418" width="26" height="16" rx="4" fill="#fff" />
        <line x1="420" y1="452" x2="420" y2="402" stroke="#7d6e62" strokeWidth="3" />
        <path d="M406 402 L434 402 L426 388 L414 388 Z" fill={lights ? "#ffd98a" : "#d9cbbd"} />
        <rect x="560" y="420" width="120" height="8" rx="2" fill="#a68b72" />
        <rect x="596" y="392" width="40" height="28" rx="3" fill={lights ? "#9fd0ff" : "#3a4552"} />
        {/* downstairs: sofa + TV, kitchen fridge */}
        <rect x="290" y="556" width="130" height="30" rx="10" fill="#8a9bb0" />
        <rect x="300" y="492" width="100" height="56" rx="4" fill="#1f1e1e" />
        <rect x="305" y="497" width="90" height="46" rx="2" fill={lights ? "#7fb9ff" : "#2b3440"} opacity={lights ? 0.9 : 1} />
        <rect x="560" y="490" width="56" height="106" rx="6" fill="#e9eef2" stroke="#c7cfd6" />
        <line x1="560" y1="530" x2="616" y2="530" stroke="#c7cfd6" />
        <rect x="606" y="500" width="4" height="18" rx="2" fill="#a9b3bc" />
        <rect x="626" y="540" width="56" height="56" rx="4" fill="#d6cbbf" />
      </g>

      {/* Main panel */}
      <g className={`hsw-part ${active("mainpanel") ? "" : "is-muted"}`}>
        <rect x="704" y="488" width="44" height="76" rx="4" fill="#9aa4ad" stroke="#7d8790" strokeWidth="2" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x="711" y={497 + i * 12} width="12" height="7" rx="1.5" fill="#555f68" />
            <rect x="729" y={497 + i * 12} width="12" height="7" rx="1.5" fill={i === 0 ? C.ac : "#555f68"} />
          </g>
        ))}
      </g>

      {/* Roof + panels */}
      <g className={`hsw-part ${active("panels") ? "" : "is-muted"}`}>
        <polygon points="226,336 336,178 676,178 786,336" fill="#3a3838" />
        <polygon points="226,336 336,178 676,178 786,336" fill="none" stroke="#2a2828" strokeWidth="3" />
        {[0, 1].map((r) =>
          [0, 1, 2, 3, 4].map((c) => {
            const x = 362 + c * 58;
            const y = 194 + r * 56;
            return (
              <g key={`${r}-${c}`}>
                <rect x={x} y={y} width="54" height="52" rx="2" fill="url(#hsw-panel)" stroke="#c9d3df" strokeWidth="1.5" />
                <path d={`M${x + 18} ${y} V${y + 52} M${x + 36} ${y} V${y + 52} M${x} ${y + 17} H${x + 54} M${x} ${y + 35} H${x + 54}`} stroke="#33507e" strokeWidth="1" />
                <rect x={x} y={y} width="54" height="52" fill="url(#hsw-glint)" opacity={glow * 0.9} className="hsw-glint" />
                {micro && <rect x={x + 19} y={y + 46} width="16" height="9" rx="2" fill={C.ac} stroke="#fff" strokeWidth="1" />}
              </g>
            );
          })
        )}
      </g>

      {/* Power flows (drawn above the house, below the equipment) */}
      <FlowPath id="pv" d="M652 300 L742 300 L800 346 L851 346 L851 372" power={f.pv} color={micro ? C.ac : C.dc} show={show("pv")} dim={dim("pv")} />
      <FlowPath id="bat" d="M880 420 L935 420 L935 446" power={f.charge} color={C.bat} show={show("bat")} dim={dim("bat")} />
      <FlowPath id="ac" d="M822 432 L796 432 L796 458 L726 458 L726 488" power={f.pv - f.charge} color={C.ac} show={show("ac")} dim={dim("ac")} />
      <FlowPath id="home" d="M704 526 L540 526 L540 382 L330 382" power={f.house} color={C.ac} show={show("home")} dim={dim("home")} />
      <FlowPath id="ev" d="M704 580 L240 580 L240 498 L98 498" power={f.ev} color={C.ac} show={show("ev")} dim={dim("ev")} />
      <FlowPath id="grid" d="M748 508 L786 508 L786 300 Q950 322 1064 226" power={f.grid} color={f.grid >= 0 ? C.ac : C.grid} show={show("grid") && !f.outage} dim={dim("grid")} />
      {f.outage && <path d="M786 300 Q950 322 1064 226" className="hsw-wire-down" />}

      {/* Inverter */}
      <g className={`hsw-part ${active("inverter") ? "" : "is-muted"}`}>
        <rect x="822" y="372" width="58" height="72" rx="8" fill="#eef1f4" stroke="#b8c1ca" strokeWidth="2" />
        <rect x="832" y="384" width="38" height="14" rx="3" fill="#1f2b38" />
        <text x="851" y="395" textAnchor="middle" className="hsw-lcd">{micro ? "GW" : f.pv > 0.05 ? f.pv.toFixed(1) : "0.0"}</text>
        <circle cx="851" cy="418" r="5" fill={f.pv > 0.05 || f.charge < -0.05 ? C.bat : "#9aa"} />
        <path d="M838 432 q6 -8 13 0 t13 0" stroke="#7d8790" strokeWidth="2" fill="none" />
      </g>

      {/* Battery */}
      <g className={`hsw-part ${active("battery") ? "" : "is-muted"}`}>
        <rect x="902" y="446" width="66" height="152" rx="10" fill="#f4f6f8" stroke="#b8c1ca" strokeWidth="2" />
        <rect x="912" y={588 - socH} width="46" height={socH} rx="5" fill={C.bat} opacity="0.85" className="hsw-soc" />
        <rect x="912" y="456" width="46" height="132" rx="5" fill="none" stroke="#d3dae1" />
        <text x="935" y="476" textAnchor="middle" className="hsw-soc-t">{Math.round(f.soc)}%</text>
      </g>

      {/* Meter */}
      <g className={`hsw-part ${active("meter") ? "" : "is-muted"}`}>
        <rect x="764" y="482" width="44" height="58" rx="8" fill="#e7ebee" stroke="#a9b3bc" strokeWidth="2" />
        <circle cx="786" cy="508" r="15" fill="#fff" stroke="#a9b3bc" />
        <g className={`hsw-meter ${Math.abs(f.grid) > 0.05 && !f.outage ? "is-on" : ""}`} style={{ animationDirection: f.grid > 0 ? "reverse" : "normal", animationDuration: `${clamp(3 / Math.max(Math.abs(f.grid), 0.3), 0.6, 6)}s`, transformOrigin: "786px 508px" }}>
          <line x1="786" y1="508" x2="786" y2="496" stroke="#1f1e1e" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>

      {/* Labels */}
      <Tag x={506} y={160} n={1} label="Solar panels" part="panels" active={active("panels")} onPick={onPick} />
      <Tag x={851} y={352} n={3} label="Inverter" part="inverter" active={active("inverter")} onPick={onPick} anchor="start" />
      <Tag x={984} y={470} n={5} label="Battery" part="battery" active={active("battery")} onPick={onPick} anchor="start" />
      <Tag x={692} y={468} n={4} label="Main panel" part="mainpanel" active={active("mainpanel")} onPick={onPick} anchor="end" />
      <Tag x={786} y={564} n={6} label="Meter" part="meter" active={active("meter")} onPick={onPick} />
      <Tag x={1100} y={150} n={6} label="ComEd grid" part="grid" active={active("grid")} onPick={onPick} anchor="end" />
      <Tag x={160} y={350} n={4} label="EV charger" part="ev" active={active("ev")} onPick={onPick} />
    </svg>
  );
}

/* ── Step mini-visuals ────────────────────────────────────────────────────── */
function MiniCell() {
  return (
    <svg viewBox="0 0 320 150" className="hsw-mini-svg" aria-hidden="true">
      <rect x="20" y="40" width="200" height="10" fill="#cfe6ff" />
      <rect x="20" y="50" width="200" height="34" fill="#4c7fd1" />
      <rect x="20" y="84" width="200" height="40" fill="#24477f" />
      <rect x="20" y="124" width="200" height="8" fill="#8c96a3" />
      <line x1="20" y1="84" x2="220" y2="84" stroke="#ffd25a" strokeWidth="2" strokeDasharray="4 4" />
      <text x="228" y="70" className="hsw-mini-t">N-type silicon</text>
      <text x="228" y="108" className="hsw-mini-t">P-type silicon</text>
      <text x="228" y="88" className="hsw-mini-t hsw-mini-acc">junction</text>
      {[50, 110, 170].map((x, i) => (
        <line key={x} x1={x - 30} y1={0} x2={x} y2={60} className="hsw-photon" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      {[60, 120, 180].map((x, i) => (
        <circle key={x} cx={x} cy={70} r={4} className="hsw-electron" style={{ animationDelay: `${0.4 + i * 0.5}s` }} />
      ))}
      <path d="M20 44 L6 44 L6 128 L20 128" stroke="#1f1e1e" strokeWidth="2" fill="none" />
      <text x="2" y="146" className="hsw-mini-t">electrons flow → DC current</text>
    </svg>
  );
}

function MiniWave() {
  return (
    <svg viewBox="0 0 320 120" className="hsw-mini-svg" aria-hidden="true">
      <text x="8" y="22" className="hsw-mini-t">DC in</text>
      <line x1="8" y1="44" x2="120" y2="44" stroke={C.dc} strokeWidth="4" className="hsw-mini-flow" />
      <rect x="128" y="22" width="56" height="48" rx="8" fill="#eef1f4" stroke="#b8c1ca" strokeWidth="2" />
      <text x="156" y="51" textAnchor="middle" className="hsw-mini-t">inverter</text>
      <text x="196" y="22" className="hsw-mini-t">AC out · 60 Hz</text>
      <path d="M192 46 q 8 -26 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0" stroke={C.ac} strokeWidth="4" fill="none" className="hsw-mini-flow" />
      <text x="8" y="104" className="hsw-mini-t">≈97% efficient · tracks peak power all day</text>
    </svg>
  );
}

function MiniBars({ rows }: { rows: { label: string; v: number; color: string }[] }) {
  const max = Math.max(4, ...rows.map((r) => Math.abs(r.v)));
  return (
    <ul className="hsw-bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <span className="hsw-bar"><span style={{ width: `${(Math.abs(r.v) / max) * 100}%`, background: r.color }} /></span>
          <strong>{kw(r.v)}</strong>
        </li>
      ))}
    </ul>
  );
}


/* ── 24-hour chart (Explore mode) ─────────────────────────────────────────── */
const PRICE = 0.17; // illustrative all-in ComEd residential rate, $/kWh
const DAY = Array.from({ length: 97 }, (_, i) => {
  const t = i * 0.25;
  return { t, pv: solarKw(t), load: houseKw(t) + evKw(t), soc: SOC_BY_QUARTER[Math.min(95, i)] };
});

function solarSoFar(t: number) {
  let kwh = 0;
  for (let x = 0; x < t; x += 0.25) kwh += solarKw(x) * Math.min(0.25, t - x);
  return kwh;
}

function DayChart({ t, onScrub }: { t: number; onScrub: (t: number) => void }) {
  const W = 340, H = 112, P = { l: 6, r: 6, t: 10, b: 20 };
  const max = 7;
  const x = (v: number) => P.l + (v / 24) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (v / max) * (H - P.t - P.b);
  const ySoc = (v: number) => H - P.b - (v / 100) * (H - P.t - P.b);
  const pvLine = DAY.map((d, i) => `${i ? "L" : "M"}${x(d.t).toFixed(1)} ${y(d.pv).toFixed(1)}`).join(" ");
  const pvArea = `${pvLine} L${x(24)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const loadLine = DAY.map((d, i) => `${i ? "L" : "M"}${x(d.t).toFixed(1)} ${y(d.load).toFixed(1)}`).join(" ");
  const socLine = DAY.map((d, i) => `${i ? "L" : "M"}${x(d.t).toFixed(1)} ${ySoc(d.soc).toFixed(1)}`).join(" ");
  const drag = useRef(false);
  const scrub = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const v = clamp(((e.clientX - r.left) / r.width) * W, P.l, W - P.r);
    onScrub(Math.round(((v - P.l) / (W - P.l - P.r)) * 24 * 4) / 4 % 24);
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="hsw-chart"
      aria-hidden="true"
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); scrub(e); }}
      onPointerMove={(e) => { if (drag.current) scrub(e); }}
      onPointerUp={() => { drag.current = false; }}
    >
      <defs>
        <linearGradient id="hsw-pv-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.dc} stopOpacity="0.55" />
          <stop offset="1" stopColor={C.dc} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {[0, 6, 12, 18, 24].map((h) => (
        <g key={h}>
          <line x1={x(h)} x2={x(h)} y1={P.t} y2={H - P.b} stroke="rgba(31,30,30,0.07)" />
          <text x={x(h)} y={H - 6} textAnchor={h === 0 ? "start" : h === 24 ? "end" : "middle"} className="hsw-chart-t">
            {h === 0 || h === 24 ? "12a" : h === 12 ? "12p" : h < 12 ? `${h}a` : `${h - 12}p`}
          </text>
        </g>
      ))}
      <path d={pvArea} fill="url(#hsw-pv-fill)" />
      <path d={pvLine} fill="none" stroke={C.dc} strokeWidth="2" />
      <path d={loadLine} fill="none" stroke="#6b6361" strokeWidth="1.6" strokeDasharray="4 3" />
      <path d={socLine} fill="none" stroke={C.bat} strokeWidth="1.8" />
      <line x1={x(t)} x2={x(t)} y1={P.t - 4} y2={H - P.b} stroke="#1f1e1e" strokeWidth="1.5" />
      <circle cx={x(t)} cy={y(solarKw(t))} r="4.5" fill="#fff" stroke={C.dc} strokeWidth="2.5" />
      <circle cx={x(t)} cy={ySoc(SOC_BY_QUARTER[Math.min(95, Math.round(t * 4))])} r="3.5" fill="#fff" stroke={C.bat} strokeWidth="2" />
    </svg>
  );
}

/* ── Main component ───────────────────────────────────────────────────────── */
export function HowSolarWorks({ id = "how-solar-works" }: { id?: string }) {
  const [mode, setMode] = useState<"walk" | "explore">("walk");
  const [step, setStep] = useState(0);
  const [micro, setMicro] = useState(false);
  const [outage, setOutage] = useState(false);
  const [exploreT, setExploreT] = useState(13);
  const [playing, setPlaying] = useState(false);
  const [shownT, setShownT] = useState(STEPS[0].time);
  const reduced = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const s = STEPS[step];
  const targetT = mode === "walk" ? s.time : exploreT;

  // Ease the scene's clock toward the chosen time (sky, sun and flows move together).
  const shownRef = useRef(shownT);
  useEffect(() => {
    shownRef.current = shownT;
  }, [shownT]);
  useEffect(() => {
    if (mode === "explore") return;
    const from = shownRef.current;
    const to = targetT;
    if (reduced.current || Math.abs(to - from) < 0.01) {
      const id = requestAnimationFrame(() => setShownT(to));
      return () => cancelAnimationFrame(id);
    }
    const start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const k = clamp((now - start) / 900);
      const e = 1 - (1 - k) ** 3;
      setShownT(from + (to - from) * e);
      if (k < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [targetT, mode]);

  // "Play the day" in explore mode.
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setExploreT((t) => (t + dt * 1.1) % 24);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const t = mode === "walk" ? shownT : exploreT;
  const simSoc = SOC_BY_QUARTER[Math.floor(((t % 24) + 24) % 24 * 4) % 96];
  const soc = mode === "walk" && s.soc !== undefined ? s.soc : simSoc;
  const f = flowsAt(t, soc, mode === "walk" ? !!s.outage : outage);

  const go = useCallback((i: number) => setStep(clamp(i, 0, STEPS.length - 1)), []);
  const pick = useCallback(
    (p: PartId) => {
      setMode("walk");
      setPlaying(false);
      go(PART_STEP[p]);
    },
    [go]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (mode !== "walk") return;
    if (e.key === "ArrowRight") go(step + 1);
    if (e.key === "ArrowLeft") go(step - 1);
  };

  const gridLabel = f.outage ? "Grid down" : f.grid > 0.05 ? "Sending to grid" : f.grid < -0.05 ? "Drawing from grid" : "Grid idle";

  const miniFor = (kind: Mini) => {
    switch (kind) {
      case "cell":
        return <MiniCell />;
      case "micro":
        return (
          <div className="hsw-toggle" role="group" aria-label="Inverter type">
            <button type="button" className={!micro ? "is-on" : ""} aria-pressed={!micro} onClick={() => setMicro(false)}>
              String inverter
              <small>One inverter on the wall. Great value for open, unshaded roofs.</small>
            </button>
            <button type="button" className={micro ? "is-on" : ""} aria-pressed={micro} onClick={() => setMicro(true)}>
              Microinverters
              <small>One per panel. Best for shade or complex roofs; panel-level monitoring.</small>
            </button>
          </div>
        );
      case "wave":
        return <MiniWave />;
      case "circuits":
        return (
          <MiniBars
            rows={[
              { label: "Solar in", v: f.pv - f.charge, color: C.ac },
              { label: "Lights, fridge & HVAC", v: f.house, color: "#9f908d" },
              { label: "EV charger", v: f.ev, color: C.bat },
            ]}
          />
        );
      case "battery":
        return (
          <MiniBars
            rows={[
              { label: "Solar production", v: f.pv, color: C.dc },
              { label: "Home & EV", v: f.house + f.ev, color: "#9f908d" },
              { label: "Into battery", v: f.charge, color: C.bat },
            ]}
          />
        );
      case "meter":
        return (
          <MiniBars
            rows={[
              { label: "Solar production", v: f.pv, color: C.dc },
              { label: "Used at home", v: f.house + f.ev, color: "#9f908d" },
              { label: "Sent to ComEd", v: f.grid, color: C.ac },
            ]}
          />
        );
      case "night":
        return (
          <MiniBars
            rows={[
              { label: "Home use", v: f.house, color: "#9f908d" },
              { label: "From battery", v: -f.charge, color: C.bat },
              { label: "From grid", v: -f.grid, color: C.grid },
            ]}
          />
        );
      case "outage":
        return (
          <MiniBars
            rows={[
              { label: "Essential circuits", v: f.house, color: "#9f908d" },
              { label: "From battery", v: Math.max(0, -f.charge), color: C.bat },
              { label: "From solar", v: f.pv, color: C.dc },
            ]}
          />
        );
    }
  };

  return (
    <div className="hsw" id={id} ref={rootRef} onKeyDown={onKey}>
      <div className="hsw-top">
        <div className="hsw-modes" role="tablist" aria-label="View">
          <button type="button" role="tab" aria-selected={mode === "walk"} className={mode === "walk" ? "is-on" : ""} onClick={() => { setMode("walk"); setPlaying(false); }}>
            Step-by-step
          </button>
          <button type="button" role="tab" aria-selected={mode === "explore"} className={mode === "explore" ? "is-on" : ""} onClick={() => { setMode("explore"); setExploreT(shownT); }}>
            Explore a day
          </button>
        </div>
        <ul className="hsw-legend" aria-label="Legend">
          <li><i style={{ background: C.dc }} /> DC power</li>
          <li><i style={{ background: C.ac }} /> AC power</li>
          <li><i style={{ background: C.bat }} /> Battery</li>
          <li><i style={{ background: C.grid }} /> From grid</li>
        </ul>
      </div>

      <div className="hsw-stage">
        <div className="hsw-scene">
          <Scene f={f} micro={micro} focus={s.focus} flows={s.flows} onPick={pick} walkthrough={mode === "walk"} />
          <div className="hsw-clock" aria-hidden="true">{clock(t)}</div>
          <dl className="hsw-readout" aria-live="off">
            <div><dt>Solar</dt><dd style={{ color: C.dc }}>{kw(f.pv)}</dd></div>
            <div><dt>Home use</dt><dd>{kw(f.house + f.ev)}</dd></div>
            <div><dt>Battery</dt><dd style={{ color: C.bat }}>{Math.round(f.soc)}%<small>{f.charge > 0.05 ? ` ↑ ${kw(f.charge)}` : f.charge < -0.05 ? ` ↓ ${kw(f.charge)}` : ""}</small></dd></div>
            <div><dt>{gridLabel}</dt><dd style={{ color: f.grid < 0 ? C.grid : C.ac }}>{f.outage ? "—" : kw(f.grid)}</dd></div>
          </dl>
        </div>

        <div className="hsw-card">
          {/* Both panes share one grid cell, so the card keeps the height of its tallest step. */}
          <div className={`hsw-pane ${mode === "walk" ? "" : "is-off"}`}>
            <ol className="hsw-steps" aria-label="Steps">
              {STEPS.map((st, i) => (
                <li key={st.title}>
                  <button type="button" className={i === step ? "is-on" : i < step ? "is-done" : ""} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                    <span>{i + 1}</span>
                    <em>{st.short}</em>
                  </button>
                </li>
              ))}
            </ol>
            <div className="hsw-stack" aria-live="polite">
              {STEPS.map((st, i) => (
                <div key={st.title} className={`hsw-body ${i === step ? "" : "is-off"}`} aria-hidden={i !== step}>
                  <p className="hsw-count">Step {i + 1} of {STEPS.length}</p>
                  <h3 className="hsw-title">{st.title}</h3>
                  <p className="hsw-text">{st.body}</p>
                  <div className="hsw-mini">{miniFor(st.mini)}</div>
                  <div className="hsw-note">
                    <span className="hsw-note-k">Engineer&apos;s note</span>
                    <p>{st.note}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="hsw-nav">
              <button type="button" className="virya-btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>← Back</button>
              {step < STEPS.length - 1 ? (
                <button type="button" className="virya-btn-primary" onClick={() => go(step + 1)}>Next: {STEPS[step + 1].short} →</button>
              ) : (
                <button type="button" className="virya-btn-primary" onClick={() => { setMode("explore"); setExploreT(13); }}>Explore a full day →</button>
              )}
            </div>
          </div>
          <div className={`hsw-pane ${mode === "explore" ? "" : "is-off"}`}>
            <div className="hsw-body">
              <p className="hsw-count">Explore a day</p>
              <h3 className="hsw-title">24 hours with solar + battery</h3>
              <p className="hsw-sub">8 kW system · 13.5 kWh battery · drag the chart</p>
              <div className="hsw-chart-wrap">
                <DayChart t={exploreT} onScrub={(v) => { setPlaying(false); setExploreT(v); }} />
                <ul className="hsw-chart-key" aria-hidden="true">
                  <li><i style={{ background: C.dc }} /> Solar</li>
                  <li><i className="is-dash" /> Home use</li>
                  <li><i style={{ background: C.bat }} /> Battery %</li>
                </ul>
              </div>
              <div className="hsw-time">
                <label htmlFor={`${id}-time`} className="sr-only">Time of day</label>
                <Range id={`${id}-time`} min={0} max={23.75} step={0.25} value={exploreT} aria-valuetext={clock(exploreT)} onChange={(e) => { setPlaying(false); setExploreT(Number(e.target.value)); }} />
              </div>
              <div className="hsw-ctrls">
                <button type="button" className="virya-btn-primary hsw-play" onClick={() => setPlaying((p) => !p)}>
                  {playing ? "❚❚ Pause" : "▶ Play"}
                </button>
                <label className="hsw-switch">
                  <input type="checkbox" checked={outage} onChange={(e) => setOutage(e.target.checked)} />
                  <span /> Outage
                </label>
                <label className="hsw-switch">
                  <input type="checkbox" checked={micro} onChange={(e) => setMicro(e.target.checked)} />
                  <span /> Microinverters
                </label>
              </div>
              <div className="hsw-tally">
                <div><span>Solar made so far</span><strong>{solarSoFar(exploreT).toFixed(1)} kWh</strong></div>
                <div><span>Worth about</span><strong className="is-money">${(solarSoFar(exploreT) * PRICE).toFixed(2)}</strong></div>
                <div><span>Full day</span><strong>${(solarSoFar(24) * PRICE).toFixed(2)}</strong></div>
              </div>
              {f.outage && f.curtailed > 0.05 && (
                <p className="hsw-fine">Battery full during the outage, so the inverter dials production back to match what the home needs.</p>
              )}
            </div>
          </div>
        </div>
      </div>
      {mode === "explore" && (
        <p className="hsw-foot">Illustrative clear summer day at 17¢/kWh. We model your real roof, usage and rate in your free design.</p>
      )}

      <style>{`
        .hsw { --hsw-r: 24px; }
        .hsw-top { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 16px; }
        .hsw-modes { display: inline-flex; background: #fff; border: 1px solid rgba(31,30,30,0.1); border-radius: 999px; padding: 4px; }
        .hsw-modes button { border: 0; background: transparent; padding: 10px 20px; border-radius: 999px; font-size: 15px; color: #4a4645; cursor: pointer; transition: background .2s, color .2s; }
        .hsw-modes button.is-on { background: #1f1e1e; color: #fff; }
        .hsw-legend { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13.5px; color: #6b6361; }
        .hsw-legend li { display: inline-flex; align-items: center; gap: 7px; }
        .hsw-legend i { width: 18px; height: 5px; border-radius: 3px; display: inline-block; }
        .hsw-stage { display: grid; grid-template-columns: minmax(0, 1.62fr) minmax(400px, 1fr); gap: 20px; align-items: stretch; }
        .hsw-scene { position: relative; display: flex; flex-direction: column; border-radius: var(--hsw-r); overflow: hidden; background: #0b1430; box-shadow: 0 30px 70px -30px rgba(15,20,30,0.45); }
        .hsw-svg { display: block; width: 100%; flex: 1 1 0; min-height: 0; aspect-ratio: 1200 / 700; overflow: visible; }
        .hsw-clock { position: absolute; top: 16px; left: 16px; background: rgba(255,255,255,0.9); color: #1f1e1e; border-radius: 999px; padding: 7px 14px; font-size: 14px; font-variant-numeric: tabular-nums; box-shadow: 0 6px 18px rgba(0,0,0,0.15); }
        .hsw-readout { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); background: #fff; border-top: 1px solid rgba(31,30,30,0.08); }
        .hsw-readout > div { padding: 14px 16px; }
        .hsw-readout > div + div { border-left: 1px solid rgba(31,30,30,0.08); }
        .hsw-readout dt { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: #9f908d; white-space: nowrap; }
        .hsw-readout dd { font-size: 22px; color: #1f1e1e; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; margin-top: 2px; }
        .hsw-readout small { font-size: 13px; color: #6b6361; }
        .hsw-part { transition: opacity .5s ease, filter .5s ease; }
        .hsw-part.is-muted { opacity: .38; filter: saturate(.4); }
        .hsw-wire { fill: none; stroke: rgba(40,40,40,0.28); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
        .hsw-dots { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 18; opacity: 0; transition: opacity .4s ease, stroke-width .4s ease; animation: hswFlow linear infinite; }
        .hsw-dots.is-on { opacity: 1; }
        .hsw-flow.is-dim .hsw-dots { opacity: 0 !important; }
        .hsw-flow.is-dim .hsw-wire { stroke: rgba(40,40,40,0.14); }
        @keyframes hswFlow { to { stroke-dashoffset: -38; } }
        .hsw-wire-down { fill: none; stroke: #e04a2f; stroke-width: 3; stroke-dasharray: 8 8; }
        .hsw-outage { animation: hswPulse 1.4s ease-in-out infinite; }
        .hsw-tag { cursor: pointer; }
        .hsw-tag rect { fill: rgba(255,255,255,0.94); stroke: rgba(31,30,30,0.12); transition: fill .2s; }
        .hsw-tag text { font-size: 14px; fill: #1f1e1e; font-family: inherit; }
        .hsw-tag .hsw-tag-n { fill: #1f1e1e; }
        .hsw-tag .hsw-tag-nt { fill: #fff; font-size: 12px; }
        .hsw-tag.is-active .hsw-tag-n { fill: #ff5938; }
        .hsw-tag:not(.is-active) { opacity: .7; }
        .hsw-tag:hover rect, .hsw-tag:focus-visible rect { fill: #fff3ef; stroke: #ff5938; }
        .hsw-tag:focus { outline: none; }
        .hsw-lcd { font-size: 10px; fill: #7ff0b8; font-family: ui-monospace, monospace; }
        .hsw-soc { transition: y .6s ease, height .6s ease; }
        .hsw-soc-t { font-size: 15px; fill: #1f1e1e; font-weight: 600; }
        .hsw-meter.is-on { animation: hswSpin linear infinite; }
        @keyframes hswSpin { to { transform: rotate(360deg); } }
        .hsw-star { animation: hswTwinkle 3s ease-in-out infinite; }
        @keyframes hswTwinkle { 50% { opacity: .3; } }
        .hsw-cloud { animation: hswDrift 90s linear infinite; }
        @keyframes hswDrift { from { transform: translateX(-260px); } to { transform: translateX(1300px); } }
        .hsw-pulse { animation: hswPulse 1.6s ease-in-out infinite; }
        @keyframes hswPulse { 50% { opacity: .45; } }
        .hsw-ray { stroke: #ffd864; stroke-width: 3; stroke-dasharray: 10 22; stroke-linecap: round; opacity: .85; animation: hswRay 1.4s linear infinite; }
        @keyframes hswRay { from { stroke-dashoffset: 64; } to { stroke-dashoffset: 0; } }
        .hsw-glint { transition: opacity .6s ease; }
        .hsw-card { display: grid; min-width: 0; background: #fff; border-radius: var(--hsw-r); border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 30px 70px -40px rgba(15,20,30,0.35); }
        .hsw-pane { grid-area: 1 / 1; min-width: 0; padding: clamp(18px, 1.7vw, 28px); display: flex; flex-direction: column; }
        .hsw-stack { display: grid; flex: 1; }
        .hsw-stack > .hsw-body { grid-area: 1 / 1; min-width: 0; }
        .hsw-pane.is-off, .hsw-body.is-off { visibility: hidden; animation: none; }
        .hsw-steps { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; margin-bottom: 16px; flex-shrink: 0; }
        .hsw-steps button { width: 100%; border: 0; background: transparent; padding: 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .hsw-steps span { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; background: #f2eeea; color: #6b6361; transition: background .25s, color .25s, transform .25s; }
        .hsw-steps em { font-style: normal; font-size: 11px; color: #9f908d; text-align: center; line-height: 1.2; }
        .hsw-steps .is-done span { background: #ffd9cf; color: #b83c22; }
        .hsw-steps .is-on span { background: #ff5938; color: #fff; transform: scale(1.12); }
        .hsw-steps .is-on em { color: #1f1e1e; }
        .hsw-body { animation: hswIn .5s var(--ease-out, ease); }
        .hsw-text-sm { font-size: 15px; line-height: 1.55; }
        .hsw-chart-wrap { margin-top: 12px; background: #f8f5f2; border-radius: 14px; padding: 10px 10px 8px; }
        .hsw-chart { width: 100%; height: auto; display: block; cursor: ew-resize; touch-action: none; }
        .hsw-chart-t { font-size: 10px; fill: #9f908d; font-family: inherit; }
        .hsw-chart-key { display: flex; gap: 14px; font-size: 12px; color: #6b6361; margin-top: 4px; padding-left: 4px; }
        .hsw-chart-key li { display: inline-flex; align-items: center; gap: 6px; }
        .hsw-chart-key i { width: 14px; height: 3px; border-radius: 2px; display: inline-block; }
        .hsw-chart-key i.is-dash { background: repeating-linear-gradient(90deg, #6b6361 0 4px, transparent 4px 7px); }
        .hsw-tally { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 10px 14px; padding: 12px 16px; background: #fff6f3; border-radius: 14px; }
        .hsw-sub { font-size: 13.5px; color: #9f908d; margin-top: 4px; }
        .hsw-tally span { display: block; font-size: 11.5px; letter-spacing: .08em; text-transform: uppercase; color: #9f908d; }
        .hsw-tally strong { font-weight: 400; font-size: 19px; color: #1f1e1e; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .hsw-tally strong.is-money { color: #1d8a5f; }
        @keyframes hswIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .hsw-count { font-size: 12.5px; letter-spacing: .1em; text-transform: uppercase; color: #ff5938; }
        .hsw-title { font-size: clamp(24px, 2.2vw, 32px); font-weight: 400; letter-spacing: -0.02em; line-height: 1.12; color: #1f1e1e; margin-top: 8px; }
        .hsw-text { margin-top: 10px; color: #4a4645; font-size: 15.5px; line-height: 1.6; }
        .hsw-mini { margin-top: 14px; }
        .hsw-mini .hsw-mini-svg { max-height: 132px; }
        .hsw-mini-svg { width: 100%; height: auto; display: block; background: #f8f5f2; border-radius: 14px; padding: 8px; }
        .hsw-mini-t { font-size: 11.5px; fill: #4a4645; font-family: inherit; }
        .hsw-mini-acc { fill: #c48a00; }
        .hsw-photon { stroke: #ffc83a; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 14 80; animation: hswPhoton 1.5s linear infinite; }
        @keyframes hswPhoton { from { stroke-dashoffset: 94; } to { stroke-dashoffset: 0; } }
        .hsw-electron { fill: #fff; stroke: #1f1e1e; stroke-width: 1.5; animation: hswElectron 1.5s ease-in infinite; }
        @keyframes hswElectron { 0% { transform: translate(0,0); opacity: 0; } 20% { opacity: 1; } 100% { transform: translate(-40px,-26px); opacity: 0; } }
        .hsw-mini-flow { stroke-dasharray: 6 6; animation: hswFlow 1.2s linear infinite; }
        .hsw-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .hsw-toggle button { text-align: left; border: 1.5px solid rgba(31,30,30,0.12); background: #fff; border-radius: 14px; padding: 14px; font-size: 15px; color: #1f1e1e; cursor: pointer; transition: border-color .2s, background .2s; }
        .hsw-toggle button small { display: block; font-size: 12.5px; color: #6b6361; margin-top: 6px; line-height: 1.45; }
        .hsw-toggle button.is-on { border-color: #ff5938; background: #fff6f3; }
        .hsw-bars { display: grid; gap: 10px; margin-top: 4px; }
        .hsw-bars li { display: grid; grid-template-columns: minmax(120px, 1.2fr) 1.5fr 64px; align-items: center; gap: 12px; font-size: 14px; color: #4a4645; }
        .hsw-bars strong { font-weight: 400; color: #1f1e1e; text-align: right; font-variant-numeric: tabular-nums; }
        .hsw-bar { height: 8px; background: #f2eeea; border-radius: 99px; overflow: hidden; }
        .hsw-bar span { display: block; height: 100%; border-radius: 99px; transition: width .5s ease; }
        .hsw-note { margin-top: 18px; padding: 14px 16px; background: #f8f5f2; border-left: 3px solid #ff5938; border-radius: 0 12px 12px 0; }
        .hsw-note-k { font-size: 11.5px; letter-spacing: .1em; text-transform: uppercase; color: #9f908d; }
        .hsw-note p { font-size: 14.5px; line-height: 1.6; color: #3a3736; margin-top: 4px; }
        .hsw-nav { display: flex; justify-content: space-between; gap: 10px; margin-top: 16px; flex-wrap: wrap; flex-shrink: 0; padding-top: 14px; border-top: 1px solid rgba(31,30,30,0.06); }
        .hsw-nav button:disabled { opacity: .35; cursor: default; }
        .hsw-time { margin-top: 10px; }
        .hsw-time label { display: flex; justify-content: space-between; font-size: 14px; color: #6b6361; margin-bottom: 8px; }
        .hsw-time strong { color: #1f1e1e; font-weight: 400; font-variant-numeric: tabular-nums; }
        .hsw-ticks { display: flex; justify-content: space-between; font-size: 11.5px; color: #9f908d; margin-top: 6px; }
        .hsw-ctrls { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; margin: 12px 0; }
        .hsw-play { padding: 10px 18px; font-size: 15px; }
        .hsw-foot { font-size: 12.5px; color: #9f908d; text-align: right; margin: 10px auto 0; max-width: none; }
        .hsw-switch { display: inline-flex; align-items: center; gap: 10px; font-size: 14.5px; color: #1f1e1e; cursor: pointer; }
        .hsw-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
        .hsw-switch span { width: 40px; height: 24px; border-radius: 99px; background: #d9d2cb; position: relative; transition: background .2s; flex-shrink: 0; }
        .hsw-switch span::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform .2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
        .hsw-switch input:checked + span { background: #ff5938; }
        .hsw-switch input:checked + span::after { transform: translateX(16px); }
        .hsw-switch input:focus-visible + span { outline: 2px solid #ff5938; outline-offset: 2px; }
        .hsw-fine { font-size: 12.5px; color: #9f908d; margin-top: 14px; line-height: 1.5; }
        /* Short laptop screens: tighten the card so the whole graphic stays on one screen. */
        @media (min-width: 1025px) and (max-height: 820px) {
          .hsw-pane { padding: 16px 20px; }
          .hsw-steps { margin-bottom: 10px; }
          .hsw-title { font-size: 23px; margin-top: 4px; }
          .hsw-text { font-size: 14.5px; line-height: 1.5; margin-top: 6px; }
          .hsw-mini { margin-top: 10px; }
          .hsw-mini .hsw-mini-svg { max-height: 104px; }
          .hsw-note { margin-top: 10px; padding: 9px 14px; }
          .hsw-note p { font-size: 13.5px; line-height: 1.5; margin-top: 2px; }
          .hsw-nav { margin-top: 10px; padding-top: 10px; }
          .hsw-toggle button { padding: 10px 12px; }
        }
        @media (max-width: 1024px) {
          .hsw-stage { grid-template-columns: minmax(0, 1fr); }
          .hsw-svg { flex: none; height: auto; }
          .hsw-pane.is-off, .hsw-body.is-off { display: none; }
        }
        @media (max-width: 640px) {
          .hsw-readout { grid-template-columns: 1fr 1fr; }
          .hsw-readout > div:nth-child(3) { border-left: 0; }
          .hsw-readout > div:nth-child(n+3) { border-top: 1px solid rgba(31,30,30,0.08); }
          .hsw-readout dd { font-size: 19px; }
          .hsw-steps { grid-template-columns: repeat(4, 1fr); row-gap: 12px; }
          .hsw-toggle { grid-template-columns: 1fr; }
          .hsw-svg { aspect-ratio: 1200 / 820; }
          .hsw-tag > rect, .hsw-tag > text { display: none; }
          .hsw-tag-dot { transform: scale(2.7); transform-box: fill-box; transform-origin: center; }
          .hsw-bars li { grid-template-columns: minmax(96px, 1.1fr) 1fr 60px; gap: 8px; font-size: 13.5px; }
          .hsw-nav button { flex: 1 1 auto; }
          .hsw-legend { font-size: 12.5px; gap: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hsw-dots, .hsw-meter.is-on, .hsw-star, .hsw-cloud, .hsw-pulse, .hsw-ray, .hsw-photon, .hsw-electron, .hsw-mini-flow, .hsw-outage { animation: none !important; }
          .hsw-dots { stroke-dasharray: none; }
          .hsw-body { animation: none; }
        }
      `}</style>
    </div>
  );
}
