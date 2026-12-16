import Image from "next/image";
import Link from "next/link";
import { LinkedInIcon, YouTubeIcon, InstagramIcon, YelpIcon } from "@/components/icons";
import { SITE, SERVICE_LINKS, SOCIAL_LINKS } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";

const LEARN = [
  { label: "How Solar Works", href: "/how-solar-works" },
  { label: "Our Climate Commitment", href: "/sustainability" },
  { label: "Solar Incentives", href: "/solar-incentives" },
  { label: "About Solar", href: "/about-solar" },
  { label: "Solar Resources", href: "/resources" },
  { label: "Savings Calculator", href: "/#calculator" },
  { label: "Roof Check", href: "/roof-check" },
  { label: "Financing", href: "/financing" },
  { label: "Illinois Shines", href: "https://illinoisshines.com/", external: true },
];

const COMPANY = [
  { label: "About Us", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Jobs / Careers", href: "/careers" },
  { label: "Service Area", href: "/service-area" },
  { label: "Book a Consultation", href: "/book" },
  { label: "Referral Program", href: "/referral-program" },
  { label: "Contact Us", href: "/contact" },
  { label: "Make a Payment", href: "/pay" },
];

const ICONS = { LinkedIn: LinkedInIcon, YouTube: YouTubeIcon, Instagram: InstagramIcon, Yelp: YelpIcon } as const;

const BADGES = [
  { src: "/images/nabcep-installation.png", alt: "NABCEP Board Certified PV Installation Professional", w: 56 },
  { src: "/images/nabcep-inspector.png", alt: "NABCEP Board Certified PV System Inspector", w: 56 },
  { src: "/images/nabcep-logo.jpg", alt: "North American Board of Certified Energy Practitioners", w: 120 },
  { src: "/images/illinois-shines-logo.webp", alt: "Illinois Shines approved vendor program", w: 130, href: "https://illinoisshines.com/" },
  { src: "/images/brand_assets/ILSFAlogo2.png", alt: "Illinois Solar for All", w: 110, href: "https://www.illinoissfa.com/" },
];

const colHead: React.CSSProperties = {
  fontSize: 13,
  color: "rgba(255,255,255,0.5)",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  marginBottom: 18,
};

export function SiteFooter() {
  return (
    <footer style={{ background: "#08426E" }}>
      {/* Pre-footer CTA */}
      <div className="footer-cta-outer">
        <Reveal className="footer-cta-card">
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2
              style={{
                fontSize: "clamp(30px, 3.8vw, 56px)",
                fontWeight: 400,
                lineHeight: 1.06,
                letterSpacing: "-0.02em",
                color: "#ffffff",
                maxWidth: 720,
              }}
            >
              Start saving with <span style={{ color: "#FF5938" }}>solar energy</span> today.
            </h2>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 17, marginTop: 14, maxWidth: 560, lineHeight: 1.55 }}>
              A free, no-pressure consultation with a NABCEP-certified engineer. We size your system on the math — never on a sales quota.
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 30, flexWrap: "wrap" }}>
              <Link href="/request-a-quote" className="virya-btn-primary">
                Get a Free Quote →
              </Link>
              <a href={SITE.phoneHref} className="virya-btn-outline">
                Call {SITE.phone}
              </a>
            </div>
          </div>
          <div className="footer-cta-sun" aria-hidden="true" />
        </Reveal>
      </div>

      <div className="footer-content">
        <div className="footer-top">
          <div>
            <Link href="/" aria-label="4A Solar home" style={{ display: "inline-block" }}>
              <Image src="/images/4asolar-logo.png" width={880} height={283} alt="4A Solar — Keep It Simple" className="logo-white" style={{ width: 210, height: "auto" }} />
            </Link>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 15, lineHeight: 1.6, marginTop: 20, maxWidth: 340 }}>
              Engineer-led solar, battery storage, EV charging and solar service: clean power for a carbon-neutral future. {SITE.areaSummary}
            </p>
            <div style={{ display: "flex", gap: 14, marginTop: 22 }}>
              {SOCIAL_LINKS.map(({ name, href }) => {
                const Icon = ICONS[name];
                return (
                  <a
                    key={name}
                    href={href}
                    aria-label={`4A Solar on ${name}`}
                    className="footer-social"
                  >
                    <Icon width={20} height={20} />
                  </a>
                );
              })}
            </div>
          </div>

          <nav className="footer-nav-grid" aria-label="Footer">
            <div>
              <p style={colHead}>Services</p>
              {SERVICE_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="footer-link">{l.label}</Link>
              ))}
            </div>
            <div>
              <p style={colHead}>Learn</p>
              {LEARN.map((l) =>
                l.external ? (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="footer-link">{l.label} ↗</a>
                ) : (
                  <Link key={l.href} href={l.href} className="footer-link">{l.label}</Link>
                )
              )}
            </div>
            <div>
              <p style={colHead}>Company</p>
              {COMPANY.map((l) => (
                <Link key={l.href} href={l.href} className="footer-link">{l.label}</Link>
              ))}
            </div>
            <div>
              <p style={colHead}>Contact</p>
              <a href={SITE.phoneHref} className="footer-link" style={{ color: "#fff", fontSize: 18 }}>{SITE.phone}</a>
              <a href={SITE.emailHref} className="footer-link">{SITE.email}</a>
              {SITE.hours.map((h) => (
                <p key={h.days} style={{ fontSize: 14.5, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
                  {h.days}: {h.time}
                </p>
              ))}
              <p style={{ fontSize: 14.5, color: "rgba(255,255,255,0.6)", marginTop: 6 }}>Lic. #{SITE.license}</p>
            </div>
          </nav>
        </div>

        <div className="footer-badges">
          {BADGES.map((b) => {
            const img = <Image src={b.src} alt={b.alt} width={b.w * 2} height={120} style={{ width: b.w, height: "auto" }} />;
            return b.href ? (
              <a key={b.src} href={b.href} target="_blank" rel="noopener noreferrer" className="footer-badge">{img}</a>
            ) : (
              <div key={b.src} className="footer-badge">{img}</div>
            );
          })}
        </div>

        <div className="footer-bottom">
          <span>
            Copyright © {new Date().getFullYear()}{" "}
            <a href="https://jbwtech.co/" target="_blank" rel="noopener noreferrer" className="footer-legal">{SITE.copyright}</a>
            . All rights reserved.
          </span>
          <span>4A Solar · Electrical License #{SITE.license}</span>
          <span>
            <Link href="/privacy-policy" className="footer-legal">Privacy Policy</Link>
            {" · "}
            <Link href="/cookie-policy" className="footer-legal">Cookie Policy</Link>
          </span>
        </div>
      </div>

      <style>{`
        .footer-cta-outer { padding: 64px 24px 0; }
        .footer-cta-card { position: relative; overflow: hidden; max-width: 1280px; margin: 0 auto; background: linear-gradient(135deg, #0f6499 0%, #0b5487 100%); border-radius: 28px; padding: clamp(40px, 6vw, 72px) clamp(28px, 6vw, 80px); }
        .footer-cta-sun { position: absolute; right: -120px; top: -120px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(circle, rgba(255,89,56,0.55) 0%, rgba(255,180,60,0.18) 45%, transparent 70%); filter: blur(6px); animation: sunpulse 8s ease-in-out infinite; }
        @keyframes sunpulse { 0%,100% { transform: scale(1); opacity: .9 } 50% { transform: scale(1.08); opacity: 1 } }
        .footer-content { max-width: 1440px; margin: 0 auto; padding: 72px 24px 32px; }
        @media (min-width: 1024px) { .footer-content { padding-left: 80px; padding-right: 80px; } }
        .footer-top { display: grid; grid-template-columns: 1fr 2.4fr; gap: 56px; }
        .footer-nav-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
        .footer-link { display: block; font-size: 15px; color: rgba(255,255,255,0.75); text-decoration: none; margin-bottom: 11px; transition: color .2s ease, transform .2s ease; }
        .footer-link:hover { color: #FF5938; transform: translateX(3px); }
        .footer-social { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: rgba(255,255,255,0.8); border: 1px solid rgba(255,255,255,0.18); transition: background .2s, color .2s, border-color .2s; }
        .footer-social:hover { background: #FF5938; border-color: #FF5938; color: #fff; }
        .footer-badges { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 56px 0 32px; padding-top: 40px; border-top: 1px solid rgba(255,255,255,0.1); }
        .footer-badge { background: #fff; border-radius: 12px; padding: 10px 14px; display: inline-flex; align-items: center; transition: transform .25s ease; }
        a.footer-badge:hover { transform: translateY(-2px); }
        .footer-bottom { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 13px; color: rgba(255,255,255,0.45); }
        .footer-legal { color: rgba(255,255,255,0.7); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: rgba(255,255,255,0.25); transition: color .2s; }
        .footer-legal:hover { color: #FF5938; }
        @media (max-width: 1024px) { .footer-top { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .footer-nav-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 420px) { .footer-nav-grid { grid-template-columns: 1fr; } }
      `}</style>
    </footer>
  );
}
