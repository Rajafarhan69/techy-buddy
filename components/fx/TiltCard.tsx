"use client";
// 3D hover tilt with a moving light glare. Works on any card content.
import { useRef } from "react";
import s from "./fx.module.css";

export function TiltCard({ children, max = 10, className, style }: {
  children: React.ReactNode; max?: number; className?: string; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`${s.tilt} ${className ?? ""}`} style={style}
      onPointerMove={(e) => {
        const el = ref.current; if (!el || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--rx", `${(0.5 - y) * max * 2}deg`);
        el.style.setProperty("--ry", `${(x - 0.5) * max * 2}deg`);
        el.style.setProperty("--gx", `${x * 100}%`); el.style.setProperty("--gy", `${y * 100}%`);
      }}
      onPointerLeave={() => { const el = ref.current; if (!el) return; el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); }}>
      {children}
      <span className={s.glare} aria-hidden="true" />
    </div>
  );
}
