// Netlify Forms helpers.
// On Netlify's Next.js runtime, submissions must be POSTed to a static file that
// contains the form definitions (public/__forms.html), not to a server route.

import { attributionFields, track } from "@/lib/analytics";

export const FORMS_ENDPOINT = "/__forms.html";
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // Netlify limit per submission
export const MAX_FILES = 5;
export const ACCEPTED_FILES = ".pdf,.jpg,.jpeg,.png,.heic,.webp,.doc,.docx";

/** A short reference people can read out over the phone. */
export function makeRef() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "4A-" + Array.from(crypto.getRandomValues(new Uint8Array(7)), (n) => abc[n % abc.length]).join("");
}

export async function submitNetlifyForm(formName: string, data: FormData): Promise<boolean> {
  data.set("form-name", formName);
  // Lead attribution: which page brought the visitor in and where they converted.
  for (const [k, v] of Object.entries(attributionFields())) if (!data.has(k)) data.set(k, v);
  // Every request needs its own reference, so it is saved once and can be looked up later.
  if (!data.has("reference")) data.set("reference", makeRef());
  const res = await fetch(FORMS_ENDPOINT, { method: "POST", body: data });
  if (res.ok) {
    track("generate_lead", {
      form_name: formName,
      landing_page: String(data.get("landing-page") ?? ""),
      converting_page: String(data.get("converting-page") ?? ""),
    });
  }
  return res.ok;
}

/** Set for `npm run dev` and `npm run preview`, never on the live site. */
export const isLocal = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "1";

/** Error text for a form that didn't send. Netlify receives forms only on the deployed site, never on localhost. */
export const notSent = (message: string) =>
  isLocal ? "Nothing is wrong with your answers. Forms only send from the live Netlify site, so they can't be submitted from this local preview." : message;

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
