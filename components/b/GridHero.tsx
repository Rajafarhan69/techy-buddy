// Full-bleed hero split by thin grid lines (Recruitment reference). No hooks, works as a server component.
import type { CSSProperties } from "react";
import s from "./GridHero.module.css";

export type GridHeroProps = {
  /** Background image URL. Without it the hero uses a dark forest gradient. */
  image?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  cta?: { label: string; href: string };
  stat?: { value: string; label: string };
  /** Image URLs or initials ("AK"). */
  avatars?: string[];
  avatarsLabel?: string;
  /** Cream card. The play button shows only when href is set, so it always goes somewhere. */
  card?: { title: string; image?: string; note?: string; href?: string };
};

const isImg = (v: string) => /^(https?:|\/|data:)/.test(v);
const tints = ["var(--light)", "var(--butter)", "var(--sky)", "var(--peach)", "var(--lavender)"];

export function GridHero({ image, eyebrow, title, subtitle, cta, stat, avatars = [], avatarsLabel, card }: GridHeroProps) {
  const bg = image ? ({ "--hero-img": `url("${image}")` } as CSSProperties) : undefined;
  return (
    <section className={s.hero} style={bg}>
      <div className={s.lines} aria-hidden="true" />
      <div className={s.top}>
        <div>
          {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
          <h1 className={s.title}>{title}</h1>
        </div>
        {(subtitle || cta) && (
          <div className={s.side}>
            {subtitle && <p className={s.sub}>{subtitle}</p>}
            {cta && <a className={s.cta} href={cta.href}>{cta.label}<span aria-hidden="true">→</span></a>}
          </div>
        )}
      </div>
      <div className={s.bottom}>
        {stat && <div className={s.stat}><b>{stat.value}</b><span>{stat.label}</span></div>}
        {avatars.length > 0 && (
          <div className={s.people}>
            <div className={s.stack}>
              {avatars.map((a, i) => isImg(a)
                // eslint-disable-next-line @next/next/no-img-element
                ? <img key={i} src={a} alt="" />
                : <span key={i} style={{ background: tints[i % tints.length] }}>{a}</span>)}
            </div>
            {avatarsLabel && <p>{avatarsLabel}</p>}
          </div>
        )}
        {card && (
          <div className={s.card}>
            <div className={s.cardImg} style={card.image ? { backgroundImage: `url("${card.image}")` } : undefined}>
              {card.href && (
                <a className={s.play} href={card.href} aria-label={`Play: ${card.title}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
                </a>
              )}
            </div>
            <div><b>{card.title}</b>{card.note && <span>{card.note}</span>}</div>
          </div>
        )}
      </div>
    </section>
  );
}
