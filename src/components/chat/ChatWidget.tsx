"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { track } from "@/lib/analytics";

const ChatPanel = dynamic(() => import("./ChatPanel").then((m) => m.ChatPanel), { ssr: false });

const NUDGED = "4a-chat-hint";

/** Round launcher in the bottom right corner. The chat itself only loads when someone opens it. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const path = usePathname();
  // Hidden while paying, so it never covers the form. The phone number is on the page.
  const quiet = path.startsWith("/pay");

  useEffect(() => {
    if (quiet) return;
    const t = setTimeout(() => {
      try {
        if (sessionStorage.getItem(NUDGED)) return;
        sessionStorage.setItem(NUDGED, "1");
      } catch {
        return;
      }
      setHint(true);
    }, 12000);
    return () => clearTimeout(t);
  }, [quiet]);

  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(false), 10000);
    return () => clearTimeout(t);
  }, [hint]);

  const toggle = () => {
    if (!open) track("chat_open");
    setHint(false);
    setOpen(!open);
  };

  if (quiet) return null;

  return (
    <div className="cw">
      {open && <ChatPanel onClose={() => setOpen(false)} />}
      {hint && !open && (
        <div className="cw-hint">
          <button type="button" onClick={toggle}>Questions about solar? Ask here.</button>
          <button type="button" aria-label="Dismiss" onClick={() => setHint(false)}><X size={16} /></button>
        </div>
      )}
      <button id="cw-launch" type="button" className={`cw-launch ${open ? "is-open" : ""}`} aria-expanded={open} aria-label={open ? "Close chat" : "Ask a question"} onClick={toggle}>
        {open ? <X size={26} /> : <MessageCircle size={26} />}
      </button>
      <style>{`
        .cw-launch { position: fixed; z-index: 950; right: 22px; bottom: 22px; width: 60px; height: 60px; border-radius: 50%; border: 3px solid #fff; background: #08426E; color: #fff; display: grid; place-items: center; cursor: pointer; box-shadow: 0 10px 30px -6px rgba(15,20,30,0.45); transition: background .2s, bottom .45s var(--ease-out), transform .2s; }
        .cw-launch:hover { background: #0b5a96; } .cw-launch:active { transform: scale(.95); } .cw-launch:focus-visible, .cw-hint button:focus-visible { outline: 3px solid #FF5938; outline-offset: 3px; }
        .cw-hint { position: fixed; z-index: 950; right: 92px; bottom: 30px; display: flex; align-items: center; background: #fff; border-radius: 999px; padding: 4px 6px 4px 18px; box-shadow: 0 12px 34px -8px rgba(15,20,30,0.35), 0 0 0 1px rgba(31,30,30,0.06); animation: cwIn .4s var(--ease-out); }
        .cw-hint button { border: 0; background: none; font: inherit; font-size: 16px; color: #1f1e1e; min-height: 36px; cursor: pointer; } .cw-hint button:last-child { width: 36px; display: grid; place-items: center; color: #5a5453; }
        @keyframes cwIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @media (max-width: 768px) { .cw-launch { width: 54px; height: 54px; right: 14px; bottom: 16px; } .cw-hint { right: 76px; bottom: 21px; } .mobile-cta.is-visible ~ .cw .cw-launch { bottom: 86px; } .mobile-cta.is-visible ~ .cw .cw-hint { bottom: 91px; } }
        @media (max-width: 560px) { .cw-launch.is-open { display: none; } }
        @media (prefers-reduced-motion: reduce) { .cw-hint { animation: none; } .cw-launch { transition: none; } }
        @media print { .cw { display: none; } }
      `}</style>
    </div>
  );
}
