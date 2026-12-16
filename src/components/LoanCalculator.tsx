"use client";

import { useState } from "react";
import { Range } from "@/components/Range";
import { SavePdfButton } from "@/components/SavePdfButton";
import Link from "next/link";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function payment(principal: number, aprPct: number, years: number) {
  const r = aprPct / 100 / 12;
  const n = years * 12;
  if (principal <= 0) return 0;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

interface RowProps { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }

const Row = ({ label, value, min, max, step, onChange, fmt }: RowProps) => (
  <div className="lc-row">
    <div className="lc-row-top"><label>{label}</label><span>{fmt(value)}</span></div>
    <Range min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} />
  </div>
);

export function LoanCalculator() {
  const [cost, setCost] = useState(24000);
  const [incentives, setIncentives] = useState(6000);
  const [down, setDown] = useState(0);
  const [apr, setApr] = useState(7.99);
  const [term, setTerm] = useState(15);
  const [bill, setBill] = useState(180);

  const financed = Math.max(0, cost - incentives - down);
  const pay = payment(financed, apr, term);
  const savings = bill * 0.85; // typical well-sized system offsets most of a bill
  const diff = savings - pay;
  const totalInterest = pay * term * 12 - financed;

  const pdf = () => ({
    title: "Your solar loan estimate",
    figures: [
      { label: "Loan payment", value: `${money(pay)} a month` },
      { label: "Estimated bill savings", value: `${money(savings)} a month` },
      { label: diff >= 0 ? "Ahead each month by" : "Net monthly cost", value: money(Math.abs(diff)) },
    ],
    sections: [{
      title: "Your numbers",
      rows: [
        ["System cost you entered", money(cost)],
        ["Incentives and rebates you entered", money(incentives)],
        ["Down payment", money(down)],
        ["Amount financed", money(financed)],
        ["Interest rate (APR)", `${apr.toFixed(2)}%`],
        ["Loan term", `${term} years`],
        ["Total interest", money(Math.max(0, totalInterest))],
        ["Current monthly electric bill", money(bill)],
      ] as [string, string][],
    }],
    notes: ["You chose the cost, incentives and loan terms above. They are not 4A Solar's prices or a lender's offer.", "Bill savings assume solar covers 85% of your current bill."],
    file: "4A-Solar-loan-estimate",
  });

  return (
    <div className="lc">
      <div className="lc-inputs">
        <Row label="Estimated system cost" value={cost} min={8000} max={80000} step={500} onChange={setCost} fmt={money} />
        <Row label="Incentives & rebates (Illinois Shines, ComEd)" value={incentives} min={0} max={30000} step={250} onChange={setIncentives} fmt={money} />
        <Row label="Down payment" value={down} min={0} max={30000} step={500} onChange={setDown} fmt={money} />
        <Row label="Interest rate (APR)" value={apr} min={0} max={14} step={0.25} onChange={setApr} fmt={(v) => `${v.toFixed(2)}%`} />
        <Row label="Loan term" value={term} min={5} max={25} step={1} onChange={setTerm} fmt={(v) => `${v} years`} />
        <Row label="Current monthly electric bill" value={bill} min={50} max={800} step={10} onChange={setBill} fmt={money} />
      </div>
      <div className="lc-out">
        <p className="lc-k">Estimated loan payment</p>
        <p className="lc-big">{money(pay)}<span>/mo</span></p>
        <div className="lc-grid">
          <div><p className="lc-k">Amount financed</p><p className="lc-v">{money(financed)}</p></div>
          <div><p className="lc-k">Est. bill savings</p><p className="lc-v">{money(savings)}/mo</p></div>
          <div><p className="lc-k">{diff >= 0 ? "Cash-flow positive by" : "Net monthly cost"}</p><p className="lc-v" style={{ color: diff >= 0 ? "#7ee2b0" : "#ffb39f" }}>{money(Math.abs(diff))}/mo</p></div>
          <div><p className="lc-k">Total interest</p><p className="lc-v">{money(Math.max(0, totalInterest))}</p></div>
        </div>
        <Link href="/book" className="virya-btn-primary" style={{ marginTop: 26, justifyContent: "center", width: "100%" }}>Get real numbers for my home →</Link>
        <SavePdfButton make={pdf} tone="dark" />
        <p className="lc-fine"><strong>This is only an estimate, not an official quote.</strong> It isn&apos;t a loan offer either. Your actual system cost, incentives, rate and terms depend on your project and lender approval.</p>
      </div>
      <style>{`
        .lc { display: grid; grid-template-columns: 1.2fr 1fr; gap: 0; border-radius: 28px; overflow: hidden; border: 1px solid rgba(31,30,30,0.08); background: #fff; box-shadow: 0 30px 80px -40px rgba(15,20,30,0.3); }
        .lc-inputs { padding: clamp(24px, 3.4vw, 44px); display: grid; gap: 22px; }
        .lc-row-top { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: #4a4645; margin-bottom: 10px; }
        .lc-row-top span { color: #1f1e1e; font-size: 17px; }
        .lc-out { background: #08426E; color: #fff; padding: clamp(24px, 3.4vw, 44px); display: flex; flex-direction: column; }
        .lc-k { font-size: 13px; color: rgba(255,255,255,0.62); letter-spacing: .02em; }
        .lc-big { font-size: clamp(48px, 5vw, 72px); letter-spacing: -0.03em; line-height: 1; margin-top: 8px; }
        .lc-big span { font-size: 20px; color: rgba(255,255,255,0.6); margin-left: 4px; }
        .lc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 32px; padding-top: 26px; border-top: 1px solid rgba(255,255,255,0.15); }
        .lc-v { font-size: 22px; margin-top: 4px; }
        .lc-fine strong { font-weight: 600; color: #fff; } .lc-fine { font-size: 14px; color: rgba(255,255,255,0.78); margin-top: 14px; line-height: 1.5; }
        @media (max-width: 900px) { .lc { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
