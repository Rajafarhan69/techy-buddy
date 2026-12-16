"use client";
// Custom cursor: a small dot plus a ring that lags behind and grows over links/buttons. Mouse only.
import { useEffect, useRef } from "react";
import s from "./fx.module.css";

export function Cursor({ color = "var(--deep)" }: { color?: string }) {
  const dot = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add(s.noCursor);
    let x = 0, y = 0, rx = 0, ry = 0, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const hot = (e.target as Element)?.closest?.("a,button,[role=button],input,select,textarea");
      ring.current?.classList.toggle(s.hot, !!hot);
    };
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${x}px,${y}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move); raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); document.documentElement.classList.remove(s.noCursor); };
  }, []);
  return (
    <>
      <div ref={ring} className={s.cRing} style={{ borderColor: color }} aria-hidden="true" />
      <div ref={dot} className={s.cDot} style={{ background: color }} aria-hidden="true" />
    </>
  );
}
