// The company database (Supabase), over its REST API. Server only: the secret key reads everything.
// Used by the website's routes and by netlify/functions, so keep this folder free of "@/..." imports.

const URL_ = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SECRET_KEY;

export const dbReady = () => Boolean(URL_ && KEY);

interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** PostgREST preferences, such as "return=representation". */
  prefer?: string;
  timeoutMs?: number;
}

/** `path` is what follows /rest/v1/, for example "submissions?select=id". Throws when the database can't answer. */
export async function db<T>(path: string, { method = "GET", body, prefer, timeoutMs = 4000 }: Options = {}): Promise<T> {
  if (!URL_ || !KEY) throw new Error("database not set up");
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    method,
    headers: { apikey: KEY, ...(body !== undefined && { "Content-Type": "application/json" }), ...(prefer && { Prefer: prefer }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`database ${method} ${path.split("?")[0]}: ${r.status}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}
