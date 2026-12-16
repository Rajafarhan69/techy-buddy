"use client";
// Tabby: the 3D cat who lives in the Loop Browser. Same rig as Mascot3D, re-themed (cat ears, glasses, blue + mint).
import dynamic from "next/dynamic";
import type { Mood3D, Palette } from "@/components/fx/Mascot3D";
import s from "./game.module.css";

const Mascot3D = dynamic(() => import("@/components/fx/Mascot3D").then((m) => m.Mascot3D), {
  ssr: false,
  loading: () => <div className={s.tabbyLoading} aria-hidden>▲●★◆</div>,
});

export const TABBY: Palette = { body: "#4C6FFF", belly: "#F4F6FA", accent: "#5EE6B0", inner: "#FFC7D3", dark: "#0B1020" };

export function Tabby({ mood, say, size = 220, onPoke }: { mood: Mood3D; say?: string; size?: number; onPoke?: () => void }) {
  return (
    <div className={s.tabby}>
      {say && <p className={s.bubble} aria-live="polite"><b>Tabby:</b> {say}</p>}
      <div style={{ width: size, height: size }} className={s.tabbyStage}>
        <Mascot3D palette={TABBY} ears="cat" accessory="glasses" mood={mood} onPoke={onPoke}
          label="Tabby, a 3D cat who guides you. Tap for a word of advice." style={{ width: "100%", height: "100%", minHeight: 0 }} />
      </div>
    </div>
  );
}
