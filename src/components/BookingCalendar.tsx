"use client";

import { useMemo, useState } from "react";
import { notSent, submitNetlifyForm } from "@/lib/netlifyForms";
import { SITE, SERVICE_OPTIONS } from "@/lib/site";

const EMBED_URL = process.env.NEXT_PUBLIC_BOOKING_URL; // Calendly / Cal.com link, optional

const TYPES = [
  { id: "Phone call", label: "Phone call", desc: "15–20 min · quick questions & next steps" },
  { id: "Video call", label: "Video call", desc: "30 min · bill review & satellite roof look" },
  { id: "In-person site visit", label: "Site visit", desc: "45–60 min · roof, panel & full assessment" },
];

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function slotsFor(d: Date): string[] {
  const day = d.getDay();
  if (day === 0) return [];
  const [start, end] = day === 6 ? [9, 14] : [8, 17]; // last start time
  const out: string[] = [];
  for (let h = start; h <= end; h++) {
    const label = `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`;
    out.push(label);
  }
  return out;
}

function fmt(d: Date) {
  return `${DOW[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function BookingCalendar() {
  const days = useMemo(() => {
    const out: Date[] = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    for (let i = 1; out.length < 18; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      if (d.getDay() !== 0) out.push(d);
    }
    return out;
  }, []);

  const [type, setType] = useState(TYPES[1].id);
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [f, setF] = useState({ name: "", email: "", phone: "", service: SERVICE_OPTIONS[0], street: "", city: "", state: "IL", zip: "", notes: "", bot: "" });
  const isVisit = type === "In-person site visit";
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (EMBED_URL) {
    return (
      <iframe src={EMBED_URL} title="Book a consultation" style={{ width: "100%", minHeight: 760, border: 0, borderRadius: 24, background: "#fff" }} />
    );
  }

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.bot) return;
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || f.phone.replace(/\D/g, "").length < 10) {
      setErr("Please add your name, a valid email and a 10-digit phone number.");
      return;
    }
    if (isVisit && (f.street.trim().length < 3 || !f.city.trim() || !/^\d{5}$/.test(f.zip))) {
      setErr("Please add the full site address (street, city and 5-digit ZIP) so we can plan the visit.");
      return;
    }
    setErr(null);
    setSending(true);
    const d = new FormData();
    d.set("full-name", f.name);
    d.set("email", f.email);
    d.set("phone", f.phone);
    d.set("consult-type", type);
    d.set("date", day ? fmt(day) + ` ${day.getFullYear()}` : "");
    d.set("time", time ?? "");
    d.set("service", f.service);
    d.set("street", f.street);
    d.set("city", f.city);
    d.set("state", f.state);
    d.set("zip", f.zip);
    d.set("notes", f.notes);
    try {
      const ok = await submitNetlifyForm("booking", d);
      if (ok) setStep(3);
      else setErr(notSent(`Something went wrong. Please call ${SITE.phone}.`));
    } catch {
      setErr(notSent(`Something went wrong. Please call ${SITE.phone}.`));
    } finally {
      setSending(false);
    }
  };

  if (step === 3) {
    return (
      <div className="book-card" role="status" style={{ textAlign: "center", padding: "56px 32px" }}>
        <div className="book-check" aria-hidden="true">✓</div>
        <h2 className="h-section" style={{ color: "#1f1e1e", fontSize: 36 }}>Request received.</h2>
        <p className="lead" style={{ marginTop: 14 }}>
          {type} on <strong style={{ color: "#1f1e1e", fontWeight: 400 }}>{day && fmt(day)} at {time}</strong>.
          <br />We&apos;ll confirm by email or phone within one business day.
        </p>
      </div>
    );
  }

  return (
    <div className="book-card">
      <ol className="book-steps" aria-label="Booking steps">
        <li className={step === 1 ? "is-on" : "is-done"}>1 · Pick a time</li>
        <li className={step === 2 ? "is-on" : ""}>2 · Your details</li>
      </ol>

      {step === 1 && (
        <div>
          <p className="book-label">Consultation type</p>
          <div className="book-types">
            {TYPES.map((t) => (
              <button key={t.id} type="button" className={`book-type ${type === t.id ? "is-on" : ""}`} onClick={() => setType(t.id)} aria-pressed={type === t.id}>
                <span className="book-type-title">{t.label}</span>
                <span className="book-type-desc">{t.desc}</span>
              </button>
            ))}
          </div>

          <p className="book-label">Choose a day</p>
          <div className="book-days" role="listbox" aria-label="Available days">
            {days.map((d) => {
              const on = day?.toDateString() === d.toDateString();
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  role="option"
                  aria-selected={on}
                  className={`book-day ${on ? "is-on" : ""}`}
                  onClick={() => { setDay(d); setTime(null); }}
                >
                  <span className="book-dow">{DOW[d.getDay()]}</span>
                  <span className="book-date">{d.getDate()}</span>
                  <span className="book-mon">{MONTHS[d.getMonth()]}</span>
                </button>
              );
            })}
          </div>

          {day && (
            <>
              <p className="book-label">Available times · {fmt(day)} <span style={{ color: "#9f908d" }}>(Central Time)</span></p>
              <div className="book-times">
                {slotsFor(day).map((t) => (
                  <button key={t} type="button" className={`book-time ${time === t ? "is-on" : ""}`} onClick={() => setTime(t)} aria-pressed={time === t}>
                    {t}
                  </button>
                ))}
              </div>
            </>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 28 }}>
            <button type="button" className="virya-btn-primary" disabled={!day || !time} onClick={() => setStep(2)} style={{ opacity: !day || !time ? 0.45 : 1 }}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={submit} noValidate className="book-form">
          <p className="book-summary">
            <strong>{type}</strong> · {day && fmt(day)} at {time}
            <button type="button" onClick={() => setStep(1)} className="book-change">Change</button>
          </p>
          <p className="sr-only"><label>Leave empty <input name="bot" value={f.bot} onChange={set} tabIndex={-1} autoComplete="off" /></label></p>
          <div className="book-2">
            <input className="field" name="name" placeholder="Full name" autoComplete="name" value={f.name} onChange={set} aria-label="Full name" />
            <input className="field" name="phone" type="tel" placeholder="Phone" autoComplete="tel" value={f.phone} onChange={set} aria-label="Phone" />
          </div>
          <div className="book-2">
            <input className="field" name="email" type="email" placeholder="Email" autoComplete="email" value={f.email} onChange={set} aria-label="Email" />
            <input className="field" name="street" placeholder={isVisit ? "Site street address (required)" : "Street address (optional)"} autoComplete="address-line1" required={isVisit} value={f.street} onChange={set} aria-label="Street address" />
          </div>
          <div className="book-3">
            <input className="field" name="city" placeholder={isVisit ? "City (required)" : "City"} autoComplete="address-level2" required={isVisit} value={f.city} onChange={set} aria-label="City" />
            <select className="field" name="state" value={f.state} onChange={set} aria-label="State" autoComplete="address-level1">
              <option value="IL">IL</option>
              <option value="WI">WI</option>
              <option value="IN">IN</option>
              <option value="MI">MI</option>
            </select>
            <input className="field" name="zip" placeholder={isVisit ? "ZIP (required)" : "ZIP"} inputMode="numeric" maxLength={5} autoComplete="postal-code" required={isVisit} value={f.zip} onChange={set} aria-label="ZIP code" />
          </div>
          <select className="field" name="service" value={f.service} onChange={set} aria-label="What can we help with?">
            {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
          <textarea className="field" name="notes" rows={3} placeholder="Anything we should know? (optional)" value={f.notes} onChange={set} aria-label="Notes" />
          {err && <p style={{ color: "#FF5938", fontSize: 14 }}>{err}</p>}
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="virya-btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button type="submit" className="virya-btn-primary" disabled={sending}>{sending ? "Sending…" : "Request this time →"}</button>
          </div>
        </form>
      )}

      <style>{`
        .book-card { background: #fff; border-radius: 28px; border: 1px solid rgba(31,30,30,0.08); padding: clamp(24px, 3.6vw, 44px); box-shadow: 0 30px 80px -40px rgba(15,20,30,0.25); }
        .book-steps { display: flex; gap: 20px; margin-bottom: 28px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: #9f908d; }
        .book-steps .is-on { color: #FF5938; }
        .book-steps .is-done { color: #1f1e1e; }
        .book-label { font-size: 14px; color: #1f1e1e; margin: 26px 0 12px; }
        .book-label:first-of-type { margin-top: 0; }
        .book-types { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .book-type { text-align: left; padding: 16px 18px; border-radius: 16px; border: 1px solid rgba(31,30,30,0.12); background: #fff; cursor: pointer; transition: border-color .2s, background .2s, box-shadow .2s; }
        .book-type:hover { border-color: rgba(31,30,30,0.3); }
        .book-type.is-on { border-color: #FF5938; background: rgba(255,89,56,0.05); box-shadow: 0 0 0 3px rgba(255,89,56,0.12); }
        .book-type-title { display: block; font-size: 17px; color: #1f1e1e; }
        .book-type-desc { display: block; font-size: 13px; color: #9f908d; margin-top: 4px; line-height: 1.4; }
        .book-days { display: grid; grid-template-columns: repeat(9, 1fr); gap: 8px; }
        .book-day { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 0; border-radius: 14px; border: 1px solid rgba(31,30,30,0.1); background: #fff; cursor: pointer; transition: all .2s; }
        .book-day:hover { border-color: rgba(31,30,30,0.3); }
        .book-day.is-on { background: #1f1e1e; border-color: #1f1e1e; }
        .book-day.is-on span { color: #fff !important; }
        .book-dow, .book-mon { font-size: 11px; color: #9f908d; text-transform: uppercase; letter-spacing: .06em; }
        .book-date { font-size: 22px; color: #1f1e1e; line-height: 1.1; }
        .book-times { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
        .book-time { padding: 12px 0; border-radius: 999px; border: 1px solid rgba(31,30,30,0.12); background: #fff; font-size: 15px; color: #1f1e1e; cursor: pointer; transition: all .2s; }
        .book-time:hover { border-color: #FF5938; color: #FF5938; }
        .book-time.is-on { background: #FF5938; border-color: #FF5938; color: #fff; }
        .book-form { display: grid; gap: 12px; }
        .book-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .book-3 { display: grid; grid-template-columns: 1.6fr 0.6fr 0.8fr; gap: 12px; }
        .book-summary { background: #f5f1ec; border-radius: 14px; padding: 14px 18px; font-size: 15px; color: #4a4645; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        .book-summary strong { color: #1f1e1e; font-weight: 400; }
        .book-change { margin-left: auto; background: none; border: 0; color: #FF5938; cursor: pointer; font-size: 14px; }
        .book-check { width: 64px; height: 64px; border-radius: 50%; background: rgba(255,89,56,0.12); color: #FF5938; display: grid; place-items: center; font-size: 28px; margin: 0 auto 22px; }
        @media (max-width: 900px) { .book-days { grid-template-columns: repeat(6, 1fr); } .book-times { grid-template-columns: repeat(4, 1fr); } }
        @media (max-width: 600px) { .book-types { grid-template-columns: 1fr; } .book-days { grid-template-columns: repeat(4, 1fr); } .book-times { grid-template-columns: repeat(3, 1fr); } .book-2 { grid-template-columns: 1fr; } .book-3 { grid-template-columns: 1fr 1fr; } .book-3 > :first-child { grid-column: 1 / -1; } }
      `}</style>
    </div>
  );
}
