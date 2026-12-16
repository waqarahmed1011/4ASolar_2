// Lightweight, provider-agnostic analytics + lead attribution.
//
// - First-touch attribution (landing page, referrer, UTM tags) is stored in localStorage
//   the first time a visitor arrives, and the pages they view are kept for the session.
// - Every Netlify form submission includes these fields, so each lead email shows
//   which page brought the visitor in and which page they converted on.
// - Events go to Google Analytics 4 (when NEXT_PUBLIC_GA_ID is set) via gtag/dataLayer.

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Sets up Google's event queue. It has to exist before the first page view, which is
 * usually recorded before Google's own script has loaded. The script then sends the queue.
 */
function ready() {
  if (!GA_ID || typeof window.gtag === "function") return;
  window.dataLayer = window.dataLayer || [];
  // Google's script only reads real `arguments` objects, not arrays.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false, page_location: cleanUrl() });
}

/** The page address without private details such as invoice numbers. Campaign tags stay. */
function cleanUrl() {
  const u = new URL(window.location.href);
  for (const k of [...u.searchParams.keys()]) if (!/^(utm_\w+|gclid|gbraid|wbraid|fbclid|msclkid)$/.test(k)) u.searchParams.delete(k);
  u.hash = "";
  return u.toString();
}

const FIRST_TOUCH_KEY = "4a_first_touch";
const PAGES_KEY = "4a_pages";
/** The last roof estimate in this visit, so a request can be matched to it. */
export const ESTIMATE_KEY = "4a_estimate";

interface FirstTouch {
  landing: string;
  referrer: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  ts: number;
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  ready();
  const payload = { page_path: window.location.pathname, ...params };
  if (typeof window.gtag === "function") window.gtag("event", event, payload);
  else (window.dataLayer = window.dataLayer || []).push({ event, ...payload });
}

export function recordPageView(path: string) {
  if (typeof window === "undefined") return;
  safe(() => {
    if (!localStorage.getItem(FIRST_TOUCH_KEY)) {
      const q = new URLSearchParams(window.location.search);
      const ft: FirstTouch = {
        landing: path + window.location.search,
        referrer: document.referrer && !document.referrer.includes(window.location.host) ? document.referrer : "(direct)",
        utm_source: q.get("utm_source") ?? undefined,
        utm_medium: q.get("utm_medium") ?? undefined,
        utm_campaign: q.get("utm_campaign") ?? undefined,
        ts: Date.now(),
      };
      localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(ft));
    }
    const pages: string[] = JSON.parse(sessionStorage.getItem(PAGES_KEY) || "[]");
    if (pages[pages.length - 1] !== path) pages.push(path);
    sessionStorage.setItem(PAGES_KEY, JSON.stringify(pages.slice(-15)));
  }, undefined);
  ready();
  if (typeof window.gtag !== "function") return;
  window.gtag("set", { page_location: cleanUrl() });
  window.gtag("event", "page_view", { page_path: path, page_location: cleanUrl() });
}

export function attributionFields(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const ft = safe<FirstTouch | null>(() => JSON.parse(localStorage.getItem(FIRST_TOUCH_KEY) || "null"), null);
  const pages = safe<string[]>(() => JSON.parse(sessionStorage.getItem(PAGES_KEY) || "[]"), []);
  return {
    "converting-page": window.location.pathname,
    "landing-page": ft?.landing ?? window.location.pathname,
    referrer: ft?.referrer ?? "(unknown)",
    "utm-source": ft?.utm_source ?? "",
    "utm-medium": ft?.utm_medium ?? "",
    "utm-campaign": ft?.utm_campaign ?? "",
    "pages-viewed": pages.join(" → "),
    "estimate-id": safe(() => sessionStorage.getItem(ESTIMATE_KEY) ?? "", ""),
  };
}

export const ATTRIBUTION_FIELD_NAMES = [
  "converting-page",
  "landing-page",
  "referrer",
  "utm-source",
  "utm-medium",
  "utm-campaign",
  "pages-viewed",
  "estimate-id",
];
