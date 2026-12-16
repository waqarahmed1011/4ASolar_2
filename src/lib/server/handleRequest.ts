// Saves a verified form submission, then sends the team and customer emails.
// Each part works without the others: if the database is down the emails still go out, and the other way round.
import { db, dbReady } from "./db.ts";
import { mailReady, sendMail, teamInbox } from "./mail.ts";
import { toRequest, type RequestRecord, type Submission } from "./request.ts";
import { customerEmail, teamEmail } from "./requestEmails.ts";

type MailState = "pending" | "sent" | "failed" | "skipped";
interface Row { id: string; netlify_id: string | null; team_email: MailState; customer_email: MailState }
const COLUMNS = "select=id,netlify_id,team_email,customer_email";
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
/** One address can't be sent more than this many copies a day, so the form is no use for pestering someone. */
const COPIES_A_DAY = 3;

async function save(r: RequestRecord): Promise<Row> {
  const insert = (rec: RequestRecord) =>
    db<Row[]>(`submissions?on_conflict=source_key&${COLUMNS}`, { method: "POST", body: rec, prefer: "resolution=ignore-duplicates,return=representation" });
  const [added] = await insert(r);
  if (added) return added;
  const [old] = await db<Row[]>(`submissions?source_key=eq.${encodeURIComponent(r.source_key)}&${COLUMNS}`);
  if (old && (!r.netlify_id || !old.netlify_id || old.netlify_id === r.netlify_id)) return old;
  // Someone else's reference: keep both requests.
  const [second] = await insert({ ...r, source_key: `nf:${r.netlify_id}`, reference: null });
  if (second) return second;
  const [again] = await db<Row[]>(`submissions?source_key=eq.${encodeURIComponent(`nf:${r.netlify_id}`)}&${COLUMNS}`);
  return again;
}

const recent = new Map<string, number[]>();
/** Backup count for this server, used as well as the shared one. */
function tooManyHere(email: string) {
  const day = 24 * 60 * 60 * 1000;
  const times = (recent.get(email) ?? []).filter((t) => Date.now() - t < day);
  if (recent.size > 2000) recent.clear();
  recent.set(email, [...times, Date.now()]);
  return times.length >= COPIES_A_DAY;
}

async function tooManyCopies(email: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const sent = await db<{ id: string }[]>(`submissions?email=eq.${encodeURIComponent(email)}&customer_email=eq.sent&created_at=gte.${encodeURIComponent(since)}&select=id&limit=${COPIES_A_DAY}`);
  return sent.length >= COPIES_A_DAY;
}

export async function handleRequest(s: Submission) {
  const r = toRequest(s);
  if (!r.form) return;
  let row: Row | null = null;
  if (dbReady()) {
    try {
      row = await save(r);
    } catch (e) {
      console.error("request not saved:", e instanceof Error ? e.message : "");
    }
  }
  const key = r.netlify_id ?? r.source_key;
  const team = async (): Promise<MailState> => {
    if (row && row.team_email !== "pending") return row.team_email;
    if (!mailReady() || !teamInbox().length) return "skipped";
    const m = teamEmail(r, row?.id ?? null);
    return (await sendMail({ to: teamInbox(), ...m, replyTo: EMAIL.test(r.email) ? r.email : undefined, key: `team-${key}` })) ? "sent" : "failed";
  };
  const customer = async (): Promise<MailState> => {
    if (row && row.customer_email !== "pending") return row.customer_email;
    if (!mailReady() || !EMAIL.test(r.email)) return "skipped";
    // If the count can't be read, no copy goes out.
    if (tooManyHere(r.email) || (dbReady() && (await tooManyCopies(r.email).catch(() => true)))) return "skipped";
    const m = customerEmail(r);
    return (await sendMail({ to: [r.email], ...m, replyTo: process.env.EMAIL_REPLY_TO || undefined, key: `copy-${key}` })) ? "sent" : "failed";
  };
  const [team_email, customer_email] = await Promise.all([team(), customer()]);
  if (row && (row.team_email !== team_email || row.customer_email !== customer_email)) {
    await db(`submissions?id=eq.${row.id}`, { method: "PATCH", body: { team_email, customer_email }, prefer: "return=minimal" }).catch((e: unknown) => console.error("email status not saved:", e instanceof Error ? e.message : ""));
  }
}
