// Chat assistant. Every answer comes from the AI model (OpenRouter, streamed). The site's own
// questions and answers are only a backup, for when the model is missing, slow or failing.
import { SYSTEM_PROMPT } from "@/content/assistant";
import { NO_ANSWER, answerFromSite, emergency, priceGuard, redact } from "@/lib/assistant";
import { rateLimited } from "@/lib/roofGuard";

export const maxDuration = 60;
const MAX_CHARS = 600;
const MAX_TURNS = 10;
const FIRST_WORD_MS = 15_000;
const TOTAL_MS = 45_000;

interface Msg { role: "user" | "assistant"; content: string }

function read(body: unknown): Msg[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list)) return null;
  const out: Msg[] = [];
  for (const m of list.slice(-MAX_TURNS) as { role?: unknown; content?: unknown }[]) {
    if ((m?.role !== "user" && m?.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.trim().slice(0, m.role === "user" ? MAX_CHARS : 2500);
    if (content) out.push({ role: m.role, content: redact(content) });
  }
  while (out[0]?.role === "assistant") out.shift();
  return out.at(-1)?.role === "user" ? out : null;
}

const headers = (mode: "ai" | "site") => ({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Chat-Mode": mode });

/** Yields text pieces from an OpenRouter event stream. */
async function* pieces(body: ReadableStream<Uint8Array>) {
  const reader = body.pipeThrough(new TextDecoderStream() as unknown as ReadableWritablePair<string, Uint8Array>).getReader();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue; // keep-alive comments start with ":"
        const data = line.slice(5).trim();
        if (data === "[DONE]") return;
        const j = JSON.parse(data) as { error?: { message?: string }; choices?: { delta?: { content?: string | null } }[] };
        if (j.error) throw new Error(j.error.message ?? "stream error");
        const text = j.choices?.[0]?.delta?.content;
        if (text) yield text;
      }
    }
  } finally {
    void reader.cancel().catch(() => undefined);
  }
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) return Response.json({ error: "Bad request." }, { status: 415 });
  const messages = read(await request.json().catch(() => null));
  if (!messages) return Response.json({ error: "Please type a question." }, { status: 400 });
  if (rateLimited(request, 20, 10 * 60 * 1000, "chat") || rateLimited(request, 80, 24 * 60 * 60 * 1000, "chat-day")) {
    return Response.json({ error: "You've sent a lot of messages. Please wait a few minutes, or call us." }, { status: 429 });
  }
  const question = messages[messages.length - 1].content;
  const fromSite = () => new Response(answerFromSite(question) ?? NO_ANSWER, { headers: headers("site") });

  const key = process.env.OPENROUTER_API_KEY;
  // Fire and shock advice can't wait on an outside service.
  if (!key || emergency(question)) return fromSite();

  const abort = new AbortController();
  const total = setTimeout(() => abort.abort(), TOTAL_MS);
  const first = setTimeout(() => abort.abort(), FIRST_WORD_MS);
  request.signal.addEventListener("abort", () => abort.abort());
  const stop = () => {
    clearTimeout(total);
    clearTimeout(first);
  };
  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "nvidia/nemotron-3.5-super-vl:free",
        stream: true,
        max_tokens: 600,
        temperature: 0.2,
        reasoning: { enabled: false },
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
      signal: abort.signal,
      cache: "no-store",
    });
    if (!r.ok || !r.body) throw new Error(`openrouter ${r.status}`);
    const stream = pieces(r.body);
    const guard = priceGuard();
    // Wait for the first words, so a failure can still fall back to a site answer.
    let opening = "";
    while (!opening.trim()) {
      const n = await stream.next();
      if (n.done) {
        opening += guard.end();
        break;
      }
      opening += guard.push(n.value);
    }
    clearTimeout(first);
    if (!opening.trim()) throw new Error("empty reply");
    const enc = new TextEncoder();
    let left = false;
    const out = new ReadableStream<Uint8Array>({
      async start(c) {
        c.enqueue(enc.encode(opening));
        try {
          for await (const t of stream) {
            if (left) break;
            const s = guard.push(t);
            if (s) c.enqueue(enc.encode(s));
          }
          if (!left) c.enqueue(enc.encode(guard.end()));
        } catch (e) {
          if (left || request.signal.aborted) return;
          console.error("chat stream stopped", e instanceof Error ? e.message : "");
          c.enqueue(enc.encode("\n\nSorry, I lost my connection there. Please ask again."));
        } finally {
          stop();
          try {
            c.close();
          } catch {
            /* visitor already left */
          }
        }
      },
      cancel() {
        left = true;
        stop();
        abort.abort();
      },
    });
    return new Response(out, { headers: headers("ai") });
  } catch (e) {
    stop();
    console.error("chat fell back to site answers:", e instanceof Error ? e.message : "");
    return fromSite();
  }
}
