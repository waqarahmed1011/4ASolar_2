"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { PROJECTS, PROJECT_TYPES, type Project } from "@/content/projects";

export function ProjectGallery() {
  const [filter, setFilter] = useState<string>("All");
  const [open, setOpen] = useState<Project | null>(null);
  const [img, setImg] = useState(0);
  const list = filter === "All" ? PROJECTS : PROJECTS.filter((p) => p.type === filter);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setImg((i) => (i + 1) % open.images.length);
      if (e.key === "ArrowLeft") setImg((i) => (i - 1 + open.images.length) % open.images.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div>
      <div className="pg-filters" role="tablist" aria-label="Filter projects">
        {["All", ...PROJECT_TYPES].map((t) => (
          <button key={t} type="button" role="tab" aria-selected={filter === t} className={`pg-filter ${filter === t ? "is-on" : ""}`} onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="pg-grid">
        {list.map((p, i) => (
          <button key={p.slug} type="button" className={`pg-card ${i % 5 === 0 ? "is-wide" : ""}`} onClick={() => { setOpen(p); setImg(0); }} aria-label={`Open case study: ${p.title}`}>
            <span className="pg-img">
              <Image src={p.images[0]} alt="" fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 40vw" style={{ objectFit: "cover" }} />
              {p.photoIsRepresentative && <span className="pg-rep">Representative photo</span>}
            </span>
            <span className="pg-body">
              <span className="pg-type">{p.type}</span>
              <span className="pg-title">{p.title}</span>
              <span className="pg-client">{p.client}</span>
              <span className="pg-more">Read case study →</span>
            </span>
          </button>
        ))}
      </div>

      {open && (
        <div className="pg-modal" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)} data-lenis-prevent>
          <div className="pg-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="pg-close" onClick={() => setOpen(null)} aria-label="Close">×</button>
            <div className="pg-hero">
              {open.images.map((src, i) => (
                <div key={src + i} className={`pg-hero-slide ${i === img ? "is-on" : ""}`}>
                  <Image src={src} alt="" fill sizes="(max-width: 900px) 100vw, 900px" style={{ objectFit: "cover" }} />
                </div>
              ))}
              {open.photoIsRepresentative && <span className="pg-rep">Representative photo</span>}
              <div className="pg-thumbs">
                {open.images.map((src, i) => (
                  <button key={src + i} type="button" className={`pg-thumb ${i === img ? "is-on" : ""}`} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`}>
                    <Image src={src} alt="" fill sizes="80px" style={{ objectFit: "cover" }} />
                  </button>
                ))}
              </div>
            </div>
            <div className="pg-content">
              <span className="pg-type">{open.type} · {open.location}</span>
              <h2 className="pg-h">{open.title}</h2>
              <div className="pg-cols">
                <div><p className="pg-k">The challenge</p><p className="pg-p">{open.challenge}</p></div>
                <div><p className="pg-k">Our solution</p><p className="pg-p">{open.solution}</p></div>
                <div><p className="pg-k">The result</p><p className="pg-p">{open.result}</p></div>
              </div>
              <ul className="pg-hl">{open.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              <blockquote className="pg-q">&ldquo;{open.quote}&rdquo;<cite>— {open.quoteBy}</cite></blockquote>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .pg-filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 32px; }
        .pg-filter { padding: 10px 18px; border-radius: 999px; border: 1px solid rgba(31,30,30,0.14); background: #fff; font-size: 14.5px; color: #1f1e1e; cursor: pointer; transition: all .2s; }
        .pg-filter.is-on { background: #1f1e1e; border-color: #1f1e1e; color: #fff; }
        .pg-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .pg-card { text-align: left; padding: 0; border: 1px solid rgba(31,30,30,0.08); background: #fff; border-radius: 22px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: transform .4s var(--ease-out), box-shadow .4s ease; }
        .pg-card:hover { transform: translateY(-4px); box-shadow: 0 30px 60px -20px rgba(15,20,30,0.25); }
        .pg-card.is-wide { grid-column: span 2; }
        .pg-img { position: relative; display: block; aspect-ratio: 16 / 10; overflow: hidden; }
        .pg-card.is-wide .pg-img { aspect-ratio: 16 / 8.2; }
        .pg-img img { transition: transform .9s var(--ease-out); }
        .pg-card:hover .pg-img img { transform: scale(1.05); }
        .pg-rep { position: absolute; left: 12px; top: 12px; z-index: 2; background: rgba(0,0,0,0.55); color: #fff; font-size: 11px; letter-spacing: .04em; padding: 5px 10px; border-radius: 999px; }
        .pg-body { display: flex; flex-direction: column; gap: 6px; padding: 20px 22px 24px; }
        .pg-type { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #FF5938; }
        .pg-title { font-size: 21px; color: #1f1e1e; line-height: 1.25; letter-spacing: -0.01em; }
        .pg-client { font-size: 14px; color: #9f908d; }
        .pg-more { font-size: 14.5px; color: #1f1e1e; margin-top: 8px; }
        .pg-modal { position: fixed; inset: 0; z-index: 3000; background: rgba(10,12,16,0.72); backdrop-filter: blur(6px); display: grid; place-items: center; padding: 24px; animation: pgFade .3s ease; overflow-y: auto; }
        @keyframes pgFade { from { opacity: 0; } to { opacity: 1; } }
        .pg-sheet { position: relative; width: min(980px, 100%); background: #fff; border-radius: 26px; overflow: hidden; animation: pgUp .5s var(--ease-out); max-height: calc(100svh - 48px); overflow-y: auto; }
        @keyframes pgUp { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
        .pg-close { position: absolute; right: 14px; top: 14px; z-index: 5; width: 42px; height: 42px; border-radius: 50%; border: 0; background: rgba(255,255,255,0.92); font-size: 26px; line-height: 1; cursor: pointer; }
        .pg-hero { position: relative; aspect-ratio: 16 / 8.5; background: #ddd; }
        .pg-hero-slide { position: absolute; inset: 0; opacity: 0; transition: opacity .6s ease; }
        .pg-hero-slide.is-on { opacity: 1; }
        .pg-thumbs { position: absolute; right: 14px; bottom: 14px; z-index: 3; display: flex; gap: 8px; }
        .pg-thumb { position: relative; width: 64px; height: 44px; border-radius: 10px; overflow: hidden; border: 2px solid transparent; padding: 0; cursor: pointer; opacity: .75; }
        .pg-thumb.is-on { border-color: #fff; opacity: 1; }
        .pg-content { padding: clamp(24px, 3.6vw, 44px); }
        .pg-h { font-size: clamp(26px, 2.8vw, 38px); font-weight: 400; letter-spacing: -0.02em; color: #1f1e1e; margin-top: 10px; line-height: 1.15; }
        .pg-cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 28px; }
        .pg-k { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #9f908d; }
        .pg-p { font-size: 15.5px; line-height: 1.6; color: #3d3a39; margin-top: 8px; }
        .pg-hl { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 26px; }
        .pg-hl li { background: #f5f1ec; border-radius: 999px; padding: 7px 14px; font-size: 13.5px; color: #1f1e1e; }
        .pg-q { margin-top: 28px; padding: 22px 24px; background: #08426E; color: #fff; border-radius: 18px; font-size: 18px; line-height: 1.5; }
        .pg-q cite { display: block; font-style: normal; font-size: 14px; color: rgba(255,255,255,0.7); margin-top: 10px; }
        @media (max-width: 1100px) { .pg-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 760px) { .pg-grid { grid-template-columns: 1fr; } .pg-card.is-wide { grid-column: auto; } .pg-cols { grid-template-columns: 1fr; gap: 18px; } .pg-thumbs { display: none; } }
      `}</style>
    </div>
  );
}
