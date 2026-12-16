"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { track } from "@/lib/analytics";
import type { EstimatePdf } from "@/lib/estimatePdf";

/** Downloads the estimate on screen as a PDF. The PDF code loads only when it's used. */
export function SavePdfButton({ make, tone, label = "Save as PDF" }: { make: () => EstimatePdf; tone?: "dark" | "light"; label?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const save = async () => {
    setState("busy");
    try {
      const { saveEstimatePdf } = await import("@/lib/estimatePdf");
      const e = make();
      await saveEstimatePdf(e);
      track("estimate_pdf", { estimate: e.file });
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  return (
    <button type="button" className={tone ? `pdf-btn is-${tone}` : ""} onClick={save} disabled={state === "busy"}>
      <FileDown size={18} aria-hidden="true" />
      <span aria-live="polite">{state === "busy" ? "Making your PDF…" : state === "failed" ? "That didn't work. Try again" : label}</span>
    </button>
  );
}
