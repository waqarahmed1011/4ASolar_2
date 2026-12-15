import type { ReactNode } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="legal">
        <div className="legal-wrap">
          <nav aria-label="Breadcrumb" className="legal-crumbs">
            <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>{title}</span>
          </nav>
          <h1 className="legal-title">{title}</h1>
          <p className="legal-updated">Last updated {updated}</p>
          <div className="legal-body">{children}</div>
        </div>
      </main>
      <SiteFooter />
      <style>{`
        .legal { background: #fff; padding: calc(var(--topbar-h) + 150px) 0 110px; }
        .legal-wrap { max-width: 820px; margin: 0 auto; padding: 0 24px; }
        .legal-crumbs { font-size: 14px; color: #9f908d; display: flex; gap: 8px; }
        .legal-crumbs a { color: #9f908d; text-decoration: none; } .legal-crumbs a:hover { color: #ff5938; }
        .legal-title { font-size: clamp(40px, 5vw, 68px); font-weight: 400; letter-spacing: -0.03em; line-height: 1.04; color: #1f1e1e; margin-top: 18px; }
        .legal-updated { margin-top: 14px; color: #9f908d; font-size: 15px; }
        .legal-body { margin-top: 48px; color: #3a3736; font-size: 17px; line-height: 1.75; }
        .legal-body h2 { font-size: 26px; font-weight: 400; color: #1f1e1e; letter-spacing: -0.02em; margin: 44px 0 12px; }
        .legal-body p + p { margin-top: 14px; }
        .legal-body ul { margin: 12px 0 0; padding-left: 22px; list-style: disc; }
        .legal-body li { margin: 6px 0; }
        .legal-body a { color: #ff5938; }
        .legal-body table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 15px; }
        .legal-body th, .legal-body td { text-align: left; padding: 12px 10px; border-bottom: 1px solid rgba(31,30,30,0.1); vertical-align: top; }
        .legal-body th { color: #1f1e1e; font-weight: 600; }
      `}</style>
    </>
  );
}
