// Small helpers shared by the interactive home and business scenes.

/** Blend two hex colours (without "#"); k = 0 gives a, k = 1 gives b. */
export function mix(a: string, b: string, k: number) {
  const pa = a.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("");
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** 13.25 → "1:15 PM" */
export function clock(t: number) {
  const h = Math.floor(t) % 24;
  const m = Math.round((t - Math.floor(t)) * 60) % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
