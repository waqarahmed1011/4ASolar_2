"use client";

import Image from "next/image";
import { useInView, fadeUp } from "@/hooks/useInView";
import { StepForm } from "@/components/forms/StepForm";
import { FORMS, type FormKey } from "@/content/forms";
import { SITE } from "@/lib/site";

const COPY: Record<FormKey, { eyebrow: string; title: string }> = {
  quote: { eyebrow: "Free consultation", title: "Get a Free Quote" },
  service: { eyebrow: "Service & repairs", title: "Request Service" },
  ev: { eyebrow: "EV charging", title: "Get a Charger Estimate" },
  removal: { eyebrow: "Removal & reinstallation", title: "Request a Quote" },
  referral: { eyebrow: "Referral program", title: "Make a Referral" },
};

export function ContactSection({ form = "quote" }: { form?: FormKey }) {
  const { ref, inView } = useInView();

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
        <div style={{ maxWidth: 760, ...fadeUp(inView) }}>
          <p className="eyebrow" style={{ marginBottom: 14 }}>{COPY[form].eyebrow}</p>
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
            {COPY[form].title}
          </h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", marginBottom: 28, lineHeight: 1.55 }}>
            {FORMS[form].blurb}
          </p>
        </div>
        <div ref={ref} className="contact-grid">
          {/* Form */}
          <div style={fadeUp(inView)}>
            <StepForm form={form} />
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
        .contact-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 28px; align-items: stretch; }
        /* Both boxes start and end on the same lines, whichever is taller. */
        .contact-grid > div { display: flex; flex-direction: column; min-width: 0; } .contact-grid > div > * { flex: 1 1 auto; }
        .contact-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 36px; }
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
