import { REVIEW_PLATFORMS } from "@/lib/site";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

function YelpLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="#D32323"
        d="M12.3 2.1c.1-.8-.5-1.5-1.3-1.4-1.5.2-4.6 1.2-5.9 2-.6.4-.8 1.2-.4 1.8l4.7 8.1c.6 1.1 2.3.7 2.3-.6l.6-9.9Zm-1.4 13.2-4.6 1.4c-.7.2-1.1.9-.9 1.6.4 1.4 1.3 2.9 2.4 4 .5.5 1.4.5 1.9 0l3.2-3.6c.8-.9 0-2.4-1.2-2l-.8-.4Zm2.1-2.6 4.6-1.5c.7-.2 1-1 .7-1.7a9.9 9.9 0 0 0-2.7-3.7c-.6-.5-1.4-.3-1.8.3l-2.6 4.1c-.7 1.1.4 2.4 1.6 2l.2.5Zm.7 2.8 4.5 1.7c.7.3 1.5-.1 1.7-.8.4-1.4.5-3 .2-4.5-.1-.7-.9-1.2-1.6-1l-4.7 1.1c-1.2.3-1.3 2-.1 2.5v1Zm-1.3 1.7-.3 4.8c0 .7.6 1.3 1.3 1.3 1.5-.1 3-.7 4.2-1.6.6-.4.7-1.3.2-1.8l-3.2-3.6c-.8-.9-2.3-.4-2.3.8l.1.1Z"
      />
    </svg>
  );
}

function FacebookLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M15.1 15.5l.5-3.5h-3.3V9.8c0-1 .5-1.9 2-1.9h1.5V5c0 0-1.4-.2-2.7-.2-2.8 0-4.6 1.7-4.6 4.7V12H5.6v3.5h2.9V24h3.8v-8.5h2.8Z" />
    </svg>
  );
}

const LOGOS = { Google: GoogleLogo, Yelp: YelpLogo, Facebook: FacebookLogo } as const;

/** Links to 4A Solar's profiles on review platforms. URLs are placeholders until confirmed. */
export function ReviewPlatforms({ dark = false }: { dark?: boolean }) {
  return (
    <div className="review-platforms">
      {REVIEW_PLATFORMS.map((p) => {
        const Logo = LOGOS[p.name];
        return (
          <a
            key={p.name}
            href={p.href}
            className={`review-platform ${dark ? "is-dark" : ""}`}
            aria-label={p.label}
            {...(p.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <Logo />
            <span className="review-platform-text">
              <span className="review-platform-name">{p.name}</span>
              <span className="review-platform-stars" aria-hidden="true">★★★★★</span>
            </span>
            <span className="review-platform-arrow" aria-hidden="true">→</span>
          </a>
        );
      })}
      <style>{`
        .review-platforms { display: flex; flex-wrap: wrap; gap: 12px; }
        .review-platform { display: inline-flex; align-items: center; gap: 12px; padding: 12px 18px 12px 14px; border-radius: 16px; background: #fff; border: 1px solid rgba(31,30,30,0.08); text-decoration: none; color: #1f1e1e; transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s, border-color .3s; }
        .review-platform:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(15,20,30,0.1); border-color: rgba(255,89,56,0.35); }
        .review-platform.is-dark { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.12); color: #fff; }
        .review-platform-text { display: flex; flex-direction: column; line-height: 1.15; }
        .review-platform-name { font-size: 15px; }
        .review-platform-stars { font-size: 12px; color: #FF5938; letter-spacing: 1px; }
        .review-platform-arrow { margin-left: 6px; color: #9f908d; transition: transform .25s; }
        .review-platform:hover .review-platform-arrow { transform: translateX(3px); color: #FF5938; }
      `}</style>
    </div>
  );
}
