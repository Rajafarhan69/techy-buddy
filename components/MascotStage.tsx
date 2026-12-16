"use client";
// Interactive mascot: eyes follow the pointer, tapping cycles faces and speech lines.
import { useEffect, useRef, useState } from "react";
import { Mascot, type MascotMood } from "./Mascot";

export type Line = { mood: MascotMood; text: string };

export function MascotStage({ lines, size = 170 }: { lines: Line[]; size?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [i, setI] = useState(0);
  useEffect(() => {
    function move(e: PointerEvent) {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      setLook({ x: (e.clientX - (r.left + r.width / 2)) / 50, y: (e.clientY - (r.top + 90)) / 60 });
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="mstage" ref={box}>
      <button type="button" className="stage-bot" onClick={() => setI((n) => (n + 1) % lines.length)} aria-label="Tap Buddy">
        <Mascot size={size} mood={lines[i].mood} look={look} />
      </button>
      <div className="mstage-say" key={i} role="status">{lines[i].text}</div>
    </div>
  );
}
