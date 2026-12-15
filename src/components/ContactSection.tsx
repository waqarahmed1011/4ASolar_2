"use client";

import { useState } from "react";
import Image from "next/image";
import { useInView, fadeUp } from "@/hooks/useInView";
import { FileDrop } from "@/components/FileDrop";
import { SITE, SERVICE_OPTIONS } from "@/lib/site";
import { submitNetlifyForm } from "@/lib/netlifyForms";

const STATES = ["IL", "WI", "IN", "MI", "Other"];

type Status = "idle" | "sending" | "sent" | "error";

export function ContactSection() {
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    service: "",
    city: "",
    state: "IL",
    zip: "",
    bill: "",
    notes: "",
    botField: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [stepError, setStepError] = useState<string | null>(null);
  const { ref, inView } = useInView();

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const next = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) return setStepError("Please add your first and last name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setStepError("Please enter a valid email address.");
    setStepError(null);
    setPage(2);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.botField) return; // honeypot
    setStatus("sending");
    const data = new FormData();
    data.set("first-name", form.firstName);
    data.set("last-name", form.lastName);
    data.set("email", form.email);
    data.set("phone", form.phone);
    data.set("service", form.service);
    data.set("city", form.city);
    data.set("state", form.state);
    data.set("zip", form.zip);
    data.set("monthly-bill", form.bill);
    data.set("notes", form.notes);
    data.set("page", typeof window !== "undefined" ? window.location.pathname : "/");
    files.forEach((f, i) => data.set(`attachment-${i + 1}`, f, f.name));
    try {
      const ok = await submitNetlifyForm("contact", data);
      setStatus(ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const primaryBtn: React.CSSProperties = {
    background: "#FF5938",
    color: "#ffffff",
    border: "none",
    borderRadius: 999,
    padding: "16px 40px",
    fontSize: 16,
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "background 0.2s ease, transform 0.2s ease",
    flex: 1,
  };
  const secondaryBtn: React.CSSProperties = {
    background: "transparent",
    color: "rgba(255,255,255,0.75)",
    border: "1.5px solid rgba(255,255,255,0.25)",
    borderRadius: 999,
    padding: "16px 32px",
    fontSize: 16,
    fontFamily: "inherit",
    cursor: "pointer",
    flex: 1,
  };
  const label: React.CSSProperties = {
    fontSize: 12,
    color: "#FF5938",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 6,
  };

  return (
    <section id="contact" style={{ background: "#1f1e1e", padding: "96px 0" }} aria-labelledby="contact-heading">
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px" }}>
        <div ref={ref} className="contact-grid">
          {/* Form */}
          <div style={fadeUp(inView)}>
            <p className="eyebrow" style={{ marginBottom: 14 }}>Free consultation</p>
            <h2
              id="contact-heading"
              style={{
                fontSize: "clamp(34px, 3.6vw, 52px)",
                fontWeight: 400,
                letterSpacing: "-0.02em",
                lineHeight: 1.08,
                color: "#ffffff",
                marginBottom: 10,
              }}
            >
              Get a Free Quote
            </h2>
            <p style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", marginBottom: 28, lineHeight: 1.55 }}>
              Tell us about your property and attach a recent utility bill if you have one. Sam personally reviews
              every request — no pressure, no sales scripts.
            </p>

            <div className="contact-steps" aria-hidden="true">
              <span className={page >= 1 ? "is-on" : ""}>1 · Contact</span>
              <span className={page >= 2 ? "is-on" : ""}>2 · Project details</span>
            </div>

            {status === "sent" ? (
              <div
                role="status"
                style={{
                  background: "rgba(255,89,56,0.12)",
                  border: "1.5px solid rgba(255,89,56,0.3)",
                  borderRadius: 16,
                  padding: "36px 28px",
                  textAlign: "center",
                }}
              >
                <p style={{ fontSize: 22, color: "#FF5938", marginBottom: 8 }}>Thank you, {form.firstName}!</p>
                <p style={{ fontSize: 15, color: "rgba(255,255,255,0.75)", lineHeight: 1.6 }}>
                  Your request is in. We&apos;ll reach out within one business day to schedule your consultation.
                  Need us sooner? Call <a href={SITE.phoneHref} style={{ color: "#fff" }}>{SITE.phone}</a>.
                </p>
              </div>
            ) : (
              <form
                name="contact"
                method="POST"
                data-netlify="true"
                encType="multipart/form-data"
                onSubmit={submit}
                noValidate
              >
                <p className="sr-only">
                  <label>
                    Leave this field empty
                    <input name="bot-field" value={form.botField} onChange={set} tabIndex={-1} autoComplete="off" />
                  </label>
                </p>

                {page === 1 ? (
                  <div style={{ display: "grid", gap: 14 }}>
                    <div className="contact-2col">
                      <input className="field" name="firstName" placeholder="First name" autoComplete="given-name" required value={form.firstName} onChange={set} aria-label="First name" />
                      <input className="field" name="lastName" placeholder="Last name" autoComplete="family-name" required value={form.lastName} onChange={set} aria-label="Last name" />
                    </div>
                    <input className="field" name="email" type="email" placeholder="Email" autoComplete="email" required value={form.email} onChange={set} aria-label="Email" />
                    <input className="field" name="phone" type="tel" placeholder="Phone" autoComplete="tel" value={form.phone} onChange={set} aria-label="Phone" />
                    <select className="field" name="service" value={form.service} onChange={set} aria-label="Service" style={{ cursor: "pointer" }}>
                      <option value="">What can we help with?</option>
                      {SERVICE_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {stepError && <p style={{ fontSize: 13, color: "#FF5938" }}>{stepError}</p>}
                    <button type="button" onClick={next} style={{ ...primaryBtn, width: "100%", marginTop: 8 }}>
                      Next →
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: 14 }}>
                    <div className="contact-3col">
                      <input className="field" name="city" placeholder="City" autoComplete="address-level2" value={form.city} onChange={set} aria-label="City" />
                      <select className="field" name="state" value={form.state} onChange={set} aria-label="State" style={{ cursor: "pointer" }}>
                        {STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <input className="field" name="zip" placeholder="ZIP" inputMode="numeric" autoComplete="postal-code" value={form.zip} onChange={set} aria-label="ZIP code" />
                    </div>
                    <input className="field" name="bill" placeholder="Average monthly electric bill (optional)" value={form.bill} onChange={set} aria-label="Average monthly electric bill" />
                    <textarea
                      className="field"
                      name="notes"
                      placeholder="Anything else we should know? Roof age, shading, outages, EV plans…"
                      value={form.notes}
                      onChange={set}
                      rows={4}
                      style={{ resize: "vertical", minHeight: 100 }}
                      aria-label="Notes"
                    />
                    <FileDrop files={files} onChange={setFiles} dark />
                    {status === "error" && (
                      <p style={{ fontSize: 13, color: "#FF5938" }}>
                        Something went wrong. Please try again, call {SITE.phone} or email {SITE.email}.
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                      <button type="button" onClick={() => setPage(1)} style={secondaryBtn}>
                        Back
                      </button>
                      <button type="submit" disabled={status === "sending"} style={{ ...primaryBtn, opacity: status === "sending" ? 0.7 : 1 }}>
                        {status === "sending" ? "Sending…" : "Request my quote"}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Contact info */}
          <div style={{ paddingTop: 8, ...fadeUp(inView, 0.15) }}>
            <div className="contact-card">
              <h3 style={{ fontSize: 22, fontWeight: 400, color: "#ffffff", marginBottom: 28 }}>Talk to a real engineer</h3>
              <div style={{ display: "grid", gap: 24 }}>
                <div>
                  <p style={label}>Phone</p>
                  <a href={SITE.phoneHref} style={{ fontSize: 22, color: "#ffffff", textDecoration: "none" }}>{SITE.phone}</a>
                </div>
                <div>
                  <p style={label}>Email</p>
                  <a href={SITE.emailHref} style={{ fontSize: 18, color: "#ffffff", textDecoration: "none" }}>{SITE.email}</a>
                </div>
                <div>
                  <p style={label}>Hours</p>
                  {SITE.hours.map((h) => (
                    <p key={h.days} style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", lineHeight: 1.6 }}>
                      {h.days}: {h.time}
                    </p>
                  ))}
                </div>
                <div>
                  <p style={label}>Service area</p>
                  <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", lineHeight: 1.6 }}>{SITE.areaSummary}</p>
                </div>
                <div>
                  <p style={label}>Electrical license</p>
                  <p style={{ fontSize: 15, color: "rgba(255,255,255,0.6)" }}>Lic. #{SITE.license}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 32, flexWrap: "wrap" }}>
                {[
                  { src: "/images/nabcep-installation.png", alt: "NABCEP Board Certified PV Installation Professional" },
                  { src: "/images/nabcep-inspector.png", alt: "NABCEP Board Certified PV System Inspector" },
                  { src: "/images/nabcep-logo.jpg", alt: "North American Board of Certified Energy Practitioners", wide: true },
                ].map((b) => (
                  <div key={b.src} style={{ background: "#fff", borderRadius: 12, padding: 8, display: "flex", alignItems: "center" }}>
                    <Image src={b.src} alt={b.alt} width={b.wide ? 300 : 128} height={b.wide ? 114 : 128} style={{ width: b.wide ? 150 : 64, height: "auto" }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .contact-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 72px; align-items: start; }
        .contact-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .contact-3col { display: grid; grid-template-columns: 1.4fr 0.8fr 1fr; gap: 14px; }
        .contact-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 36px; }
        .contact-steps { display: flex; gap: 8px; margin-bottom: 20px; }
        .contact-steps span { flex: 1; font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; color: rgba(255,255,255,0.4); padding-top: 10px; border-top: 2px solid rgba(255,255,255,0.12); transition: color .3s, border-color .3s; }
        .contact-steps span.is-on { color: #fff; border-top-color: #FF5938; }
        @media (max-width: 900px) {
          .contact-grid { grid-template-columns: 1fr; gap: 48px; }
        }
        @media (max-width: 520px) {
          .contact-2col, .contact-3col { grid-template-columns: 1fr; }
          .contact-card { padding: 28px 22px; }
        }
      `}</style>
    </section>
  );
}
