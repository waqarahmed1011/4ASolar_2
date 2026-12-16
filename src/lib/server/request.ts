// Turns a raw form submission into one tidy record: who it's from, and their answers with readable labels.
// The company app keeps a copy of this file and of src/content/forms.ts for its daily catch-up. Update both.
// No "@/..." imports: netlify/functions loads it directly.
import { FORMS, type FormDef } from "../../content/forms.ts";

export interface Answers { title: string; rows: [label: string, value: string][] }
export interface Upload { name: string; url: string }
export interface RequestRecord {
  source_key: string;
  netlify_id: string | null;
  reference: string | null;
  form: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  zip: string;
  answers: Answers[];
  files: Upload[];
  landing_page: string;
  converting_page: string;
  referrer: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  estimate_id: string | null;
  created_at: string;
}

type Raw = Record<string, unknown>;
export interface Submission { id?: string; form_name?: string; created_at?: string; data?: Raw }

/** Names shown to the team, matching the website's menus. */
export const FORM_LABELS: Record<string, string> = {
  "quote-request": "Solar Install Request",
  "service-request": "Service Request",
  "ev-charging-request": "EV Charging Request",
  "removal-reinstall-request": "Removal & Reinstallation Request",
  referral: "Referral",
  booking: "Consultation Booking",
  careers: "Job Application",
  "guide-request": "Solar Guide Request",
  "roof-check": "Roof Report Request",
};

/** The forms that aren't built from src/content/forms.ts. */
const OTHER_FORMS: Record<string, { title: string; fields: [name: string, label: string][] }[]> = {
  booking: [
    { title: "Consultation", fields: [["consult-type", "Type"], ["date", "Date"], ["time", "Time"], ["service", "About"], ["notes", "Notes"]] },
    { title: "Site address", fields: [["street", "Street address"], ["city", "City"], ["state", "State"], ["zip", "ZIP code"]] },
  ],
  careers: [{ title: "Application", fields: [["position", "Position"], ["experience", "Experience"], ["message", "Message"]] }],
  "guide-request": [{ title: "Guide", fields: [["guide", "Guide"]] }],
  "roof-check": [
    { title: "Property", fields: [["address", "Address"], ["building-type", "Building"], ["utility", "Utility"], ["monthly-bill", "Monthly bill"], ["goal", "Goal"]] },
    {
      title: "Their estimate",
      fields: [["system-kw", "System size (kW)"], ["panel-count", "Panels"], ["battery-count", "Batteries"], ["payment-type", "Paying by"], ["shown-estimate", "Estimate shown"], ["annual-kwh", "Yearly production (kWh)"], ["sunshine-hours", "Sun hours a year"], ["roof-area-sqft", "Roof area (sq ft)"], ["estimate-source", "Roof data"]],
    },
  ],
};

const CONTACT = new Set(["first-name", "middle-name", "last-name", "full-name", "name", "email", "phone"]);
/** Never shown as answers: housekeeping, and details that have their own place on the record. */
const HOUSEKEEPING = new Set(["form-name", "bot-field", "subject", "reference", "estimate-id", "converting-page", "landing-page", "referrer", "utm-source", "utm-medium", "utm-campaign", "pages-viewed", "ip", "user_agent", "user-agent"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "energy-bill-1" -> "Energy bill 1" */
const words = (k: string) => k.replace(/[-_]+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
const one = (s: string, n = 200) => s.replace(/\s+/g, " ").trim().slice(0, n);

/** Only a file Netlify stored arrives as an object. Text typed into a file field is never turned into a link. */
function upload(v: unknown): string | null {
  const url = typeof v === "object" && v && "url" in v ? String((v as { url: unknown }).url) : "";
  return /^https:\/\/\S+$/.test(url) ? url : null;
}

function layout(form: string): { groups: { title: string; fields: [string, string][] }[]; files: Map<string, string> } {
  const files = new Map<string, string>();
  const def = Object.values(FORMS as Record<string, FormDef>).find((d) => d.name === form);
  if (!def) {
    for (const i of [1, 2]) files.set(`attachment-${i}`, `Attachment ${i}`);
    return { groups: OTHER_FORMS[form] ?? [], files };
  }
  const groups = [...def.steps, { title: "Confirmed", fields: def.confirm }].map((s) => ({
    title: s.title,
    fields: s.fields.flatMap((f): [string, string][] => {
      if (f.kind === "note") return [];
      if (f.kind === "files") for (let i = 1; i <= f.max; i++) files.set(`${f.name}-${i}`, `${f.label.replace(/^Upload (an? |your )?/i, "").replace(/^./, (c) => c.toUpperCase())} ${i}`);
      else if (f.kind === "photos") for (const p of f.slots) files.set(p.name, p.label);
      else return [[f.name, f.label.replace(/\s*\(optional\)$/i, "")]];
      return [];
    }),
  }));
  return { groups, files };
}

export function toRequest(s: Submission): RequestRecord {
  const d = s.data ?? {};
  const form = one(String(s.form_name ?? ""), 60);
  const get = (k: string, n?: number) => (typeof d[k] === "string" || typeof d[k] === "number" ? one(String(d[k]), n) : "");
  const { groups, files } = layout(form);
  const shown = new Set<string>();

  const uploads: Upload[] = [];
  for (const [k, v] of Object.entries(d)) {
    const url = upload(v);
    if (url) shown.add(k);
    if (url) uploads.push({ name: files.get(k) ?? words(k), url });
  }
  const answers = groups
    .map(({ title, fields }) => ({
      title,
      rows: fields.flatMap(([k, label]): [string, string][] => {
        shown.add(k);
        // Long answers keep their line breaks.
        const v = typeof d[k] === "string" || typeof d[k] === "number" ? String(d[k]).trim().slice(0, 5000) : "";
        return v && !CONTACT.has(k) ? [[label, v]] : [];
      }),
    }))
    .filter((g) => g.rows.length);
  // Anything a newer form sends that this file doesn't know yet still gets through.
  const extra = Object.entries(d).flatMap(([k, v]): [string, string][] =>
    shown.has(k) || CONTACT.has(k) || HOUSEKEEPING.has(k) || typeof v === "object" || !String(v ?? "").trim() ? [] : [[words(k), String(v).trim().slice(0, 5000)]],
  );
  if (extra.length) answers.push({ title: "Other", rows: extra });

  const reference = /^4A-[A-Z0-9]{4,10}$/.test(get("reference")) ? get("reference") : null;
  const id = one(String(s.id ?? ""), 60) || null;
  // The roof check sends one address line: "123 Main St, Naperville, IL 60540".
  const line = /,\s*([^,]+),\s*[A-Z]{2}\s+(\d{5})/.exec(get("address"));
  const when = new Date(s.created_at ?? Date.now());
  return {
    source_key: reference ?? `nf:${id}`,
    netlify_id: id,
    reference,
    form,
    name: get("full-name") || get("name") || one([get("first-name"), get("middle-name"), get("last-name")].filter(Boolean).join(" ")),
    email: get("email").toLowerCase(),
    phone: get("phone", 40),
    city: get("city", 80) || get("friend-city", 80) || (line ? one(line[1], 80) : ""),
    zip: get("zip", 10) || line?.[2] || "",
    answers,
    files: uploads,
    landing_page: get("landing-page", 500),
    converting_page: get("converting-page", 500),
    referrer: get("referrer", 500),
    utm_source: get("utm-source"),
    utm_medium: get("utm-medium"),
    utm_campaign: get("utm-campaign"),
    estimate_id: UUID.test(get("estimate-id")) ? get("estimate-id").toLowerCase() : null,
    created_at: (Number.isNaN(when.getTime()) ? new Date() : when).toISOString(),
  };
}
