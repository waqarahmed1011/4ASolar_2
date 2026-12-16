"use client";

import Image from "next/image";
import { useState } from "react";
import { useInView, fadeUp } from "@/hooks/useInView";
import { StepForm } from "@/components/forms/StepForm";
import { RequestChooser, REQUESTS } from "@/components/forms/RequestChooser";
import { FORMS, type FormKey } from "@/content/forms";
import { SITE } from "@/lib/site";

const COPY: Record<FormKey, { eyebrow: string; title: string }> = {
  quote: { eyebrow: "Free consultation", title: "Get a Free Quote" },
  service: { eyebrow: "Service & repairs", title: "Request Service" },
  ev: { eyebrow: "EV charging", title: "Get a Charger Estimate" },
  removal: { eyebrow: "Removal & reinstallation", title: "Request a Quote" },
  referral: { eyebrow: "Referral program", title: "Make a Referral" },
};

const CHOOSE = {
  eyebrow: "Free consultation",
  title: "Get a Free Quote",
  blurb: "Tell us what you need and we'll ask only the questions that matter. An engineer reviews every request.",
};

/** Contact block. General pages ask what the visitor needs first; service pages pass their own `form`. */
export function ContactSection({ form }: { form?: FormKey }) {
  const { ref, inView } = useInView();
  const [picked, setPicked] = useState<FormKey | null>(form ?? null);
  // Set once the visitor uses the chooser, so focus only moves when they asked for a change.
  const [moved, setMoved] = useState(false);
  const pick = (f: FormKey | null) => {
    setMoved(true);
    setPicked(f);
  };
  const copy = picked ? { ...COPY[picked], blurb: FORMS[picked].blurb } : CHOOSE;

  const label: React.CSSProperties = {
    fontSize: 12,
    color: "#FF5938",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 6,
  };

  return (
    <section id="contact" style={{ background: "#1f1e1e", padding: "96px 0" }} aria-labelledby="contact-heading">
      <div className="wrap">
        <div style={{ maxWidth: 760, ...fadeUp(inView) }}>
          <p className="eyebrow" style={{ marginBottom: 14 }}>{copy.eyebrow}</p>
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
            {copy.title}
          </h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", marginBottom: 28, lineHeight: 1.55 }}>
            {copy.blurb}
          </p>
        </div>
        <div ref={ref} className="contact-grid">
          {/* Form */}
          <div style={fadeUp(inView)}>
            {picked ? (
              <>
                <p className="contact-pick" role="status">
                  <span>{REQUESTS.find((r) => r.form === picked)?.label ?? COPY[picked].title}</span>
                  <button type="button" onClick={() => pick(null)} autoFocus={moved}>Change request type</button>
                </p>
                <StepForm key={picked} form={picked} />
              </>
            ) : (
              <RequestChooser onPick={pick} focus={moved} />
            )}
          </div>

          {/* Contact info */}
          <div style={fadeUp(inView, 0.15)}>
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
        .contact-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 28px; align-items: start; }
        /* Tops line up; each box is only as tall as its own content. */
        .contact-grid > div { min-width: 0; }
        .contact-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 36px; }
        .contact-pick { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; margin-bottom: 12px; color: #fff; font-size: 17px; }
        .contact-pick button { background: none; border: 0; padding: 8px 0; min-height: 40px; color: rgba(255,255,255,0.78); font: inherit; font-size: 15.5px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; transition: color .2s; }
        .contact-pick button:hover { color: #fff; }
        @media (max-width: 900px) {
          .contact-grid { grid-template-columns: 1fr; gap: 24px; }
        }
        @media (max-width: 520px) {
          .contact-card { padding: 28px 22px; }
        }
      `}</style>
    </section>
  );
}
