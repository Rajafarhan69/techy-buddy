"use client";
// Timeout scene (owner B). A mini address bar types "loop://home", the reload icon turns once, the text clears
// and is typed again, forever, with a calm "Reloads" counter. No flashing. Reduced motion: a static bar.
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import s from "./LoopScene.module.css";

const URL = "loop://home";
type Phase = "type" | "spin" | "clear";

function ReloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v5h-5" />
    </svg>
  );
}

export function LoopScene() {
  const still = useReducedMotion() === true;
  const [chars, setChars] = useState(0);
  const [phase, setPhase] = useState<Phase>("type");
  const [reloads, setReloads] = useState(0);

  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    if (phase === "type") {
      t = chars < URL.length ? setTimeout(() => setChars((c) => c + 1), 120) : setTimeout(() => { setReloads((r) => r + 1); setPhase("spin"); }, 600);
    } else if (phase === "spin") {
      t = setTimeout(() => setPhase("clear"), 1000);
    } else {
      t = setTimeout(() => { setChars(0); setPhase("type"); }, 450);
    }
    return () => clearTimeout(t);
  }, [still, phase, chars]);

  const label = "Timeout scene: the address bar types loop://home, reloads, clears and types it again, forever.";

  if (still) {
    return (
      <div className={s.scene} role="img" aria-label={label}>
        <div className={s.bar}><span className={s.icon}><ReloadIcon /></span><span className={s.url}>{URL}</span></div>
        <p className={s.forever}>Reloading forever</p>
      </div>
    );
  }

  return (
    <div className={s.scene} role="img" aria-label={label}>
      <div className={s.bar}>
        <motion.span className={s.icon} animate={{ rotate: reloads * 360 }} transition={{ duration: 0.9, ease: "easeInOut" }}>
          <ReloadIcon />
        </motion.span>
        <motion.span className={s.url} animate={{ opacity: phase === "clear" ? 0 : 1 }} transition={{ duration: 0.35 }}>
          {URL.slice(0, chars)}<span className={`${s.caret} ${phase === "type" ? s.typing : ""}`} />
        </motion.span>
      </div>
      <div className={s.page}>
        <motion.div className={s.progress} animate={{ scaleX: phase === "spin" ? 1 : 0 }}
          transition={{ duration: phase === "spin" ? 0.9 : 0.2, ease: "easeInOut" }} />
        <span className={s.ghost} /><span className={s.ghost} style={{ width: "62%" }} /><span className={s.ghost} style={{ width: "48%" }} />
      </div>
      <p className={s.count}>Reloads: {reloads}</p>
    </div>
  );
}
