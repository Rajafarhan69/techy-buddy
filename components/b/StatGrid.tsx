"use client";
// Bordered grid of big numbers that count up once when visible (ZeBeyond). Final values are in the
// accessible text from the start, so screen readers never hear the count.
import { useEffect, useState, type CSSProperties } from "react";
import { reducedMotion, useInView } from "./useInView";
import s from "./StatGrid.module.css";

export type Stat = { value: number; label: string; prefix?: string; suffix?: string; decimals?: number };

const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export function StatGrid({ items, tone = "dark", duration = 1400, columns }: {
  items: Stat[]; tone?: "dark" | "light"; duration?: number; columns?: number;
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reducedMotion()) { setT(1); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setT(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, duration]);

  return (
    <div ref={ref} className={`${s.grid} ${tone === "light" ? s.light : ""}`}
      style={{ "--cols": columns ?? Math.min(items.length, 4) } as CSSProperties}>
      {items.map((it) => {
        const d = it.decimals ?? 0;
        const final = `${it.prefix ?? ""}${fmt(it.value, d)}${it.suffix ?? ""}`;
        return (
          <div className={s.cell} key={it.label}>
            <b aria-hidden="true">{it.prefix}{fmt(Number((it.value * t).toFixed(d)), d)}{it.suffix}</b>
            <span><span className={s.sr}>{final} </span>{it.label}</span>
          </div>
        );
      })}
    </div>
  );
}
