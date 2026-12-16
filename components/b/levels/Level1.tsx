"use client";
// Level 1 "Restore session" (ARRANGE). Put the crashed tabs back in the order they were first opened.
// Reorder: drag (mouse anywhere on a card, touch via the grip), arrow keys on a focused card, or the ‹ › buttons.
// Hidden clue: the History panel (mini toolbar button, or the "h" key) lists visit times. The engine decides the win.
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { L1_HISTORY, L1_TABS, SYMBOLS, type L1Tab } from "@/lib/game/puzzles";
import type { LevelProps, SubmitResult } from "@/lib/game/types";
import { Feedback } from "./Feedback";
import s from "./Level1.module.css";

const ord = ["1st", "2nd", "3rd", "4th"];

const ICON = { tri: "home", dot: "mail", star: "newspaper", dia: "shopping_cart" } as const;

function Fav({ sym, size = 44 }: { sym: L1Tab["sym"]; size?: number }) {
  const m = SYMBOLS[sym];
  return <span className={s.fav} style={{ background: m.color, width: size, height: size }} aria-hidden="true">
    <span className="material-symbols-rounded" style={{ fontSize: Math.round(size * 0.55), fontVariationSettings: '"FILL" 1' }}>{ICON[sym]}</span>
  </span>;
}

function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

export function Level1({ disabled, onSubmit, onClue }: LevelProps) {
  const [tabs, setTabs] = useState<L1Tab[]>(L1_TABS);
  const [history, setHistory] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [say, setSay] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const cards = useRef(new Map<string, HTMLLIElement>());

  const move = useCallback((id: string, to: number, announce = true) => {
    setTabs((cur) => {
      const from = cur.findIndex((t) => t.id === id);
      const dest = Math.max(0, Math.min(cur.length - 1, to));
      if (from < 0 || from === dest) return cur;
      const next = [...cur];
      const [t] = next.splice(from, 1);
      next.splice(dest, 0, t);
      if (announce) setSay(`${t.title} moved to position ${dest + 1} of ${cur.length}.`);
      return next;
    });
    setResult(null);
  }, []);

  const openHistory = useCallback((open: boolean) => {
    setHistory(open);
    if (open) onClue("l1-history");
  }, [onClue]);

  // "h" opens/closes History, like a browser shortcut. Ignored while typing or when time is up.
  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "h" || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      setHistory((h) => { if (!h) onClue("l1-history"); return !h; });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, onClue]);

  // Pointer drag: the card nearest the pointer becomes the new slot, live. Move/up are read on window,
  // because re-ordering moves the DOM node and the browser drops pointer capture.
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const onPointerDown = (e: React.PointerEvent, id: string, fromGrip: boolean) => {
    if (disabled || e.button !== 0) return;
    if (e.pointerType !== "mouse" && !fromGrip) return; // touch/pen drag only from the grip, so the page can still scroll
    if ((e.target as HTMLElement).closest("button") && !fromGrip) return;
    e.preventDefault();
    setDragId(id);
  };
  useEffect(() => {
    if (!dragId) return;
    if (disabled) { setDragId(null); return; }
    const onMove = (e: PointerEvent) => {
      const cur = tabsRef.current;
      let best = -1, bestD = Infinity;
      cur.forEach((t, i) => {
        const r = cards.current.get(t.id)?.getBoundingClientRect();
        if (!r) return;
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0 && cur[best].id !== dragId) move(dragId, best, false);
    };
    const onUp = () => {
      const cur = tabsRef.current;
      const i = cur.findIndex((t) => t.id === dragId);
      if (i >= 0) setSay(`${cur[i].title} dropped at position ${i + 1} of ${cur.length}.`);
      setDragId(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragId, disabled, move]);

  const onCardKey = (e: React.KeyboardEvent, id: string, i: number) => {
    if (disabled || e.target !== e.currentTarget) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(id, i - 1); }
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(id, i + 1); }
  };

  const restore = () => {
    if (disabled) return;
    setResult(onSubmit(tabs.map((t) => t.id).join(",")));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={s.page}>
        <div className={s.toolbar}>
          <span className={s.addr}>loop://session-restore</span>
          <button type="button" className={`${s.tool} ${history ? s.toolOn : ""}`} aria-expanded={history} aria-controls="l1-history"
            disabled={disabled} onClick={() => openHistory(!history)} title="History (H)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
            </svg>
            History
          </button>
        </div>

        {history && (
          <section id="l1-history" className={s.history} aria-label="History">
            <header><b>History</b><span>Today · newest first</span>
              <button type="button" className={s.close} onClick={() => setHistory(false)} disabled={disabled} aria-label="Close history">×</button>
            </header>
            <ul>
              {L1_HISTORY.map((h) => (
                <li key={h.id}>
                  <time>{h.openedAt}</time>
                  <Fav sym={h.sym} size={28} />
                  <span className={s.hName}><b>{h.title}</b><small>{SYMBOLS[h.sym].name} · {h.url}</small></span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={s.crash}>
          <span className={s.sad} aria-hidden="true">:(</span>
          <div>
            <h2 className={s.h}>Your tabs crashed.</h2>
            <p className={s.lead}>Restore them in the order you first opened them.</p>
          </div>
        </div>

        <p className={s.how} id="l1-how">Drag a card, or focus it and use the arrow keys. The ‹ › buttons move it one place.</p>
        <ol className={`${s.row} ${dragId ? s.dragging : ""}`} aria-describedby="l1-how">
          {tabs.map((t, i) => {
            const m = SYMBOLS[t.sym];
            return (
              <motion.li key={t.id} layout transition={{ type: "spring", stiffness: 500, damping: 38 }}
                ref={(el: HTMLLIElement | null) => { if (el) cards.current.set(t.id, el); else cards.current.delete(t.id); }}
                className={`${s.card} ${dragId === t.id ? s.lifted : ""}`} style={{ borderColor: dragId === t.id ? m.color : undefined }}
                tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined}
                aria-label={`Position ${i + 1}: ${t.title}, ${m.name}, ${t.url}. Arrow keys move it.`}
                onKeyDown={(e) => onCardKey(e, t.id, i)} onPointerDown={(e) => onPointerDown(e, t.id, false)}>
                <div className={s.top}>
                  <span className={s.slot}>{ord[i]}</span>
                  <span className={s.grip} aria-hidden="true" onPointerDown={(e) => { e.stopPropagation(); onPointerDown(e, t.id, true); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
                  </span>
                </div>
                <div className={s.body}>
                  <Fav sym={t.sym} />
                  <div className={s.text}>
                    <b>{t.title}</b>
                    <span className={s.url}>{t.url}</span>
                    <span className={s.sym} style={{ color: m.color }}>{m.char} {m.name}</span>
                  </div>
                </div>
                <div className={s.moves}>
                  <button type="button" className={s.mv} disabled={disabled || i === 0} onClick={() => move(t.id, i - 1)} aria-label={`Move ${t.title} earlier`}><Chevron dir="prev" /></button>
                  <button type="button" className={s.mv} disabled={disabled || i === tabs.length - 1} onClick={() => move(t.id, i + 1)} aria-label={`Move ${t.title} later`}><Chevron dir="next" /></button>
                </div>
              </motion.li>
            );
          })}
        </ol>
        <p className={s.sr} aria-live="polite">{say}</p>

        <div className={s.foot}>
          <button type="button" className={s.go} onClick={restore} disabled={disabled}>Restore session</button>
          <Feedback result={result} />
        </div>
      </div>
    </MotionConfig>
  );
}
