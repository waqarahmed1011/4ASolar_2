"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, BatteryCharging, Building2, Check, HelpCircle, House, MapPin, Pencil, TriangleAlert, Zap } from "lucide-react";
import { Range } from "@/components/Range";
import { track } from "@/lib/analytics";
import { ROOF_PREFILL_KEY } from "@/lib/hero";
import { submitNetlifyForm } from "@/lib/netlifyForms";
import { utilitiesFor, type Goal, type Kind, type StateCode } from "@/lib/solarEstimate";
import type { RoofData } from "@/app/api/roof-model/route";

const EstimateResult = dynamic(() => import("./EstimateResult").then((m) => m.EstimateResult), { ssr: false });

export interface Place { address: string; street?: string; zip?: string; city: string; state: StateCode; approximate: boolean; lat: number; lng: number; exp: number; sig: string }
export interface Answers { kind: Kind; place: Place | null; goal: Goal | null; bill: number; utility: string }

const STEPS = ["address", "goal", "bill", "utility", "guide"] as const;
type Step = (typeof STEPS)[number] | "building" | "result";
export const SAVED_KEY = "4a-estimate";
const MAX_BILL: Record<Kind, number> = { home: 600, business: 8000 };
const BLANK: Answers = { kind: "home", place: null, goal: null, bill: 150, utility: "" };
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;
const GUIDE = "/resources/know-before-you-go-solar";

export const GOALS: Record<Goal, { title: string; body: string; icon: typeof House }> = {
  solar: { title: "Rooftop solar", body: "Lower your bill with rooftop panels", icon: House },
  "solar-battery": { title: "Solar and battery", body: "Use your own power day and night", icon: Zap },
  battery: { title: "Add a battery", body: "Keep the power on in an outage", icon: BatteryCharging },
  maintenance: { title: "System maintenance", body: "Service or repair your existing system", icon: TriangleAlert },
};

const WHY = {
  bill: {
    title: "Monthly electric bill",
    intro: "Your bill tells us how much electricity you use, which sets the size of your system.",
    points: ["Estimate how much electricity you use", "Recommend a system that fits", "Show what you could save"],
  },
  utility: {
    title: "Utility provider",
    intro: "Each utility has its own rates, credits for extra solar power, and rebates.",
    points: ["Check which rebates could apply", "Use the right Illinois Shines price group", "Know who approves your connection"],
  },
};

/** The same signed link opens Google's 3D photo of the address. */
export const photoUrl = (p: Place) => `/api/tiles3d/root.json?lat=${p.lat}&lng=${p.lng}&exp=${p.exp}&sig=${p.sig}`;
export const mapUrl = (p: Place) => `/api/roof-map?lat=${p.lat}&lng=${p.lng}&exp=${p.exp}&sig=${p.sig}`;

function Satellite({ place }: { place: Place }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return (
    <div className="sc-map">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={mapUrl(place)} alt={`Satellite view of ${place.address}`} onError={() => setBad(true)} />
      {!place.approximate && <MapPin className="sc-pin" size={44} fill="#FF5938" stroke="#fff" strokeWidth={1.5} aria-hidden="true" />}
    </div>
  );
}

function Why({ topic }: { topic: keyof typeof WHY }) {
  const ref = useRef<HTMLDialogElement>(null);
  const w = WHY[topic];
  const id = useId();
  return (
    <>
      <button type="button" className="sc-why" onClick={() => ref.current?.showModal()}><HelpCircle size={17} aria-hidden="true" /> Why this matters</button>
      <dialog ref={ref} className="sc-dialog" aria-labelledby={id} onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div>
          <h3 id={id}>{w.title}</h3>
          <p>{w.intro}</p>
          <p className="sc-dialog-k">It helps us:</p>
          <ul>{w.points.map((p) => <li key={p}><Check size={18} aria-hidden="true" /> {p}</li>)}</ul>
          <button type="button" className="btn-black" onClick={() => ref.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}

interface Suggestion { id: string; main: string; rest: string }
type Fields = { street: string; city: string; state: StateCode; zip: string };
const STATES: StateCode[] = ["IL", "WI", "IN", "MI"];

/** One-line address back into its parts, for estimates saved before the parts were kept. */
const partsOf = (p: Place | null): Fields => {
  const bits = p?.address.split(",").map((x) => x.trim()) ?? [];
  return { street: p?.street ?? bits[0] ?? "", city: p?.city ?? "", state: p?.state ?? "IL", zip: p?.zip ?? p?.address.match(/\b(\d{5})(?:-\d{4})?\D*$/)?.[1] ?? "" };
};

function AddressStep({ initial, kind, onKind, onFound }: { initial: Place | null; kind: Kind; onKind: (k: Kind) => void; onFound: (p: Place) => void }) {
  const [f, setF] = useState<Fields>(() => partsOf(initial));
  const [found, setFound] = useState<Place | null>(null);
  const [list, setList] = useState<Suggestion[]>([]);
  const [at, setAt] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ on: keyof Fields | ""; text: string } | null>(null);
  const session = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(0);
  const form = useRef<HTMLFormElement>(null);

  // Address typed into the homepage banner arrives via sessionStorage, never the URL.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = sessionStorage.getItem(ROOF_PREFILL_KEY);
        if (!raw) return;
        sessionStorage.removeItem(ROOF_PREFILL_KEY);
        const p = JSON.parse(raw) as { street?: string; zip?: string };
        setF((x) => ({ ...x, street: p.street ?? "", zip: (p.zip ?? "").replace(/\D/g, "").slice(0, 5) }));
      } catch {
        /* ignore */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const set = (patch: Partial<Fields>) => {
    setF((x) => ({ ...x, ...patch }));
    setFound(null);
    setErr(null);
  };
  const stopSuggesting = () => {
    latest.current++;
    if (timer.current) clearTimeout(timer.current);
    setList([]);
    setAt(-1);
  };
  const typeStreet = (v: string) => {
    set({ street: v });
    stopSuggesting();
    const run = latest.current;
    if (v.trim().length < 4) return;
    timer.current = setTimeout(async () => {
      session.current ||= crypto.randomUUID();
      const q = [v, f.city, f.zip].filter(Boolean).join(", ");
      const r = await fetch("/api/address-suggest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, session: session.current }) }).catch(() => null);
      const j = r?.ok ? ((await r.json()) as { suggestions: Suggestion[] }) : null;
      if (run === latest.current) setList(j?.suggestions ?? []);
    }, 260);
  };

  const locate = async (body: object): Promise<Place | null> => {
    setErr(null);
    setBusy(true);
    try {
      const r = await fetch("/api/locate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, session: session.current }) });
      const j = await r.json();
      if (r.ok) return j as Place;
      setErr({ on: "", text: j.error ?? "Something went wrong. Please try again." });
    } catch {
      setErr({ on: "", text: "We couldn't reach our address lookup. Please check your connection and try again." });
    } finally {
      setBusy(false);
      session.current = "";
    }
    return null;
  };
  /** Picking a suggestion fills in every field, so the visitor can check them before going on. */
  const choose = async (s: Suggestion) => {
    stopSuggesting();
    const [city = "", state = ""] = s.rest.split(",").map((x) => x.trim());
    setF((x) => ({ ...x, street: s.main, city, state: STATES.find((c) => state.startsWith(c)) ?? x.state }));
    const p = await locate({ address: `${s.main}, ${s.rest}`, placeId: s.id });
    if (!p) return;
    setF((x) => ({ street: s.main, city: p.city || city, state: p.state, zip: p.zip ?? x.zip }));
    setFound(p);
    form.current?.querySelector<HTMLButtonElement>("button[type=submit]")?.focus();
  };
  const submit = async () => {
    stopSuggesting();
    const fail = (on: keyof Fields, text: string) => {
      setErr({ on, text });
      form.current?.querySelector<HTMLElement>(`#sc-${on}`)?.focus();
    };
    if (!/\d/.test(f.street) || f.street.trim().length < 4) return fail("street", "Please enter your street address, including the house number.");
    if (!f.city.trim()) return fail("city", "Please enter your city.");
    if (f.zip.length !== 5) return fail("zip", "Please enter your 5-digit ZIP code.");
    const p = found ?? (await locate(f));
    if (p) onFound(p);
  };
  const bad = (k: keyof Fields) => ({ "aria-invalid": err?.on === k, "aria-describedby": err?.on === k ? "sc-err" : undefined });

  return (
    <form ref={form} onSubmit={(e) => { e.preventDefault(); if (at >= 0 && list[at]) void choose(list[at]); else void submit(); }} noValidate>
      <h2 className="sc-q">Where would you like to install solar?</h2>
      <div className="sc-kind" role="radiogroup" aria-label="What kind of building is it?">
        {([["home", "Home", House], ["business", "Business or non-profit", Building2]] as const).map(([k, label, Icon]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => onKind(k)}><Icon size={20} strokeWidth={1.7} aria-hidden="true" /> {label}</button>
        ))}
      </div>
      <div className="sc-address">
        <div className="sc-combo">
          <label className="sc-label" htmlFor="sc-street">Street address</label>
          <input
            id="sc-street"
            className="field"
            autoComplete="address-line1"
            role="combobox"
            aria-expanded={list.length > 0}
            aria-controls="sc-list"
            aria-activedescendant={at >= 0 ? `sc-opt-${at}` : undefined}
            aria-autocomplete="list"
            {...bad("street")}
            value={f.street}
            onChange={(e) => typeStreet(e.target.value)}
            onBlur={stopSuggesting}
            onKeyDown={(e) => {
              if (e.key === "Escape") stopSuggesting();
              if (!list.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
              e.preventDefault();
              setAt((n) => (n + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length);
            }}
          />
          {list.length > 0 && (
            <ul id="sc-list" role="listbox" className="sc-list">
              {list.map((s, n) => (
                <li key={s.id} id={`sc-opt-${n}`} role="option" aria-selected={n === at} className={n === at ? "is-on" : ""} onPointerDown={(e) => { e.preventDefault(); void choose(s); }}>
                  <strong>{s.main}</strong> {s.rest.replace(/, USA$/, "")}
                </li>
              ))}
              <li className="sc-google" aria-hidden="true">Google Maps</li>
            </ul>
          )}
        </div>
        <div className="sc-city">
          <label className="sc-label" htmlFor="sc-city">City</label>
          <input id="sc-city" className="field" autoComplete="address-level2" {...bad("city")} value={f.city} onChange={(e) => set({ city: e.target.value })} />
        </div>
        <div>
          <label className="sc-label" htmlFor="sc-state">State</label>
          <select id="sc-state" className="field" autoComplete="address-level1" value={f.state} onChange={(e) => set({ state: e.target.value as StateCode })}>
            {STATES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="sc-label" htmlFor="sc-zip">ZIP code</label>
          <input id="sc-zip" className="field" inputMode="numeric" autoComplete="postal-code" {...bad("zip")} value={f.zip} onChange={(e) => set({ zip: e.target.value.replace(/\D/g, "").slice(0, 5) })} />
        </div>
      </div>
      {err && <p id="sc-err" className="sc-error" role="alert">{err.text}</p>}
      <button type="submit" className="virya-btn-primary sc-wide" disabled={busy}>{busy ? "Finding your roof…" : "Check my roof →"}</button>
      <p className="sc-fine">We use your address only to look up your roof and sunlight. It isn&apos;t sent to us unless you ask to be contacted.</p>
    </form>
  );
}

function GuideStep({ onDone }: { onDone: () => void }) {
  const [asking, setAsking] = useState(false);
  const [email, setEmail] = useState("");
  const [bot, setBot] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "bad" | "ready">("idle");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState("bad");
    setState("busy");
    const d = new FormData();
    d.set("email", email.trim());
    d.set("guide", "Know Before You Go Solar");
    d.set("subject", "Solar guide request");
    // The guide is on our site, so a failed save should never keep the visitor from reading it.
    if (!bot) await submitNetlifyForm("guide-request", d).catch(() => false);
    setState("ready");
  };
  if (state === "ready")
    return (
      <>
        <h2 className="sc-q">Your guide is ready</h2>
        <p className="sc-sub">It opens in a new tab, so your estimate stays here.</p>
        <div className="sc-row">
          <a className="virya-btn-primary" href={GUIDE} target="_blank" rel="noopener">Open the guide</a>
          <button type="button" className="btn-black" onClick={onDone}>See my estimate</button>
        </div>
      </>
    );
  return (
    <>
      <h2 className="sc-q">Know before you go solar</h2>
      <p className="sc-sub">Would you like our free guide, &ldquo;9 things to know before you go solar in Illinois&rdquo;?</p>
      {asking ? (
        <form onSubmit={send} noValidate>
          <label className="sc-label" htmlFor="sc-email">Email</label>
          <input id="sc-email" className="field" type="email" autoComplete="email" autoFocus value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} aria-invalid={state === "bad"} aria-describedby={state === "bad" ? "sc-email-err" : undefined} />
          <p className="sr-only" aria-hidden="true"><label>Leave empty <input value={bot} onChange={(e) => setBot(e.target.value)} tabIndex={-1} autoComplete="off" /></label></p>
          {state === "bad" && <p id="sc-email-err" className="sc-error" role="alert">Please enter a valid email address.</p>}
          <div className="sc-row">
            <button type="submit" className="virya-btn-primary" disabled={state === "busy"}>{state === "busy" ? "Getting it…" : "Get the guide"}</button>
            <button type="button" className="btn-black" onClick={onDone}>Skip</button>
          </div>
          <p className="sc-fine">By sharing your email you agree that 4A Solar may contact you about your solar estimate. You can opt out any time. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
        </form>
      ) : (
        <div className="sc-opts">
          <button type="button" className="sc-opt" onClick={() => setAsking(true)}>Yes, send me the guide <ArrowRight size={20} aria-hidden="true" /></button>
          <button type="button" className="sc-opt" onClick={onDone}>No, thanks <ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      )}
    </>
  );
}

function Building({ answers, load, onDone, onBack }: { answers: Answers; load: () => Promise<RoofData>; onDone: (r: RoofData) => void; onBack: () => void }) {
  const steps = [
    ["Looking for your roof in satellite data", answers.place?.address ?? ""],
    ["Checking roof planes, pitch and shading", ""],
    ["Adding up a year of sunlight", "from weather data for your area"],
    [answers.goal === "battery" ? "Sizing your battery" : "Placing panels where they make the most", ""],
    ["Turning your bill into energy use", `at average ${{ IL: "Illinois", WI: "Wisconsin", IN: "Indiana", MI: "Michigan" }[answers.place?.state ?? "IL"]} rates`],
  ];
  const [at, setAt] = useState(0);
  const [err, setErr] = useState("");
  const [run, setRun] = useState(0);
  const count = steps.length;

  useEffect(() => {
    let live = true;
    void import("./EstimateResult");
    const ticks = Array.from({ length: count - 1 }, (_, n) => setTimeout(() => live && setAt(n + 1), 750 * (n + 1)));
    const shown = new Promise((r) => setTimeout(r, 750 * count));
    Promise.all([load(), shown])
      .then(([r]) => {
        if (!live) return;
        setAt(count);
        setTimeout(() => live && onDone(r), 450);
      })
      .catch((e: unknown) => live && setErr(e instanceof Error && e.message ? e.message : "Something went wrong. Please try again."));
    return () => {
      live = false;
      ticks.forEach(clearTimeout);
    };
  }, [load, onDone, count, run]);

  if (err)
    return (
      <div role="alert">
        <h2 className="sc-q">We couldn&apos;t finish your estimate</h2>
        <p className="sc-sub">{err}</p>
        <div className="sc-row">
          <button type="button" className="virya-btn-primary" onClick={() => { setErr(""); setAt(0); setRun(run + 1); }}>Try again</button>
          <button type="button" className="btn-black" onClick={onBack}>Change my answers</button>
        </div>
      </div>
    );
  return (
    <div aria-live="polite">
      <h2 className="sc-q">Building your estimate</h2>
      <ol className="sc-build">
        {steps.map(([t, sub], n) => (
          <li key={t} className={n < at ? "is-done" : n === at ? "is-now" : ""}>
            <span className="sc-dot" aria-hidden="true">{n < at && <Check size={15} strokeWidth={3} />}</span>
            <span>{t}{sub && <small>{sub}</small>}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function SolarCalculator() {
  const [step, setStep] = useState<Step>("address");
  const [answers, setAnswers] = useState<Answers>(BLANK);
  const [reached, setReached] = useState(0);
  const [roof, setRoof] = useState<RoofData | null>(null);
  const [roofFor, setRoofFor] = useState("");
  const [saved, setSaved] = useState<Answers | null>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const s = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null") as { at: number; answers: Answers } | null;
        if (s && Date.now() - s.at < KEEP_MS && s.answers.place?.address) setSaved({ ...BLANK, ...s.answers });
        else if (s) localStorage.removeItem(SAVED_KEY);
      } catch {
        /* ignore */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const go = useCallback((s: Step) => {
    setStep(s);
    const n = (STEPS as readonly string[]).indexOf(s);
    setReached((r) => Math.max(r, n < 0 ? STEPS.length : n));
    requestAnimationFrame(() => {
      const el = top.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    });
  }, []);

  /** Next unanswered question, or straight back to the estimate when one was only being edited. */
  const after = (from: (typeof STEPS)[number]) => {
    track("estimate_step", { step: from });
    go(reached >= STEPS.length ? "building" : STEPS[STEPS.indexOf(from) + 1] ?? "building");
  };
  const set = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }));

  const { place } = answers;
  const load = useCallback(async () => {
    if (!place) throw new Error("Please enter your address again.");
    if (roof && roofFor === place.address) return roof;
    const r = await fetch("/api/roof-model", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: place.lat, lng: place.lng, exp: place.exp, sig: place.sig }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    return j as RoofData;
  }, [place, roof, roofFor]);
  const done = useCallback(
    (r: RoofData) => {
      setRoof(r);
      setRoofFor(place?.address ?? "");
      track("roof_check_result", { source: r.model ? "google-solar" : "nrel-pvwatts" });
      go("result");
    },
    [go, place],
  );

  const restart = () => {
    setAnswers(BLANK);
    setReached(0);
    setRoof(null);
    setStep("address");
  };
  const reopen = async () => {
    if (!saved?.place) return;
    // Saved map links expire, so look the address up again.
    const r = await fetch("/api/locate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address: saved.place.address }) }).catch(() => null);
    const p = r?.ok ? ((await r.json()) as Place) : null;
    setAnswers({ ...saved, place: p ?? saved.place });
    setSaved(null);
    go("building");
  };

  const rows = [
    { step: "utility" as const, label: "Utility provider", value: answers.utility },
    { step: "bill" as const, label: "Monthly bill", value: reached > 2 ? `$${answers.bill}/mo` : "" },
    { step: "goal" as const, label: "Goal", value: answers.goal ? GOALS[answers.goal].title : "" },
    { step: "address" as const, label: "Address", value: place?.address ?? "" },
  ];
  const index = (STEPS as readonly string[]).indexOf(step);

  if (step === "result" && roof && place)
    return (
      <div ref={top} tabIndex={-1} className="sc-top">
        <EstimateResult key={`${answers.kind}|${place.address}|${answers.goal}|${answers.bill}|${answers.utility}`} answers={answers} place={place} roof={roof} onEdit={go} onRestart={restart} />
      </div>
    );

  return (
    <div ref={top} tabIndex={-1} className="sc sc-top">
      {step !== "building" && (
        <div className="sc-progress" role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={index + 1}><span style={{ width: `${((index + 1) / (STEPS.length + 1)) * 100}%` }} /></div>
      )}
      {step === "address" && saved && (
        <div className="sc-saved">
          <span>Pick up your saved estimate for {saved.place?.address.split(",")[0]}?</span>
          <span><button type="button" onClick={reopen}>Open it</button><button type="button" onClick={() => { localStorage.removeItem(SAVED_KEY); setSaved(null); }}>Delete</button></span>
        </div>
      )}
      <div className="sc-card" key={step}>
        {step === "address" && <AddressStep initial={place} kind={answers.kind} onKind={(kind) => set({ kind, bill: kind === answers.kind ? answers.bill : kind === "home" ? 150 : 1000 })} onFound={(p) => { set({ place: p, utility: p.state === (place?.state ?? p.state) ? answers.utility : "" }); after("address"); }} />}

        {step === "goal" && place && (
          <>
            <h2 className="sc-q">Where would you like to begin?</h2>
            <Satellite place={place} />
            {place.approximate && <p className="sc-fine">We matched your street and ZIP, not the exact house. We&apos;ll confirm your roof with you.</p>}
            <div className="sc-opts">
              {(Object.keys(GOALS) as Goal[]).map((g) => {
                const { title, body, icon: Icon } = GOALS[g];
                const inner = <><Icon size={28} strokeWidth={1.6} aria-hidden="true" /><span>{title}<small>{body}</small></span><ArrowRight size={20} aria-hidden="true" /></>;
                return g === "maintenance" ? (
                  <Link key={g} href="/service-request" className="sc-opt">{inner}</Link>
                ) : (
                  <button key={g} type="button" className={`sc-opt ${answers.goal === g ? "is-on" : ""}`} onClick={() => { set({ goal: g }); after("goal"); }}>{inner}</button>
                );
              })}
            </div>
          </>
        )}

        {step === "bill" && (
          <form onSubmit={(e) => { e.preventDefault(); after("bill"); }}>
            <h2 className="sc-q"><label htmlFor="sc-bill">What&apos;s your average monthly electric bill?</label></h2>
            <p className="sc-sub">Drag the slider to your average amount.</p>
            <p className="sc-amount">${answers.bill.toLocaleString()}{answers.bill === MAX_BILL[answers.kind] && "+"}<small>per month</small></p>
            <Range id="sc-bill" min={answers.kind === "home" ? 40 : 100} max={MAX_BILL[answers.kind]} step={answers.kind === "home" ? 10 : 50} value={answers.bill} aria-valuetext={`$${answers.bill} per month`} onChange={(e) => set({ bill: Number(e.target.value) })} />
            <button type="submit" className="virya-btn-primary sc-wide">Continue</button>
            <Why topic="bill" />
          </form>
        )}

        {step === "utility" && place && (
          <>
            <h2 className="sc-q">Who is your utility provider{place.city ? ` in ${place.city}` : ""}?</h2>
            <div className="sc-opts">
              {utilitiesFor(place.state).map((u) => (
                <button key={u} type="button" className={`sc-opt ${answers.utility === u ? "is-on" : ""}`} onClick={() => { set({ utility: u }); after("utility"); }}>{u}<ArrowRight size={20} aria-hidden="true" /></button>
              ))}
            </div>
            <Why topic="utility" />
          </>
        )}

        {step === "guide" && <GuideStep onDone={() => { track("estimate_step", { step: "guide" }); go("building"); }} />}
        {step === "building" && <Building answers={answers} load={load} onDone={done} onBack={() => go("address")} />}
      </div>

      {step !== "building" && (
        <ul className="sc-rows">
          {rows.filter((r) => r.value && r.step !== step).map((r) => (
            <li key={r.step}><button type="button" onClick={() => go(r.step)} aria-label={`Change ${r.label.toLowerCase()}: ${r.value}`}><span>{r.label}</span><span>{r.value}</span><Pencil size={16} aria-hidden="true" /></button></li>
          ))}
        </ul>
      )}

      <style>{`
        .sc-top { scroll-margin-top: 110px; outline: none; }
        .sc { max-width: 760px; margin: 0 auto; }
        .sc-progress { height: 6px; border-radius: 6px; background: rgba(31,30,30,0.1); overflow: hidden; margin-bottom: 18px; } .sc-progress span { display: block; height: 100%; background: #FF5938; border-radius: 6px; transition: width .5s var(--ease-out); }
        .sc-card { background: #fff; border-radius: 24px; padding: clamp(24px, 4.4vw, 48px); border: 1px solid rgba(31,30,30,0.08); box-shadow: 0 24px 60px -34px rgba(15,20,30,0.3); animation: scIn .45s var(--ease-out); }
        @keyframes scIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .sc-q { font-size: clamp(27px, 3.5vw, 40px); font-weight: 400; letter-spacing: -0.02em; line-height: 1.14; color: #1f1e1e; }
        .sc-sub { margin-top: 10px; font-size: 17px; color: #5a5453; line-height: 1.5; }
        .sc-kind { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; } .sc-kind button { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 52px; padding: 8px 12px; border-radius: 14px; border: 1px solid rgba(31,30,30,0.18); background: #fff; font: inherit; font-size: 16.5px; line-height: 1.2; color: #1f1e1e; cursor: pointer; transition: border-color .2s, background .2s; } .sc-kind button svg { flex-shrink: 0; } .sc-kind button:hover { border-color: #1f1e1e; } .sc-kind button[aria-checked="true"] { border-color: #FF5938; background: #fff3ef; box-shadow: inset 0 0 0 1px #FF5938; }
        .sc-address { display: grid; grid-template-columns: 1.6fr 0.8fr 1fr; gap: 0 14px; margin-top: 4px; } .sc-address > div { min-width: 0; } .sc-address .sc-label { margin-top: 18px; } .sc-address [aria-invalid="true"] { border-color: #b93412; }
        .sc-combo { position: relative; grid-column: 1 / -1; }
        .sc-list { position: absolute; z-index: 20; left: 0; right: 0; top: calc(100% + 8px); background: #fff; border-radius: 18px; padding: 8px; box-shadow: 0 24px 60px -12px rgba(15,20,30,0.3), 0 0 0 1px rgba(31,30,30,0.07); }
        .sc-list li { padding: 12px 14px; border-radius: 12px; font-size: 16px; cursor: pointer; color: #5a5453; } .sc-list li strong { font-weight: 600; color: #1f1e1e; } .sc-list li.is-on, .sc-list li[role="option"]:hover { background: #f5f1ec; }
        .sc-list .sc-google { padding: 6px 14px; font-size: 13px; text-align: right; cursor: default; }
        .sc-error { color: #b93412; font-size: 16px; margin-top: 12px; }
        .sc-fine { font-size: 14px; color: #6b6361; line-height: 1.5; margin-top: 14px; } .sc-fine a { text-decoration: underline; text-underline-offset: 3px; }
        .sc-map { position: relative; border-radius: 18px; overflow: hidden; margin-top: 22px; aspect-ratio: 2 / 1; background: #d8d3cc; } .sc-map img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .sc-pin { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -92%); filter: drop-shadow(0 3px 4px rgba(0,0,0,0.4)); }
        .sc-opts { display: grid; gap: 10px; margin-top: 22px; }
        .sc-opt { display: flex; align-items: center; gap: 18px; width: 100%; min-height: 60px; text-align: left; padding: 15px 20px; border-radius: 16px; border: 1px solid rgba(31,30,30,0.16); background: #fff; font: inherit; font-size: 18px; color: #1f1e1e; text-decoration: none; cursor: pointer; transition: border-color .2s, background .2s; } .sc-opt > span { flex: 1; } .sc-opt > svg { flex-shrink: 0; } .sc-opt > svg:last-child { margin-left: auto; transition: transform .25s var(--ease-out); }
        .sc-opt small { display: block; font-size: 15.5px; color: #6b6361; margin-top: 2px; } .sc-opt:hover, .sc-opt.is-on { border-color: #FF5938; background: #fff8f6; } .sc-opt:hover > svg:last-child { transform: translateX(4px); }
        .sc-amount { text-align: center; font-size: clamp(56px, 8vw, 84px); letter-spacing: -0.03em; line-height: 1; margin: 34px 0 22px; color: #1f1e1e; font-variant-numeric: tabular-nums; } .sc-amount small { display: block; font-size: 16px; letter-spacing: 0; color: #6b6361; margin-top: 10px; }
        .sc-wide { width: 100%; justify-content: center; margin-top: 30px; }
        .sc-why { display: inline-flex; align-items: center; gap: 8px; margin-top: 18px; background: none; border: 0; padding: 6px 0; font: inherit; font-size: 16px; color: #5a5453; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
        .sc-dialog { margin: auto; border: 0; padding: 0; border-radius: 24px; max-width: min(460px, calc(100vw - 40px)); } .sc-dialog::backdrop { background: rgba(20,20,22,0.6); } .sc-dialog > div { padding: 34px; font-size: 17px; line-height: 1.5; color: #4a4645; }
        .sc-dialog h3 { font-size: 27px; font-weight: 400; color: #1f1e1e; margin-bottom: 10px; } .sc-dialog-k { margin-top: 18px; color: #1f1e1e; } .sc-dialog ul { margin: 10px 0 26px; display: grid; gap: 10px; } .sc-dialog li { display: flex; gap: 10px; align-items: flex-start; } .sc-dialog li svg { color: #FF5938; flex-shrink: 0; margin-top: 3px; }
        .sc-label { display: block; margin: 22px 0 8px; font-size: 16px; color: #1f1e1e; }
        .sc-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 22px; }
        .sc-build { margin-top: 26px; } .sc-build li { display: flex; gap: 16px; padding: 16px 0; border-top: 1px solid rgba(31,30,30,0.09); font-size: 18px; color: #857a78; transition: color .3s; } .sc-build li.is-done, .sc-build li.is-now { color: #1f1e1e; } .sc-build small { display: block; font-size: 15px; color: #6b6361; margin-top: 2px; }
        .sc-dot { width: 24px; height: 24px; border-radius: 50%; border: 2px solid rgba(31,30,30,0.18); flex-shrink: 0; display: grid; place-items: center; margin-top: 1px; } .is-done .sc-dot { background: #185649; border-color: #185649; color: #fff; } .is-now .sc-dot { border-color: rgba(255,89,56,0.25); border-top-color: #FF5938; animation: scSpin .8s linear infinite; } @keyframes scSpin { to { transform: rotate(360deg); } }
        .sc-rows { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin-top: 12px; } .sc-rows button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 54px; padding: 12px 20px; border-radius: 16px; border: 1px solid rgba(31,30,30,0.1); background: rgba(255,255,255,0.6); font: inherit; font-size: 16px; color: #1f1e1e; cursor: pointer; transition: background .2s; } .sc-rows button:hover { background: #fff; }
        .sc-rows span:first-child { color: #5a5453; flex-shrink: 0; } .sc-rows span:nth-child(2) { margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .sc-rows svg { flex-shrink: 0; color: #c93c1e; }
        .sc-saved { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; background: #1f1e1e; color: #fff; border-radius: 18px; padding: 14px 20px; margin-bottom: 12px; font-size: 16px; } .sc-saved button { background: none; border: 0; color: #fff; font: inherit; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; padding: 6px 8px; }
        @media (max-width: 640px) { .sc-address { grid-template-columns: 1fr 1.3fr; } .sc-city { grid-column: 1 / -1; } .sc-opt { gap: 14px; padding: 14px 16px; } .sc-map { aspect-ratio: 3 / 2; } }
        @media (prefers-reduced-motion: reduce) { .sc-card { animation: none; } .is-now .sc-dot { animation-duration: 3s; } }
      `}</style>
    </div>
  );
}
