"use client";
// The game's mascot (kept as <Tabby> so the shell's wiring stays the same): Lurk, a furry green 3D monster with a knife.
// Eyes follow your mouse anywhere on the page; tap it and it roars (eyes go red).
import dynamic from "next/dynamic";
import type { MonsterMood } from "@/components/fx/Monster3D";
import { MONSTER_PALETTES } from "@/components/fx/Monster3D";
import s from "./game.module.css";
import { MonsterLine } from "@/components/b/MonsterLine";

const Monster3D = dynamic(() => import("@/components/fx/Monster3D").then((m) => m.Monster3D), {
  ssr: false,
  loading: () => <div className={s.tabbyLoading} aria-hidden>▲●★◆</div>,
});

type ShellMood = "idle" | "happy" | "thinking" | "wow" | "sad";
const MOOD: Record<ShellMood, MonsterMood> = { idle: "idle", happy: "happy", thinking: "idle", wow: "wow", sad: "sad" };

export function Tabby({ mood, say, size = 220, onPoke, peek = false, walk = false, attack = false }: { mood: ShellMood; say?: string; size?: number; onPoke?: () => void; peek?: boolean; walk?: boolean; attack?: boolean }) {
  return (
    <div className={s.tabby}>
      {say && <MonsterLine text={`Lurk: ${say}`} />}
      <div style={{ width: size, height: size * 1.15 }} className={s.tabbyStage}>
        <Monster3D palette={MONSTER_PALETTES.toxic} mood={attack ? "scare" : MOOD[mood]} peek={peek} walk={walk} slash={attack} onPoke={onPoke}
          label="Lurk, a furry green monster holding a knife. Its eyes follow you. Tap it and it roars." style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
}
