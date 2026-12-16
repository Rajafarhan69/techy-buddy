"use client";
// Headline whose letters drop in and wobble (Chillo reference). Changing `text` replays it.
import s from "./fx.module.css";

export function BounceTitle({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  let n = 0;
  return (
    <h1 className={`${s.bounce} ${className ?? ""}`} style={style} aria-label={text} key={text}>
      {text.split("\n").map((line, li) => (
        <span key={li} className={s.bLine} aria-hidden="true">
          {[...line].map((c, i) => {
            const d = n++;
            return <span key={i} className={s.bChar} style={{ animationDelay: `${d * 45}ms`, ["--r" as string]: `${(d % 2 ? 1 : -1) * (4 + (d % 3) * 2)}deg` }}>{c === " " ? " " : c}</span>;
          })}
        </span>
      ))}
    </h1>
  );
}
