import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/site";

interface MessagePageProps {
  eyebrow: string;
  title: [string, string];
  body: string;
  children: ReactNode;
}

/** A short full-page message, used when a page is missing or fails to load. */
export function MessagePage({ eyebrow, title, body, children }: MessagePageProps) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="msg">
        <div className="wrap">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="msg-title">{title[0]}<br /><span>{title[1]}</span></h1>
          <p className="msg-body">{body}</p>
          <div className="msg-actions">{children}</div>
          <p className="msg-help">Need a hand? Call <a href={SITE.phoneHref}>{SITE.phone}</a> or email <a href={SITE.emailHref}>{SITE.email}</a>.</p>
        </div>
      </main>
      <SiteFooter />
      <style>{`
        .msg { padding: calc(var(--topbar-h) + 150px) 0 120px; background: radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%); }
        .msg-title { font-size: clamp(38px, 5vw, 76px); font-weight: 400; letter-spacing: -0.03em; line-height: 1.04; color: #1f1e1e; margin-top: 12px; } .msg-title span { color: #9f908d; }
        .msg-body { font-size: 19px; line-height: 1.6; color: #4a4645; max-width: 56ch; margin-top: 22px; }
        .msg-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
        .msg-help { font-size: 16px; color: #5a5453; margin-top: 36px; } .msg-help a { color: #1f1e1e; text-decoration: underline; text-underline-offset: 3px; }
      `}</style>
    </>
  );
}
