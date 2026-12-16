"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, House, PlugZap, Sun, Wrench, type LucideIcon } from "lucide-react";
import { FORMS, type FormKey } from "@/content/forms";
import { CONTACT_LINKS } from "@/lib/site";
import { track } from "@/lib/analytics";
import { Style, draftKey } from "@/components/forms/StepForm";

const PAGES: { form: FormKey; href: string; icon: LucideIcon }[] = [
  { form: "quote", href: "/request-a-quote", icon: Sun },
  { form: "service", href: "/service-request", icon: Wrench },
  { form: "ev", href: "/ev-charging-request", icon: PlugZap },
  { form: "removal", href: "/removal-reinstallation-request", icon: House },
];

/** The four request types, worded the same as the Contact menu. */
export const REQUESTS = PAGES.map((p) => {
  const link = CONTACT_LINKS.find((l) => l.href === p.href);
  return { ...p, label: link?.label ?? FORMS[p.form].name, description: link?.description ?? "" };
});

/** First screen of the general contact form: pick a request type, then that form opens in the same place. */
export function RequestChooser({ onPick, focus }: { onPick: (form: FormKey) => void; focus?: boolean }) {
  const title = useRef<HTMLHeadingElement>(null);
  const [started, setStarted] = useState<FormKey[]>([]);

  // After mount, because the server can't see which forms this browser has half-finished.
  useEffect(() => {
    if (focus) title.current?.focus({ preventScroll: true });
    const raf = requestAnimationFrame(() => {
      try {
        setStarted(REQUESTS.filter((r) => localStorage.getItem(draftKey(FORMS[r.form].name))).map((r) => r.form));
      } catch {
        // Storage turned off: nothing to continue.
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [focus]);

  return (
    <div className="sf">
      <h3 ref={title} tabIndex={-1} className="sf-title">What can we help with?</h3>
      <p className="sf-intro">Choose one to start.</p>
      <div className="rc-list">
        {REQUESTS.map(({ form, icon: Icon, label, description }) => (
          <button
            key={form}
            type="button"
            className="rc-item"
            onClick={() => {
              track("form_choose", { form_name: FORMS[form].name });
              onPick(form);
            }}
          >
            <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
            <span className="rc-text">
              <strong>{label}</strong>
              <span>{started.includes(form) ? "Continue where you left off" : description}</span>
            </span>
            <ArrowRight size={20} aria-hidden="true" className="rc-go" />
          </button>
        ))}
      </div>
      <Style />
      <style>{`
        .rc-list { display: grid; gap: 12px; margin-top: 24px; }
        .rc-item { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 80px; padding: 16px 18px; border: 1.5px solid rgba(31,30,30,0.14); border-radius: 16px; background: #fff; color: #1f1e1e; font-family: inherit; text-align: left; cursor: pointer; transition: border-color .2s, background .2s; }
        .rc-item > svg:first-child { color: #c93c1e; flex: none; }
        .rc-text { flex: 1; min-width: 0; }
        .rc-text strong { display: block; font-size: 18px; font-weight: 400; line-height: 1.3; }
        .rc-text span { display: block; font-size: 15px; color: #5a5453; line-height: 1.4; margin-top: 2px; }
        .rc-go { color: #6b6463; flex: none; transition: transform .2s; }
        .rc-item:hover { border-color: #FF5938; background: #fdf9f6; }
        .rc-item:hover .rc-go { transform: translateX(4px); }
        .rc-item:focus-visible { outline: 2px solid #FF5938; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .rc-item, .rc-go { transition: none; } .rc-item:hover .rc-go { transform: none; } }
      `}</style>
    </div>
  );
}
