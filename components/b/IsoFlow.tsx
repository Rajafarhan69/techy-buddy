"use client";
// Slanted step cards on a dark grid (ZeBeyond). Active step glows, auto-advances, click to jump.
// Pauses while hovered/focused; no auto-advance with reduced motion.
import { useEffect, useState, type CSSProperties } from "react";
import { reducedMotion } from "./useInView";
import s from "./IsoFlow.module.css";

export type IsoStep = { title: string; text: string };

export function IsoFlow({ steps, interval = 2500, eyebrow, title }: {
  steps: IsoStep[]; interval?: number; eyebrow?: string; title?: string;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || steps.length < 2 || reducedMotion()) return;
    const t = setInterval(() => setActive((a) => (a + 1) % steps.length), interval);
    return () => clearInterval(t);
  }, [paused, interval, steps.length]);
  const cur = steps[active];
  return (
    <section className={s.wrap} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {(eyebrow || title) && (
        <header>
          {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
          {title && <h2 className={s.title}>{title}</h2>}
        </header>
      )}
      <ol className={s.row} style={{ "--n": steps.length } as CSSProperties}>
        {steps.map((st, i) => (
          <li key={st.title} className={s.item}>
            <button type="button" className={`${s.card} ${i === active ? s.on : ""}`}
              aria-current={i === active ? "step" : undefined} onClick={() => setActive(i)}>
              <span className={s.inner}><small>{String(i + 1).padStart(2, "0")}</small><b>{st.title}</b></span>
            </button>
          </li>
        ))}
      </ol>
      {cur && <p className={s.detail} aria-live="polite"><b>{cur.title}.</b> {cur.text}</p>}
    </section>
  );
}
