"use client";
// Words light up one by one as the block scrolls through the screen (ZeBeyond reference).
// Words wrapped in *stars* get the accent colour when lit.
import { useEffect, useRef, useState } from "react";
import s from "./fx.module.css";

export function ScrollWords({ text, as: Tag = "p", className }: { text: string; as?: "p" | "h2" | "h3"; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [k, setK] = useState(0);
  const words = text.split(/\s+/);
  useEffect(() => {
    const on = () => {
      const r = ref.current?.getBoundingClientRect(); if (!r) return;
      const vh = window.innerHeight;
      // 0 when the top enters at 85% of the screen, 1 when the bottom reaches 35%
      setK(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.5 + r.height))));
    };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  const lit = Math.round(k * words.length);
  return (
    <Tag ref={ref as never} className={`${s.words} ${className ?? ""}`}>
      {words.map((w, i) => {
        const acc = /^\*.*\*[.,!?]?$/.test(w);
        return <span key={i} className={`${i < lit ? s.lit : ""} ${acc ? s.acc : ""}`}>{w.replace(/\*/g, "")} </span>;
      })}
    </Tag>
  );
}
