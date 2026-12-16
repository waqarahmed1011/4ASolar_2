"use client";

import { useRef, useState } from "react";
import { ACCEPTED_FILES, MAX_FILES, MAX_UPLOAD_BYTES, formatBytes } from "@/lib/netlifyForms";

interface FileDropProps {
  files: File[];
  onChange: (files: File[]) => void;
  label?: string;
  hint?: string;
  dark?: boolean;
  maxFiles?: number;
  maxBytes?: number;
}

export function FileDrop({
  files,
  onChange,
  label = "Upload documents (optional)",
  hint = "Utility bills, roof photos, site plans or existing system paperwork. PDF, JPG, PNG, HEIC or Word — up to 8 MB total.",
  dark = false,
  maxFiles = MAX_FILES,
  maxBytes = MAX_UPLOAD_BYTES,
}: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = files.reduce((s, f) => s + f.size, 0);

  const add = (list: FileList | null) => {
    if (!list) return;
    setError(null);
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= maxFiles) {
        setError(`You can attach up to ${maxFiles} files.`);
        break;
      }
      if (next.reduce((s, x) => s + x.size, 0) + f.size > maxBytes) {
        setError("Files are over the 8 MB limit. Email larger files to us instead.");
        break;
      }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    onChange(next);
  };

  const fg = dark ? "#ffffff" : "#1f1e1e";
  const sub = dark ? "rgba(255,255,255,0.55)" : "#9f908d";

  return (
    <div>
      <p style={{ fontSize: 14, color: fg, marginBottom: 8 }}>{label}</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        style={{
          width: "100%",
          padding: "22px 18px",
          borderRadius: 14,
          border: `1.5px dashed ${drag ? "#FF5938" : dark ? "rgba(255,255,255,0.25)" : "rgba(31,30,30,0.2)"}`,
          background: drag ? "rgba(255,89,56,0.08)" : dark ? "rgba(255,255,255,0.04)" : "#f8f5f2",
          color: fg,
          cursor: "pointer",
          textAlign: "center",
          transition: "border-color 0.2s ease, background 0.2s ease",
          fontFamily: "inherit",
        }}
      >
        <span style={{ display: "block", fontSize: 15 }}>
          <span style={{ color: "#FF5938" }}>Click to choose files</span> or drag them here
        </span>
        <span style={{ display: "block", fontSize: 12.5, color: sub, marginTop: 6, lineHeight: 1.5 }}>{hint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_FILES}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
      {files.length > 0 && (
        <ul style={{ marginTop: 10, display: "grid", gap: 6 }}>
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                fontSize: 13.5,
                color: fg,
                padding: "8px 12px",
                borderRadius: 10,
                background: dark ? "rgba(255,255,255,0.06)" : "#f1ece6",
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {f.name} <span style={{ color: sub }}>· {formatBytes(f.size)}</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                style={{ color: sub, background: "none", border: 0, cursor: "pointer", fontSize: 18, lineHeight: 1 }}
              >
                ×
              </button>
            </li>
          ))}
          <li style={{ fontSize: 12, color: sub }}>{formatBytes(total)} of 8 MB used</li>
        </ul>
      )}
      {error && <p style={{ fontSize: 13, color: "#FF5938", marginTop: 8 }}>{error}</p>}
    </div>
  );
}
