"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useInView, fadeUp } from "@/hooks/useInView";
import { HOME_TESTIMONIALS } from "@/content/reviews";
import { ReviewPlatforms } from "@/components/ReviewPlatforms";

const testimonials = HOME_TESTIMONIALS;

const CARD_GAP = 24;

export function ProjectsSlider() {
  const [offset, setOffset] = useState(0);
  const [cardWidth, setCardWidth] = useState(380);
  const [isMobile, setIsMobile] = useState(false);
  const { ref, inView } = useInView();

  useEffect(() => {
    const update = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile((prev) => {
        if (prev !== mobile) setOffset(0);
        return mobile;
      });
      setCardWidth(mobile ? window.innerWidth - 48 : 380);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const maxOffset = isMobile
    ? (testimonials.length - 1) * (cardWidth + CARD_GAP)
    : (testimonials.length - 3) * (cardWidth + CARD_GAP);

  const prev = () => setOffset((o) => Math.max(0, o - (cardWidth + CARD_GAP)));
  const next = () => setOffset((o) => Math.min(maxOffset, o + (cardWidth + CARD_GAP)));

  return (
    <section id="testimonials" style={{ background: "#eee8e2", padding: "96px 0" }}>
      <div ref={ref} style={{ maxWidth: 1440, margin: "0 auto", padding: isMobile ? "0 24px" : "0 80px" }}>
        {/* Header row */}
        <div
          style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isMobile ? "flex-start" : "flex-start",
            gap: isMobile ? 16 : 0,
            marginBottom: 40,
            ...fadeUp(inView),
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "clamp(36px, 3.5vw, 48px)",
                fontWeight: 400,
                letterSpacing: "-0.02em",
                marginBottom: 12,
              }}
            >
              <span style={{ color: "#1f1e1e" }}>What our </span>
              <span style={{ color: "#9f908d" }}>clients say</span>
            </h2>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "#1f1e1e",
                color: "#ffffff",
                borderRadius: 999,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 400,
                letterSpacing: "0.01em",
              }}
            >
              <span style={{ color: "#FF5938", fontSize: 16 }}>★★★★★</span>
              {" "}100% Five-Star Customer Satisfaction Rating
            </span>
          </div>
          <Link
            href="/testimonials"
            className="virya-btn-ghost"
            style={{ whiteSpace: "nowrap", marginTop: 8 }}
          >
            See more reviews →
          </Link>
        </div>

        {/* Slider */}
        <div style={{ position: "relative" }}>
          <div style={{ overflow: "hidden" }}>
            <div
              style={{
                display: "flex",
                gap: CARD_GAP,
                transform: `translateX(-${offset}px)`,
                transition: "transform 0.4s ease",
              }}
            >
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  style={{
                    flexShrink: 0,
                    width: cardWidth,
                    height: isMobile ? "auto" : 520,
                    minHeight: isMobile ? 320 : undefined,
                    borderRadius: 20,
                    overflow: "hidden",
                    position: "relative",
                    background: "#1f1e1e",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: 40,
                  }}
                >
                  {/* Opening quote mark */}
                  <span
                    style={{
                      fontSize: 80,
                      lineHeight: 1,
                      color: "#FF5938",
                      fontWeight: 400,
                      display: "block",
                      marginBottom: 8,
                    }}
                  >
                    &ldquo;
                  </span>

                  {/* Quote text */}
                  <p
                    style={{
                      fontSize: 16,
                      color: "rgba(255,255,255,0.85)",
                      lineHeight: 1.6,
                      flex: 1,
                      marginTop: -20,
                    }}
                  >
                    {t.quote}
                  </p>

                  {/* Attribution */}
                  <div style={{ marginTop: 32 }}>
                    <div
                      style={{
                        width: 40,
                        height: 1,
                        background: "#FF5938",
                        marginBottom: 16,
                      }}
                    />
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 400,
                        color: "#ffffff",
                      }}
                    >
                      {t.name}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        color: "rgba(255,255,255,0.5)",
                        marginTop: 4,
                      }}
                    >
                      {t.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={prev}
            aria-label="Previous testimonial"
            disabled={offset === 0}
            style={{
              position: "absolute",
              top: "50%",
              left: isMobile ? 8 : -24,
              transform: "translateY(-50%)",
              background: "white",
              borderRadius: "50%",
              width: 48,
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
              cursor: offset === 0 ? "default" : "pointer",
              border: "none",
              opacity: offset === 0 ? 0.4 : 1,
              zIndex: 2,
            }}
          >
            ←
          </button>
          <button
            onClick={next}
            aria-label="Next testimonial"
            disabled={offset >= maxOffset}
            style={{
              position: "absolute",
              top: "50%",
              right: isMobile ? 8 : -24,
              transform: "translateY(-50%)",
              background: "white",
              borderRadius: "50%",
              width: 48,
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
              cursor: offset >= maxOffset ? "default" : "pointer",
              border: "none",
              opacity: offset >= maxOffset ? 0.4 : 1,
            }}
          >
            →
          </button>
        </div>

        <div
          style={{
            marginTop: 48,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            ...fadeUp(inView, 0.2),
          }}
        >
          <p style={{ fontSize: 16, color: "#1f1e1e", maxWidth: 360, lineHeight: 1.5 }}>
            Read more reviews — or leave one — on your favorite platform.
          </p>
          <ReviewPlatforms />
        </div>
      </div>
    </section>
  );
}
