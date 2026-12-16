"use client";
// Level 3 "Leave this page?" (owner A). Mechanic: combine both fragments into a 4-digit exit code.
// Hidden clue: the dialog's "Details" disclosure explains how the code is made.
import { useEffect, useRef, useState } from "react";
import type { LevelProps, SubmitResult } from "@/lib/game/types";
import { L3_PROMPT } from "@/lib/game/puzzles";
import s from "./game.module.css";

export function Level3({ disabled, onSubmit, onClue, onFakeExit }: LevelProps) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [res, setRes] = useState<SubmitResult | null>(null);
  const [dodge, setDodge] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const shut = () => { setOpen(false); closeBtn.current?.focus(); };

  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  const send = () => { if (disabled) return; const r = onSubmit(code); setRes(r); if (!r.ok) setCode(""); };
  const press = (d: string) => { if (disabled) return; setRes(null); setCode((c) => (c + d).slice(0, 4)); };

  return (
    <div className={s.l3}>
      <p className={s.l3Url}>loop://exit</p>
      <h2 className={s.l3Title}>There is no exit.</h2>
      <p className={s.l3Lead}>Every link on this page leads back here. Only one control was left by the browser makers.</p>
      <div className={s.l3Fake}>
        <button type="button" className={s.l3Link} disabled={disabled}
          onClick={() => { setDodge((d) => d + 1); onFakeExit?.("Go home"); }}>Go home ↺</button>
        <button type="button" className={s.l3Link} disabled={disabled}
          onClick={() => { setDodge((d) => d + 1); onFakeExit?.("Log out"); }}>Log out ↺</button>
        <button type="button" ref={closeBtn} className={s.l3Close} disabled={disabled} onClick={() => setOpen(true)}>
          <span aria-hidden>✕</span> Close this tab
        </button>
      </div>
      {dodge > 0 && <p className={s.l3Dodge} aria-live="polite">That link reloaded this page ({dodge}×). Try closing the tab instead.</p>}

      {open && (
        <div className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="leave-title" onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); shut(); } }}>
          <h3 id="leave-title">Leave this page?</h3>
          <p>Changes you made may not be saved. This tab is locked with a 4-digit exit code.</p>
          <details className={s.details} onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) onClue("l3-details"); }}>
            <summary>Details</summary>
            <p>{L3_PROMPT}</p>
          </details>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className={s.codeForm}>
            <label htmlFor="exit-code" className={s.codeLabel}>Exit code</label>
            <input id="exit-code" ref={input} className={s.codeInput} inputMode="numeric" autoComplete="off"
              pattern="[0-9]*" maxLength={4} value={code} disabled={disabled}
              onChange={(e) => { setRes(null); setCode(e.target.value.replace(/\D/g, "").slice(0, 4)); }} />
            <div className={s.keypad}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                <button type="button" key={d} disabled={disabled} onClick={() => press(d)}>{d}</button>
              ))}
              <button type="button" disabled={disabled} onClick={() => setCode((c) => c.slice(0, -1))} aria-label="Delete last digit">⌫</button>
              <button type="button" disabled={disabled} onClick={() => press("0")}>0</button>
              <button type="submit" disabled={disabled || code.length !== 4} className={s.leave}>Leave</button>
            </div>
          </form>
          <div aria-live="polite" className={res ? (res.ok ? s.ok : s.bad) : s.msgEmpty}>
            {res && <><b>{res.ok ? "Correct." : "Not yet."}</b> {res.message}</>}
          </div>
          <button type="button" className={s.stay} onClick={shut} disabled={disabled}>Stay on page</button>
        </div>
      )}
    </div>
  );
}
