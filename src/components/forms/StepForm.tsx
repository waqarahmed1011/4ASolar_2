"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, Check, CheckCircle2, Loader2, Pencil, Trash2, TriangleAlert, Upload } from "lucide-react";
import { FORMS, type Field, type FormDef, type FormKey, type When } from "@/content/forms";
import { MAX_UPLOAD_BYTES, formatBytes, notSent, submitNetlifyForm } from "@/lib/netlifyForms";
import { shrinkImage } from "@/lib/shrinkImage";
import { track } from "@/lib/analytics";
import { SITE } from "@/lib/site";
import { FileDrop } from "@/components/FileDrop";

type Values = Record<string, string>;
type Files = Record<string, File[]>;
type Errors = Record<string, string>;

const DRAFT_DAYS = 7;
/** Photos are shrunk after picking, so let big originals through and check the total afterwards. */
const RAW_LIMIT = 100 * 1024 * 1024;
const OTHER = "__other";

const draftKey = (name: string) => `4a-form-${name}`;

function readDraft(name: string): { v: Values; step: number } | null {
  try {
    const d = JSON.parse(localStorage.getItem(draftKey(name)) || "null") as { v: Values; step: number; at: number } | null;
    if (!d || Date.now() - d.at > DRAFT_DAYS * 864e5) {
      localStorage.removeItem(draftKey(name));
      return null;
    }
    return d;
  } catch {
    return null;
  }
}

function writeDraft(name: string, v: Values | null, step = 0) {
  try {
    if (v) localStorage.setItem(draftKey(name), JSON.stringify({ v, step, at: Date.now() }));
    else localStorage.removeItem(draftKey(name));
  } catch {
    // Private browsing or storage turned off: the form still works, it just isn't saved.
  }
}

const shown = (w: When | undefined, v: Values) => !w || w.in.includes(v[w.field] ?? "");

/** The answer as people read it, with the "Other" detail folded in. */
function answer(f: Field, v: Values): string {
  const raw = (v[f.name] ?? "").trim();
  if (f.kind === "choice" && raw === "Other" && v[f.name + OTHER]?.trim()) return `Other: ${v[f.name + OTHER].trim()}`;
  if (f.kind === "text" && f.input === "money" && raw) return `$${raw}`;
  return raw;
}

function check(f: Field, v: Values): string | null {
  if (f.kind === "note" || f.kind === "files" || f.kind === "photos") return null;
  const x = (v[f.name] ?? "").trim();
  if (!x) {
    if (!f.required) return null;
    return f.kind === "choice" ? "Please pick one." : f.kind === "check" ? "Please check this box to continue." : `Please enter ${f.label.toLowerCase().replace(/\bzip\b/, "ZIP")}.`;
  }
  if (f.kind === "text") {
    if (f.input === "email" && !/^\S+@\S+\.\S{2,}$/.test(x)) return "That email doesn't look right. Please check it.";
    if (f.input === "tel" && x.replace(/\D/g, "").length < 10) return "Please enter a 10-digit phone number.";
    if (f.input === "zip" && !/^\d{5}(-\d{4})?$/.test(x)) return "Please enter a 5-digit ZIP code.";
  }
  return null;
}

const makeRef = () => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "4A-" + Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => abc[n % abc.length]).join("");
};

export function StepForm({ form }: { form: FormKey }) {
  const def: FormDef = FORMS[form];
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const reviewAt = def.steps.length;
  const hasFiles = def.steps.some((s) => s.fields.some((f) => f.kind === "files" || f.kind === "photos"));

  const [v, setV] = useState<Values>({});
  const [files, setFiles] = useState<Files>({});
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [resumed, setResumed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [done, setDone] = useState<{ ref: string; at: string } | null>(null);
  const [bot, setBot] = useState("");

  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);
  const moved = useRef(false);

  // Pick up a half-finished form. After mount, because the server can't see this browser's storage.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const d = readDraft(def.name);
      if (!d || touched.current) return;
      setV(d.v);
      setStep(Math.min(d.step, reviewAt));
      setResumed(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [def.name, reviewAt]);

  useEffect(() => {
    if (!touched.current || done) return;
    const t = setTimeout(() => writeDraft(def.name, v, step), 400);
    return () => clearTimeout(t);
  }, [v, step, def.name, done]);

  // On a step change, bring the top of the card into view and move focus to the new heading.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const el = card.current;
    if (el && (el.getBoundingClientRect().top < 90 || el.getBoundingClientRect().top > window.innerHeight * 0.6)) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: calm ? "auto" : "smooth" });
    }
    title.current?.focus({ preventScroll: true });
  }, [step, done]);

  const go = (n: number) => {
    moved.current = true;
    setErrors({});
    setFailed(null);
    setStep(n);
  };

  const set = (name: string, val: string) => {
    if (!touched.current) track("form_start", { form_name: def.name });
    touched.current = true;
    setV((p) => ({ ...p, [name]: val }));
    const base = name.replace(OTHER, "");
    if (errors[base]) setErrors((p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== base)));
  };

  const restart = () => {
    writeDraft(def.name, null);
    touched.current = false;
    setV({});
    setFiles({});
    setResumed(false);
    setEditing(false);
    go(0);
  };

  const findErrors = (fields: Field[]): Errors => {
    const out: Errors = {};
    for (const f of fields) {
      if (!shown(f.when, v)) continue;
      const e = check(f, v);
      if (e) out[f.name] = e;
    }
    return out;
  };

  const showErrors = (e: Errors) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    requestAnimationFrame(() => document.getElementById(id(first))?.focus());
  };

  const totalBytes = (f: Files) => Object.values(f).flat().reduce((s, x) => s + x.size, 0);

  /** Shrinks photos first, so phone pictures fit under the upload limit. */
  const takeFiles = async (name: string, list: File[]) => {
    touched.current = true;
    setBusy(true);
    const small = await Promise.all(list.map((f) => (files[name]?.includes(f) ? f : shrinkImage(f))));
    setBusy(false);
    const next = { ...files, [name]: small };
    if (totalBytes(next) > MAX_UPLOAD_BYTES) {
      setErrors((p) => ({ ...p, [name]: `That goes over the 8 MB limit. Email larger files to ${SITE.email} instead.` }));
      return;
    }
    setErrors((p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== name)));
    setFiles(next);
  };

  const next = () => {
    const e = findErrors(def.steps[step].fields);
    if (Object.keys(e).length) return showErrors(e);
    setResumed(false);
    track("form_step", { form_name: def.name, step: step + 1 });
    if (editing) {
      setEditing(false);
      go(reviewAt);
    } else go(step + 1);
  };

  const submit = async () => {
    // A saved draft can land on review with gaps, so check every step again.
    const gap = def.steps.findIndex((s) => Object.keys(findErrors(s.fields)).length > 0);
    if (gap >= 0) {
      setEditing(true);
      go(gap);
      return;
    }
    const e = findErrors(def.confirm);
    if (Object.keys(e).length) return showErrors(e);
    if (bot) return;

    setSending(true);
    setFailed(null);
    const ref = makeRef();
    const data = new FormData();
    const who = v["name"] ?? `${v["first-name"] ?? ""} ${v["last-name"] ?? ""}`.trim();
    data.set("subject", `${def.subject}: ${who}${v.city ? `, ${v.city}` : ""} (${ref})`);
    for (const f of def.steps.flatMap((s) => s.fields)) {
      if (!shown(f.when, v) || f.kind === "note") continue;
      if (f.kind === "files") (files[f.name] ?? []).forEach((x, i) => data.set(`${f.name}-${i + 1}`, x, x.name));
      else if (f.kind === "photos") {
        for (const s of f.slots) {
          const photo = files[s.name]?.[0];
          if (photo) data.set(s.name, photo, photo.name);
        }
      } else if (answer(f, v)) data.set(f.name, answer(f, v));
    }
    for (const f of def.confirm) data.set(f.name, v[f.name] ? "Yes" : "No");
    data.set("reference", ref);

    const ok = await submitNetlifyForm(def.name, data).catch(() => false);
    setSending(false);
    if (!ok) {
      setFailed(notSent(`Your request didn't go through. Your answers are still here, so please try again, or call ${SITE.phone}.`));
      return;
    }
    writeDraft(def.name, null);
    moved.current = true;
    setDone({ ref, at: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) });
  };

  /* ------------------------------------------------ fields ------------------------------------------------ */

  const labelFor = (f: Exclude<Field, { kind: "note" }>) => (
    <>
      {f.label}
      {f.required ? <span className="sf-req" aria-hidden="true"> *</span> : <span className="sf-opt"> optional</span>}
    </>
  );
  const errorFor = (name: string) =>
    errors[name] ? <p id={`${id(name)}-e`} className="sf-error">{errors[name]}</p> : null;
  const aria = (f: { name: string; required?: boolean }) => ({
    "aria-invalid": errors[f.name] ? true : undefined,
    "aria-describedby": errors[f.name] ? `${id(f.name)}-e` : undefined,
    "aria-required": f.required || undefined,
  });

  const render = (f: Field) => {
    if (!shown(f.when, v)) return null;
    switch (f.kind) {
      case "note":
        return (
          <p key={f.name} className="sf-note sf-6" role="note"><TriangleAlert size={18} aria-hidden="true" />{f.text}</p>
        );
      case "text":
        return (
          <div key={f.name} className={`sf-${f.span ?? 6}`}>
            <label className="sf-label" htmlFor={id(f.name)}>{labelFor(f)}</label>
            <span className={f.input === "money" ? "sf-money" : undefined}>
              <input
                id={id(f.name)}
                className="field"
                name={f.name}
                type={f.input === "tel" || f.input === "email" ? f.input : "text"}
                inputMode={f.input === "zip" || f.input === "money" ? "numeric" : undefined}
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                maxLength={200}
                value={v[f.name] ?? ""}
                onChange={(e) => set(f.name, f.input === "money" ? e.target.value.replace(/[^\d.,]/g, "") : e.target.value)}
                {...aria(f)}
              />
            </span>
            {f.hint && <p className="sf-hint">{f.hint}</p>}
            {errorFor(f.name)}
          </div>
        );
      case "select":
        return (
          <div key={f.name} className={`sf-${f.span ?? 6}`}>
            <label className="sf-label" htmlFor={id(f.name)}>{labelFor(f)}</label>
            <select id={id(f.name)} className="field" name={f.name} value={v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} {...aria(f)}>
              <option value="">Select</option>
              {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            {errorFor(f.name)}
          </div>
        );
      case "area":
        return (
          <div key={f.name} className="sf-6">
            <label className="sf-label" htmlFor={id(f.name)}>{labelFor(f)}</label>
            <textarea id={id(f.name)} className="field sf-area" name={f.name} rows={4} maxLength={3000} placeholder={f.placeholder} value={v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} {...aria(f)} />
            {errorFor(f.name)}
          </div>
        );
      case "choice": {
        const cards = (f.look ?? "cards") === "cards";
        return (
          <fieldset key={f.name} className="sf-6 sf-fieldset" {...aria(f)} aria-required={undefined}>
            <legend className="sf-label">{labelFor(f)}</legend>
            {f.hint && <p className="sf-hint sf-hint-top">{f.hint}</p>}
            <div className={cards ? "sf-cards" : "sf-chips"}>
              {f.options.map((o, i) => (
                <label key={o} className={`${cards ? "sf-card" : "sf-chip"} ${v[f.name] === o ? "is-on" : ""}`}>
                  <input
                    type="radio"
                    className="sr-only"
                    id={i === 0 ? id(f.name) : undefined}
                    name={id(f.name)}
                    value={o}
                    checked={v[f.name] === o}
                    onChange={() => set(f.name, o)}
                  />
                  {cards && <span className="sf-dot" aria-hidden="true">{v[f.name] === o && <Check size={14} strokeWidth={3} />}</span>}
                  {o}
                </label>
              ))}
            </div>
            {v[f.name] === "Other" && f.options.includes("Other") && (
              <input className="field sf-other" aria-label={`${f.label}: tell us more`} placeholder="Tell us more (optional)" maxLength={200} value={v[f.name + OTHER] ?? ""} onChange={(e) => set(f.name + OTHER, e.target.value)} />
            )}
            {errorFor(f.name)}
          </fieldset>
        );
      }
      case "files":
        return (
          <div key={f.name} className="sf-6">
            <FileDrop files={files[f.name] ?? []} onChange={(l) => void takeFiles(f.name, l)} label={`${f.label} (optional)`} hint={`${f.hint ?? ""} PDF, photo or Word, up to ${f.max} files.`.trim()} maxFiles={f.max} maxBytes={RAW_LIMIT} />
            {busy && <p className="sf-hint" role="status">Preparing your files…</p>}
            {errorFor(f.name)}
          </div>
        );
      case "photos":
        return (
          <div key={f.name} className="sf-6 sf-photos">
            {f.slots.map((s) => (
              <PhotoSlot key={s.name} label={s.label} hint={s.hint} file={files[s.name]?.[0]} error={errors[s.name]} onPick={(x) => void takeFiles(s.name, x ? [x] : [])} />
            ))}
          </div>
        );
      case "check":
        return (
          <div key={f.name} className="sf-6">
            <label className={`sf-check ${v[f.name] ? "is-on" : ""}`}>
              <input id={id(f.name)} type="checkbox" checked={!!v[f.name]} onChange={(e) => set(f.name, e.target.checked ? "Yes" : "")} {...aria(f)} />
              <span>{f.label}{f.required && <span className="sf-req" aria-hidden="true"> *</span>}</span>
            </label>
            {errorFor(f.name)}
          </div>
        );
    }
  };

  /* ------------------------------------------------ screens ------------------------------------------------ */

  if (done) {
    const first = (v["first-name"] ?? v["name"] ?? "").trim().split(" ")[0];
    return (
      <div ref={card} className="sf">
        <div className="sf-done" role="status">
          <CheckCircle2 size={52} strokeWidth={1.5} color="#185649" aria-hidden="true" />
          <h3 ref={title} tabIndex={-1} className="sf-title">Thank you{first ? `, ${first}` : ""}!</h3>
          <p className="sf-intro">{def.thanks.body}</p>
          <dl className="sf-receipt">
            <div><dt>Received</dt><dd>{done.at}</dd></div>
            <div><dt>Reference</dt><dd>{done.ref}</dd></div>
          </dl>
        </div>
        <h4 className="sf-sub">What happens next</h4>
        <ol className="sf-next">
          {def.thanks.next.map((n, i) => (
            <li key={n.title}><span aria-hidden="true">{i + 1}</span><div><strong>{n.title}</strong><p>{n.body}</p></div></li>
          ))}
        </ol>
        <p className="sf-foot">Need us sooner? Call <a href={SITE.phoneHref}>{SITE.phone}</a> and mention your reference.</p>
        <Style />
      </div>
    );
  }

  const review = step >= reviewAt;
  const total = reviewAt + 1;
  const cur = review ? null : def.steps[step];

  return (
    <div ref={card} className="sf">
      <div className="sf-bar">
        {step > 0 && (
          <button type="button" className="sf-back" onClick={() => { setEditing(false); go(step - 1); }} aria-label="Previous step"><ArrowLeft size={20} /></button>
        )}
        <div className="sf-track" role="progressbar" aria-label="Form progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-valuetext={`Step ${step + 1} of ${total}`}>
          <span style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
        <span className="sf-count">{step + 1} of {total}</span>
      </div>

      {resumed && (
        <p className="sf-resumed" role="status">
          <span>Welcome back. We saved your answers on this device{hasFiles ? ", but any files need adding again" : ""}.</span>
          <button type="button" onClick={restart}>Start over</button>
        </p>
      )}

      <form
        name={def.name}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (sending || busy) return;
          if (review) void submit();
          else next();
        }}
      >
        <h3 ref={title} tabIndex={-1} className="sf-title">{cur ? cur.title : "Check your answers"}</h3>
        {cur?.intro && <p className="sf-intro">{cur.intro}</p>}
        <p className="sr-only">
          <label>Leave this field empty<input value={bot} onChange={(e) => setBot(e.target.value)} tabIndex={-1} autoComplete="off" /></label>
        </p>

        {cur ? (
          <div key={step} className="sf-grid">{cur.fields.map(render)}</div>
        ) : (
          <div className="sf-review">
            {def.steps.map((s, i) => {
              const rows = s.fields.flatMap((f): [string, string][] => {
                if (!shown(f.when, v) || f.kind === "note") return [];
                if (f.kind === "files") return files[f.name]?.length ? [[f.label, files[f.name].map((x) => x.name).join(", ")]] : [];
                if (f.kind === "photos") {
                  const n = f.slots.filter((x) => files[x.name]?.length).length;
                  return n ? [[f.label, `${n} added`]] : [];
                }
                const a = answer(f, v);
                return a ? [[f.label, a]] : [];
              });
              return (
                <section key={s.title}>
                  <header>
                    <h4>{s.title}</h4>
                    <button type="button" onClick={() => { setEditing(true); go(i); }} aria-label={`Edit: ${s.title}`}><Pencil size={14} aria-hidden="true" /> Edit</button>
                  </header>
                  {rows.length ? <dl>{rows.map(([k, a]) => <div key={k}><dt>{k}</dt><dd>{a}</dd></div>)}</dl> : <p className="sf-hint">Skipped</p>}
                </section>
              );
            })}
            {def.confirm.map(render)}
          </div>
        )}

        {failed && <p className="sf-failed" role="alert">{failed}</p>}

        <button type="submit" className="virya-btn-primary sf-go" disabled={sending || busy}>
          {sending ? <><Loader2 size={18} className="sf-spin" aria-hidden="true" /> Sending…</> : review ? def.submit : editing ? "Save and review" : "Next →"}
        </button>
        {review && (
          <p className="sf-foot">
            We use your details only to answer this request. See our <Link href="/privacy-policy">Privacy Policy</Link>.
          </p>
        )}
      </form>
      <Style />
    </div>
  );
}

/** One labelled photo: take it with the camera, or pick one already on the device. */
function PhotoSlot({ label, hint, file, error, onPick }: { label: string; hint: string; file?: File; error?: string; onPick: (f: File | null) => void }) {
  const camera = useRef<HTMLInputElement>(null);
  const disk = useRef<HTMLInputElement>(null);
  const change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onPick(f);
    e.target.value = "";
  };
  return (
    <div className={`sf-slot ${file ? "is-on" : ""}`}>
      <input ref={camera} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={change} />
      <input ref={disk} type="file" accept="image/*,.heic,.heif" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={change} />
      <div className="sf-slot-top">
        <span className="sf-slot-icon" aria-hidden="true">{file ? <Check size={18} strokeWidth={2.5} /> : <Camera size={18} />}</span>
        <span className="sf-slot-text"><strong>{label}</strong><span>{file ? `Added · ${formatBytes(file.size)}` : hint}</span></span>
        {file && <button type="button" className="sf-slot-x" onClick={() => onPick(null)} aria-label={`Remove photo: ${label}`}><Trash2 size={17} /></button>}
      </div>
      {!file && (
        <div className="sf-slot-btns">
          <button type="button" className="sf-cam" onClick={() => camera.current?.click()} aria-label={`Take a photo: ${label}`}><Camera size={15} aria-hidden="true" /> Take photo</button>
          <button type="button" onClick={() => disk.current?.click()} aria-label={`Upload a photo: ${label}`}><Upload size={15} aria-hidden="true" /> Upload</button>
        </div>
      )}
      {error && <p className="sf-error">{error}</p>}
    </div>
  );
}

function Style() {
  return (
    <style>{`
      .sf { background: #fff; color: #1f1e1e; border-radius: 24px; padding: clamp(22px, 3.2vw, 40px); border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 30px 80px -40px rgba(15,20,30,0.25); text-align: left; }
      .sf-bar { display: flex; align-items: center; gap: 14px; min-height: 40px; margin-bottom: 18px; }
      .sf-back { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: #f5f1ec; border: 0; color: #1f1e1e; cursor: pointer; flex: none; transition: background .2s; }
      .sf-back:hover { background: #eee8e2; }
      .sf-track { flex: 1; height: 8px; border-radius: 99px; background: #eee8e2; overflow: hidden; }
      .sf-track span { display: block; height: 100%; border-radius: 99px; background: #FF5938; transition: width .45s var(--ease-out); }
      .sf-count { font-size: 14px; color: #6b6463; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .sf-resumed { display: flex; justify-content: space-between; gap: 14px; align-items: center; background: #f5f1ec; border-radius: 12px; padding: 10px 14px; font-size: 14.5px; line-height: 1.45; margin-bottom: 18px; }
      .sf-resumed button, .sf-review header button { background: none; border: 0; color: #c93c1e; cursor: pointer; font-size: 14.5px; font-family: inherit; white-space: nowrap; display: inline-flex; gap: 6px; align-items: center; padding: 6px; }
      .sf-resumed button:hover, .sf-review header button:hover { text-decoration: underline; }
      .sf-title { font-size: clamp(25px, 2.3vw, 32px); font-weight: 400; letter-spacing: -0.02em; line-height: 1.15; outline: none; }
      .sf-intro { font-size: 16px; color: #5a5453; line-height: 1.5; margin-top: 8px; max-width: 56ch; }
      .sf-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 22px 14px; margin-top: 24px; animation: sf-in .4s var(--ease-out); }
      @keyframes sf-in { from { opacity: 0; transform: translateX(14px); } }
      .sf-2 { grid-column: span 2; } .sf-3 { grid-column: span 3; } .sf-6 { grid-column: 1 / -1; }
      .sf-grid > * { min-width: 0; }
      .sf-fieldset { border: 0; padding: 0; margin: 0; }
      .sf-label { display: block; font-size: 15.5px; color: #1f1e1e; margin-bottom: 8px; line-height: 1.35; padding: 0; }
      .sf-req { color: #c93c1e; } .sf-opt { color: #7d706d; font-size: 13.5px; margin-left: 3px; }
      .sf-hint { font-size: 14px; color: #6b6463; margin-top: 6px; line-height: 1.45; } .sf-hint-top { margin: -4px 0 10px; }
      .sf .field { font-size: 16px; min-height: 52px; } .sf select.field { cursor: pointer; } .sf .sf-area { min-height: 110px; resize: vertical; }
      .sf .field[aria-invalid="true"] { border-color: #d6401f; }
      .sf-money { position: relative; display: block; } .sf-money::before { content: "$"; position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #6b6463; z-index: 1; } .sf-money .field { padding-left: 32px; }
      .sf-error { color: #b8330f; font-size: 14px; margin-top: 7px; line-height: 1.4; }
      .sf-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .sf-card { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 12px 16px; border: 1.5px solid rgba(31,30,30,0.12); border-radius: 14px; font-size: 16px; line-height: 1.3; cursor: pointer; transition: border-color .2s, background .2s; position: relative; }
      .sf-chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .sf-chip { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 18px; border: 1.5px solid rgba(31,30,30,0.12); border-radius: 999px; font-size: 15.5px; cursor: pointer; transition: border-color .2s, background .2s, color .2s; position: relative; }
      .sf-card:hover, .sf-chip:hover { border-color: rgba(31,30,30,0.4); }
      .sf-card.is-on { border-color: #FF5938; background: rgba(255,89,56,0.06); } .sf-chip.is-on { border-color: #1f1e1e; background: #1f1e1e; color: #fff; }
      .sf-card:has(:focus-visible), .sf-chip:has(:focus-visible), .sf-check:has(:focus-visible) { outline: 3px solid rgba(255,89,56,0.45); outline-offset: 2px; }
      .sf-dot { width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid rgba(31,30,30,0.3); display: grid; place-items: center; flex: none; color: #fff; } .is-on > .sf-dot { background: #FF5938; border-color: #FF5938; }
      .sf-other { margin-top: 10px; }
      .sf-note { display: flex; gap: 10px; align-items: flex-start; background: #fff1ec; border-radius: 12px; padding: 12px 16px; font-size: 15px; line-height: 1.45; color: #7a2a14; } .sf-note svg { flex: none; margin-top: 2px; }
      .sf-sub { font-size: 18px; font-weight: 400; margin-top: 24px; }
      .sf-photos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .sf-slot { border: 1.5px dashed rgba(31,30,30,0.2); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; } .sf-slot.is-on { border: 1.5px solid rgba(24,86,73,0.45); background: rgba(24,86,73,0.05); }
      .sf-slot-top { display: flex; gap: 12px; align-items: center; } .sf-slot-text { flex: 1; min-width: 0; font-size: 13.5px; color: #6b6463; line-height: 1.35; } .sf-slot-text strong { display: block; font-weight: 400; font-size: 15.5px; color: #1f1e1e; }
      .sf-slot-icon { width: 40px; height: 40px; border-radius: 11px; background: #f5f1ec; display: grid; place-items: center; flex: none; } .is-on .sf-slot-icon { background: #185649; color: #fff; }
      .sf-slot-x { width: 40px; height: 40px; border: 0; background: none; color: #6b6463; cursor: pointer; display: grid; place-items: center; border-radius: 50%; } .sf-slot-x:hover { background: rgba(31,30,30,0.07); }
      .sf-slot-btns { display: flex; gap: 8px; } .sf-slot-btns button { flex: 1; min-height: 44px; border-radius: 999px; border: 1.5px solid rgba(31,30,30,0.16); background: #fff; font-family: inherit; font-size: 14.5px; color: #1f1e1e; cursor: pointer; display: inline-flex; gap: 7px; align-items: center; justify-content: center; transition: border-color .2s; } .sf-slot-btns button:hover { border-color: #1f1e1e; }
      .sf-cam { display: none !important; } @media (pointer: coarse) { .sf-cam { display: inline-flex !important; } }
      .sf-check { display: flex; gap: 12px; align-items: flex-start; border: 1.5px solid rgba(31,30,30,0.12); border-radius: 14px; padding: 14px 16px; font-size: 14.5px; line-height: 1.5; color: #4a4645; cursor: pointer; } .sf-check input { width: 22px; height: 22px; accent-color: #FF5938; flex: none; margin: 0; cursor: pointer; outline: none; } .sf-check.is-on { border-color: #FF5938; }
      .sf-review { display: grid; gap: 14px; margin-top: 22px; animation: sf-in .4s var(--ease-out); }
      .sf-review section { background: #f8f5f2; border-radius: 14px; padding: 12px 18px 14px; } .sf-review header { display: flex; justify-content: space-between; align-items: center; gap: 12px; } .sf-review h4 { font-size: 16.5px; font-weight: 400; }
      .sf-review dl { display: grid; gap: 6px; margin-top: 4px; } .sf-review dl div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 14px; font-size: 15px; line-height: 1.4; } .sf-review dt { color: #6b6463; } .sf-review dd { margin: 0; overflow-wrap: anywhere; }
      .sf-failed { background: #fff1ec; color: #7a2a14; border-radius: 12px; padding: 12px 16px; font-size: 15px; line-height: 1.45; margin-top: 18px; }
      .sf-go { width: 100%; justify-content: center; margin-top: 26px; min-height: 54px; gap: 10px; } .sf-go:disabled { opacity: .65; cursor: default; }
      .sf-spin { animation: sf-spin 1s linear infinite; } @keyframes sf-spin { to { transform: rotate(360deg); } }
      .sf-foot { font-size: 14px; color: #6b6463; margin-top: 16px; text-align: center; line-height: 1.5; } .sf-foot a { color: #c93c1e; text-decoration: underline; text-underline-offset: 3px; }
      .sf-done { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; }
      .sf-receipt { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; max-width: 420px; margin-top: 18px; text-align: left; } .sf-receipt div { background: #f5f1ec; border-radius: 12px; padding: 10px 14px; } .sf-receipt dt { font-size: 13px; color: #6b6463; } .sf-receipt dd { margin: 0; font-size: 16px; }
      .sf-next { display: grid; gap: 16px; margin-top: 16px; } .sf-next li { display: flex; gap: 14px; } .sf-next li > span { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,89,56,0.12); color: #c93c1e; display: grid; place-items: center; flex: none; } .sf-next strong { font-weight: 400; font-size: 16.5px; } .sf-next p { color: #5a5453; font-size: 15px; line-height: 1.5; margin-top: 2px; }
      @media (max-width: 560px) { .sf-cards, .sf-photos { grid-template-columns: 1fr; } .sf-2, .sf-3 { grid-column: 1 / -1; } .sf-review dl div { grid-template-columns: 1fr; gap: 0; } .sf-review dl { gap: 10px; } }
      @media (prefers-reduced-motion: reduce) { .sf-grid, .sf-review { animation: none; } .sf-track span { transition: none; } }
    `}</style>
  );
}
