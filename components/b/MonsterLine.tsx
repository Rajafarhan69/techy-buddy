"use client";
// Monster speech bubble (owner B). Types the line in letter by letter (~25 ms each) whenever `text` changes.
// Screen readers get the whole line once (hidden copy in the live region), not every letter.
// Reduced motion: the whole line at once.
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import s from "./MonsterLine.module.css";

const MS_PER_LETTER = 25;

export function MonsterLine({ text }: { text: string }) {
  const still = useReducedMotion() === true;
  const [shown, setShown] = useState(still ? text.length : 0);

  useEffect(() => {
    if (still) { setShown(text.length); return; }
    setShown(0);
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= text.length) { clearInterval(id); return n; }
        return n + 1;
      });
    }, MS_PER_LETTER);
    return () => clearInterval(id);
  }, [text, still]);

  return (
    <div className={s.bubble} aria-live="polite">
      <span className={s.sr}>{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        <span className={s.rest}>{text.slice(shown)}</span>
      </span>
    </div>
  );
}
