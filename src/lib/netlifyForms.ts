// Netlify Forms helpers.
// On Netlify's Next.js runtime, submissions must be POSTed to a static file that
// contains the form definitions (public/__forms.html), not to a server route.

export const FORMS_ENDPOINT = "/__forms.html";
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // Netlify limit per submission
export const MAX_FILES = 5;
export const ACCEPTED_FILES = ".pdf,.jpg,.jpeg,.png,.heic,.webp,.doc,.docx";

export async function submitNetlifyForm(formName: string, data: FormData): Promise<boolean> {
  data.set("form-name", formName);
  const res = await fetch(FORMS_ENDPOINT, { method: "POST", body: data });
  return res.ok;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
