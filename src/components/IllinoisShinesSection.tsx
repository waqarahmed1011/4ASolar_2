"use client";

import Image from "next/image";
import Link from "next/link";
import { useInView, fadeUp } from "@/hooks/useInView";
import { SplitHeading } from "@/components/motion/Reveal";

const STEPS = [
  {
    n: "01",
    title: "We design & install",
    body: "We engineer a system sized to your real usage. As an Illinois Shines participating contractor, we handle the program paperwork for you.",
  },
  {
    n: "02",
    title: "Your system earns RECs",
    body: "Every megawatt-hour your panels produce creates a Renewable Energy Credit (REC). Illinois utilities buy those credits through the program.",
  },
  {
    n: "03",
    title: "You get paid",
    body: "The REC value is paid through your approved vendor and typically passed to you as an upfront incentive or price reduction — on top of your bill savings.",
  },
];

const LINKS = [
  { label: "Illinois Shines homepage", href: "https://illinoisshines.com/" },
  { label: "About the program", href: "https://illinoisshines.com/about/" },
  { label: "Guide to Going Solar (PDF)", href: "https://illinoisshines.com/wp-content/uploads/2026/06/Guide-to-Going-Solar-ADA-v260625.pdf" },
  { label: "Illinois Power Agency", href: "https://ipa.illinois.gov/" },
];

export function IllinoisShinesSection() {
  const { ref, inView } = useInView();

  return (
    <section id="illinois-shines" className="shines" aria-labelledby="shines-heading">
      <div ref={ref} style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
        <div className="shines-top">
          <div style={fadeUp(inView)}>
            <p className="eyebrow" style={{ marginBottom: 16 }}>Illinois Shines participating contractor</p>
            <SplitHeading
              as="h2"
              className="h-section"
              lines={[
                <span key="a" style={{ color: "#1f1e1e" }} id="shines-heading">Get paid for the</span>,
                <span key="b" style={{ color: "#9f908d" }}>clean energy you make.</span>,
              ]}
            />
            <p className="lead" style={{ marginTop: 20, maxWidth: 560 }}>
              Illinois Shines (the Adjustable Block Program) is the state&apos;s main solar incentive, run by the Illinois Power
              Agency. 4A Solar actively participates in the program, so eligible homes, businesses and non-profits can
              receive REC incentive payments for the solar energy their systems produce.
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
              <Link href="/request-a-quote" className="virya-btn-primary">See if you qualify →</Link>
              <Link href="/solar-incentives" className="virya-btn-ghost">All Illinois incentives</Link>
            </div>
          </div>

          <div style={fadeUp(inView, 0.15)}>
            <a
              href="https://illinoisshines.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="shines-logo-card"
              aria-label="Visit Illinois Shines (opens in a new tab)"
            >
              <Image
                src="/images/illinois-shines-logo.webp"
                alt="Illinois Shines logo"
                width={1536}
                height={400}
                style={{ width: "100%", height: "auto" }}
              />
              <span className="shines-logo-cta">illinoisshines.com ↗</span>
            </a>
            <div className="shines-photo">
              <Image
                src="/images/photos/installer-sunny-roof.jpg"
                alt="Solar installer mounting panels on an Illinois home"
                fill
                sizes="(max-width: 900px) 100vw, 40vw"
                style={{ objectFit: "cover" }}
              />
            </div>
          </div>
        </div>

        <ol className="shines-steps">
          {STEPS.map((s, i) => (
            <li key={s.n} className="card-soft shines-step" style={fadeUp(inView, 0.2 + i * 0.1)}>
              <span className="shines-n">{s.n}</span>
              <h3 style={{ fontSize: 22, fontWeight: 400, color: "#1f1e1e", margin: "14px 0 10px" }}>{s.title}</h3>
              <p style={{ fontSize: 15.5, lineHeight: 1.6, color: "#4a4645" }}>{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="shines-links" style={fadeUp(inView, 0.4)}>
          <span style={{ fontSize: 14, color: "#9f908d" }}>Learn more from the source:</span>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="pill shines-link">
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>

      <style>{`
        .shines { background: #ffffff; padding: 110px 0 96px; }
        .shines-top { display: grid; grid-template-columns: 1.1fr 1fr; gap: 64px; align-items: center; }
        .shines-logo-card { display: block; background: #fff; border-radius: 24px; padding: 28px 32px 20px; border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 20px 50px rgba(8,66,110,0.1); transition: transform .35s cubic-bezier(.22,1,.36,1), box-shadow .35s; text-decoration: none; position: relative; z-index: 2; margin: 0 24px -48px; }
        .shines-logo-card:hover { transform: translateY(-4px); box-shadow: 0 28px 60px rgba(8,66,110,0.16); }
        .shines-logo-cta { display: block; text-align: right; font-size: 13px; color: #08426E; margin-top: 6px; }
        .shines-photo { position: relative; aspect-ratio: 16 / 10; border-radius: 24px; overflow: hidden; }
        .shines-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 72px; }
        .shines-step { padding: 30px 28px; }
        .shines-n { font-size: 14px; color: #FF5938; letter-spacing: 0.08em; }
        .shines-links { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-top: 32px; }
        .shines-link { text-decoration: none; transition: border-color .2s, color .2s; }
        .shines-link:hover { border-color: #FF5938; color: #FF5938; }
        @media (max-width: 900px) {
          .shines-top { grid-template-columns: 1fr; gap: 40px; }
          .shines-steps { grid-template-columns: 1fr; }
          .shines-logo-card { margin: 0 12px -36px; padding: 20px; }
        }
      `}</style>
    </section>
  );
}
