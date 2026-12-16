"use client";
// Mute / unmute button for the game sounds (owner B). Reads the saved choice after mount to avoid a hydration mismatch.
import { useEffect, useState } from "react";
import { isMuted, play, setMuted } from "./sfx";
import s from "./SoundToggle.module.css";

export function SoundToggle({ className }: { className?: string }) {
  const [muted, setM] = useState(false);
  useEffect(() => { setM(isMuted()); }, []);
  const toggle = () => {
    const next = !muted;
    setMuted(next);
    setM(next);
    if (!next) play("click"); // a tiny confirmation that sound is back on
  };
  return (
    <button type="button" className={`${s.btn} ${className ?? ""}`} onClick={toggle}
      aria-pressed={muted} aria-label={muted ? "Unmute sounds" : "Mute sounds"} title={muted ? "Unmute sounds" : "Mute sounds"}>
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
    </button>
  );
}
