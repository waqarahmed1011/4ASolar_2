// Address suggestions while typing (Google Places). Without a key it returns nothing and the
// visitor simply types the full address.
import { takeGoogle } from "@/lib/googleUsage";
import { rateLimited } from "@/lib/roofGuard";

const KEY = process.env.GOOGLE_MAPS_API_KEY;

export async function POST(request: Request) {
  const none = Response.json({ suggestions: [] });
  if (!KEY || rateLimited(request, 200, 60 * 60 * 1000, "suggest")) return none;
  const body = (await request.json().catch(() => null)) as { q?: unknown; session?: unknown } | null;
  const q = String(body?.q ?? "").trim().slice(0, 120);
  if (q.length < 4 || !(await takeGoogle("suggest"))) return none;
  try {
    const r = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": "suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat" },
      body: JSON.stringify({
        input: q,
        sessionToken: String(body?.session ?? "").replace(/[^\w-]/g, "").slice(0, 36) || undefined,
        includedRegionCodes: ["us"],
        locationRestriction: { rectangle: { low: { latitude: 40, longitude: -91.5 }, high: { latitude: 44.5, longitude: -84.5 } } },
      }),
    });
    if (!r.ok) return none;
    const j = (await r.json()) as { suggestions?: { placePrediction?: { placeId: string; structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } } } }[] };
    return Response.json({
      suggestions: (j.suggestions ?? [])
        .flatMap((s) => (s.placePrediction ? [s.placePrediction] : []))
        .slice(0, 5)
        .map((p) => ({ id: p.placeId, main: p.structuredFormat?.mainText?.text ?? "", rest: p.structuredFormat?.secondaryText?.text ?? "" })),
    });
  } catch {
    return none;
  }
}
