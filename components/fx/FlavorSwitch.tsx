"use client";
// Carousel that swaps the hero object and recolours the whole section (Chillo reference).
// Each slide brings its own background, ink colour, title and object (any React node).
import { useEffect, useState } from "react";
import { BounceTitle } from "./BounceTitle";
import { SpinBadge } from "./SpinBadge";
import s from "./fx.module.css";

export type Flavor = { name: string; title: string; bg: string; ink: string; note: string; object: React.ReactNode };

export function FlavorSwitch({ items, auto = 0 }: { items: Flavor[]; auto?: number }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + items.length) % items.length);
  useEffect(() => { if (!auto) return; const t = setInterval(() => go(1), auto); return () => clearInterval(t); });
  const f = items[i];
  return (
    <section className={s.flavor} style={{ background: f.bg, color: f.ink, ["--ink" as string]: f.ink }} aria-roledescription="carousel" aria-label="Flavours">
      <p className={s.flNote}>{f.note}</p>
      <div className={s.flStage}>
        <BounceTitle text={f.title} className={s.flTitle} style={{ color: f.ink }} />
        <div className={s.flObj} key={f.name}>{f.object}</div>
      </div>
      <div className={s.flBadge}><SpinBadge text={`${f.name.toUpperCase()} • `.repeat(4)} size={110} /></div>
      <div className={s.flNav}>
        <button type="button" onClick={() => go(1)} aria-label="Next">→</button>
        <button type="button" onClick={() => go(-1)} aria-label="Previous">←</button>
      </div>
      <div className={s.flDots} role="tablist">
        {items.map((it, k) => <button key={it.name} role="tab" aria-selected={k === i} aria-label={it.name} onClick={() => setI(k)} className={k === i ? s.on : ""} />)}
      </div>
    </section>
  );
}

/** A drink can drawn in CSS; the label scrolls sideways so it looks like it spins. */
export function Can({ color, label, accent = "#fff" }: { color: string; label: string; accent?: string }) {
  return (
    <div className={s.can} style={{ ["--c" as string]: color, ["--a" as string]: accent }} aria-label={`${label} can`} role="img">
      <div className={s.canTop} />
      <div className={s.canBody}><div className={s.canLabel}><span>{label}</span><span>{label}</span></div></div>
    </div>
  );
}
