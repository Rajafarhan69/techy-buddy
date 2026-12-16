"use client";
// Level 2 "Inbox" (DECODE). A small webmail. The real reset email sits in Spam, shifted 3 letters.
// The decoder ring only shows the alphabet mapping for a chosen shift; it never decodes the message itself.
// Opening the Spam reset email (e5) reports clue "l2-spam". The engine decides the win.
import { useRef, useState } from "react";
import { L2_EMAILS, type Email } from "@/lib/game/puzzles";
import type { LevelProps, SubmitResult } from "@/lib/game/types";
import { Feedback } from "./Feedback";
import s from "./Level2.module.css";

type Folder = Email["folder"];
const FOLDERS: { id: Folder; name: string }[] = [{ id: "inbox", name: "Inbox" }, { id: "spam", name: "Spam" }];
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function DecoderRing({ disabled }: { disabled: boolean }) {
  const [shift, setShift] = useState(0);
  const step = (d: number) => setShift((v) => (v + d + 26) % 26);
  return (
    <section className={s.ring} aria-labelledby="l2-ring">
      <header className={s.ringHead}>
        <div>
          <h3 id="l2-ring" className={s.cardTitle}>Decoder ring</h3>
          <p className={s.small}>Pick how many places to move each letter back. Top row: letter in the email. Bottom row: what it becomes.</p>
        </div>
        <div className={s.stepper}>
          <button type="button" onClick={() => step(-1)} disabled={disabled} aria-label="Shift one less">−</button>
          <output aria-live="polite" aria-label={`Shift back ${shift}`}><b>{shift}</b><small>back</small></output>
          <button type="button" onClick={() => step(1)} disabled={disabled} aria-label="Shift one more">+</button>
        </div>
      </header>
      <div className={s.strip} aria-label={`Alphabet with shift back ${shift}`} role="table">
        {ABC.map((c, i) => (
          <div key={c} className={s.pair} role="row">
            <span role="cell">{c}</span>
            <span role="cell" className={s.to}>{ABC[(i - shift + 26) % 26]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Level2({ disabled, onSubmit, onClue }: LevelProps) {
  const [folder, setFolder] = useState<Folder>("inbox");
  const [openId, setOpenId] = useState<string | null>(null);
  const [word, setWord] = useState("");
  const [result, setResult] = useState<SubmitResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    if (disabled) return;
    const r = onSubmit(word);
    setResult(r);
    if (!r.ok) inputRef.current?.focus(); // wrong try: stay in the field, keep the typed word
  };

  const list = L2_EMAILS.filter((e) => e.folder === folder);
  const open = L2_EMAILS.find((e) => e.id === openId) ?? null;

  const read = (e: Email) => {
    if (disabled) return;
    setOpenId(e.id);
    if (e.id === "e5") onClue("l2-spam");
  };

  return (
    <div className={s.page}>
      <div className={s.mail}>
        <nav className={s.folders} aria-label="Mail folders">
          {FOLDERS.map((f) => {
            const n = L2_EMAILS.filter((e) => e.folder === f.id).length;
            return (
              <button key={f.id} type="button" className={`${s.folder} ${folder === f.id ? s.on : ""}`} aria-current={folder === f.id ? "page" : undefined}
                disabled={disabled} onClick={() => { setFolder(f.id); setOpenId(null); }}>
                <span>{f.name}</span><small>{n}</small>
              </button>
            );
          })}
        </nav>

        <ul className={s.list} aria-label={`${folder === "inbox" ? "Inbox" : "Spam"} emails`}>
          {list.map((e) => (
            <li key={e.id}>
              <button type="button" className={`${s.item} ${openId === e.id ? s.on : ""}`} aria-current={openId === e.id ? "true" : undefined}
                disabled={disabled} onClick={() => read(e)}>
                <span className={s.from}><b>{e.from}</b><time>{e.time}</time></span>
                <span className={s.subj}>{e.subject}</span>
              </button>
            </li>
          ))}
        </ul>

        <article className={s.reader} aria-live="polite">
          {open ? (
            <>
              <h3 className={s.rSubj}>{open.subject}</h3>
              <p className={s.rMeta}>From <b>{open.from}</b> · {open.time} · {open.folder === "spam" ? "Spam" : "Inbox"}</p>
              <div className={`${s.rBody} ${open.id === "e5" ? s.code : ""}`}>
                {open.body.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              {open.footer && <p className={s.footer}>{open.footer}</p>}
            </>
          ) : (
            <p className={s.empty}>Pick an email to read it.</p>
          )}
        </article>
      </div>

      <div className={s.tools}>
        <DecoderRing disabled={disabled} />
        <form className={s.reset} onSubmit={(e) => { e.preventDefault(); reset(); }}>
          <h3 className={s.cardTitle}>Reset password</h3>
          <p className={s.small}>Type the reset word from the security email.</p>
          <label className={s.field}>
            <span>Reset word</span>
            <input ref={inputRef} value={word} onChange={(e) => setWord(e.target.value)} disabled={disabled} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>
          <button type="submit" className={s.go} disabled={disabled}>Reset</button>
          <Feedback result={result} />
        </form>
      </div>
    </div>
  );
}
