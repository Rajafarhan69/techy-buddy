"use client";
// A's element demos (owner: A). Every fx element on one page so we can pick quickly after the brief.
import dynamic from "next/dynamic";
import { Preloader } from "@/components/fx/Preloader";
import { ScrollWords } from "@/components/fx/ScrollWords";
import { SpinBadge } from "@/components/fx/SpinBadge";
import { Magnetic } from "@/components/fx/Magnetic";
import { FlavorSwitch, Can } from "@/components/fx/FlavorSwitch";
import { MascotGuide } from "@/components/fx/MascotGuide";
import { SiteNav } from "@/components/Site";
import l from "./lab.module.css";

// three.js needs the browser, so the helix loads on the client only
const GlassHelix = dynamic(() => import("@/components/fx/GlassHelix").then((m) => m.GlassHelix), { ssr: false });

export default function Lab() {
  return (
    <>
      <Preloader />
      <main className="site">
        <SiteNav />
        <p className={l.tag}>Element lab · A</p>

        <section className={l.navy}>
          <div className={l.navyText}>
            <h1>Discover the art<br />of 3D interaction.</h1>
            <p>Real 3D glass in the browser. Move your mouse: it tilts toward you.</p>
            <Magnetic><a className={l.glowBtn} href="#words">View in 3D →</a></Magnetic>
          </div>
          <div className={l.helix}><GlassHelix /></div>
        </section>

        <section className={l.block} id="words">
          <p className={l.tag}>ScrollWords · scroll slowly</p>
          <ScrollWords text="You're expected to *deliver* *fast,* *accurate* answers, but traditional tools can't keep up with *electrification* demands." />
        </section>

        <section className={l.block}>
          <p className={l.tag}>FlavorSwitch + BounceTitle + SpinBadge · press the arrows</p>
          <FlavorSwitch items={[
            { name: "Coco", title: "Boost your\nenergy", bg: "#BFE6F7", ink: "#123B4A", note: "Cold brew with coconut. Light, smooth, a little sweet.", object: <Can color="#F4F1E8" accent="#123B4A" label="COCO" /> },
            { name: "Haze", title: "Boost your\nenergy", bg: "#F6D9A0", ink: "#4A2A12", note: "Hazelnut latte, roasted and rich.", object: <Can color="#E9C46A" accent="#4A2A12" label="HAZE" /> },
            { name: "Mint", title: "Boost your\nenergy", bg: "#C4EFB4", ink: "#173D1C", note: "Mocha with fresh mint. Cool on a hot day.", object: <Can color="#8FD694" accent="#173D1C" label="MINT" /> },
          ]} />
        </section>

        <section className={l.block}>
          <p className={l.tag}>SpinBadge on its own</p>
          <div style={{ display: "flex", gap: 24, justifyContent: "center", color: "var(--deep)" }}>
            <SpinBadge href="#guide" />
            <SpinBadge text="SCROLL DOWN • SCROLL DOWN • " size={140}>↓</SpinBadge>
          </div>
        </section>

        <section className={l.block} id="guide">
          <p className={l.tag}>MascotGuide · Buddy walks to the button</p>
          <MascotGuide title="Let's talk about your project any time that suits you. We start the next day." cta="Free estimate" />
        </section>
        <div style={{ height: 200 }} />
      </main>
    </>
  );
}
