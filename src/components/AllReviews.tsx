"use client";

import { useState } from "react";
import { REVIEWS, REVIEW_GROUP_LABELS } from "@/content/reviews";
import { YELP_REVIEWS } from "@/content/yelpReviews";

type Source = "all" | "yelp" | "linkedin";

interface Item {
  key: string;
  source: "yelp" | "linkedin";
  name: string;
  meta: string;
  highlight?: string;
  quote: string;
}

const ITEMS: Item[] = [
  ...YELP_REVIEWS.map((r) => ({
    key: `y-${r.name}-${r.date}`,
    source: "yelp" as const,
    name: r.name,
    meta: `${r.location} · ${r.date}`,
    highlight: r.highlight,
    quote: r.quote,
  })),
  // Skip anyone already listed above with their Yelp review.
  ...REVIEWS.filter((r) => !YELP_REVIEWS.some((y) => y.name === r.name)).map((r) => ({
    key: `l-${r.name}`,
    source: "linkedin" as const,
    name: r.name,
    meta: `${r.title} · ${REVIEW_GROUP_LABELS[r.group]}`,
    quote: r.quote,
  })),
];

const TABS: { id: Source; label: string }[] = [
  { id: "all", label: "All reviews" },
  { id: "yelp", label: "Yelp" },
  { id: "linkedin", label: "LinkedIn" },
];

function initials(name: string) {
  return name
    .replace(/[^A-Za-z ]/g, " ")
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export function AllReviews() {
  const [tab, setTab] = useState<Source>("all");
  const list = tab === "all" ? ITEMS : ITEMS.filter((i) => i.source === tab);
  const count = (s: Source) => (s === "all" ? ITEMS.length : ITEMS.filter((i) => i.source === s).length);

  return (
    <div>
      <div className="ar-tabs" role="tablist" aria-label="Filter reviews by platform">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`ar-tab ${tab === t.id ? "is-on" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label} <span className="ar-count">{count(t.id)}</span>
          </button>
        ))}
      </div>
      <div className="even-2" aria-live="polite">
        {list.map((r) => (
          <figure key={r.key} className="card-soft ar-card">
            <div className="ar-top">
              <span style={{ color: "#FF5938", letterSpacing: 2 }} aria-hidden="true">★★★★★</span>
              <span className={`ar-pill ${r.source}`}>{r.source === "yelp" ? "Yelp" : "LinkedIn"}</span>
            </div>
            {r.highlight && <p className="ar-highlight">{r.highlight}</p>}
            <blockquote className="ar-quote">&ldquo;{r.quote}&rdquo;</blockquote>
            <figcaption className="ar-who">
              <span className="ar-avatar" aria-hidden="true">{initials(r.name)}</span>
              <span>
                <span className="ar-name">{r.name}</span>
                <span className="ar-meta">{r.meta}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <style>{`
        .ar-tabs { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 36px; }
        .ar-tab { border: 1px solid rgba(31,30,30,0.18); background: #fff; color: #1f1e1e; border-radius: 999px; padding: 10px 18px; font-size: 15px; cursor: pointer; transition: background .2s ease, color .2s ease, border-color .2s ease; }
        .ar-tab:hover { border-color: #1f1e1e; }
        .ar-tab.is-on { background: #1f1e1e; color: #fff; border-color: #1f1e1e; }
        .ar-tab:focus-visible { outline: 2px solid #FF5938; outline-offset: 3px; }
        .ar-count { opacity: .6; margin-left: 4px; }
        .ar-card { margin: 0; padding: clamp(26px, 2.6vw, 36px); display: flex; flex-direction: column; }
        .ar-top { display: flex; justify-content: space-between; align-items: center; }
        .ar-pill { font-size: 12px; letter-spacing: 0.06em; border-radius: 999px; padding: 3px 10px; }
        .ar-pill.yelp { color: #d32323; border: 1px solid rgba(211,35,35,0.3); }
        .ar-pill.linkedin { color: #0a66c2; border: 1px solid rgba(10,102,194,0.3); }
        .ar-highlight { font-size: 19px; line-height: 1.4; color: #1f1e1e; margin-top: 14px; letter-spacing: -0.01em; }
        .ar-quote { font-size: 15.5px; line-height: 1.65; color: #3d3a39; margin-top: 10px; flex: 1; }
        .ar-who { display: flex; align-items: center; gap: 14px; margin-top: 22px; }
        .ar-avatar { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, #FF5938, #08426E); color: #fff; font-size: 14px; flex-shrink: 0; }
        .ar-name { display: block; color: #1f1e1e; font-size: 16px; }
        .ar-meta { display: block; color: #9f908d; font-size: 13.5px; margin-top: 2px; }
      `}</style>
    </div>
  );
}
