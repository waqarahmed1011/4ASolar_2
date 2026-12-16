"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUp, Maximize2, Minimize2, RotateCcw, Square, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { track } from "@/lib/analytics";
import { SITE } from "@/lib/site";

interface Msg { role: "user" | "assistant"; content: string; vote?: "up" | "down"; failed?: boolean }

const SAVED = "4a-chat";
const STARTERS = [
  "Do I need a battery?",
  "What size system do I need?",
  "What incentives are in my state?",
  "What are my payment options?",
  "How long do solar panels last?",
  "My system isn't working",
];

/* ---- Small, safe Markdown: bold, lists, and links to this site, our phone or our email ---- */

function inline(text: string, go: () => void): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\b773-502-1529\b)/g).map((part, n) => {
    if (part === SITE.phone) return <a key={n} href={SITE.phoneHref}>{part}</a>;
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) return <strong key={n}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (!link) return <Fragment key={n}>{part}</Fragment>;
    const href = link[2].replace(/^https?:\/\/(www\.)?4asolar\.com(?=\/|$)/, "") || "/";
    if (/^\/(?!\/)[\w/#-]*$/.test(href)) return <Link key={n} href={href} onClick={go}>{link[1]}</Link>;
    if (href === SITE.phoneHref || /^tel:[+\d-]*7735021529$|^tel:773-502-1529$/.test(href)) return <a key={n} href={SITE.phoneHref}>{link[1]}</a>;
    if (href === SITE.emailHref) return <a key={n} href={SITE.emailHref}>{link[1]}</a>;
    return <Fragment key={n}>{link[1]}</Fragment>;
  });
}

function Answer({ text, go }: { text: string; go: () => void }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      blocks.push({ list: false, lines: [] });
      continue;
    }
    const item = /^(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    const last = blocks[blocks.length - 1];
    const content = (item ? item[1] : line).replace(/^#+\s*/, "");
    if (last && last.list === Boolean(item) && last.lines.length) last.lines.push(content);
    else blocks.push({ list: Boolean(item), lines: [content] });
  }
  return (
    <>
      {blocks.filter((b) => b.lines.length).map((b, n) =>
        b.list ? <ul key={n}>{b.lines.map((l, i) => <li key={i}>{inline(l, go)}</li>)}</ul> : <p key={n}>{b.lines.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{inline(l, go)}</Fragment>)}</p>,
      )}
    </>
  );
}

export function ChatPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Msg[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(SAVED) ?? "[]") as Msg[];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [big, setBig] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const follow = useRef(true);

  useEffect(() => {
    // On touch screens, opening the keyboard straight away would hide the suggestions.
    if (window.matchMedia("(pointer: fine)").matches) box.current?.focus();
    else root.current?.focus();
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
    if (busy) return;
    try {
      if (messages.length) sessionStorage.setItem(SAVED, JSON.stringify(messages.slice(-30)));
      else sessionStorage.removeItem(SAVED);
    } catch {
      /* storage blocked */
    }
  }, [messages, busy]);

  const close = () => {
    onClose();
    // The launcher is hidden on phones while the chat is open, so wait for it to come back.
    setTimeout(() => document.getElementById("cw-launch")?.focus(), 50);
  };
  // Phones show the chat full screen, so following a link should reveal the page.
  const go = () => {
    if (window.innerWidth <= 560) onClose();
  };

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    const history: Msg[] = [...messages.filter((m) => !m.failed), { role: "user", content: q }];
    const show = (m: Msg) => setMessages([...history, m]);
    follow.current = true;
    setMessages([...history, { role: "assistant", content: "" }]);
    setText("");
    setBusy(true);
    const ctl = new AbortController();
    request.current = ctl;
    let got = "";
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10).map(({ role, content }) => ({ role, content })) }),
        signal: ctl.signal,
      });
      if (!r.ok || !r.body) {
        const j = (await r.json().catch(() => null)) as { error?: string } | null;
        show({ role: "assistant", content: j?.error ?? `Something went wrong. Please try again, or call ${SITE.phone}.`, failed: true });
        return;
      }
      track("chat_question", { mode: r.headers.get("X-Chat-Mode") ?? "" });
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        got += dec.decode(value, { stream: true });
        show({ role: "assistant", content: got });
      }
    } catch {
      if (ctl.signal.aborted) {
        if (request.current === ctl) setMessages(got ? [...history, { role: "assistant", content: got }] : history.slice(0, -1));
      } else show({ role: "assistant", content: `I couldn't connect. Check your internet and try again, or call ${SITE.phone}.`, failed: true });
    } finally {
      if (request.current === ctl) {
        request.current = null;
        setBusy(false);
      }
    }
  };

  const restart = () => {
    const r = request.current;
    request.current = null;
    r?.abort();
    setBusy(false);
    setMessages([]);
    setText("");
    box.current?.focus();
  };
  const vote = (n: number, v: "up" | "down") => {
    if (messages[n].vote === v) return;
    track("chat_feedback", { vote: v });
    setMessages(messages.map((m, i) => (i === n ? { ...m, vote: v } : m)));
  };

  return (
    <div ref={root} tabIndex={-1} className={`cp ${big ? "is-big" : ""}`} role="dialog" aria-label="Chat with the 4A Solar assistant" data-lenis-prevent="" onKeyDown={(e) => e.key === "Escape" && close()}>
      <header className="cp-head">
        <div><strong>Ask 4A Solar</strong><span>AI assistant</span></div>
        <button type="button" className="cp-size" aria-label={big ? "Make chat smaller" : "Make chat bigger"} onClick={() => setBig(!big)}>{big ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
        <button type="button" aria-label="Start over" disabled={!messages.length} onClick={restart}><RotateCcw size={18} /></button>
        <button type="button" aria-label="Close chat" onClick={close}><X size={20} /></button>
      </header>

      <div ref={log} className="cp-log" onScroll={(e) => { const t = e.currentTarget; follow.current = t.scrollHeight - t.scrollTop - t.clientHeight < 60; }}>
        <div className="cp-a"><p>Hi! Ask me about solar, batteries, incentives or our services.</p></div>
        {!messages.length && (
          <div className="cp-starts">{STARTERS.map((s) => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}</div>
        )}
        {messages.map((m, n) => {
          const writing = busy && n === messages.length - 1;
          if (m.role === "user") return <div key={n} className="cp-u"><span className="sr-only">You: </span>{m.content}</div>;
          return (
            <Fragment key={n}>
              <div className={`cp-a ${m.failed ? "is-bad" : ""}`}>
                {m.content ? <Answer text={m.content} go={go} /> : <span className="cp-dots" aria-label="Writing an answer"><i /><i /><i /></span>}
              </div>
              {!writing && !m.failed && (
                <div className="cp-vote" role="group" aria-label="Was this helpful?">
                  <button type="button" aria-label="Helpful" aria-pressed={m.vote === "up"} onClick={() => vote(n, "up")}><ThumbsUp size={15} /></button>
                  <button type="button" aria-label="Not helpful" aria-pressed={m.vote === "down"} onClick={() => vote(n, "down")}><ThumbsDown size={15} /></button>
                  {m.vote && <span role="status">{m.vote === "up" ? "Thanks!" : <>Sorry about that. <a href={SITE.phoneHref}>Call us</a> for help.</>}</span>}
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
      <div className="sr-only" aria-live="polite">{!busy && messages.at(-1)?.role === "assistant" ? messages.at(-1)?.content.replace(/\[([^\]]+)\]\([^)]+\)|\*\*/g, "$1") : ""}</div>

      <form className="cp-form" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
        <textarea ref={box} rows={1} maxLength={600} aria-label="Your question" placeholder="Type your question" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(text); } }} />
        {busy ? (
          <button type="button" aria-label="Stop" onClick={() => request.current?.abort()}><Square size={15} fill="currentColor" /></button>
        ) : (
          <button type="submit" aria-label="Send" disabled={!text.trim()}><ArrowUp size={20} /></button>
        )}
      </form>
      <p className="cp-note">AI can make mistakes. Please don&apos;t share personal or payment details. <Link href="/privacy-policy#chat" onClick={go}>Privacy</Link></p>

      <style>{`
        .cp { position: fixed; z-index: 1250; right: 22px; bottom: 96px; width: 400px; height: min(640px, calc(100dvh - 230px)); min-height: 380px; display: flex; flex-direction: column; background: #fff; color: #1f1e1e; border-radius: 24px; overflow: hidden; outline: none; box-shadow: 0 30px 80px -20px rgba(15,20,30,0.5), 0 0 0 1px rgba(31,30,30,0.07); animation: cwIn .3s var(--ease-out); }
        .cp.is-big { width: min(820px, calc(100vw - 44px)); height: calc(100dvh - 118px); }
        .cp-head { display: flex; align-items: center; gap: 2px; padding: 14px 12px 14px 20px; background: #08426E; color: #fff; } .cp-head div { margin-right: auto; line-height: 1.25; } .cp-head strong { display: block; font-weight: 400; font-size: 19px; } .cp-head span { font-size: 14.5px; color: rgba(255,255,255,0.8); }
        .cp-head button { width: 40px; height: 40px; border: 0; border-radius: 50%; background: none; color: #fff; display: grid; place-items: center; cursor: pointer; } .cp-head button:hover:not(:disabled) { background: rgba(255,255,255,0.15); } .cp-head button:disabled { opacity: .4; cursor: default; }
        .cp button:focus-visible, .cp a:focus-visible { outline: 2px solid #FF5938; outline-offset: 2px; }
        .cp-log { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 18px 16px 10px; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; background: #faf8f6; }
        .cp-a, .cp-u { max-width: 88%; padding: 12px 16px; border-radius: 18px; font-size: 16px; line-height: 1.5; overflow-wrap: anywhere; } .cp-a { background: #fff; border: 1px solid rgba(31,30,30,0.09); border-bottom-left-radius: 6px; } .cp-u { align-self: flex-end; background: #08426E; color: #fff; border-bottom-right-radius: 6px; white-space: pre-wrap; } .cp-a.is-bad { background: #fff4f1; border-color: #f3c4b8; }
        .cp.is-big .cp-a, .cp.is-big .cp-u { max-width: 600px; }
        .cp-a > * + * { margin-top: 9px; } .cp-a ul { padding-left: 20px; list-style: disc; display: grid; gap: 4px; } .cp-a strong { font-weight: 600; } .cp-a a, .cp-vote a, .cp-note a { color: #b93412; text-decoration: underline; text-underline-offset: 3px; }
        .cp-starts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; } .cp-starts button { min-height: 42px; padding: 8px 16px; border-radius: 999px; border: 1px solid rgba(8,66,110,0.35); background: #fff; color: #08426E; font: inherit; font-size: 15.5px; text-align: left; cursor: pointer; transition: background .2s, color .2s; } .cp-starts button:hover { background: #08426E; color: #fff; }
        .cp-vote { display: flex; align-items: center; gap: 2px; margin: -5px 0 4px 4px; font-size: 14.5px; color: #5a5453; } .cp-vote button { width: 32px; height: 32px; border: 0; border-radius: 50%; background: none; color: #6b6361; display: grid; place-items: center; cursor: pointer; } .cp-vote button:hover { background: #eee8e2; } .cp-vote button[aria-pressed="true"] { background: #08426E; color: #fff; } .cp-vote span { margin-left: 8px; }
        .cp-dots { display: flex; gap: 5px; padding: 8px 2px; } .cp-dots i { width: 7px; height: 7px; border-radius: 50%; background: #857a78; animation: cpDot 1.1s infinite ease-in-out; } .cp-dots i:nth-child(2) { animation-delay: .15s; } .cp-dots i:nth-child(3) { animation-delay: .3s; } @keyframes cpDot { 0%, 60%, 100% { opacity: .35; } 30% { opacity: 1; } }
        .cp-form { display: flex; align-items: flex-end; gap: 8px; margin: 10px 14px 0; padding: 5px 5px 5px 18px; border: 1px solid rgba(31,30,30,0.22); border-radius: 26px; background: #fff; } .cp-form:focus-within { border-color: #08426E; box-shadow: 0 0 0 3px rgba(8,66,110,0.14); }
        .cp-form textarea { flex: 1; min-width: 0; field-sizing: content; max-height: 120px; resize: none; border: 0; outline: none; background: none; font: inherit; font-size: 16px; line-height: 1.4; padding: 9px 0; color: #1f1e1e; } .cp-form textarea::placeholder { color: #756a68; }
        .cp-form button { width: 40px; height: 40px; flex-shrink: 0; border: 0; border-radius: 50%; background: #FF5938; color: #fff; display: grid; place-items: center; cursor: pointer; } .cp-form button:disabled { background: #e6dfd8; color: #756a68; cursor: default; }
        .cp-note { font-size: 13.5px; line-height: 1.4; color: #6b6361; text-align: center; padding: 9px 18px 12px; }
        @media (max-width: 768px) { .cp { right: 14px; bottom: 82px; } .mobile-cta.is-visible ~ .cw .cp { bottom: 152px; } .mobile-cta.is-visible ~ .cw .cp.is-big { bottom: 14px; height: calc(100dvh - 28px); } }
        @media (max-width: 560px) { .cp, .cp.is-big, .mobile-cta.is-visible ~ .cw .cp { z-index: 1300; inset: 0; width: auto; height: 100dvh; min-height: 0; border-radius: 0; } .cp-size { display: none !important; } }
        @media (prefers-reduced-motion: reduce) { .cp, .cp-dots i { animation: none; } }
      `}</style>
    </div>
  );
}
