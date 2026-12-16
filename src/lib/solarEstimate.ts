// Savings maths for the roof-check calculator. Every assumption is here and is shown to visitors.
//
// Sources, read December 2026. Review yearly:
// - System and battery prices: EnergySage state averages, before incentives
//   (energysage.com/local-data/solar-panel-cost/il/ and /energy-storage-cost/il/).
// - Electricity prices: EIA Electric Power Monthly, table 5.6.B, residential, Jan-Sep 2026.
// - Illinois export credit: ComEd price to compare, Oct 2026 - May 2027 (about 10.1¢).
// - REC prices: Illinois Shines 2026-27 price list, small projects (Group A Ameren, Group B ComEd).
// - Business electricity prices: EIA table 5.6.B, commercial, Jan-Sep 2026.
// - Business system prices: Berkeley Lab, Tracking the Sun 2024, range of state medians for
//   non-residential systems up to 100 kW and over 100 kW (installed 2023, the latest edition).
// - Lease/PPA: Illinois offers around 12-15¢ per kWh rising about 2.9% a year.

export type StateCode = "IL" | "WI" | "IN" | "MI";
export type Goal = "solar" | "solar-battery" | "battery" | "maintenance";
/** Homes, or businesses and non-profits. */
export type Kind = "home" | "business";
export type PayBy = "lease" | "loan" | "cash";
export interface Span { lo: number; hi: number }

const STATES: Record<StateCode, { rate: number; businessRate: number; exportRate: number; perWatt: number; utilities: string[] }> = {
  IL: { rate: 0.19, businessRate: 0.14, exportRate: 0.1, perWatt: 2.88, utilities: ["Commonwealth Edison (ComEd)", "Ameren Illinois"] },
  WI: { rate: 0.19, businessRate: 0.14, exportRate: 0.08, perWatt: 3.01, utilities: ["We Energies", "Alliant Energy", "Madison Gas and Electric"] },
  IN: { rate: 0.17, businessRate: 0.14, exportRate: 0.08, perWatt: 2.56, utilities: ["NIPSCO", "AES Indiana", "Duke Energy", "Indiana Michigan Power"] },
  MI: { rate: 0.22, businessRate: 0.16, exportRate: 0.08, perWatt: 2.86, utilities: ["Consumers Energy", "DTE Energy", "Indiana Michigan Power"] },
};

export const ASSUME = {
  years: 25,
  escalation: 0.03,
  degradation: 0.005,
  loanApr: 0.0799,
  loanYears: 20,
  leaseRate: { lo: 0.12, hi: 0.15 },
  leaseEscalation: 0.029,
  /** Shown range around the state average price. */
  spread: 0.08,
  batteryKwh: 13,
  battery: { lo: 14174, hi: 16640 },
  comedRebatePerKw: 300,
  /** ComEd's lower rebate for business systems over 100 kW. */
  comedRebateLargePerKw: 250,
  businessWatt: { small: { lo: 2.6, hi: 4.1 }, large: { lo: 1.8, hi: 2.6 } },
  recYears: 15,
  /** Share of the REC payment assumed to reach the customer. Confirm with Sam. */
  recShare: { lo: 0.65, hi: 0.85 },
} as const;

export const utilitiesFor = (s: StateCode) => [...STATES[s].utilities, "Another utility", "Don't know"];
export const rateFor = (s: StateCode, kind: Kind = "home") => (kind === "home" ? STATES[s].rate : STATES[s].businessRate);
export const exportRateFor = (s: StateCode) => STATES[s].exportRate;
export const yearlyUse = (bill: number, s: StateCode, kind: Kind = "home") => (bill * 12) / rateFor(s, kind);

/** The most we show for a home. */
export const HOME_LIMITS = { panels: 50, batteries: 4 };
/** Batteries for a building, in the same proportion to its panels as a home. */
export const maxBatteries = (kind: Kind, roofPanels: number) =>
  kind === "home" ? HOME_LIMITS.batteries : Math.max(HOME_LIMITS.batteries, Math.round((roofPanels * HOME_LIMITS.batteries) / HOME_LIMITS.panels));

const growth = (rate: number, years: number) => Array.from({ length: years }, (_, y) => (1 + rate) ** y).reduce((a, b) => a + b, 0);

export function loanPayment(principal: number, apr = ASSUME.loanApr, years = ASSUME.loanYears) {
  const r = apr / 12;
  return (principal * r) / (1 - (1 + r) ** (-years * 12));
}

/** Illinois Shines price per REC, or null when the size or state falls outside the price list. */
function recPrice(s: StateCode, utility: string, kwAc: number) {
  if (s !== "IL" || kwAc > 25) return null;
  const comed = !utility.startsWith("Ameren");
  return kwAc <= 10 ? (comed ? 80.77 : 70.37) : comed ? 79.21 : 60.92;
}

/** Businesses run mostly in daylight, so they use more of their solar as it's made. */
export const ownShare = (kind: Kind, batteries: number) => (kind === "business" ? (batteries ? 0.85 : 0.7) : batteries ? Math.min(0.85, 0.6 + 0.1 * batteries) : 0.4);

export interface EstimateInput {
  kind: Kind;
  state: StateCode;
  utility: string;
  bill: number;
  kw: number;
  /** First-year AC output of the chosen panels. */
  kwh: number;
  batteries: number;
  payBy: PayBy;
  incentives: boolean;
}

export function estimate(i: EstimateInput) {
  const st = STATES[i.state];
  const rate = rateFor(i.state, i.kind);
  const use = yearlyUse(i.bill, i.state, i.kind);
  // Share of the solar used on site; the rest is exported at the lower supply-only credit.
  const own = ownShare(i.kind, i.batteries);
  const useful = Math.min(i.kwh, use);
  const yearOne = useful * (own * rate + (1 - own) * st.exportRate);

  const solarGrowth = Array.from({ length: ASSUME.years }, (_, y) => (1 + ASSUME.escalation) ** y * (1 - ASSUME.degradation) ** y).reduce((a, b) => a + b, 0);
  const without = i.bill * 12 * growth(ASSUME.escalation, ASSUME.years);
  const avoided = yearOne * solarGrowth;
  const remaining = Math.max(0, without - avoided);

  const watts = i.kw * 1000;
  const battery = { lo: i.batteries * ASSUME.battery.lo, hi: i.batteries * ASSUME.battery.hi };
  const perWatt: Span = i.kind === "home" ? { lo: st.perWatt * (1 - ASSUME.spread), hi: st.perWatt * (1 + ASSUME.spread) } : ASSUME.businessWatt[i.kw > 100 ? "large" : "small"];
  const price: Span = { lo: watts * perWatt.lo + battery.lo, hi: watts * perWatt.hi + battery.hi };

  const kwAc = i.kw * 0.86;
  const rec = i.kw > 0 ? recPrice(i.state, i.utility, kwAc) : null;
  const recFull = rec ? (i.kwh / 1000) * ASSUME.recYears * rec : 0;
  const comed = i.state === "IL" && !i.utility.startsWith("Ameren") && !i.utility.startsWith("Another");
  const rebate = comed ? i.kw * (i.kw > 100 ? ASSUME.comedRebateLargePerKw : ASSUME.comedRebatePerKw) : 0;
  // The customer's share of the REC payment depends on the contract, so this is an assumption.
  const help: Span = { lo: rebate + recFull * ASSUME.recShare.lo, hi: rebate + recFull * ASSUME.recShare.hi };
  const on = i.incentives && i.payBy !== "lease";
  const net: Span = on ? { lo: Math.max(0, price.lo - help.hi), hi: Math.max(0, price.hi - help.lo) } : price;

  const leaseGrowth = Array.from({ length: ASSUME.years }, (_, y) => (1 + ASSUME.leaseEscalation) ** y * (1 - ASSUME.degradation) ** y).reduce((a, b) => a + b, 0);
  const monthly: Record<PayBy, Span> = {
    cash: { lo: 0, hi: 0 },
    loan: { lo: loanPayment(net.lo), hi: loanPayment(net.hi) },
    // Leases price by output; batteries are added as the loan-equivalent payment.
    lease: {
      lo: (i.kwh * ASSUME.leaseRate.lo) / 12 + (battery.lo ? loanPayment(battery.lo) : 0),
      hi: (i.kwh * ASSUME.leaseRate.hi) / 12 + (battery.hi ? loanPayment(battery.hi) : 0),
    },
  };
  const total = (p: PayBy, e: "lo" | "hi") =>
    p === "cash"
      ? net[e]
      : p === "loan"
        ? monthly.loan[e] * 12 * ASSUME.loanYears
        : i.kwh * ASSUME.leaseRate[e] * leaseGrowth + (battery[e] ? loanPayment(battery[e]) * 12 * ASSUME.loanYears : 0);
  const pay: Span = { lo: total(i.payBy, "lo"), hi: total(i.payBy, "hi") };
  const savings: Span = { lo: without - remaining - pay.hi, hi: without - remaining - pay.lo };

  const payback = (cost: number) => {
    let left = cost;
    for (let y = 0; y < 40; y++) {
      const s = yearOne * (1 + ASSUME.escalation) ** y * (1 - ASSUME.degradation) ** y;
      if (left <= s) return y + (s ? left / s : 0);
      left -= s;
    }
    return 40;
  };
  return {
    use,
    offset: use ? Math.min(1, i.kwh / use) : 0,
    yearOne,
    without,
    remaining,
    price,
    help,
    recIncluded: Boolean(rec),
    net,
    monthly,
    pay,
    savings,
    payback: yearOne > 0 ? { lo: payback(net.lo), hi: payback(net.hi) } : null,
  };
}

/** Panels needed to cover the year's use, best spots first. `panels` is already cut to the limit. */
export function panelsFor(use: number, panels: { kwh: number }[]) {
  let sum = 0;
  for (let n = 0; n < panels.length; n++) {
    if (sum >= use * 0.98) return Math.min(panels.length, Math.max(4, n));
    sum += panels[n].kwh;
  }
  return panels.length;
}
