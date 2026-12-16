"use client";
// Fades/slides its children in once when they scroll into view. `delay` in ms for staggering.
import { useEffect, useRef, useState } from "react";
import s from "./fx.module.css";

export function Reveal({ children, delay = 0, from = "up", as: Tag = "div", className }: {
  children: React.ReactNode; delay?: number; from?: "up" | "left" | "right" | "zoom"; as?: "div" | "section" | "li"; className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={`${s.reveal} ${s["r_" + from]} ${on ? s.rOn : ""} ${className ?? ""}`} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}
