"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { track } from "@/lib/analytics";
import { PURPOSES, dollars, toCents } from "@/lib/pay";
import { SITE } from "@/lib/site";

interface Props { amount: string; reference: string; maxCents: number }
type Errors = Partial<Record<"amount" | "reference" | "name" | "email" | "form", string>>;

export function PayForm({ amount, reference, maxCents }: Props) {
  const [v, setV] = useState({ purpose: "Invoice" as (typeof PURPOSES)[number], amount, reference, name: "", email: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  // One key per set of answers: pressing the button twice can't open two separate payments.
  const attempt = useRef({ for: "", key: "" });
  const form = useRef<HTMLFormElement>(null);
  const id = useId();
  const cents = toCents(v.amount);

  // Coming back from Stripe with the browser's back button restores the page as it was left.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => e.persisted && setBusy(false);
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  const set = (k: keyof typeof v, value: string) => {
    setV({ ...v, [k]: value });
    setErrors({ ...errors, [k]: undefined, form: undefined, ...(k === "purpose" ? { reference: undefined } : {}) });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const bad: Errors = {};
    if (v.purpose === "Invoice" && !v.reference.trim()) bad.reference = "Add the invoice number from your paperwork.";
    if (cents === null || cents < 100) bad.amount = "Enter an amount, like 250 or 1,250.50.";
    else if (cents > maxCents) bad.amount = `Online payments go up to ${dollars(maxCents)}. Please call ${SITE.phone} for larger amounts.`;
    if (!v.name.trim()) bad.name = "Add your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) bad.email = "Enter a valid email for your receipt.";
    setErrors(bad);
    const first = (["reference", "amount", "name", "email"] as const).find((k) => bad[k]);
    if (first) return form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();

    setBusy(true);
    const answers = JSON.stringify(v);
    if (attempt.current.for !== answers) attempt.current = { for: answers, key: crypto.randomUUID() };
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, attempt: attempt.current.key }) });
      const j = (await r.json()) as { url?: string; error?: string };
      if (r.ok && j.url?.startsWith("https://")) {
        track("payment_start", { purpose: v.purpose });
        window.location.assign(j.url);
        return;
      }
      setErrors({ form: j.error ?? "Something went wrong. Please try again." });
    } catch {
      setErrors({ form: `We couldn't connect, and you haven't been charged. Please try again, or call ${SITE.phone}.` });
    }
    // A failed answer is remembered against its key, so a retry needs a fresh one.
    attempt.current = { for: "", key: "" };
    setBusy(false);
  };

  const field = (k: "reference" | "amount" | "name" | "email", label: string, more: React.InputHTMLAttributes<HTMLInputElement>, hint?: string) => (
    <div className="pf-f">
      <label htmlFor={id + k}>{label}</label>
      <input id={id + k} name={k} className={`field ${k === "amount" ? "pf-amount" : ""}`} value={v[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `${id + k}-e` : hint ? `${id + k}-h` : undefined} {...more} />
      {errors[k] ? <p id={`${id + k}-e`} className="pf-e">{errors[k]}</p> : hint && <p id={`${id + k}-h`} className="pf-h">{hint}</p>}
    </div>
  );

  return (
    <form ref={form} className="pf" onSubmit={submit} noValidate>
      <fieldset>
        <legend>What are you paying for?</legend>
        <div className="pf-what">
          {PURPOSES.map((p) => (
            <label key={p} className={v.purpose === p ? "is-on" : ""}><input type="radio" name="purpose" checked={v.purpose === p} onChange={() => set("purpose", p)} />{p}</label>
          ))}
        </div>
      </fieldset>
      {field("reference", v.purpose === "Invoice" ? "Invoice number" : "Invoice or project number, if you have one", { autoComplete: "off", maxLength: 60 })}
      {field("amount", "Amount in US dollars", { inputMode: "decimal", autoComplete: "off", placeholder: "0.00", maxLength: 14 })}
      <div className="pf-two">
        {field("name", "Name", { autoComplete: "name", maxLength: 100 })}
        {field("email", "Email", { type: "email", autoComplete: "email", maxLength: 200 }, "We'll send your receipt here.")}
      </div>
      {errors.form && <p className="pf-bad" role="alert">{errors.form}</p>}
      <button type="submit" className="virya-btn-primary pf-go" disabled={busy}>
        <Lock size={17} aria-hidden="true" /> {busy ? "Opening secure payment…" : cents && cents >= 100 && cents <= maxCents ? `Continue to pay ${dollars(cents)}` : "Continue to payment"}
      </button>
      <p className="pf-h" style={{ textAlign: "center" }}>You&apos;ll enter your payment details on Stripe&apos;s secure page. 4A Solar never sees your card number.</p>
      <style>{`
        .pf { background: #fff; border-radius: 24px; padding: clamp(24px, 3.4vw, 40px); border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 24px 60px -34px rgba(15,20,30,0.3); display: grid; gap: 22px; }
        .pf fieldset { border: 0; min-width: 0; } .pf legend, .pf-f > label { display: block; font-size: 16.5px; color: #1f1e1e; margin-bottom: 9px; }
        .pf-what { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .pf-what label { display: flex; align-items: center; gap: 11px; min-height: 52px; padding: 10px 16px; border: 1px solid rgba(31,30,30,0.18); border-radius: 14px; font-size: 16.5px; line-height: 1.25; color: #1f1e1e; cursor: pointer; transition: border-color .2s, background .2s; } .pf-what label.is-on { border-color: #FF5938; background: #fff8f6; } .pf-what input { width: 18px; height: 18px; accent-color: #FF5938; flex-shrink: 0; }
        .pf-amount { font-size: 26px !important; font-variant-numeric: tabular-nums; } .pf-f [aria-invalid="true"] { border-color: #b93412; }
        .pf-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; } .pf-two > * { min-width: 0; }
        .pf-h { font-size: 14.5px; line-height: 1.5; color: #6b6361; margin-top: 7px; } .pf-e { font-size: 15px; color: #b93412; margin-top: 7px; } .pf-bad { background: #fff4f1; border: 1px solid #f3c4b8; border-radius: 14px; padding: 13px 16px; font-size: 16px; line-height: 1.45; color: #8f2509; }
        .pf-go { width: 100%; min-height: 56px; justify-content: center; gap: 10px; } .pf-go + .pf-h { margin-top: -8px; }
        @media (max-width: 560px) { .pf-two { grid-template-columns: 1fr; gap: 22px; } .pf-what label { padding: 10px 12px; font-size: 16px; } }
      `}</style>
    </form>
  );
}
