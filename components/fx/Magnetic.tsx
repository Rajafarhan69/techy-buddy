"use client";
// Wrapper that pulls its child slightly toward the cursor and springs back on leave.
import { useRef } from "react";

export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span ref={ref} style={{ display: "inline-block", transition: "transform .35s cubic-bezier(.22,1,.36,1)" }}
      onPointerMove={(e) => {
        const el = ref.current; if (!el || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
      }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = ""; }}>
      {children}
    </span>
  );
}
