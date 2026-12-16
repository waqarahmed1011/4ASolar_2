import Link from "next/link";
import { SplitHeading } from "@/components/motion/Reveal";
import { HowSolarWorks } from "@/components/solar/HowSolarWorks";

export function HowSolarSection() {
  return (
    <section className="section" style={{ background: "#eee8e2" }} aria-labelledby="hs-home-intro">
      <div className="wrap">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap", marginBottom: 36 }}>
          <div style={{ maxWidth: 720 }}>
            <p className="eyebrow" style={{ marginBottom: 16 }}>How solar works</p>
            <SplitHeading
              className="h-section"
              lines={[
                <span key="a" style={{ color: "#1f1e1e" }}>See how sunlight</span>,
                <span key="b" style={{ color: "#9f908d" }}>powers your home.</span>,
              ]}
            />
            <p id="hs-home-intro" className="lead" style={{ marginTop: 18 }}>
              Click through each part of a solar system, explained the way we teach it to installers, or play a full day.
            </p>
          </div>
          <Link href="/how-solar-works" className="virya-btn-ghost">Open the full guide →</Link>
        </div>
      </div>
      <div className="wrap wrap-wide">
        <HowSolarWorks id="how-solar-home" />
      </div>
    </section>
  );
}
