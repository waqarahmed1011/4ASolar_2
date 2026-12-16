// Chat helpers that don't need the AI service: cleaning messages, checking prices and answering
// straight from the site's own questions and answers. Server only.
import { ENTRIES, KNOWLEDGE, type Entry } from "@/content/assistant";
import { SITE } from "@/lib/site";

/** Contact and card details have no reason to reach an outside AI service. */
export const redact = (s: string) =>
  s
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email removed]")
    .replace(/(?:\d[ -]?){13,19}/g, "[number removed] ")
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[number removed]")
    .replace(/(?:\+?1[ .-]?)?\(?\b\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/g, "[phone removed]");

const STOP = new Set("a an and any are as at be can could did do does for from get give go had has have how i if in is it its me my of on or our please should so tell than that the their them there they this to us want was we what when where which who why will with would you your about also just need much many happens install work works solar 4a hi hello hey thanks".split(" "));
const SAME: Record<string, string> = {
  batteries: "battery", powerwall: "battery", storage: "battery", blackout: "outage", outages: "outage", price: "cost", prices: "cost", pricing: "cost", costs: "cost", charger: "ev", charging: "ev", chargers: "ev", tesla: "ev", car: "ev",
  rebate: "incentive", rebates: "incentive", incentives: "incentive", credits: "credit", financing: "pay", finance: "pay", loans: "loan", payment: "pay", payments: "pay", paying: "pay", leases: "lease", leasing: "lease", jobs: "job", hiring: "job", career: "job", careers: "job", broken: "repair", fix: "repair", repairs: "repair", roofs: "roof",
  panels: "panel", systems: "system", houses: "home", house: "home", homes: "home", snowy: "snow", winter: "snow", cloudy: "cloud", clouds: "cloud", areas: "area", located: "area", serve: "area", certified: "certification", certifications: "certification", licensed: "license", insured: "license",
};
const words = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => SAME[w] ?? w);

const INDEX = ENTRIES.map((e) => ({ e, first: e.also !== undefined, q: new Set(words(`${e.q} ${e.also ?? ""}`)), a: new Set(words(e.a)) }));
const weight = (w: string) => {
  const seen = INDEX.filter((x) => x.q.has(w) || x.a.has(w)).length;
  // A word we never use (a typo, a name) shouldn't drown out the words we do know.
  return Math.log((INDEX.length + 1) / (1 + seen)) * (seen ? 1 : 0.5);
};

const VOCABULARY = [...new Set(INDEX.flatMap((x) => [...x.q, ...x.a]))].filter((w) => w.length > 4);

/** True when one typed letter is missing, extra, wrong or swapped with its neighbor. */
function oneTypo(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const known = (w: string) => (w.length < 5 || INDEX.some((x) => x.q.has(w) || x.a.has(w)) ? w : (VOCABULARY.find((v) => oneTypo(w, v)) ?? w));

/** Closest published answer, or null when nothing is a fair match. */
export function bestEntry(question: string): Entry | null {
  const asked = [...new Set(words(question).map(known))];
  if (!asked.length) return null;
  const total = asked.reduce((s, w) => s + weight(w), 0);
  let best: Entry | null = null;
  let top = 0;
  for (const x of INDEX) {
    let score = 0;
    for (const w of asked) score += x.q.has(w) ? weight(w) : x.a.has(w) ? weight(w) * 0.35 : 0;
    // Slight preference for questions that are mostly about what was asked.
    score *= 1 + 0.15 * (asked.filter((w) => x.q.has(w)).length / Math.max(3, x.q.size));
    if (x.first) score *= 1.15;
    if (score > top) {
      top = score;
      best = x.e;
    }
  }
  return total > 0 && top / total >= 0.45 ? best : null;
}

export const emergency = (question: string) => /\b(smoke|smoking|sparks?|sparking|fire|burning|shock(ed)?|electrocut\w*)\b/i.test(question);

/** The site's own answer, or null when the site doesn't cover the question. */
export function answerFromSite(question: string): string | null {
  if (emergency(question))
    return `If you see smoke, sparks or fire, keep away from the equipment and call 911 first. Then call us at ${SITE.phone}.`;
  if (/^\W*(hi|hello|hey|good (morning|afternoon|evening))\W*$/i.test(question)) return "Hi! What would you like to know about going solar?";
  if (/^\W*(thanks|thank you|thx|great|ok|okay)\b.{0,20}$/i.test(question)) return "You're welcome! Is there anything else I can help with?";
  if (/\bhow much\b/i.test(question) && !/\b(co2|carbon|electricity|energy|space|refer\w*)\b/i.test(question)) question = "cost";
  const e = bestEntry(question);
  return e && `${e.a}\n\n[${e.label}](${e.page})`;
}

export const NO_ANSWER = `I don't have a good answer for that one. Our team can help: call ${SITE.phone} or go to [Contact](/contact).`;

const KNOWN_AMOUNTS = new Set((KNOWLEDGE.match(/\$[\d,.]*\d/g) ?? []).map((x) => x.replace(/,/g, "")));
const NO_PRICE = "Exact prices depend on your roof and your usage, so please ask us for a [free quote](/request-a-quote).";

/** Passes text through a sentence at a time and swaps out any dollar figure we haven't published. */
export function priceGuard() {
  let held = "";
  let swapped = false;
  const check = (s: string) => {
    const bad = (s.match(/\$\s?[\d,.]*\d|\b\d[\d,.]*\s?(?:dollars|USD)\b/gi) ?? []).some((x) => !KNOWN_AMOUNTS.has(`$${x.replace(/[^\d.]/g, "")}`));
    if (!bad) return s;
    if (swapped) return "";
    swapped = true;
    return `${NO_PRICE}${s.match(/\s*$/)?.[0] ?? ""}`;
  };
  return {
    push(text: string) {
      held += text;
      let out = "";
      for (let m = /^[\s\S]*?(?:[.!?:][)"*]*\s+|\n+)/.exec(held); m; m = /^[\s\S]*?(?:[.!?:][)"*]*\s+|\n+)/.exec(held)) {
        out += check(m[0]);
        held = held.slice(m[0].length);
      }
      return out;
    },
    end() {
      const s = check(held);
      held = "";
      return s;
    },
  };
}
