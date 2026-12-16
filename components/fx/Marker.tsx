"use client";
// Highlighter / strike that draws itself when visible (hero headline accents).
import { useEffect, useRef, useState } from "react";
import s from "./fx.module.css";

export function Marker({ children, kind = "mark", color }: { children: React.ReactNode; kind?: "mark" | "strike" | "underline"; color?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.6 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <span ref={ref} className={`${s.marker} ${s["m_" + kind]} ${on ? s.mOn : ""}`} style={color ? { ["--mc" as string]: color } : undefined}>{children}</span>;
}
