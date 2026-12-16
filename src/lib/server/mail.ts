// Sends email through Resend. Server only.

const FROM = process.env.EMAIL_FROM || "4A Solar <requests@mail.4asolar.com>";

/** Who gets new requests and cost alerts (LEAD_EMAIL_TO, comma separated). */
export const teamInbox = () => (process.env.LEAD_EMAIL_TO ?? "").split(",").map((s) => s.trim()).filter(Boolean);
export const mailReady = () => Boolean(process.env.RESEND_API_KEY);

interface Mail {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Stops a repeated call from sending the same email twice (Resend keeps it for 24 hours). */
  key: string;
}

/** True when Resend accepted the email. Never throws. */
export async function sendMail({ to, subject, html, text, replyTo, key }: Mail): Promise<boolean> {
  if (!mailReady() || !to.length) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify({ from: FROM, to, subject: subject.replace(/[\r\n]+/g, " ").slice(0, 200), html, text, ...(replyTo && { reply_to: replyTo }) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error("email not accepted:", r.status);
    return r.ok;
  } catch (e) {
    console.error("email failed:", e instanceof Error ? e.name : "");
    return false;
  }
}

export const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
