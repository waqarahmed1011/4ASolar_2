"use client";

import { useState } from "react";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";

export interface FAQItem {
  q: string;
  a: string;
}

interface FAQProps {
  items: FAQItem[];
  title?: [string, string];
  background?: string;
  id?: string;
}

export function FAQ({ items, title = ["Questions,", "answered simply."], background = "#ffffff", id = "faq" }: FAQProps) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={id} className="section" style={{ background }} aria-labelledby={`${id}-heading`}>
      <div className="faq-grid" style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
        <div>
          <p className="eyebrow" style={{ marginBottom: 16 }}>FAQ</p>
          <SplitHeading
            className="h-section"
            lines={[
              <span key="a" id={`${id}-heading`} style={{ color: "#1f1e1e" }}>{title[0]}</span>,
              <span key="b" style={{ color: "#9f908d" }}>{title[1]}</span>,
            ]}
          />
          <p className="lead" style={{ marginTop: 20, maxWidth: 360 }}>
            Don&apos;t see your question? Call <a href="tel:+17735021529" style={{ color: "#FF5938" }}>773-502-1529</a> —
            you&apos;ll talk to an engineer, not a call center.
          </p>
        </div>
        <Reveal delay={0.1}>
          <div style={{ borderTop: "1px solid rgba(31,30,30,0.1)" }}>
            {items.map((item, i) => (
              <div key={item.q} className={`faq-item ${open === i ? "is-open" : ""}`}>
                <h3 style={{ margin: 0 }}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={open === i}
                    aria-controls={`${id}-a-${i}`}
                    id={`${id}-q-${i}`}
                    onClick={() => setOpen(open === i ? null : i)}
                  >
                    {item.q}
                    <span className="faq-icon" aria-hidden="true">+</span>
                  </button>
                </h3>
                <div className="faq-a" id={`${id}-a-${i}`} role="region" aria-labelledby={`${id}-q-${i}`}>
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
      <style>{`
        .faq-grid { display: grid; grid-template-columns: 0.8fr 1.4fr; gap: 72px; align-items: start; }
        @media (max-width: 900px) { .faq-grid { grid-template-columns: 1fr; gap: 36px; } }
      `}</style>
    </section>
  );
}
