"use client";

import { useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { notSent, submitNetlifyForm } from "@/lib/netlifyForms";
import { SITE } from "@/lib/site";

interface CareersFormProps {
  positions: string[];
}

export function CareersForm({ positions }: CareersFormProps) {
  const [f, setF] = useState({ name: "", email: "", phone: "", position: positions[0] ?? "", experience: "", message: "", bot: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.bot) return;
    if (!f.name.trim()) return setErr("Please add your name.");
    if (!/^\S+@\S+\.\S+$/.test(f.email) && !f.phone.trim()) return setErr("Please add an email or phone number so we can reach you.");
    setErr(null);
    setStatus("sending");
    const d = new FormData();
    d.set("full-name", f.name);
    d.set("email", f.email);
    d.set("phone", f.phone);
    d.set("position", f.position);
    d.set("experience", f.experience);
    d.set("message", f.message);
    files.slice(0, 2).forEach((file, i) => d.set(`attachment-${i + 1}`, file, file.name));
    try {
      setStatus((await submitNetlifyForm("careers", d)) ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="card-soft" style={{ padding: 36, textAlign: "center" }}>
        <p style={{ fontSize: 24, color: "#FF5938", marginBottom: 8 }}>Application received — thank you!</p>
        <p style={{ color: "#4a4645", lineHeight: 1.6 }}>We review every application personally and will be in touch soon.</p>
      </div>
    );
  }

  return (
    <form name="careers" method="POST" data-netlify="true" encType="multipart/form-data" onSubmit={submit} noValidate className="careers-form">
      <p className="sr-only">
        <label>
          Leave empty <input name="bot" value={f.bot} onChange={set} tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="careers-2">
        <input className="field" name="name" placeholder="Full name" autoComplete="name" value={f.name} onChange={set} aria-label="Full name" />
        <select className="field" name="position" value={f.position} onChange={set} aria-label="Position">
          {positions.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>
      <div className="careers-2">
        <input className="field" name="email" type="email" placeholder="Email" autoComplete="email" value={f.email} onChange={set} aria-label="Email" />
        <input className="field" name="phone" type="tel" placeholder="Phone" autoComplete="tel" value={f.phone} onChange={set} aria-label="Phone" />
      </div>
      <select className="field" name="experience" value={f.experience} onChange={set} aria-label="Experience">
        <option value="">Construction / electrical / solar experience</option>
        <option>None — ready to learn</option>
        <option>Some (under 2 years)</option>
        <option>2–5 years</option>
        <option>5+ years</option>
      </select>
      <textarea className="field" name="message" rows={4} placeholder="Tell us a little about yourself (optional)" value={f.message} onChange={set} aria-label="Message" style={{ resize: "vertical" }} />
      <FileDrop
        files={files}
        onChange={setFiles}
        maxFiles={2}
        label="Résumé or certificates"
        hint="No résumé? No problem — just tell us about yourself above. PDF, Word or photos, up to 8 MB."
      />
      {err && <p style={{ color: "#FF5938", fontSize: 14 }}>{err}</p>}
      {status === "error" && (
        <p style={{ color: "#FF5938", fontSize: 14 }}>{notSent(`Something went wrong. Please email ${SITE.email} or call ${SITE.phone}.`)}</p>
      )}
      <button type="submit" className="virya-btn-primary" style={{ justifyContent: "center" }} disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Submit application →"}
      </button>
      <style>{`
        .careers-form { display: grid; gap: 14px; }
        .careers-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 560px) { .careers-2 { grid-template-columns: 1fr; } }
      `}</style>
    </form>
  );
}
