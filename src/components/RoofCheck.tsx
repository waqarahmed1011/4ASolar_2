"use client";

import { useEffect, useState } from "react";
import { submitNetlifyForm } from "@/lib/netlifyForms";
import { track } from "@/lib/analytics";
import { SITE } from "@/lib/site";
import { ROOF_PREFILL_KEY } from "@/lib/hero";

interface RoofResult {
  source: "google-solar" | "nrel-pvwatts";
  address: string;
  approximate?: boolean;
  roofSpecific: boolean;
  maxPanels?: number;
  maxKw?: number;
  roofAreaSqft?: number;
  sunshineHours?: number;
  segments?: number;
  kwhPerKw: number;
  maxAnnualKwh?: number;
  imagery?: string;
}

const RATE = 0.17;
const PANEL_W = 400;
const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function verdict(r: RoofResult, fits: boolean) {
  const strong = r.roofSpecific ? (r.sunshineHours ?? 0) >= 1250 : r.kwhPerKw >= 1150;
  if (strong && fits) return { label: "Great fit", tone: "#1f8a5b", text: "Your roof looks like an excellent candidate for solar." };
  if (strong || fits) return { label: "Good fit", tone: "#0f6499", text: "Solar should work well here. We'll confirm shading and roof condition." };
  return { label: "Worth a closer look", tone: "#b26a00", text: "Some limits showed up. A quick engineering review will tell us the best option." };
}

export function RoofCheck() {
  const [addr, setAddr] = useState({ street: "", city: "", state: "IL", zip: "" });
  const setPart = (k: keyof typeof addr) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddr((a) => ({ ...a, [k]: k === "zip" ? e.target.value.replace(/\D/g, "").slice(0, 5) : e.target.value }));

  // Address typed into the homepage banner (version C) arrives via sessionStorage, never the URL.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ROOF_PREFILL_KEY);
      if (!raw) return;
      sessionStorage.removeItem(ROOF_PREFILL_KEY);
      const p = JSON.parse(raw) as { street?: string; zip?: string };
      const t = setTimeout(() => setAddr((a) => ({ ...a, street: p.street ?? "", zip: (p.zip ?? "").replace(/\D/g, "").slice(0, 5) })), 0);
      return () => clearTimeout(t);
    } catch {
      /* ignore */
    }
  }, []);
  const [bill, setBill] = useState(160);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [r, setR] = useState<RoofResult | null>(null);
  const [lead, setLead] = useState({ name: "", email: "", phone: "", bot: "" });
  const [sent, setSent] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setR(null);
    setLoading(true);
    try {
      const res = await fetch("/api/roof-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(addr) });
      const j = await res.json();
      if (!res.ok) setErr(j.error || "Something went wrong.");
      else {
        setR(j);
        track("roof_check_result", { source: j.source });
      }
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const usage = (bill * 12) / RATE;
  let kw = r ? usage / r.kwhPerKw : 0;
  const fits = r?.maxKw ? r.maxKw >= kw * 0.9 : true;
  if (r?.maxKw) kw = Math.min(kw, r.maxKw);
  kw = Math.max(2, Math.round(kw * 10) / 10);
  const panels = Math.ceil((kw * 1000) / PANEL_W);
  const annual = r ? kw * r.kwhPerKw : 0;
  const year1 = Math.min(annual, usage) * RATE + Math.max(0, annual - usage) * 0.07;
  let total = 0;
  for (let y = 0; y < 25; y++) total += year1 * Math.pow(1.03, y) * Math.pow(0.995, y);
  const offset = Math.min(100, Math.round((annual / usage) * 100));
  const v = r ? verdict(r, fits) : null;

  const sendLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lead.bot || !r) return;
    if (!lead.name.trim() || (!/^\S+@\S+\.\S+$/.test(lead.email) && lead.phone.replace(/\D/g, "").length < 10)) {
      setSent("error");
      return;
    }
    setSent("sending");
    const d = new FormData();
    d.set("full-name", lead.name);
    d.set("email", lead.email);
    d.set("phone", lead.phone);
    d.set("address", r.address);
    d.set("system-kw", String(kw));
    d.set("panel-count", String(panels));
    d.set("annual-kwh", fmt(annual));
    d.set("sunshine-hours", String(r.sunshineHours ?? ""));
    d.set("roof-area-sqft", String(r.roofAreaSqft ?? ""));
    d.set("estimate-source", `${r.source}; monthly bill $${bill}`);
    try {
      setSent((await submitNetlifyForm("roof-check", d)) ? "sent" : "error");
    } catch {
      setSent("error");
    }
  };

  return (
    <div className="rc">
      <form className="rc-search" onSubmit={lookup}>
        <div className="rc-field rc-f-street">
          <label htmlFor="rc-street">Street address</label>
          <input id="rc-street" className="rc-input" placeholder="e.g. 30W171 Whitney Rd" autoComplete="address-line1" required value={addr.street} onChange={setPart("street")} />
        </div>
        <div className="rc-field rc-f-city">
          <label htmlFor="rc-city">City</label>
          <input id="rc-city" className="rc-input" placeholder="City" autoComplete="address-level2" value={addr.city} onChange={setPart("city")} />
        </div>
        <div className="rc-field rc-f-state">
          <label htmlFor="rc-state">State</label>
          <select id="rc-state" className="rc-input" autoComplete="address-level1" value={addr.state} onChange={setPart("state")}>
            <option value="IL">IL</option>
            <option value="WI">WI</option>
            <option value="IN">IN</option>
            <option value="MI">MI</option>
          </select>
        </div>
        <div className="rc-field rc-f-zip">
          <label htmlFor="rc-zip">ZIP</label>
          <input id="rc-zip" className="rc-input" placeholder="ZIP" inputMode="numeric" autoComplete="postal-code" value={addr.zip} onChange={setPart("zip")} />
        </div>
        <button type="submit" className="virya-btn-primary rc-go" disabled={loading}>
          {loading ? "Checking…" : "Check my roof →"}
        </button>
      </form>
      <div className="rc-bill">
        <label htmlFor="rc-bill">Average monthly electric bill</label>
        <input id="rc-bill" type="range" className="range" min={50} max={600} step={10} value={bill} onChange={(e) => setBill(Number(e.target.value))} />
        <span className="rc-bill-v">{money(bill)}</span>
      </div>
      <p className="rc-note">
        Your address is used only to look up sunlight and roof data and isn&apos;t stored unless you request a report.
      </p>
      {err && <p className="rc-err" role="alert">{err}</p>}

      {r && v && (
        <div className="rc-result" aria-live="polite">
          <div className="rc-head">
            <div>
              <span className="rc-verdict" style={{ background: v.tone }}>{v.label}</span>
              <p className="rc-addr">{r.address}</p>
              {r.approximate && (
                <p className="rc-approx">We matched your street and ZIP rather than the exact house. The sunlight figures are local and still accurate; we&apos;ll confirm your roof during the free consultation.</p>
              )}
              <p className="rc-vtext">{v.text}</p>
            </div>
            {r.imagery && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.imagery} alt="Satellite view of the roof" className="rc-img" />
            )}
          </div>

          <div className="rc-stats">
            <div><span className="rc-v">{kw} kW</span><span className="rc-l">Recommended system</span></div>
            <div><span className="rc-v">{panels}</span><span className="rc-l">Panels ({PANEL_W} W)</span></div>
            <div><span className="rc-v">{fmt(annual)}</span><span className="rc-l">kWh per year</span></div>
            <div><span className="rc-v">{offset}%</span><span className="rc-l">Of your usage covered</span></div>
            <div><span className="rc-v">{money(year1 / 12)}</span><span className="rc-l">Est. monthly savings</span></div>
            <div><span className="rc-v">{money(total)}</span><span className="rc-l">Est. 25-year savings</span></div>
          </div>

          {r.roofSpecific ? (
            <p className="rc-src">
              Roof data: up to <strong>{r.maxPanels} panels</strong> ({r.maxKw} kW) fit on about {fmt(r.roofAreaSqft ?? 0)} sq ft
              of usable roof across {r.segments} roof {r.segments === 1 ? "plane" : "planes"}, with up to {fmt(r.sunshineHours ?? 0)} sunshine
              hours a year. Source: Google Solar API satellite analysis.
            </p>
          ) : (
            <p className="rc-src">
              Based on sunlight at your location (about {fmt(r.kwhPerKw)} kWh per kW per year, NREL PVWatts) and your bill.
              We&apos;ll confirm roof size, shading and orientation with satellite imagery in your free report.
            </p>
          )}

          <div className="rc-lead">
            {sent === "sent" ? (
              <p role="status" style={{ fontSize: 18, color: "#1f1e1e" }}>Thanks! Sam will review your roof and send a detailed report within one business day.</p>
            ) : (
              <form onSubmit={sendLead} noValidate>
                <p style={{ fontSize: 20, color: "#1f1e1e" }}>Get your free engineer-reviewed roof report</p>
                <p style={{ fontSize: 14.5, color: "#6b6463", marginTop: 4 }}>Shade analysis, panel layout, incentives and exact savings — no obligation.</p>
                <p className="sr-only"><label>Leave empty <input value={lead.bot} onChange={(e) => setLead({ ...lead, bot: e.target.value })} tabIndex={-1} autoComplete="off" /></label></p>
                <div className="rc-lead-row">
                  <input className="field" placeholder="Full name" autoComplete="name" aria-label="Full name" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} />
                  <input className="field" type="email" placeholder="Email" autoComplete="email" aria-label="Email" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} />
                  <input className="field" type="tel" placeholder="Phone" autoComplete="tel" aria-label="Phone" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
                  <button className="virya-btn-primary" type="submit" disabled={sent === "sending"}>{sent === "sending" ? "Sending…" : "Send my report"}</button>
                </div>
                {sent === "error" && <p className="rc-err">Please add your name and an email or phone — or call {SITE.phone}.</p>}
              </form>
            )}
          </div>
          <p className="rc-fine">Estimates assume ${RATE.toFixed(2)}/kWh, 3% annual rate increases and 0.5% yearly panel degradation. Actual results depend on shading, roof condition and your utility rate plan.</p>
        </div>
      )}

      <style>{`
        .rc-search { display: grid; grid-template-columns: 2.2fr 1.3fr 0.7fr 0.9fr auto; gap: 6px; align-items: stretch; background: #fff; padding: 8px; border-radius: 24px; box-shadow: 0 20px 60px -20px rgba(15,20,30,0.25); border: 1px solid rgba(31,30,30,0.08); }
        .rc-field { display: flex; flex-direction: column; justify-content: center; padding: 8px 16px; border-radius: 16px; transition: background .2s; min-width: 0; }
        .rc-field + .rc-field { border-left: 1px solid rgba(31,30,30,0.08); }
        .rc-field:focus-within { background: #f6f3f0; }
        .rc-field label { font-size: 11.5px; letter-spacing: .06em; text-transform: uppercase; color: #9f908d; }
        .rc-input { width: 100%; min-width: 0; border: 0; outline: none; background: transparent; font-size: 16.5px; padding: 2px 0 0; color: #1f1e1e; font-family: inherit; }
        select.rc-input { cursor: pointer; }
        .rc-go { flex-shrink: 0; align-self: center; }
        .rc-approx { margin-top: 8px; font-size: 13.5px; color: #6b6361; max-width: 520px; line-height: 1.5; }
        @media (max-width: 900px) { .rc-search { grid-template-columns: 1fr 1fr; border-radius: 22px; } .rc-f-street { grid-column: 1 / -1; } .rc-field + .rc-field { border-left: 0; } .rc-field { background: #faf8f6; } .rc-go { grid-column: 1 / -1; justify-content: center; width: 100%; } }
        .rc-bill { display: grid; grid-template-columns: auto 1fr auto; gap: 16px; align-items: center; margin-top: 22px; font-size: 15px; color: #4a4645; }
        .rc-bill-v { font-size: 18px; color: #1f1e1e; min-width: 60px; text-align: right; }
        .rc-note { font-size: 13px; color: #9f908d; margin-top: 12px; }
        .rc-err { color: #c2410c; font-size: 14.5px; margin-top: 12px; }
        .rc-result { margin-top: 32px; background: #fff; border-radius: 28px; border: 1px solid rgba(31,30,30,0.08); padding: clamp(22px, 3.4vw, 40px); animation: rcIn .6s var(--ease-out); }
        @keyframes rcIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .rc-head { display: flex; gap: 24px; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; }
        .rc-verdict { display: inline-block; color: #fff; padding: 6px 14px; border-radius: 999px; font-size: 13px; letter-spacing: .04em; }
        .rc-addr { margin-top: 12px; font-size: 20px; color: #1f1e1e; }
        .rc-vtext { margin-top: 4px; color: #6b6463; font-size: 15px; }
        .rc-img { width: min(320px, 100%); border-radius: 18px; aspect-ratio: 16 / 10; object-fit: cover; }
        .rc-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: rgba(31,30,30,0.08); border-radius: 18px; overflow: hidden; margin-top: 26px; }
        .rc-stats > div { background: #fbf9f6; padding: 20px 22px; }
        .rc-v { display: block; font-size: clamp(24px, 2.4vw, 32px); color: #1f1e1e; letter-spacing: -0.02em; }
        .rc-l { display: block; font-size: 13.5px; color: #9f908d; margin-top: 4px; }
        .rc-src { margin-top: 18px; font-size: 14.5px; color: #4a4645; line-height: 1.6; }
        .rc-src strong { font-weight: 600; color: #1f1e1e; }
        .rc-lead { margin-top: 26px; background: #eee8e2; border-radius: 20px; padding: 22px 24px; }
        .rc-lead-row { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 10px; margin-top: 14px; }
        .rc-fine { font-size: 12.5px; color: #9f908d; margin-top: 16px; line-height: 1.5; }
        @media (max-width: 900px) { .rc-lead-row { grid-template-columns: 1fr; } .rc-stats { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .rc-bill { grid-template-columns: 1fr auto; } .rc-bill label { grid-column: 1 / -1; } }
      `}</style>
    </div>
  );
}
