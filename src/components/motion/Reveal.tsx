"use client";

import { createElement, type ReactNode } from "react";
import { useInView } from "@/hooks/useInView";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article" | "span";
  variant?: "fade" | "image";
}

/** Fades/slides its children in when scrolled into view. */
export function Reveal({ children, delay = 0, className = "", as = "div", variant = "fade" }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>();
  const base = variant === "image" ? "reveal-img" : "reveal";
  return createElement(
    as,
    {
      ref,
      className: `${base} ${inView ? "is-in" : ""} ${className}`.trim(),
      style: { "--d": `${delay}s` } as React.CSSProperties,
    },
    children
  );
}

interface SplitHeadingProps {
  lines: ReactNode[];
  className?: string;
  as?: "h1" | "h2" | "h3";
  stagger?: number;
}

/** Heading whose lines slide up from a mask, one after another (Virya-style). */
export function SplitHeading({ lines, className = "", as = "h2", stagger = 0.1 }: SplitHeadingProps) {
  const { ref, inView } = useInView<HTMLHeadingElement>();
  return createElement(
    as,
    { ref, className: `${className} ${inView ? "is-in" : ""}`.trim() },
    lines.map((line, i) => (
      <span key={i} className="split-line">
        <span style={{ "--d": `${i * stagger}s` } as React.CSSProperties}>
          {line}
          {i < lines.length - 1 ? " " : null}
        </span>
      </span>
    ))
  );
}
