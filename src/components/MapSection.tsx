"use client";

import Image from "next/image";
import Link from "next/link";
import { useInView, fadeUp } from "@/hooks/useInView";
import { SplitHeading } from "@/components/motion/Reveal";
import { CITIES } from "@/content/cities";
import { SITE } from "@/lib/site";

const REGIONS = [
  { name: "Chicago", note: "Home base · every neighborhood", hq: true },
  { name: "North Shore & North Suburbs", note: "Evanston, Skokie, Wilmette, Glenview, Northbrook" },
  { name: "Northwest Suburbs", note: "Schaumburg, Arlington Heights, Des Plaines, Park Ridge" },
  { name: "West & South Suburbs", note: "Oak Park, Naperville, Elmhurst, Aurora, Joliet" },
];

export function MapSection() {
  const { ref, inView } = useInView();

  return (
    <section id="service-area" style={{ background: "#eee8e2", padding: "110px 0" }} aria-labelledby="area-heading">
      <div ref={ref} className="area-grid" style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
        <div style={fadeUp(inView)}>
          <p className="eyebrow" style={{ marginBottom: 16 }}>Service area</p>
          <SplitHeading
            className="h-section"
            lines={[
              <span key="a" style={{ color: "#1f1e1e" }}>Based in Chicago.</span>,
              <span key="b" style={{ color: "#9f908d" }}>Serving Chicagoland.</span>,
            ]}
          />
          <p id="area-heading" className="lead" style={{ margin: "20px 0 32px", maxWidth: 460 }}>
            We&apos;re based in Chicago and focus on the city and its surrounding suburbs — so we&apos;re close by for
            your consultation, installation and every service call after.
          </p>

          <ul style={{ display: "grid", gap: 10, marginBottom: 32 }}>
            {REGIONS.map((r, i) => (
              <li
                key={r.name}
                className="area-region"
                style={fadeUp(inView, 0.1 + i * 0.08)}
              >
                <span className={`area-dot ${r.hq ? "is-hq" : ""}`} aria-hidden="true" />
                <span>
                  <span style={{ fontSize: 18, color: "#1f1e1e", display: "block" }}>{r.name}</span>
                  <span style={{ fontSize: 14, color: "#9f908d" }}>{r.note}</span>
                </span>
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Link href="/service-area" className="virya-btn-ghost">
              See all areas we serve →
            </Link>
          </div>
          <p style={{ fontSize: 13.5, color: "#9f908d", marginTop: 18, maxWidth: 420, lineHeight: 1.55 }}>{SITE.areaFootnote}</p>
        </div>

        <div style={fadeUp(inView, 0.15)}>
          <div className="area-image">
            <Image
              src="/images/stock/chicago-skyline.jpg"
              alt="Chicago skyline along Lake Michigan — 4A Solar's home base"
              fill
              sizes="(max-width: 900px) 100vw, 60vw"
              style={{ objectFit: "cover" }}
            />
            <div className="area-pin" style={{ left: "46%", top: "38%" }}>
              <span className="area-pin-pulse" />
              <span className="area-pin-label">4A Solar · Chicago, IL</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
            {CITIES.slice(0, 12).map((c) => (
              <Link key={c.slug} href={`/solar/${c.slug}`} className="pill area-chip">{c.name}</Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .area-grid { display: grid; grid-template-columns: 0.9fr 1.3fr; gap: 64px; align-items: center; }
        .area-region { display: flex; gap: 14px; align-items: center; padding: 14px 18px; background: rgba(255,255,255,0.65); border-radius: 14px; border: 1px solid rgba(31,30,30,0.06); }
        .area-dot { width: 10px; height: 10px; border-radius: 50%; background: #9f908d; flex-shrink: 0; }
        .area-dot.is-hq { background: #FF5938; box-shadow: 0 0 0 5px rgba(255,89,56,0.18); }
        .area-image { position: relative; aspect-ratio: 4 / 3.2; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 60px rgba(31,30,30,0.15); }
        .area-image::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(10,14,20,0.45)); }
        .area-pin { position: absolute; z-index: 2; transform: translate(-50%, -50%); }
        .area-pin-pulse { display: block; width: 18px; height: 18px; border-radius: 50%; background: #FF5938; box-shadow: 0 0 0 0 rgba(255,89,56,0.6); animation: pinpulse 2.2s ease-out infinite; }
        @keyframes pinpulse { 0% { box-shadow: 0 0 0 0 rgba(255,89,56,0.6); } 100% { box-shadow: 0 0 0 38px rgba(255,89,56,0); } }
        .area-pin-label { position: absolute; left: 28px; top: 50%; transform: translateY(-50%); white-space: nowrap; background: #fff; color: #1f1e1e; font-size: 13px; padding: 7px 12px; border-radius: 999px; box-shadow: 0 8px 20px rgba(0,0,0,0.2); }
        .area-chip { text-decoration: none; transition: background .2s ease, color .2s ease, border-color .2s ease; }
        .area-chip:hover { background: #FF5938; color: #fff; border-color: #FF5938; }
        @media (max-width: 900px) { .area-grid { grid-template-columns: 1fr; gap: 48px; } }
      `}</style>
    </section>
  );
}
