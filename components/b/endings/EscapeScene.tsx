"use client";
// Win scene (owner B). Plays once on mount (~2.6 s): the four tabs close in the order they were first opened
// (home, mail, news, shop), then a mint door outline opens and light spills out. Reduced motion: final frame only.
import { motion, useReducedMotion, type Transition } from "motion/react";
import { L1_TABS, SYMBOLS } from "@/lib/game/puzzles";
import s from "./EscapeScene.module.css";

const CLOSE_ORDER = ["home", "mail", "news", "shop"];
const START = 0.35, STEP = 0.4; // seconds
const DOOR = START + STEP * 3 + 0.55;
const EASE = [0.22, 1, 0.36, 1] as const;

export function EscapeScene({ loops }: { loops: number }) {
  const still = useReducedMotion() === true;
  const t = (v: Transition): Transition => (still ? { duration: 0 } : v);
  const order = CLOSE_ORDER.map((id) => L1_TABS.find((x) => x.id === id)?.title ?? id).join(", ");
  const label = `Win scene: the four tabs close one by one in the order they were first opened (${order}). `
    + "Then a door opens and light spills out. Connection closed. You are out."
    + (loops > 0 ? ` Fake exits tried: ${loops}.` : "");

  return (
    <div className={s.scene} role="img" aria-label={label}>
      <div className={s.strip}>
        {L1_TABS.map((tab) => {
          const at = START + CLOSE_ORDER.indexOf(tab.id) * STEP;
          const m = SYMBOLS[tab.sym];
          return (
            <motion.div key={tab.id} className={s.tab}
              initial={still ? false : { maxWidth: 170, opacity: 1 }}
              animate={{ maxWidth: 0, opacity: 0, paddingLeft: 0, paddingRight: 0, marginRight: 0 }}
              transition={still ? { duration: 0 } : { delay: at + 0.18, duration: 0.32, ease: EASE }}>
              <span className={s.sym} style={{ background: m.color }}>{m.char}</span>
              <span className={s.title}>{tab.title}</span>
              <motion.span className={s.x}
                initial={false}
                animate={still ? {} : { scale: [1, 0.72, 1], backgroundColor: ["rgba(255,255,255,0)", "rgba(94,230,176,.35)", "rgba(255,255,255,0)"] }}
                transition={{ delay: at, duration: 0.22, times: [0, 0.5, 1] }}>✕</motion.span>
            </motion.div>
          );
        })}
      </div>

      <div className={s.stage}>
        <svg className={s.door} viewBox="0 0 120 130" aria-hidden="true">
          <defs>
            <linearGradient id="esc-light" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#EFFFF7" stopOpacity=".95" />
              <stop offset="1" stopColor="#5EE6B0" stopOpacity=".55" />
            </linearGradient>
            <linearGradient id="esc-spill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5EE6B0" stopOpacity=".55" />
              <stop offset="1" stopColor="#5EE6B0" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* circuit traces leading to the door */}
          <path className={s.trace} d="M4 40h18M4 70h18M98 30h18M98 88h18M22 40v-8M98 88v8" />
          <circle className={s.node} cx="4" cy="40" r="2" /><circle className={s.node} cx="4" cy="70" r="2" />
          <circle className={s.node} cx="116" cy="30" r="2" /><circle className={s.node} cx="116" cy="88" r="2" />
          {/* light behind the door + spill on the floor */}
          <motion.rect x="34" y="14" width="52" height="92" rx="3" fill="url(#esc-light)"
            initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={t({ delay: DOOR, duration: 0.5 })} />
          <motion.path d="M34 106h52l30 22H4z" fill="url(#esc-spill)"
            initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={t({ delay: DOOR + 0.15, duration: 0.6 })} />
          {/* frame */}
          <rect className={s.frame} x="30" y="10" width="60" height="98" rx="5" />
          {/* door leaf, hinged on the left */}
          <motion.g style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
            initial={still ? false : { scaleX: 1, skewY: 0 }} animate={{ scaleX: 0.16, skewY: -6 }}
            transition={t({ delay: DOOR, duration: 0.7, ease: EASE })}>
            <rect className={s.leaf} x="34" y="14" width="52" height="92" rx="3" />
            <circle className={s.knob} cx="78" cy="62" r="2.6" />
          </motion.g>
        </svg>

        <motion.div className={s.text}
          initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={t({ delay: DOOR + 0.35, duration: 0.5, ease: EASE })}>
          <p className={s.line}>Connection closed. You are out.</p>
          {loops > 0 && <p className={s.loops}>Fake exits tried: {loops}</p>}
        </motion.div>
      </div>
    </div>
  );
}
