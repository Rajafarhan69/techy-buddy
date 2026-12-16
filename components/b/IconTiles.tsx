// Row of dark category tiles: icon + label, hover lift + mint glow (ZeBeyond). Tiles with href are links.
import type { ReactNode } from "react";
import s from "./IconTiles.module.css";

export type Tile = { label: string; icon?: ReactNode; note?: string; href?: string };

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
/** Inline line icons (24px grid) that any B element can reuse. */
export const tileIcons = {
  code: <svg viewBox="0 0 24 24" {...P}><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" /></svg>,
  chart: <svg viewBox="0 0 24 24" {...P}><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" /></svg>,
  chat: <svg viewBox="0 0 24 24" {...P}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></svg>,
  shield: <svg viewBox="0 0 24 24" {...P}><path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
  bolt: <svg viewBox="0 0 24 24" {...P}><path d="M13 3L5 14h6l-1 7 8-11h-6z" /></svg>,
  globe: <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>,
  flag: <svg viewBox="0 0 24 24" {...P}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>,
  layers: <svg viewBox="0 0 24 24" {...P}><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></svg>,
} satisfies Record<string, ReactNode>;

export function IconTiles({ items }: { items: Tile[] }) {
  return (
    <ul className={s.row}>
      {items.map((t) => {
        const inner = (
          <>
            {t.icon && <span className={s.ic} aria-hidden="true">{t.icon}</span>}
            <span className={s.txt}><b>{t.label}</b>{t.note && <small>{t.note}</small>}</span>
          </>
        );
        return <li key={t.label}>{t.href ? <a className={s.tile} href={t.href}>{inner}</a> : <div className={s.tile}>{inner}</div>}</li>;
      })}
    </ul>
  );
}
