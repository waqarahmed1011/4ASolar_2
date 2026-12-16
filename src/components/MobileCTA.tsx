"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SITE } from "@/lib/site";

/** Sticky call / quote bar shown on phones after the visitor scrolls past the hero. */
export function MobileCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const contact = document.getElementById("contact");
      const inContact = contact
        ? contact.getBoundingClientRect().top < window.innerHeight && contact.getBoundingClientRect().bottom > 0
        : false;
      setVisible(window.scrollY > window.innerHeight * 0.6 && !inContact);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`mobile-cta ${visible ? "is-visible" : ""}`} aria-hidden={!visible}>
      <a href={SITE.phoneHref} style={{ color: "#fff", border: "1px solid rgba(255,255,255,0.25)" }} tabIndex={visible ? 0 : -1}>
        Call us
      </a>
      <Link href="/request-a-quote" style={{ background: "#FF5938", color: "#fff" }} tabIndex={visible ? 0 : -1}>
        Free quote
      </Link>
    </div>
  );
}
