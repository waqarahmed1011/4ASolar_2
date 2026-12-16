// Records that a roof estimate was shown: town, ZIP and system size, never the street address.
import { rateLimited } from "@/lib/roofGuard";
import { db, dbReady } from "@/lib/server/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!request.headers.get("content-type")?.includes("application/json")) return new Response(null, { status: 415 });
  if (!dbReady() || rateLimited(request, 20, 60 * 60 * 1000, "estimate")) return done;
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = String(b?.id ?? "");
  if (!UUID.test(id)) return new Response(null, { status: 400 });
  const whole = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const city = String(b?.city ?? "").replace(/[^\p{L} .'-]/gu, "").trim().slice(0, 80);
  const zip = String(b?.zip ?? "");
  try {
    await db("estimates?on_conflict=id", {
      method: "POST",
      prefer: "resolution=ignore-duplicates,return=minimal",
      body: {
        id,
        kind: b?.kind === "business" ? "business" : "home",
        city,
        zip: /^\d{5}$/.test(zip) ? zip : "",
        real_roof: b?.realRoof === true,
        panels: whole(b?.panels, 20000),
        kw: Math.max(0, Math.min(10000, Math.round((Number(b?.kw) || 0) * 100) / 100)),
        batteries: whole(b?.batteries, 500),
      },
    });
  } catch (e) {
    console.error("estimate not saved:", e instanceof Error ? e.message : "");
  }
  return done;
}
