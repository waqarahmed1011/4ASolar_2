"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/** Inertia smooth scrolling (as on virya-energy.com). Disabled for reduced-motion users. */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -90 } });
    lenisRef.current = lenis;
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lenis keeps its own scroll target between client-side navigations, which made some
  // links land at the bottom of the new page. Reset it to the top on every page change
  // (unless the link points at a section on the new page).
  useEffect(() => {
    const lenis = lenisRef.current;
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) {
        requestAnimationFrame(() => (lenis ? lenis.scrollTo(target, { offset: -90, immediate: true }) : target.scrollIntoView()));
        return;
      }
    }
    if (lenis) {
      lenis.stop();
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.start();
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
