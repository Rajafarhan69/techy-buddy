// Circular rotating text ring with an icon in the middle (Chillo "PURE & HONEST" badge).
import { useId } from "react";
import s from "./fx.module.css";

export function SpinBadge({ text = "PURE & HONEST • PURE & HONEST • ", size = 120, children, href }: {
  text?: string; size?: number; children?: React.ReactNode; href?: string;
}) {
  const id = "sb" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const inner = (
    <>
      <svg className={s.spin} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <defs><path id={id} d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0" /></defs>
        <text><textPath href={`#${id}`} textLength={238}>{text}</textPath></text>
      </svg>
      <span className={s.badgeMid}>{children ?? "↓"}</span>
    </>
  );
  return href
    ? <a href={href} className={s.badge} style={{ width: size, height: size }} aria-label={text}>{inner}</a>
    : <span className={s.badge} style={{ width: size, height: size }} role="img" aria-label={text}>{inner}</span>;
}
