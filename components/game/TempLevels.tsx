"use client";
// Temporary stand-ins for B's Level1/Level2 until components/b/levels lands. (owner A, delete after merge)
import { useState } from "react";
import type { LevelProps, SubmitResult } from "@/lib/game/types";
import s from "./game.module.css";

function Temp({ title, disabled, onSubmit }: LevelProps & { title: string }) {
  const [v, setV] = useState("");
  const [r, setR] = useState<SubmitResult | null>(null);
  return (
    <form className={s.l3} onSubmit={(e) => { e.preventDefault(); if (!disabled) setR(onSubmit(v)); }}>
      <h2 className={s.l3Title}>{title}</h2>
      <input className={s.codeInput} value={v} onChange={(e) => setV(e.target.value)} disabled={disabled} aria-label="Answer" />
      <button className={s.leave} disabled={disabled}>Submit</button>
      <div aria-live="polite">{r?.message}</div>
    </form>
  );
}
export const Level1 = (p: LevelProps) => <Temp {...p} title="Level 1 (coming from B)" />;
export const Level2 = (p: LevelProps) => <Temp {...p} title="Level 2 (coming from B)" />;
