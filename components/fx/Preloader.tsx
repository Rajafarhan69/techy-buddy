"use client";
// Full-screen loader (Lodge reference): a % counter climbs to 100 while a thin line traces the frame,
// then the curtain lifts. Shows once per visit. Children render underneath the whole time.
import { useEffect, useState } from "react";
import s from "./fx.module.css";

export function Preloader({ duration = 1800, label = "Loading" }: { duration?: number; label?: string }) {
  const [p, setP] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setGone(true); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setP(Math.round((1 - Math.pow(1 - k, 3)) * 100)); // ease-out so it slows near 100
      if (k < 1) raf = requestAnimationFrame(tick); else setTimeout(() => setGone(true), 350);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration]);
  if (gone) return null;
  return (
    <div className={`${s.pre} ${p === 100 ? s.preOut : ""}`} role="progressbar" aria-label={label} aria-valuenow={p}>
      {/* four edges draw one after another: top, right, bottom, left */}
      <div className={s.preFrame} aria-hidden="true">
        {[0, 1, 2, 3].map((k) => <i key={k} style={{ ["--k" as string]: Math.max(0, Math.min(1, (p - k * 25) / 25)) }} />)}
      </div>
      <span className={s.preNum}>{p}%</span>
    </div>
  );
}
