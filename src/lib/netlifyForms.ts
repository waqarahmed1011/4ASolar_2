// Netlify Forms helpers.
// On Netlify's Next.js runtime, submissions must be POSTed to a static file that
// contains the form definitions (public/__forms.html), not to a server route.

import { attributionFields, track } from "@/lib/analytics";

export const FORMS_ENDPOINT = "/__forms.html";
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // Netlify limit per submission
export const MAX_FILES = 5;
export const ACCEPTED_FILES = ".pdf,.jpg,.jpeg,.png,.heic,.webp,.doc,.docx";

export async function submitNetlifyForm(formName: string, data: FormData): Promise<boolean> {
  data.set("form-name", formName);
  // Lead attribution: which page brought the visitor in and where they converted.
  for (const [k, v] of Object.entries(attributionFields())) if (!data.has(k)) data.set(k, v);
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

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
