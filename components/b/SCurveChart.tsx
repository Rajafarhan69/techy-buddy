"use client";
// SVG S-curve that draws itself when scrolled into view (ZeBeyond). Points sit along the curve
// (getPointAtLength), spread evenly. Labels are HTML so they stay readable at 375px.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "./useInView";
import s from "./SCurveChart.module.css";

export type CurvePoint = { label: string; icon?: ReactNode };

const W = 1000, H = 500;
const AXIS_X = 110, AXIS_Y = 460;
const CURVE = "M 130 430 C 520 430, 560 80, 950 80";

export function SCurveChart({ points, yLabels = ["LOW", "HIGH"], xLabels = ["FEW", "MANY"], yTitle, xTitle, caption }: {
  points: CurvePoint[];
  /** [bottom, top] */
  yLabels?: [string, string];
  /** [left, right] */
  xLabels?: [string, string];
  yTitle?: string;
  xTitle?: string;
  caption?: string;
}) {
  const [ref, inView] = useInView<HTMLElement>(0.3);
  const pathRef = useRef<SVGPathElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number }[]>([]);
  const n = points.length;
  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    setPos(Array.from({ length: n }, (_, i) => {
      const pt = p.getPointAtLength((len * (i + 1)) / (n + 1));
      return { x: pt.x, y: pt.y };
    }));
  }, [n]);

  const label = [yTitle && `${yTitle} from ${yLabels[0]} to ${yLabels[1]}`, xTitle && `${xTitle} from ${xLabels[0]} to ${xLabels[1]}`]
    .filter(Boolean).join(", ");
  return (
    <figure ref={ref} className={`${s.wrap} ${inView ? s.on : ""}`}>
      <div className={s.plot}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`S-curve${label ? `: ${label}` : ""}. Steps: ${points.map((p) => p.label).join(", ")}`}>
          <line className={s.axis} x1={AXIS_X} y1={24} x2={AXIS_X} y2={AXIS_Y} />
          <line className={s.axis} x1={AXIS_X} y1={AXIS_Y} x2={W - 20} y2={AXIS_Y} />
          <path ref={pathRef} d={CURVE} pathLength={1} className={s.curve} />
        </svg>
        <span className={s.y} style={{ top: "4%" }}>{yLabels[1]}</span>
        <span className={s.y} style={{ top: "84%" }}>{yLabels[0]}</span>
        {yTitle && <span className={s.yTitle}>{yTitle}</span>}
        {pos.map((p, i) => (
          <div key={points[i].label} className={`${s.pt} ${i % 2 ? s.up : ""}`}
            style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, transitionDelay: `${700 + i * 180}ms` }}>
            <span className={s.dot}>{points[i].icon}</span>
            <span className={s.lbl}>{points[i].label}</span>
          </div>
        ))}
      </div>
      <div className={s.x}><span>{xLabels[0]}</span>{xTitle && <span className={s.xTitle}>{xTitle}</span>}<span>{xLabels[1]}</span></div>
      {caption && <figcaption className={s.cap}>{caption}</figcaption>}
    </figure>
  );
}
