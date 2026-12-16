// The two emails sent for every request: one for the team with everything in it, and a short copy for the customer.
// Built from tables and inline styles, because that is what Gmail and Outlook display reliably.
import { FORMS, type FormDef } from "../../content/forms.ts";
import { escapeHtml as h } from "./mail.ts";
import { FORM_LABELS, type RequestRecord } from "./request.ts";

const SITE_URL = "https://4asolar.com";
const APP_URL = (process.env.APP_URL || "https://app.4asolar.com").replace(/\/+$/, "");
const PHONE = "773-502-1529";
const TEL = "+17735021529";
const C = { ink: "#1f1e1e", soft: "#5a5453", line: "#e6dfd8", beige: "#f5f1ec", orange: "#c93c1e" };
const FONT = "font-family:'Source Sans 3','Source Sans Pro',Arial,Helvetica,sans-serif";

const page = (preview: string, body: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:${C.beige}"><div style="display:none;max-height:0;overflow:hidden">${h(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.beige}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px"><tr><td style="padding:28px 24px;${FONT};font-size:16px;line-height:1.5;color:${C.ink}">
<img src="${SITE_URL}/images/4asolar-logo-dark-tagline.png" width="150" alt="4A Solar" style="display:block;width:150px;height:auto;border:0;margin:0 0 22px">
${body}</td></tr></table></td></tr></table></body></html>`;

const heading = (t: string) => `<h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:400;color:${C.ink}">${h(t)}</h1>`;
const button = (href: string, label: string, fill = false) =>
  `<a href="${h(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;border-radius:999px;font-size:16px;text-decoration:none;border:1px solid ${fill ? C.orange : "#cfc6be"};${fill ? `background:${C.orange};color:#ffffff` : `color:${C.ink}`}">${h(label)}</a>`;
const section = (title: string, rows: string) =>
  `<h2 style="margin:26px 0 6px;font-size:18px;font-weight:600;color:${C.ink}">${h(title)}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`;
const row = (label: string, html: string) =>
  `<tr><td width="40%" valign="top" style="padding:8px 14px 8px 0;border-top:1px solid ${C.line};font-size:15px;color:${C.soft}">${h(label)}</td><td valign="top" style="padding:8px 0;border-top:1px solid ${C.line};font-size:16px;color:${C.ink};word-break:break-word">${html}</td></tr>`;
const lines = (s: string) => h(s).replace(/\r?\n/g, "<br>");

const chicago = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** The address to open in a map, when the request has one. */
function addressOf(r: RequestRecord) {
  const all = new Map(r.answers.flatMap((g) => g.rows));
  const one = all.get("Address");
  if (one) return one;
  const street = all.get("Street address") ?? all.get("Street address, if known");
  return street ? [street, r.city, [all.get("State"), r.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "";
}

/** "Google", "Facebook", "Direct" and so on, from what the browser told us. */
function sourceOf(r: RequestRecord) {
  if (r.utm_source) return [r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(" / ");
  if (!r.referrer || /^\((direct|unknown)\)$/.test(r.referrer)) return "Came straight to the site";
  try {
    return new URL(r.referrer).hostname.replace(/^www\./, "");
  } catch {
    return r.referrer;
  }
}

export function teamEmail(r: RequestRecord, savedId: string | null) {
  const label = FORM_LABELS[r.form] ?? r.form;
  const who = r.name || r.email || r.phone || "Unknown";
  const address = addressOf(r);
  const tel = r.phone.replace(/[^\d+]/g, "");
  const buttons = [
    tel && button(`tel:${tel}`, "Call", true),
    r.email && button(`mailto:${r.email}?subject=${encodeURIComponent(`Your request to 4A Solar${r.reference ? ` (${r.reference})` : ""}`)}`, "Email"),
    address && button(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, "Map"),
    savedId && button(`${APP_URL}/requests/${savedId}`, "Open in the app"),
  ].filter(Boolean).join("");
  const contact = [r.phone && row("Phone", h(r.phone)), r.email && row("Email", h(r.email))].filter(Boolean).join("");
  const body = [
    `<p style="margin:0 0 4px;font-size:15px;color:${C.soft}">${h(label)}${r.city ? ` · ${h(r.city)}` : ""}</p>`,
    heading(who),
    `<p style="margin:4px 0 18px;font-size:15px;color:${C.soft}">${h([r.reference, chicago(r.created_at)].filter(Boolean).join(" · "))}</p>`,
    buttons,
    !savedId && `<p style="margin:10px 0 0;padding:10px 14px;background:#fff3ee;border-radius:10px;font-size:15px">This request isn't in the app yet. The daily check will add it.</p>`,
    contact && section("Contact", contact),
    ...r.answers.map((g) => section(g.title, g.rows.map(([k, v]) => row(k, lines(v))).join(""))),
    r.files.length && section("Files", r.files.map((f) => row(f.name, `<a href="${h(f.url)}" style="color:${C.orange}">Open file</a>`)).join("")),
    section("How they found you", row("Source", h(sourceOf(r))) + (r.landing_page ? row("First page", h(r.landing_page)) : "") + (r.converting_page ? row("Sent from", h(r.converting_page)) : "")),
  ].filter(Boolean).join("\n");
  const text = [
    `${label}: ${who}`,
    [r.reference, chicago(r.created_at)].filter(Boolean).join(" · "),
    [r.phone && `Phone: ${r.phone}`, r.email && `Email: ${r.email}`].filter(Boolean).join("\n"),
    ...r.answers.map((g) => [g.title.toUpperCase(), ...g.rows.map(([k, v]) => `${k}: ${v}`)].join("\n")),
    r.files.length ? ["FILES", ...r.files.map((f) => `${f.name}: ${f.url}`)].join("\n") : "",
    `Source: ${sourceOf(r)}`,
    savedId ? `${APP_URL}/requests/${savedId}` : "",
  ].filter(Boolean).join("\n\n");
  return { subject: `${label}: ${who}${r.city ? `, ${r.city}` : ""}`, html: page([r.phone, r.email].filter(Boolean).join(" · "), body), text };
}

const COPY: Record<string, { title: string; intro: string; next: string[] }> = {
  booking: {
    title: "We got your booking request",
    intro: "We'll confirm the date and time by email or phone within one business day.",
    next: ["We check the time you picked.", "We confirm it with you, or suggest the closest time that works."],
  },
  careers: {
    title: "We got your application",
    intro: "Thanks for your interest in working with us. We read every application and will be in touch if there's a match.",
    next: [],
  },
  "roof-check": {
    title: "We got your roof report request",
    intro: "An engineer will check your shading, panel layout and incentives, and send your report within one business day.",
    next: [],
  },
  "guide-request": { title: "Your solar guide", intro: "Here's the guide you asked for. It covers what to know before you go solar in Illinois.", next: [] },
};

/** Says nothing the sender typed, so the form can't be used to send someone a message. */
export function customerEmail(r: RequestRecord) {
  const def = Object.values(FORMS as Record<string, FormDef>).find((d) => d.name === r.form);
  const c = COPY[r.form] ?? { title: r.form === "referral" ? "We got your referral" : "We got your request", intro: def?.thanks.body ?? "We'll be in touch within one business day.", next: def?.thanks.next.map((n) => `${n.title}. ${n.body}`) ?? [] };
  const guide = r.form === "guide-request";
  const reply = process.env.EMAIL_REPLY_TO ? "Reply to this email" : "Replies to this email aren't read";
  const help = process.env.EMAIL_REPLY_TO ? `Questions? ${reply} or call` : `Questions? Call us at`;
  const body = [
    heading(c.title),
    `<p style="margin:12px 0 0">${h(c.intro)}</p>`,
    guide && `<p style="margin:20px 0 0">${button(`${SITE_URL}/resources/know-before-you-go-solar`, "Read the guide", true)}</p>`,
    !guide && r.reference && `<p style="margin:20px 0 0;padding:14px 18px;background:${C.beige};border-radius:12px"><span style="font-size:15px;color:${C.soft}">Your reference</span><br><span style="font-size:20px">${h(r.reference)}</span></p>`,
    c.next.length && `<h2 style="margin:26px 0 6px;font-size:18px;font-weight:600">What happens next</h2><ol style="margin:0;padding:0 0 0 20px">${c.next.map((n) => `<li style="margin:6px 0">${h(n)}</li>`).join("")}</ol>`,
    `<p style="margin:26px 0 0">${h(help)} <a href="tel:${TEL}" style="color:${C.orange}">${PHONE}</a>.${process.env.EMAIL_REPLY_TO ? "" : ` ${h(reply)}.`}</p>`,
    `<p style="margin:22px 0 0;padding-top:16px;border-top:1px solid ${C.line};font-size:14px;color:${C.soft}">You're getting this because this email address was entered on 4asolar.com. If that wasn't you, you can ignore it.</p>`,
  ].filter(Boolean).join("\n");
  const text = [c.title, c.intro, guide ? `${SITE_URL}/resources/know-before-you-go-solar` : r.reference ? `Your reference: ${r.reference}` : "", c.next.map((n, i) => `${i + 1}. ${n}`).join("\n"), `${help} ${PHONE}.`, "You're getting this because this email address was entered on 4asolar.com. If that wasn't you, you can ignore it."].filter(Boolean).join("\n\n");
  return { subject: guide ? "Your solar guide from 4A Solar" : `${c.title}${r.reference ? ` (${r.reference})` : ""}`, html: page(c.intro, body), text };
}
