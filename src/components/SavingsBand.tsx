import Link from "next/link";
import { SplitHeading, Reveal } from "@/components/motion/Reveal";

const POINTS = [
  {
    k: "Cut your electric bill",
    v: "Save",
    body: "A right-sized system can cover most or all of the electricity you use. Every kWh your roof makes is one you don't buy from ComEd, and rates only go up.",
  },
  {
    k: "Earn credits for your surplus",
    v: "Earn",
    body: "On sunny days your panels make more than you use. The extra flows to the grid and earns credits on your ComEd bill through net metering.",
  },
  {
    k: "Get paid for clean energy",
    v: "Get paid",
    body: "Illinois Shines pays for the renewable energy credits your system creates, and ComEd's distributed generation rebate adds more. We file every application for you.",
  },
  {
    k: "Grow your home's value",
    v: "Invest",
    body: "Owned solar is a long-term asset: lower operating costs for 25+ years, and a home that's more attractive to buyers when you sell.",
  },
];

export function SavingsBand() {
  return (
    <section className="section savings-band" style={{ background: "#ffffff" }} aria-labelledby="sb-h">
      <div className="wrap">
        <div className="sb-head">
          <div>
            <p className="eyebrow" style={{ marginBottom: 16 }}>Why solar pays you</p>
            <SplitHeading
              className="h-section"
              lines={[
                <span key="a" style={{ color: "#1f1e1e" }}>Go green.</span>,
                <span key="b" style={{ color: "#9f908d" }}>Let your home make money.</span>,
              ]}
            />
          </div>
          <p id="sb-h" className="lead" style={{ maxWidth: 460 }}>
            Most home upgrades only cost money. Solar saves energy, cuts your bills, earns credits and incentive payments, and keeps paying you back for decades.
          </p>
        </div>
        <div className="sb-grid">
          {POINTS.map((p, i) => (
            <Reveal key={p.k} delay={i * 0.07} className="sb-card">
              <span className="sb-v">{p.v}</span>
              <span className="sb-k">{p.k}</span>
              <p>{p.body}</p>
            </Reveal>
          ))}
        </div>
        <div className="sb-ctas">
          <Link href="/#calculator" className="virya-btn-primary">Estimate my savings →</Link>
          <Link href="/roof-check" className="virya-btn-ghost">Check my roof</Link>
        </div>
      </div>
      <style>{`
        .sb-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; margin-bottom: 40px; }
        .sb-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .sb-card { background: #f8f5f2; border-radius: 20px; padding: 26px 24px; border: 1px solid rgba(31,30,30,0.06); transition: transform .35s var(--ease-out), box-shadow .35s ease; }
        .sb-card:hover { transform: translateY(-4px); box-shadow: 0 24px 50px -28px rgba(15,20,30,0.35); }
        .sb-v { display: block; font-size: clamp(28px, 2.4vw, 36px); color: #ff5938; letter-spacing: -0.02em; }
        .sb-k { display: block; font-size: 18px; color: #1f1e1e; margin-top: 10px; }
        .sb-card p { color: #4a4645; font-size: 15px; line-height: 1.6; margin-top: 8px; }
        .sb-ctas { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 32px; }
        @media (max-width: 1024px) { .sb-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 600px) { .sb-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
