// Endless horizontal strip of words (3D Website). CSS only: the list is rendered twice and slides -50%.
// Pauses on hover. With reduced motion it stands still. Plain words only, no fake logos.
import type { CSSProperties } from "react";
import s from "./LogoMarquee.module.css";

export function LogoMarquee({ items, speed = 30, tone = "light", label = "Built with" }: {
  items: string[]; /** seconds per loop */ speed?: number; tone?: "light" | "dark"; label?: string;
}) {
  const group = (copy: boolean) => (
    <ul className={s.group} aria-hidden={copy || undefined}>
      {items.map((it) => <li key={it}>{it}</li>)}
    </ul>
  );
  return (
    <div className={`${s.wrap} ${tone === "dark" ? s.dark : ""}`} role="region" aria-label={label}>
      <div className={s.track} style={{ "--speed": `${speed}s` } as CSSProperties}>{group(false)}{group(true)}</div>
    </div>
  );
}
