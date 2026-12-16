"use client";
// B's demo of Level 1 + Level 2 with the real engine (submit). Each level has its own engine state;
// Level 2 starts with level 1 marked solved so it is unlocked. "Time is up" toggles `disabled`.
import { useRef, useState } from "react";
import { initialState, start, submit } from "@/lib/game/engine";
import type { GameState, LevelId } from "@/lib/game/types";
import { Level1 } from "@/components/b/levels/Level1";
import { Level2 } from "@/components/b/levels/Level2";

function useEngine(level: LevelId) {
  const make = (): GameState => {
    const s = start(initialState(), Date.now());
    return level === 1 ? s : { ...s, level, solved: { ...s.solved, 1: true } };
  };
  const st = useRef<GameState | null>(null);
  const [clues, setClues] = useState<string[]>([]);
  const [last, setLast] = useState("");
  return {
    clues, last,
    reset: () => { st.current = null; setClues([]); setLast(""); },
    onSubmit: (answer: string) => {
      const { state, result } = submit(st.current ?? (st.current = make()), level, answer, Date.now());
      st.current = state;
      setLast(`${result.ok ? "ok" : "wrong"}: ${result.message}`);
      return result;
    },
    onClue: (id: string) => setClues((c) => (c.includes(id) ? c : [...c, id])),
  };
}

const box: React.CSSProperties = { borderRadius: 20, overflow: "hidden", border: "1px solid var(--line)" };
const meta: React.CSSProperties = { fontSize: 13, color: "var(--ink3)", margin: "8px 4px 0" };

export default function LevelsLab() {
  const [disabled, setDisabled] = useState(false);
  const [run, setRun] = useState(0);
  const e1 = useEngine(1);
  const e2 = useEngine(2);
  return (
    <main className="site" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: 28 }}>Lab B · Levels 1 and 2</h1>
      <p style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", margin: "12px 0 20px" }}>
        <label style={{ display: "inline-flex", gap: 8, alignItems: "center", minHeight: 44 }}>
          <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} /> Time is up (disabled)
        </label>
        <button type="button" className="btn plain sm" onClick={() => { e1.reset(); e2.reset(); setRun((r) => r + 1); }}>Restart both</button>
      </p>

      <section style={box}><Level1 key={`l1-${run}`} disabled={disabled} onSubmit={e1.onSubmit} onClue={e1.onClue} /></section>
      <p style={meta}>Clues: {e1.clues.join(", ") || "none"} · Last answer: {e1.last || "none"}</p>

      <section style={{ ...box, marginTop: 32 }}><Level2 key={`l2-${run}`} disabled={disabled} onSubmit={e2.onSubmit} onClue={e2.onClue} /></section>
      <p style={meta}>Clues: {e2.clues.join(", ") || "none"} · Last answer: {e2.last || "none"}</p>
      <div style={{ height: 80 }} />
    </main>
  );
}
