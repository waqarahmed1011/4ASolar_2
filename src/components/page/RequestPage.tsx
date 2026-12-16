import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StepForm } from "@/components/forms/StepForm";
import type { FormKey } from "@/content/forms";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

interface RequestPageProps {
  /** A request form, or pass `children` to show something else on the right. */
  form?: FormKey;
  children?: ReactNode;
  path: string;
  name: string;
  title: [string, string];
  intro: string;
  /** What to have ready, so nobody has to stop halfway. */
  ready: { title: string; body: string }[];
  aside?: ReactNode;
}

/** A request form on its own page: short context on the left, the step-by-step form on the right. */
export function RequestPage({ form, path, name, title, intro, ready, aside, children }: RequestPageProps) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }, { name, path }])} />
      <SiteHeader />
      <main id="main" style={{ background: "radial-gradient(120% 70% at 0% 0%, #ffffff 0%, #f7f3ee 60%, #efe8e0 100%)" }}>
        <section className="rq" id="contact">
          <div className="wrap rq-grid">
            <div className="rq-side">
              <p className="eyebrow">{name}</p>
              <h1 className="rq-title">
                {title[0]}<br /><span style={{ color: "#9f908d" }}>{title[1]}</span>
              </h1>
              <p className="rq-intro">{intro}</p>
              <div className="rq-more">
                <h2 className="rq-h">Handy to have nearby</h2>
                <ul className="rq-list">
                  {ready.map((r) => (
                    <li key={r.title}><span>{r.title}</span><span>{r.body}</span></li>
                  ))}
                </ul>
                {aside}
                <p className="rq-talk">
                  Prefer to talk? <a href={SITE.phoneHref}>{SITE.phone}</a><br />
                  {SITE.hours.map((h) => `${h.days} ${h.time}`).join(", ")}
                </p>
              </div>
            </div>
            <div className="rq-form">{form ? <StepForm form={form} /> : children}</div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <style>{`
        .rq { padding: calc(var(--topbar-h) + 128px) 0 90px; }
        .rq-grid { display: grid; grid-template-columns: 0.85fr 1.15fr; grid-template-areas: "side form"; gap: clamp(40px, 5vw, 80px); align-items: start; }
        .rq-side { grid-area: side; min-width: 0; } .rq-form { grid-area: form; min-width: 0; }
        .rq-title { font-size: clamp(38px, min(5vw, 7.4vh), 76px); font-weight: 400; letter-spacing: -0.03em; line-height: 1.02; color: #1f1e1e; margin-top: 12px; }
        .rq-intro { margin-top: 14px; max-width: 480px; font-size: 18px; line-height: 1.5; color: #4a4645; }
        .rq-more { margin-top: 24px; }
        .rq-h { font-size: 20px; font-weight: 400; color: #1f1e1e; margin-bottom: 8px; }
        .rq-list li { padding: 9px 0; border-top: 1px solid rgba(31,30,30,0.1); }
        .rq-list li span { display: block; font-size: 15.5px; line-height: 1.45; color: #5a5453; } .rq-list li span:first-child { font-size: 17px; color: #1f1e1e; }
        .rq-talk { margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(31,30,30,0.1); font-size: 15.5px; line-height: 1.5; color: #5a5453; } .rq-talk a { color: #c93c1e; }
        /* The left side spreads out to fill the screen, and only as far as the screen goes, so the phone number and hours always show. */
        @media (min-width: 1025px) {
          .rq { --rq-top: calc(var(--topbar-h) + 118px); padding-top: var(--rq-top); }
          .rq-grid { grid-template-columns: 1fr 1.12fr; }
          .rq-side { display: flex; flex-direction: column; min-height: min(780px, calc(100svh - var(--rq-top) - 36px)); }
          .rq-title { font-size: clamp(36px, min(4.1vw, 7.4vh), 64px); line-height: 1.06; margin-top: clamp(8px, 1.8vh, 18px); }
          .rq-intro { margin-top: clamp(10px, 2.2vh, 22px); }
          .rq-more { margin-top: clamp(14px, 3.6vh, 38px); flex: 1; display: flex; flex-direction: column; }
          .rq-h { font-size: 21px; margin-bottom: clamp(6px, 1.4vh, 14px); }
          .rq-list { flex: 1; display: flex; flex-direction: column; }
          .rq-list li { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 3px; padding: 6px 0; }
          .rq-talk { margin-top: 0; padding-top: clamp(8px, 2vh, 20px); }
        }
        @media (min-width: 1025px) and (max-height: 720px) { .rq-intro { font-size: 16.5px; line-height: 1.4; } .rq-list li { padding: 4px 0; gap: 0; } .rq-list li span, .rq-talk { font-size: 15px; line-height: 1.35; } }
        @media (max-width: 1024px) {
          .rq { padding: calc(var(--topbar-h) + 96px) 0 72px; }
          .rq-grid { display: flex; flex-direction: column; gap: 28px; align-items: stretch; }
          .rq-side { display: contents; }
          .rq-side > .eyebrow, .rq-side > h1, .rq-side > .rq-intro { order: 0; margin: 0 !important; }
          .rq-form { order: 1; } .rq-more { order: 2; margin-top: 12px; }
          .rq-grid { gap: 14px; } .rq-form { margin-top: 14px; }
        }
      `}</style>
    </>
  );
}
