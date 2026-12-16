"use client";
// Huge thin headline (Lodge). Lines rise in one after another when visible; fadedIndex line sits at 45%.
import { useInView } from "./useInView";
import s from "./ThinBigTitle.module.css";

export function ThinBigTitle({ lines, fadedIndex, as: Tag = "h2", align = "left", className }: {
  lines: string[]; fadedIndex?: number; as?: "h1" | "h2" | "h3"; align?: "left" | "center"; className?: string;
}) {
  const [ref, inView] = useInView<HTMLHeadingElement>(0.2);
  return (
    <Tag ref={ref} className={`${s.title} ${inView ? s.on : ""} ${className ?? ""}`} style={{ textAlign: align }}>
      {lines.map((l, i) => (
        <span key={i} className={`${s.mask} ${i === fadedIndex ? s.faded : ""}`}>
          <span className={s.line} style={{ transitionDelay: `${i * 140}ms` }}>{l}</span>
        </span>
      ))}
    </Tag>
  );
}
