"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CREDENTIAL_LINKS } from "@/lib/site";

// Click any NABCEP badge or logo on the site to see it enlarged; click the enlarged
// image to open the official verification page. Badges already wrapped in a link
// (About page) go straight to that page instead.
const FULL: { match: string; src: string; alt: string; href: string; cta: string; wide?: boolean }[] = [
  { match: "nabcep-installation", src: "/images/nabcep-installation.png", alt: "NABCEP Board Certified PV Installation Professional", href: CREDENTIAL_LINKS.installation, cta: "Verify this certification on Credly" },
  { match: "nabcep-inspector", src: "/images/nabcep-inspector.png", alt: "NABCEP Board Certified PV System Inspector", href: CREDENTIAL_LINKS.inspector, cta: "Verify this certification on Credly" },
  { match: "nabcep-logo", src: "/images/nabcep-logo.jpg", alt: "North American Board of Certified Energy Practitioners", href: CREDENTIAL_LINKS.nabcep, cta: "Visit nabcep.org", wide: true },
];

function badgeFor(el: Element | null) {
  if (!(el instanceof HTMLImageElement)) return null;
  if (el.closest("a") || el.closest(".badge-lb")) return null;
  const src = decodeURIComponent(el.currentSrc || el.src);
  return FULL.find((f) => src.includes(f.match)) ?? null;
}

export function BadgeLightbox() {
  const [open, setOpen] = useState<(typeof FULL)[number] | null>(null);
  const pathname = usePathname();

  // Make every badge on the page focusable and announce that it opens a larger view.
  useEffect(() => {
    const mark = () => {
      document.querySelectorAll("img").forEach((img) => {
        const b = badgeFor(img);
        if (!b || img.dataset.badgeZoom) return;
        img.dataset.badgeZoom = "1";
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", `${b.alt} — view larger`);
        img.classList.add("badge-zoomable");
      });
    };
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const b = badgeFor(e.target as Element);
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(b);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if ((e.key === "Enter" || e.key === " ") && badgeFor(document.activeElement)) {
        e.preventDefault();
        setOpen(badgeFor(document.activeElement));
      }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("lb-open", !!open);
  }, [open]);

  if (!open) return null;
  return (
    <div className="badge-lb" role="dialog" aria-modal="true" aria-label={open.alt} onClick={() => setOpen(null)} data-lenis-prevent>
      <figure className={`badge-lb-card ${open.wide ? "is-wide" : ""}`} onClick={(e) => e.stopPropagation()}>
        <a href={open.href} target="_blank" rel="noopener noreferrer" className="badge-lb-link" aria-label={`${open.alt}: ${open.cta} (opens in a new tab)`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- full-resolution original on purpose */}
          <img src={open.src} alt={open.alt} />
        </a>
        <figcaption>
          {open.alt}
          <a href={open.href} target="_blank" rel="noopener noreferrer" className="badge-lb-cta">{open.cta} ↗</a>
        </figcaption>
        <button type="button" className="badge-lb-close" aria-label="Close" autoFocus onClick={() => setOpen(null)}>×</button>
      </figure>
    </div>
  );
}
