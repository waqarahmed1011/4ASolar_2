"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Bookmark, Check, ChevronDown, Pencil, Star } from "lucide-react";
import { SavePdfButton } from "@/components/SavePdfButton";
import { ESTIMATE_KEY, track } from "@/lib/analytics";
import { notSent, submitNetlifyForm } from "@/lib/netlifyForms";
import { exampleBuilding, exampleRoof } from "@/lib/roofModel";
import { SITE } from "@/lib/site";
import { ASSUME, HOME_LIMITS, estimate, maxBatteries, exportRateFor, ownShare, panelsFor, rateFor, yearlyUse, type PayBy, type Span } from "@/lib/solarEstimate";
import type { RoofData } from "@/app/api/roof-model/route";
import { GOALS, SAVED_KEY, mapUrl, photoUrl, type Answers, type Place } from "./SolarCalculator";

const RoofModel3D = dynamic(() => import("./RoofModel3D"), { ssr: false, loading: () => <div className="er-wait">Drawing your roof…</div> });

const usd = (n: number, step = 1) => (Math.round(n / step) * step).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const span = (s: Span, step = 1) => (usd(s.lo, step) === usd(s.hi, step) ? usd(s.lo, step) : `${usd(s.lo, step)} to ${usd(s.hi, step)}`);
const years = (s: Span) => {
  const [a, b] = [Math.round(s.lo), Math.round(s.hi)];
  return b >= 30 ? `${a}+ years` : a === b ? `${a} years` : `${a} to ${b} years`;
};
const NOT_A_QUOTE = "This is only an estimate, not an official quote.";
const PAY: { id: PayBy; label: string; note: string }[] = [
  { id: "lease", label: "Lease", note: `No upfront cost. Someone else owns the system and keeps the incentives. Based on ${ASSUME.leaseRate.lo * 100}¢ to ${ASSUME.leaseRate.hi * 100}¢ per kWh, rising ${(ASSUME.leaseEscalation * 100).toFixed(1)}% a year.` },
  { id: "loan", label: "Loan", note: `You own it and pay it off over ${ASSUME.loanYears} years. $0 down at ${(ASSUME.loanApr * 100).toFixed(2)}% APR.` },
  { id: "cash", label: "Cash", note: "You own it from day one, with no monthly payment." },
];

interface Props { answers: Answers; place: Place; roof: RoofData; onEdit: (s: "address" | "goal" | "bill" | "utility") => void; onRestart: () => void }

const VERDICTS = {
  great: { label: "Great fit", tone: "#185649", text: "Your roof looks like an excellent candidate for solar." },
  good: { label: "Good fit", tone: "#08426E", text: "Solar should work well here. We'll confirm shading and roof condition." },
  closer: { label: "Worth a closer look", tone: "#8a4b00", text: "Some limits showed up. A quick engineering review will tell us the best option." },
};

export function EstimateResult({ answers, place, roof, onEdit, onRestart }: Props) {
  const batteryOnly = answers.goal === "battery";
  const { kind } = answers;
  /** Published lease prices are for homes only, so businesses see loan and cash. */
  const ways = kind === "home" ? PAY : PAY.filter((p) => p.id !== "lease");
  const use = yearlyUse(answers.bill, place.state, kind);
  /** Homes stop at 50 panels, best spots first. A business can fill whatever its own roof holds. */
  const model = useMemo(() => {
    const need = Math.ceil(use / (roof.kwhPerKw * 0.4));
    const m = roof.model ?? (kind === "home" ? exampleRoof(roof.kwhPerKw, Math.min(need, HOME_LIMITS.panels)) : exampleBuilding(roof.kwhPerKw, need));
    return kind === "home" ? { ...m, panels: m.panels.slice(0, HOME_LIMITS.panels) } : m;
  }, [roof, use, kind]);
  const mostBatteries = maxBatteries(kind, model.panels.length);
  const fit = panelsFor(use, model.panels);
  const [panels, setPanels] = useState(batteryOnly ? 0 : fit);
  const [batteries, setBatteries] = useState(answers.goal === "solar" ? 0 : 1);
  const [payBy, setPayBy] = useState<PayBy>("loan");
  const [incentives, setIncentives] = useState(true);
  const [saved, setSaved] = useState(false);
  const form = useRef<HTMLDivElement>(null);

  const kw = (panels * model.panelWatts) / 1000;
  const kwh = model.panels.slice(0, panels).reduce((s, p) => s + p.kwh, 0);
  const e = estimate({ kind, state: place.state, utility: answers.utility, bill: answers.bill, kw, kwh, batteries, payBy, incentives });

  // Count this estimate once, with the town and system size only. A request sent later is matched to it.
  const counted = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    const id = crypto.randomUUID();
    try {
      sessionStorage.setItem(ESTIMATE_KEY, id);
    } catch {
      /* storage blocked */
    }
    void fetch("/api/estimate", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, kind, city: place.city, zip: place.zip, panels, kw, batteries, realRoof: Boolean(roof.model) }),
    }).catch(() => undefined);
  }, [kind, place, panels, kw, batteries, roof]);

  const hasHelp = place.state === "IL" && panels > 0 && payBy !== "lease" && e.help.hi > 0;
  const nothing = panels === 0 && batteries === 0;
  const loses = e.savings.hi < 0;
  const hours = (batteries * ASSUME.batteryKwh) / (use / 8760);

  const sunny = roof.model ? (roof.sunshineHours ?? 0) >= 1250 : roof.kwhPerKw >= 1150;
  const fits = fit * model.panelWatts * 0.001 * roof.kwhPerKw >= use * 0.85;
  const fitKwh = model.panels.slice(0, fit).reduce((s, p) => s + p.kwh, 0);
  const atFit = estimate({ kind, state: place.state, utility: answers.utility, bill: answers.bill, kw: (fit * model.panelWatts) / 1000, kwh: fitKwh, batteries, payBy, incentives });
  const best = { kwh: fitKwh, offset: atFit.offset, monthly: atFit.yearOne / 12, total: atFit.without - atFit.remaining };
  const verdict = VERDICTS[sunny && fits ? "great" : sunny || fits ? "good" : "closer"];

  const save = () => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify({ at: Date.now(), answers }));
      setSaved(true);
      track("estimate_saved");
    } catch {
      /* storage blocked */
    }
  };

  const backup = `about ${hours < 48 ? `${Math.round(hours)} hours` : `${(hours / 24).toFixed(1)} days`}`;
  const price = kind === "home"
    ? `Prices are within ${ASSUME.spread * 100}% of state averages for solar and Illinois averages for ${ASSUME.batteryKwh} kWh batteries (EnergySage, December 2026).`
    : `Solar prices use the range of state averages for business systems (Berkeley Lab, Tracking the Sun 2024). Batteries use Illinois averages for ${ASSUME.batteryKwh} kWh units (EnergySage, December 2026).`;
  const method = [
    `Electricity costs ${Math.round(rateFor(place.state, kind) * 100)}¢ per kWh, the ${place.state} ${kind === "home" ? "home" : "business"} average for 2026 (EIA), rising ${ASSUME.escalation * 100}% a year.`,
    ...(kind === "business" ? ["Part of many business bills is a demand charge, which solar alone may not lower. We check this against your real bills."] : []),
    `You use about ${Math.round(ownShare(kind, batteries) * 100)}% of your solar on site. The rest earns about ${Math.round(exportRateFor(place.state) * 100)}¢ per kWh in credits, which varies by utility.`,
    `Panels make ${Math.round(roof.kwhPerKw).toLocaleString()} kWh per kW a year on average here and lose ${ASSUME.degradation * 100}% a year.`,
    price,
    ...(place.state === "IL" ? [`Incentives assume ${ASSUME.recShare.lo * 100}% to ${ASSUME.recShare.hi * 100}% of the 2026-27 Illinois Shines payment reaches you${e.recIncluded ? "" : " (not priced for this system size)"}, plus ComEd's rebate of up to $${kw > 100 ? ASSUME.comedRebateLargePerKw : ASSUME.comedRebatePerKw} per kW where it applies. Your share depends on your contract.`] : []),
    "Backup time assumes average use. Heating, cooling and EV charging shorten it.",
    kind === "home" ? "No federal tax credit is included. The homeowner credit ended after 2025." : "No federal tax credit is included. Some businesses and non-profits may still qualify, so ask us and your tax adviser.",
  ];
  const way = PAY.find((p) => p.id === payBy)?.label ?? "";
  const pdf = () => ({
    title: `Your ${batteryOnly ? "battery" : "solar"} estimate`,
    subject: place.address,
    figures: [
      { label: "System size", value: panels ? `${kw.toFixed(1)} kW` : "No panels" },
      { label: payBy === "cash" ? "Estimated cost" : `Monthly payment (${way.toLowerCase()})`, value: nothing ? "-" : payBy === "cash" ? span(e.net, 100) : span(e.monthly[payBy]) },
      panels ? { label: "25-year savings", value: loses ? "Costs more than it saves" : span(e.savings, 100) } : { label: "Backup time", value: backup },
    ],
    sections: [
      {
        title: "System",
        rows: [
          ["Building", kind === "home" ? "Home" : "Business or non-profit"],
          ["Panels", panels ? `${panels} x ${model.panelWatts} W` : "None"],
          ["Batteries", batteries ? `${batteries} x ${ASSUME.batteryKwh} kWh, ${backup} of backup` : "None"],
          ...(panels ? [["Yearly output", `${Math.round(kwh).toLocaleString()} kWh, ${Math.round(e.offset * 100)}% of your use`]] : []),
          ["Roof", roof.model ? `${verdict.label}. Up to ${model.panels.length} panels${roof.imageryDate ? `, from satellite data of ${roof.imageryDate}` : ""}` : "Not measured. We check it with you"],
        ] as [string, string][],
      },
      ...(nothing ? [] : [{
        title: `Money (${way.toLowerCase()})`,
        rows: [
          ...(payBy === "lease" ? [["First-year payment", `${span(e.monthly.lease)} a month`]] : [
            ["Average price before incentives", span(e.price, 100)],
            ...(hasHelp && incentives ? [["Estimated incentives, if you qualify", span(e.help, 100)]] : []),
            ["Buy outright", span(e.net, 100)],
            ["Loan, $0 down", `${span(e.monthly.loan)} a month for ${ASSUME.loanYears} years at ${(ASSUME.loanApr * 100).toFixed(2)}% APR`],
          ]),
          ...(panels ? [["Electric bills over 25 years without solar", usd(e.without, 100)], ["Bills plus system cost with solar", span({ lo: e.pay.lo + e.remaining, hi: e.pay.hi + e.remaining }, 100)]] : []),
          ...(panels && payBy === "cash" && e.payback ? [["Pays for itself in", years(e.payback)]] : []),
        ] as [string, string][],
      }]),
      { title: "Your answers", rows: [["Goal", answers.goal ? GOALS[answers.goal].title : "-"], ["Monthly electric bill", usd(answers.bill)], ["Utility", answers.utility || "-"]] as [string, string][] },
    ],
    notes: method,
    file: "4A-Solar-estimate",
  });

  const bar = Math.max(e.without, e.pay.hi + e.remaining);
  return (
    <div className="er">
      <div className="er-head">
        <div>
          <h2>Here&apos;s your {batteryOnly ? "battery" : "solar"} estimate</h2>
          <p>{place.address}</p>
        </div>
        <div className="er-actions">
          <button type="button" onClick={save}>{saved ? <Check size={18} /> : <Bookmark size={18} />}{saved ? "Saved on this device" : "Save estimate"}</button>
          <SavePdfButton make={pdf} />
          <button type="button" onClick={onRestart}>Start over</button>
        </div>
      </div>

      <div className="er-grid">
        <div className="er-view">
          <div className="er-3d"><RoofModel3D model={model} panels={panels} batteries={batteries} onPanels={setPanels} onBatteries={setBatteries} maxBatteries={mostBatteries} photoUrl={roof.model ? photoUrl(place) : undefined} /></div>
          <p className="er-cap">
            {roof.model ? (
              <>Drag to turn, pinch or click then scroll to zoom. Roof measured from satellite data{roof.imageryDate ? ` (${roof.imageryDate})` : ""}: {roof.segments} roof {roof.segments === 1 ? "plane" : "planes"}, {kind === "home" && model.panels.length === HOME_LIMITS.panels ? `the best ${HOME_LIMITS.panels} panel spots` : `up to ${model.panels.length} panels`}. Imagery and roof data © Google.</>
            ) : (
              <>Drag to turn, pinch or click then scroll to zoom. We don&apos;t have satellite roof data for this address, so this is an example building. The panel count comes from your bill and local sunlight, and we&apos;ll check your real roof with you.</>
            )}
          </p>
          <dl className="er-facts">
            {panels > 0 && (
              <>
                <div><dt>System size</dt><dd>{kw.toFixed(1)} kW</dd></div>
                <div><dt>Yearly output</dt><dd>{Math.round(kwh).toLocaleString()} kWh</dd></div>
                <div><dt>Of your use</dt><dd>{Math.round(e.offset * 100)}%</dd></div>
              </>
            )}
            {batteries > 0 && <div><dt>Backup time</dt><dd>{backup}</dd></div>}
          </dl>
        </div>

        <div className="er-card">
          <div className="er-co">
            <Image src="/images/4asolar-logo-dark-tagline.png" alt="4A Solar" width={1760} height={537} />
            <span><Star size={16} fill="#f2a71b" stroke="#f2a71b" aria-hidden="true" /> 5.0 customer rating</span>
          </div>

          <div className="er-tabs" role="radiogroup" aria-label="How would you pay?" style={{ gridTemplateColumns: `repeat(${ways.length}, 1fr)` }}>
            {ways.map((p) => <button key={p.id} type="button" role="radio" aria-checked={payBy === p.id} onClick={() => setPayBy(p.id)}>{p.label}</button>)}
          </div>

          <div className="er-main" aria-live="polite">
            {nothing ? (
              <p className="er-none">Add panels or a battery to see your numbers.</p>
            ) : (
              <>
                <div>
                  <span>{payBy === "cash" ? "Estimated cost" : "Monthly payment"}</span>
                  <strong>{payBy === "cash" ? span(e.net, 100) : span(e.monthly[payBy])}</strong>
                </div>
                {panels > 0 ? (
                  <div>
                    <span>25-year savings</span>
                    <strong className={e.savings.lo > 0 ? "is-good" : ""}>{loses ? "Costs more than it saves" : span(e.savings, 100).replace("-", "−")}</strong>
                  </div>
                ) : (
                  <div><span>Backup time</span><strong>{backup}</strong></div>
                )}
              </>
            )}
            <p>{PAY.find((p) => p.id === payBy)?.note}{kind === "business" && payBy === "loan" && " Business loan terms vary."}</p>
          </div>
          <p className="er-disc"><strong>{NOT_A_QUOTE}</strong> It uses market averages for your state, not 4A Solar&apos;s prices. For an exact price, <a href="/request-a-quote">request a free quote</a>.</p>

          {hasHelp && (
            <label className="er-toggle">
              <input type="checkbox" checked={incentives} onChange={(ev) => setIncentives(ev.target.checked)} />
              <span>Include estimated Illinois incentives<small>{span(e.help, 100)} off, if you qualify</small></span>
            </label>
          )}

          {panels > 0 && (
            <details>
              <summary>Energy costs <ChevronDown size={20} aria-hidden="true" /></summary>
              <div className="er-in">
                <p className="er-k">Over 25 years</p>
                <p className="er-line"><span>Without solar</span><span>{usd(e.without, 100)}</span></p>
                <div className="er-bar"><i style={{ width: `${(e.without / bar) * 100}%`, background: "#9f908d" }} /></div>
                <p className="er-line"><span>With solar</span><span>{span({ lo: e.pay.lo + e.remaining, hi: e.pay.hi + e.remaining }, 100)}</span></p>
                <div className="er-bar"><i style={{ width: `${((e.pay.lo + e.pay.hi) / 2 / bar) * 100}%`, background: "#FF5938" }} /><i style={{ width: `${(e.remaining / bar) * 100}%`, background: "#08426E" }} /></div>
                <p className="er-line er-dot" style={{ ["--c" as string]: "#FF5938" }}><span>What you pay for the system</span><span>{span(e.pay, 100)}</span></p>
                <p className="er-line er-dot" style={{ ["--c" as string]: "#08426E" }}><span>Electric bills that remain</span><span>{usd(e.remaining, 100)}</span></p>
              </div>
            </details>
          )}
          <details>
            <summary>Payment details <ChevronDown size={20} aria-hidden="true" /></summary>
            <div className="er-in">
              {payBy === "lease" ? (
                <p className="er-line"><span>First-year payment</span><span>{span(e.monthly.lease)}/mo</span></p>
              ) : (
                <>
                  <p className="er-line"><span>Average price before incentives</span><span>{span(e.price, 100)}</span></p>
                  {hasHelp && incentives && <p className="er-line"><span>Estimated incentives</span><span>−{span(e.help, 100)}</span></p>}
                  <p className="er-line"><span>Loan, $0 down</span><span>{span(e.monthly.loan)}/mo</span></p>
                  <p className="er-line"><span>Buy outright</span><span>{span(e.net, 100)}</span></p>
                  {panels > 0 && e.payback && <p className="er-line"><span>Cash pays for itself in</span><span>{years(e.payback)}</span></p>}
                </>
              )}
            </div>
          </details>
          <details>
            <summary>About 4A Solar <ChevronDown size={20} aria-hidden="true" /></summary>
            <div className="er-in">
              <p>4A Solar is locally owned and engineer-led, with 100+ systems installed and 200+ solar professionals trained. Every system is sized from your real bills.</p>
              <div className="er-badges">
                <Image src="/images/nabcep-installation.png" alt="NABCEP Board Certified PV Installation Professional" width={120} height={120} />
                <Image src="/images/nabcep-inspector.png" alt="NABCEP Board Certified PV System Inspector" width={120} height={120} />
              </div>
              <p className="er-note">Electrical License #{SITE.license}</p>
            </div>
          </details>
          <details>
            <summary>Your answers <ChevronDown size={20} aria-hidden="true" /></summary>
            <div className="er-in er-edit">
              {([["address", "Address", place.address.split(",")[0]], ["goal", "Goal", answers.goal ? GOALS[answers.goal].title : ""], ["bill", "Monthly bill", usd(answers.bill)], ["utility", "Utility", answers.utility]] as const).map(([s, label, v]) => (
                <button key={s} type="button" onClick={() => onEdit(s)} aria-label={`Change ${label.toLowerCase()}: ${v}`}><span>{label}</span><span>{v}</span><Pencil size={15} aria-hidden="true" /></button>
              ))}
            </div>
          </details>
          <button type="button" className="virya-btn-primary er-cta" onClick={() => { form.current?.scrollIntoView({ behavior: "smooth", block: "center" }); form.current?.querySelector("input")?.focus({ preventScroll: true }); }}>Connect with 4A Solar →</button>
          <p className="er-foot"><strong>Please note:</strong> this is not an official quote. It is only an estimate, and your real price and savings will differ.</p>
        </div>
      </div>

      <section className="er-check" aria-labelledby="er-check-h">
        <div className="er-chead">
          <div>
            {!batteryOnly && <p className="er-verdict" style={{ background: verdict.tone }}>{verdict.label}</p>}
            <h3 id="er-check-h">{place.address}</h3>
            <p>{batteryOnly ? "A battery can go in here with or without solar. We'll check your electrical panel and the best spot for it." : verdict.text}</p>
            {place.approximate && <p>We matched your street and ZIP, not the exact house. The sunlight figures are local and still accurate.</p>}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mapUrl(place)} alt={`Satellite view of ${place.address}`} onError={(ev) => ev.currentTarget.remove()} />
        </div>
        {!batteryOnly && (
          <>
            <dl>
              <div><dt>Recommended system</dt><dd>{((fit * model.panelWatts) / 1000).toFixed(1)} kW</dd></div>
              <div><dt>Panels ({model.panelWatts} W)</dt><dd>{fit}</dd></div>
              <div><dt>kWh per year</dt><dd>{Math.round(best.kwh).toLocaleString()}</dd></div>
              <div><dt>Of your use covered</dt><dd>{Math.round(best.offset * 100)}%</dd></div>
              <div><dt>Est. monthly bill savings</dt><dd>{usd(best.monthly)}</dd></div>
              <div><dt>Est. 25-year bill savings</dt><dd>{usd(best.total, 100)}</dd></div>
            </dl>
            <p className="er-note">
              Bill savings are before the cost of the system.{" "}
              {roof.model
                ? `About ${(roof.roofAreaSqft ?? 0).toLocaleString()} sq ft of roof across ${roof.segments} ${roof.segments === 1 ? "plane" : "planes"}, with up to ${(roof.sunshineHours ?? 0).toLocaleString()} sunshine hours a year. Source: Google Solar API.`
                : `Based on your bill and about ${Math.round(roof.kwhPerKw).toLocaleString()} kWh per kW of sunlight a year at your location (PVWatts).`}
            </p>
          </>
        )}
        <div ref={form} className="er-lead">
        <LeadForm
          details={{
            address: place.address,
            goal: answers.goal ? GOALS[answers.goal].title : "",
            "building-type": kind === "home" ? "Home" : "Business or non-profit",
            "monthly-bill": `$${answers.bill}`,
            utility: answers.utility,
            "system-kw": kw.toFixed(1),
            "panel-count": String(panels),
            "battery-count": String(batteries),
            "annual-kwh": Math.round(kwh).toLocaleString(),
            "payment-type": PAY.find((p) => p.id === payBy)?.label ?? "",
            "shown-estimate": nothing ? "" : payBy === "cash" ? span(e.net, 100) : `${span(e.monthly[payBy])}/mo`,
            "sunshine-hours": String(roof.sunshineHours ?? ""),
            "roof-area-sqft": String(roof.roofAreaSqft ?? ""),
            "estimate-source": roof.model ? "Google satellite roof data" : "Bill and local sunlight only (no roof data)",
          }}
        />
        </div>
        <p className="er-fine">{NOT_A_QUOTE} Figures assume {Math.round(rateFor(place.state, kind) * 100)}¢ per kWh, {ASSUME.escalation * 100}% yearly rate increases and {ASSUME.degradation * 100}% yearly panel wear. Actual results depend on shading, roof condition and your utility rate plan.</p>
      </section>

      <details className="er-how">
        <summary>How we worked this out <ChevronDown size={20} aria-hidden="true" /></summary>
        <ul>
          {method.map((m) => <li key={m}>{m}</li>)}
        </ul>
        <p>This is an estimate to help you plan. It isn&apos;t a quote, a loan offer or a promise of savings. Your real numbers depend on your roof, shading, equipment, credit and utility.</p>
      </details>

      <style>{`
        .er { animation: scIn .5s var(--ease-out); } @keyframes scIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .er-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 24px; } .er-head h2 { font-size: clamp(30px, 3.8vw, 48px); font-weight: 400; letter-spacing: -0.02em; line-height: 1.1; color: #1f1e1e; } .er-head p { margin-top: 8px; font-size: 18px; color: #5a5453; }
        .er-actions { display: flex; gap: 8px; flex-wrap: wrap; } .er-actions button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1px solid rgba(31,30,30,0.22); background: #fff; font: inherit; font-size: 16px; color: #1f1e1e; cursor: pointer; } .er-actions button:hover { border-color: #1f1e1e; }
        .er-grid { display: grid; grid-template-columns: minmax(340px, 400px) minmax(0, 1fr); gap: 20px; align-items: start; } .er-view { order: 2; min-width: 0; position: sticky; top: 92px; } .er-3d { height: min(600px, 64vh); min-height: 440px; } .er-wait { height: 100%; border-radius: 24px; background: #dfe8ee; display: grid; place-items: center; color: #1f1e1e; }
        .er-cap { font-size: 14.5px; line-height: 1.5; color: #5a5453; margin-top: 12px; max-width: 78ch; }
        .er-facts { display: flex; flex-wrap: wrap; gap: 14px 36px; margin-top: 18px; } .er-facts dt { font-size: 14.5px; color: #6b6361; } .er-facts dd { font-size: 23px; color: #1f1e1e; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
        .er-card { background: #fff; border-radius: 24px; padding: 24px; border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 24px 60px -34px rgba(15,20,30,0.3); min-width: 0; }
        .er-co { display: flex; align-items: center; justify-content: space-between; gap: 12px; } .er-co img { width: 138px; height: auto; } .er-co span { display: inline-flex; align-items: center; gap: 6px; font-size: 15px; color: #4a4645; }
        .er-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: #eee8e2; border-radius: 999px; padding: 4px; margin-top: 20px; } .er-tabs button { min-height: 42px; border: 0; border-radius: 999px; background: none; font: inherit; font-size: 16px; color: #1f1e1e; cursor: pointer; transition: background .2s, color .2s; } .er-tabs button[aria-checked="true"] { background: #1f1e1e; color: #fff; }
        .er-main { padding: 20px 0 18px; } .er-main > div { margin-bottom: 14px; } .er-main span { display: block; font-size: 16px; color: #5a5453; } .er-main strong { display: block; font-weight: 400; font-size: 28px; line-height: 1.2; letter-spacing: -0.02em; color: #1f1e1e; font-variant-numeric: tabular-nums; } .er-main strong.is-good { color: #185649; } .er-main > p { font-size: 15px; line-height: 1.5; color: #5a5453; } .er-main .er-none { font-size: 18px; margin-bottom: 12px; }
        .er-toggle { display: flex; gap: 12px; align-items: flex-start; background: #f7f3ee; border-radius: 16px; padding: 14px 16px; margin-bottom: 14px; cursor: pointer; font-size: 16px; color: #1f1e1e; } .er-toggle input { width: 20px; height: 20px; accent-color: #FF5938; margin-top: 2px; flex-shrink: 0; } .er-toggle small { display: block; font-size: 14.5px; color: #5a5453; margin-top: 2px; }
        .er details { border-top: 1px solid rgba(31,30,30,0.12); } .er summary { display: flex; justify-content: space-between; align-items: center; min-height: 52px; cursor: pointer; list-style: none; font-size: 17px; color: #1f1e1e; } .er summary::-webkit-details-marker { display: none; } .er summary svg { transition: transform .25s; } .er details[open] > summary svg { transform: rotate(180deg); }
        .er-in { padding: 2px 0 18px; font-size: 16px; line-height: 1.5; color: #4a4645; } .er-k { font-size: 15px; color: #6b6361; } .er-line { display: flex; justify-content: space-between; gap: 16px; padding: 7px 0; color: #1f1e1e; } .er-line span:last-child { text-align: right; font-variant-numeric: tabular-nums; } .er-dot span:first-child::before { content: ""; display: inline-block; width: 11px; height: 11px; border-radius: 3px; background: var(--c); margin-right: 9px; }
        .er-bar { display: flex; gap: 2px; height: 16px; border-radius: 6px; overflow: hidden; background: #f3eee9; margin: 2px 0 10px; } .er-bar i { display: block; height: 100%; transition: width .4s var(--ease-out); }
        .er-note { font-size: 14.5px; color: #6b6361; margin-top: 8px; } .er-badges { display: flex; gap: 10px; margin: 14px 0 4px; } .er-badges img { width: 76px; height: auto; }
        .er-edit button { display: flex; gap: 12px; align-items: center; width: 100%; min-height: 44px; border: 0; background: none; font: inherit; color: #1f1e1e; cursor: pointer; text-align: left; } .er-edit span:first-child { color: #5a5453; flex-shrink: 0; } .er-edit span:nth-child(2) { margin-left: auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .er-edit svg { color: #c93c1e; flex-shrink: 0; }
        .er-cta { width: 100%; justify-content: center; margin-top: 8px; }
        .er-disc { font-size: 15px; line-height: 1.5; color: #4a4645; border: 1px solid rgba(31,30,30,0.16); border-radius: 14px; padding: 12px 14px; margin-bottom: 14px; } .er-disc strong { font-weight: 600; color: #1f1e1e; } .er-disc a { color: #c93c1e; text-decoration: underline; text-underline-offset: 3px; }
        .er-foot { margin-top: 14px; font-size: 14.5px; line-height: 1.5; color: #5a5453; } .er-foot strong { font-weight: 600; color: #1f1e1e; }
        .er-check { background: #fff; border: 1px solid rgba(31,30,30,0.08); border-radius: 24px; padding: clamp(20px, 3vw, 40px); margin-top: 28px; } .er-chead { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; } .er-chead > div { min-width: 0; } .er-chead > img { width: 300px; flex-shrink: 0; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 16px; background: #d8d3cc; } .er-chead p:not(.er-verdict) { margin-top: 8px; font-size: 16.5px; line-height: 1.5; color: #5a5453; max-width: 60ch; }
        .er-verdict { display: inline-block; color: #fff; font-size: 15px; padding: 6px 15px; border-radius: 999px; } .er-check h3 { font-size: clamp(22px, 2.2vw, 28px); font-weight: 400; letter-spacing: -0.015em; line-height: 1.25; color: #1f1e1e; margin-top: 12px; }
        .er-check dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: rgba(31,30,30,0.1); border-radius: 16px; overflow: hidden; margin: 18px 0 14px; } .er-check dl > div { background: #faf7f3; padding: 15px 18px; display: flex; flex-direction: column-reverse; justify-content: flex-end; } .er-check dd { font-size: clamp(22px, 2vw, 27px); letter-spacing: -0.02em; color: #1f1e1e; } .er-check dt { font-size: 14.5px; color: #5a5453; margin-top: 2px; }
        .er-lead { background: #eee8e2; border-radius: 20px; padding: clamp(20px, 2.6vw, 32px); margin-top: 24px; scroll-margin-top: 120px; } .er-fine { font-size: 14px; line-height: 1.5; color: #6b6361; margin-top: 16px; }
        .er .er-how { margin-top: 20px; border: 0; } .er-how ul { display: grid; gap: 8px; padding: 4px 0 14px 20px; list-style: disc; } .er-how li, .er-how p { font-size: 15.5px; line-height: 1.55; color: #4a4645; max-width: 82ch; }
        @media (max-width: 760px) { .er-chead { flex-direction: column-reverse; } .er-chead > img { width: 100%; aspect-ratio: 2 / 1; } } @media (max-width: 560px) { .er-check dl { grid-template-columns: 1fr 1fr; } .er-check dl > div { padding: 13px 14px; } }
        @media (max-width: 1024px) { .er-grid { grid-template-columns: minmax(0, 1fr); } .er-view { order: 0; position: static; } .er-3d { height: 480px; } }
        @media (max-width: 560px) { .er-3d { height: 430px; min-height: 0; } .er-card { padding: 20px; } }
      `}</style>
    </div>
  );
}

function LeadForm({ details }: { details: Record<string, string> }) {
  const [v, setV] = useState({ name: "", email: "", phone: "", bot: "" });
  const [state, setState] = useState<"idle" | "bad" | "sending" | "sent" | "failed">("idle");
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV({ ...v, [k]: e.target.value });
    if (state === "bad" || state === "failed") setState("idle");
  };
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (v.bot) return setState("sent");
    const email = /^\S+@\S+\.\S+$/.test(v.email);
    const phone = v.phone.replace(/\D/g, "").length >= 10;
    if (!v.name.trim() || (!email && !phone) || (v.email && !email)) return setState("bad");
    setState("sending");
    const d = new FormData();
    d.set("full-name", v.name.trim());
    d.set("email", v.email.trim());
    d.set("phone", v.phone.trim());
    for (const [k, x] of Object.entries(details)) d.set(k, x);
    d.set("subject", `New solar estimate: ${v.name.trim()}, ${details["system-kw"]} kW`);
    setState((await submitNetlifyForm("roof-check", d).catch(() => false)) ? "sent" : "failed");
  };
  return (
    <>
      {state === "sent" ? (
        <p role="status" className="lf-t">Thanks! We&apos;ll review your estimate and send your report within one business day.</p>
      ) : (
        <form onSubmit={send} noValidate>
          <h3 className="lf-t">Get your free engineer-reviewed roof report</h3>
          <p className="lf-s">Our engineer checks your shading, panel layout and incentives, with no obligation. Your estimate comes along, so you don&apos;t have to start over.</p>
          <p className="sr-only" aria-hidden="true"><label>Leave empty <input value={v.bot} onChange={set("bot")} tabIndex={-1} autoComplete="off" /></label></p>
          <div className="lf">
            <label>Name<input className="field" autoComplete="name" value={v.name} onChange={set("name")} /></label>
            <label>Email<input className="field" type="email" autoComplete="email" value={v.email} onChange={set("email")} /></label>
            <label>Phone<input className="field" type="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} /></label>
            <button type="submit" className="virya-btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send my report"}</button>
          </div>
          {state === "bad" && <p className="lf-e" role="alert">Please add your name and a valid email or 10-digit phone number.</p>}
          {state === "failed" && <p className="lf-e" role="alert">{notSent(`That didn't go through. Please try again, or call ${SITE.phone}.`)}</p>}
        </form>
      )}
      <style>{`
        .lf-t { font-size: clamp(24px, 2.6vw, 34px); font-weight: 400; letter-spacing: -0.02em; line-height: 1.2; } .lf-s { margin-top: 10px; font-size: 17px; line-height: 1.5; color: #5a5453; max-width: 64ch; }
        .lf { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 12px; align-items: end; margin-top: 22px; } .lf label { font-size: 15.5px; display: grid; gap: 7px; min-width: 0; } .lf .virya-btn-primary { min-height: 50px; justify-content: center; } .lf-e { margin-top: 14px; color: #a8321a; font-size: 16px; }
        @media (max-width: 900px) { .lf { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
