"use client";
// 3D mascot playground (owner: A): change colours, ears, accessory and mood live.
import dynamic from "next/dynamic";
import { useState } from "react";
import { SiteNav } from "@/components/Site";
import { PALETTES, type Accessory, type Ears, type Mood3D } from "@/components/fx/Mascot3D";
import l from "../lab.module.css";

const Mascot3D = dynamic(() => import("@/components/fx/Mascot3D").then((m) => m.Mascot3D), { ssr: false });

const LINES = ["Salaam! Main Buddy hoon.", "Mujhe tap karo!", "Mouse ghumao, main dekh raha hoon.", "Theme batao, main badal jaunga."];

export default function MascotLab() {
  const [pal, setPal] = useState("blue");
  const [ears, setEars] = useState<Ears>("fox");
  const [acc, setAcc] = useState<Accessory>("bandana");
  const [mood, setMood] = useState<Mood3D>("idle");
  const [say, setSay] = useState(0);
  const pick = <T extends string>(label: string, opts: T[], v: T, set: (x: T) => void) => (
    <div className={l.ctlRow}><b>{label}</b>{opts.map((o) => <button key={o} type="button" className={o === v ? l.ctlOn : ""} onClick={() => set(o)}>{o}</button>)}</div>
  );
  return (
    <main className="site">
      <SiteNav />
      <p className={l.tag}>Mascot lab · full 3D · move the mouse anywhere, hover and tap him</p>
      <section className={l.mascotStage} style={{ background: `radial-gradient(60% 60% at 50% 40%, ${PALETTES[pal].inner}, ${PALETTES[pal].body}22 70%), #fff` }}>
        <div className={l.bubble} key={say}>{LINES[say % LINES.length]}</div>
        <Mascot3D palette={PALETTES[pal]} ears={ears} accessory={acc} mood={mood} onPoke={() => setSay((n) => n + 1)} style={{ height: 560 }} />
      </section>
      <div className={l.ctl}>
        {pick("Colour", Object.keys(PALETTES), pal, setPal)}
        {pick<Ears>("Ears", ["fox", "cat", "dog", "bear"], ears, setEars)}
        {pick<Accessory>("Accessory", ["bandana", "scarf", "glasses", "apron", "none"], acc, setAcc)}
        {pick<Mood3D>("Mood", ["idle", "happy", "thinking", "wow", "sad"], mood, setMood)}
      </div>
    </main>
  );
}
