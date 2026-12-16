// Saves an estimate as a one- or two-page PDF, made in the visitor's browser. Nothing is uploaded.
// It is a record of the estimate, worded so nobody can mistake it for a quote or a contract.
import { SITE } from "@/lib/site";

export interface EstimatePdf {
  title: string;
  /** Address or a one-line description of what was estimated. */
  subject?: string;
  /** The headline numbers, shown large. */
  figures: { label: string; value: string }[];
  sections: { title: string; rows: [string, string][] }[];
  /** How the numbers were worked out. */
  notes: string[];
  file: string;
}

const ORANGE = "#FF5938";
const NAVY = "#08426E";
const INK = "#1f1e1e";
const SOFT = "#5a5453";

/** The PDF's built-in font has no minus sign, subscript or arrow characters. */
const plain = (s: string) => s.replace(/−/g, "-").replace(/₂/g, "2").replace(/[→↗]/g, "").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/ /g, " ");

async function logo(): Promise<string | null> {
  const blob = await fetch("/images/4asolar-logo-dark-tagline.png").then((r) => (r.ok ? r.blob() : null)).catch(() => null);
  if (!blob) return null;
  return new Promise((done) => {
    const f = new FileReader();
    f.onload = () => done(String(f.result));
    f.onerror = () => done(null);
    f.readAsDataURL(blob);
  });
}

export async function saveEstimatePdf(e: EstimatePdf) {
  const [{ jsPDF }, mark] = await Promise.all([import("jspdf"), logo()]);
  const d = new jsPDF({ unit: "pt", format: "letter", compress: true });
  const [W, H, M] = [612, 792, 48];
  const wide = W - M * 2;
  let y = M;
  const text = (s: string, x: number, at: number, size: number, color = INK, align: "left" | "right" = "left", bold = false) => {
    d.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(color).text(plain(s), x, at, { align });
  };
  const room = (need: number) => {
    if (y + need < H - 64) return;
    d.addPage();
    y = M;
  };
  const wrap = (s: string, size: number, width: number): string[] => d.setFont("helvetica", "normal").setFontSize(size).splitTextToSize(plain(s), width);

  if (mark) d.addImage(mark, "PNG", M, y - 5, 124, 37.8);
  text(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), W - M, y + 8, 10, SOFT, "right");
  text(`${SITE.phone}  |  ${SITE.email}`, W - M, y + 24, 10, SOFT, "right");
  y += 76;
  text(e.title, M, y, 25);
  if (e.subject) {
    for (const l of wrap(e.subject, 12, wide)) text(l, M, (y += 19), 12, SOFT);
  }
  y += 18;
  d.setFillColor("#fff1ed").setDrawColor(ORANGE).roundedRect(M, y, wide, 42, 8, 8, "FD");
  text("This is an estimate. It is not an official quote or a contract.", M + 14, y + 18, 11.5, INK, "left", true);
  text("It uses market averages, not 4A Solar's prices. Nothing here is binding on you or on 4A Solar.", M + 14, y + 32, 10, SOFT);
  y += 60;

  const col = wide / 3;
  for (let n = 0; n < e.figures.length; n += 3) {
    d.setFillColor(NAVY).roundedRect(M, y, wide, 56, 8, 8, "F");
    e.figures.slice(n, n + 3).forEach((f, k) => {
      let size = 17;
      d.setFont("helvetica", "normal").setFontSize(size);
      while (size > 9 && d.getTextWidth(plain(f.value)) > col - 24) d.setFontSize(--size);
      text(f.value, M + 14 + k * col, y + 26, size, "#ffffff");
      text(f.label, M + 14 + k * col, y + 43, 9.5, "#c9d9e6");
    });
    y += 62;
  }
  y += 16;

  for (const s of e.sections) {
    room(60);
    text(s.title, M, y, 13.5, NAVY);
    y += 8;
    for (const [k, v] of s.rows) {
      const lines = wrap(v, 10.5, wide * 0.56);
      room(lines.length * 13 + 8);
      d.setDrawColor("#e6e0da").line(M, y, W - M, y);
      text(k, M, y + 14, 10.5, SOFT);
      lines.forEach((l, n) => text(l, W - M, y + 14 + n * 13, 10.5, INK, "right"));
      y += lines.length * 13 + 8;
    }
    y += 20;
  }

  room(70);
  text("How these numbers were worked out", M, y, 13.5, NAVY);
  y += 6;
  for (const n of e.notes) {
    const lines = wrap(n, 9.5, wide - 12);
    room(lines.length * 12 + 4);
    text("•", M, y + 11, 9.5, SOFT);
    lines.forEach((l, k) => text(l, M + 12, y + 11 + k * 12, 9.5, SOFT));
    y += lines.length * 12 + 4;
  }
  y += 18;
  room(60);
  text("Want a real quote?", M, y, 13.5, NAVY);
  for (const l of wrap(`An engineer will check your roof, shading and electric bills for free, and give you a written price. Call ${SITE.phone}, email ${SITE.email} or visit 4asolar.com/request-a-quote.`, 10.5, wide)) text(l, M, (y += 15), 10.5);

  const pages = d.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    d.setPage(p);
    text("Estimate only. Not a quote, contract, loan offer or promise of savings.", M, H - 30, 8.5, SOFT);
    text(`4A Solar, Electrical License #${SITE.license}   Page ${p} of ${pages}`, W - M, H - 30, 8.5, SOFT, "right");
  }
  d.setProperties({ title: `${plain(e.title)} (estimate)`, author: "4A Solar" });
  d.save(`${e.file}.pdf`);
}
