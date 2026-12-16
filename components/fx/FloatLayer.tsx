"use client";
// Floating decorations that drift gently and move with the mouse at different depths (Chillo parallax).
// items: any nodes with a position (%), a depth (0–1, bigger moves more) and an optional size.
import { useEffect, useRef } from "react";
import s from "./fx.module.css";

export type Floater = { node: React.ReactNode; x: number; y: number; depth?: number; rotate?: number };

export function FloatLayer({ items }: { items: Floater[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      el.style.setProperty("--mx", String(e.clientX / window.innerWidth - 0.5));
      el.style.setProperty("--my", String(e.clientY / window.innerHeight - 0.5));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={ref} className={s.floatLayer} aria-hidden="true">
      {items.map((it, i) => (
        <span key={i} className={s.floater} style={{ left: `${it.x}%`, top: `${it.y}%`, ["--d" as string]: it.depth ?? 0.5, ["--rot" as string]: `${it.rotate ?? 0}deg`, animationDelay: `${i * -1.3}s` }}>
          <span className={s.floaterIn}>{it.node}</span>
        </span>
      ))}
    </div>
  );
}
