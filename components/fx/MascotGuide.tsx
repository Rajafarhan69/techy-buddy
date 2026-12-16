"use client";
// Buddy walks in and points at a tilted "tag" call-to-action when the block scrolls into view (Nixtio reference).
import { useEffect, useRef, useState } from "react";
import { Mascot } from "../Mascot";
import s from "./fx.module.css";

export function MascotGuide({ title, cta, href = "#" }: { title: string; cta: string; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setIn] = useState(false);
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); io.disconnect(); } }, { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`${s.guide} ${inView ? s.gIn : ""}`}>
      <h2 className={s.gTitle}>{title}</h2>
      <a href={href} className={s.gTag}>{cta}</a>
      <div className={`${s.gBot} ${arrived ? s.gStop : ""}`} onTransitionEnd={() => setArrived(true)}>
        <Mascot size={120} mood={arrived ? "happy" : "idle"} wave={arrived} label="Buddy pointing at the button" />
      </div>
    </div>
  );
}
