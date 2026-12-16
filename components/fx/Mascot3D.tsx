"use client";
// Full 3D mascot: a glossy vinyl-toy animal built from simple shapes (no model files), lit in real time.
// It is alive: breathes, blinks, wags its tail, turns its head and body toward the mouse anywhere on the page,
// perks its ears and smiles on hover, and jumps + waves when tapped. Colours, ears and accessory are props,
// so one character can be re-themed for any project (fox, dog, cat, bear...).
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export type Mood3D = "idle" | "happy" | "thinking" | "wow" | "sad";
export type Ears = "fox" | "cat" | "dog" | "bear";
export type Accessory = "bandana" | "scarf" | "glasses" | "apron" | "none";
export type Palette = { body: string; belly: string; accent: string; inner: string; dark: string };

export const PALETTES: Record<string, Palette> = {
  blue: { body: "#2F6BFF", belly: "#F4F6FA", accent: "#1A4FD6", inner: "#F4F6FA", dark: "#14213D" },
  fox: { body: "#F08A2C", belly: "#FFF4E6", accent: "#2BB3A3", inner: "#FFE2C4", dark: "#2A1A12" },
  mint: { body: "#34C27F", belly: "#F3FFF8", accent: "#103D2B", inner: "#E1F1E7", dark: "#141A1F" },
  plum: { body: "#7A5CFA", belly: "#F6F3FF", accent: "#F2C14E", inner: "#ECEAFB", dark: "#1D1736" },
};

type Props = {
  palette?: Palette; ears?: Ears; accessory?: Accessory; mood?: Mood3D;
  /** Called when the mascot is tapped (after it jumps). */
  onPoke?: () => void; className?: string; style?: React.CSSProperties; label?: string;
};

// Glossy vinyl material shared by every part of one colour
function useVinyl(color: string, rough = 0.32) {
  return useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.3 }), [color, rough]);
}

// Page-wide pointer in -1..1 (the mascot looks at the mouse even when it is outside the canvas)
const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });
}

function Character({ palette, ears, accessory, mood: moodProp, onPoke }: Required<Pick<Props, "palette" | "ears" | "accessory" | "mood">> & { onPoke?: () => void }) {
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null), pupils = useRef<THREE.Group>(null), tail = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null), armL = useRef<THREE.Group>(null), earL = useRef<THREE.Group>(null), earR = useRef<THREE.Group>(null);
  const browL = useRef<THREE.Mesh>(null), browR = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const [tapMood, setTapMood] = useState<Mood3D | null>(null);
  const jump = useRef(0), wave = useRef(0), blink = useRef(0), nextBlink = useRef(2);
  const mood: Mood3D = tapMood ?? (hover && moodProp === "idle" ? "happy" : moodProp);

  const m = { body: useVinyl(palette.body), belly: useVinyl(palette.belly, 0.4), accent: useVinyl(palette.accent, 0.5),
    inner: useVinyl(palette.inner, 0.45), dark: useVinyl(palette.dark, 0.15), white: useVinyl("#FFFFFF", 0.1), pink: useVinyl("#F07A8A", 0.35) };

  useEffect(() => { if (!tapMood) return; const t = setTimeout(() => setTapMood(null), 1800); return () => clearTimeout(t); }, [tapMood]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime, d = THREE.MathUtils.damp;
    const px = pointer.x, py = pointer.y;
    if (root.current) {
      // jump arc after a tap
      jump.current = Math.max(0, jump.current - dt * 1.6);
      const j = Math.sin(jump.current * Math.PI) * 0.6;
      root.current.position.y = Math.sin(t * 2) * 0.03 + j;
      root.current.rotation.y = d(root.current.rotation.y, px * 0.55, 3, dt); // whole body turns left/right
    }
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 2.4) * 0.015; // breathing
    if (head.current) {
      head.current.rotation.y = d(head.current.rotation.y, px * 0.45, 5, dt);
      head.current.rotation.x = d(head.current.rotation.x, -py * 0.3 + (mood === "sad" ? 0.25 : 0), 5, dt);
      head.current.rotation.z = d(head.current.rotation.z, mood === "thinking" ? 0.22 : Math.sin(t * 1.3) * 0.04, 4, dt);
    }
    if (pupils.current) {
      pupils.current.position.x = d(pupils.current.position.x, px * 0.05, 8, dt);
      pupils.current.position.y = d(pupils.current.position.y, py * 0.04 + (mood === "thinking" ? 0.05 : 0), 8, dt);
    }
    // blink every few seconds
    nextBlink.current -= dt;
    if (nextBlink.current < 0) { blink.current = 1; nextBlink.current = 2.5 + Math.random() * 3; }
    blink.current = Math.max(0, blink.current - dt * 7);
    if (eyes.current) {
      const open = mood === "happy" ? 0.55 : mood === "wow" ? 1.15 : 1;
      eyes.current.scale.y = d(eyes.current.scale.y, open * (1 - Math.sin(blink.current * Math.PI) * 0.92), 20, dt);
    }
    if (tail.current) tail.current.rotation.z = Math.sin(t * (mood === "happy" || hover ? 9 : 3.5)) * (mood === "sad" ? 0.08 : 0.35);
    // ears perk up on hover / wow, droop when sad
    const earTilt = mood === "sad" ? 0.5 : hover || mood === "wow" ? -0.12 : 0.05;
    if (earL.current) earL.current.rotation.z = d(earL.current.rotation.z, 0.32 + earTilt + Math.sin(t * 3) * 0.02, 6, dt);
    if (earR.current) earR.current.rotation.z = d(earR.current.rotation.z, -0.32 - earTilt - Math.sin(t * 3 + 1) * 0.02, 6, dt);
    // arms: wave after tap, thinking hand to chin, otherwise relaxed swing
    wave.current = Math.max(0, wave.current - dt * 0.7);
    if (armR.current) {
      const target = wave.current > 0 ? 2.6 + Math.sin(t * 14) * 0.35 : mood === "thinking" ? -1.9 : 0.35 + Math.sin(t * 2) * 0.05;
      armR.current.rotation.z = d(armR.current.rotation.z, target, 8, dt);
    }
    if (armL.current) armL.current.rotation.z = d(armL.current.rotation.z, mood === "wow" ? -2.4 : -0.35 - Math.sin(t * 2) * 0.05, 8, dt);
    const browY = mood === "sad" ? -0.03 : mood === "wow" ? 0.08 : 0, browR_ = mood === "sad" ? -0.35 : mood === "thinking" ? 0.3 : 0;
    if (browL.current) { browL.current.position.y = d(browL.current.position.y, 0.44 + browY, 8, dt); browL.current.rotation.z = d(browL.current.rotation.z, Math.PI / 2 - browR_, 8, dt); }
    if (browR.current) { browR.current.position.y = d(browR.current.position.y, 0.44 + browY + (mood === "thinking" ? 0.06 : 0), 8, dt); browR.current.rotation.z = d(browR.current.rotation.z, Math.PI / 2 + browR_, 8, dt); }
  });

  const poke = () => {
    jump.current = 1; wave.current = 1.6;
    const cycle: Mood3D[] = ["happy", "wow", "thinking", "happy"];
    setTapMood(cycle[Math.floor(Math.random() * cycle.length)]);
    onPoke?.();
  };

  // fox/cat ears: a soft triangle (cone flattened front-to-back); dog: floppy; bear: round
  const earGeo = useMemo(() => (ears === "dog" || ears === "bear" ? null : new THREE.ConeGeometry(0.36, ears === "cat" ? 0.58 : 0.78, 32)), [ears]);
  const earScale: [number, number, number] = [1, 1, 0.42];
  const smile = mood === "happy" || mood === "wow";

  return (
    <group ref={root} onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }} onClick={(e) => { e.stopPropagation(); poke(); }}>
      {/* legs + feet */}
      {[-0.27, 0.27].map((x) => (
        <group key={x} position={[x, 0.32, 0]}>
          <mesh material={m.body} castShadow><capsuleGeometry args={[0.19, 0.28, 8, 24]} /></mesh>
          <mesh material={m.belly} position={[0, -0.24, 0.08]} scale={[1, 0.6, 1.25]}><sphereGeometry args={[0.21, 32, 32]} /></mesh>
        </group>
      ))}
      {/* body */}
      <group ref={body} position={[0, 0.95, 0]}>
        <mesh material={m.body} castShadow scale={[1.05, 1, 0.92]}><capsuleGeometry args={[0.55, 0.3, 12, 48]} /></mesh>
        <mesh material={m.belly} position={[0, -0.05, 0.3]} scale={[0.78, 0.95, 0.5]}><sphereGeometry args={[0.52, 48, 48]} /></mesh>
        {/* arms pivot at the shoulder */}
        <group ref={armL} position={[-0.5, 0.3, 0]}><mesh material={m.body} position={[0, -0.28, 0]} castShadow><capsuleGeometry args={[0.14, 0.36, 8, 24]} /></mesh>
          <mesh material={m.belly} position={[0, -0.55, 0.02]}><sphereGeometry args={[0.15, 24, 24]} /></mesh></group>
        <group ref={armR} position={[0.5, 0.3, 0]}><mesh material={m.body} position={[0, -0.28, 0]} castShadow><capsuleGeometry args={[0.14, 0.36, 8, 24]} /></mesh>
          <mesh material={m.belly} position={[0, -0.55, 0.02]}><sphereGeometry args={[0.15, 24, 24]} /></mesh></group>
        {/* tail */}
        <group ref={tail} position={[0.25, -0.35, -0.45]}>
          <mesh material={m.body} position={[0.32, 0.22, -0.1]} rotation={[0.3, 0, -0.9]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.2, 32, 32]} /></mesh>
          <mesh material={m.belly} position={[0.6, 0.48, -0.16]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.15, 32, 32]} /></mesh>
        </group>
        {/* accessories */}
        {(accessory === "bandana" || accessory === "scarf") && (
          <group position={[0, 0.5, 0.02]}>
            <mesh material={m.accent} rotation={[Math.PI / 2 - 0.12, 0, 0]}><torusGeometry args={[0.48, accessory === "scarf" ? 0.14 : 0.09, 16, 48]} /></mesh>
            {accessory === "bandana"
              ? <mesh material={m.accent} position={[0, -0.18, 0.47]} rotation={[0.35, 0, Math.PI]} scale={[1, 1, 0.35]}><coneGeometry args={[0.3, 0.42, 3]} /></mesh>
              : <mesh material={m.accent} position={[-0.22, -0.3, 0.5]} rotation={[0.25, 0, 0.15]}><boxGeometry args={[0.2, 0.45, 0.09]} /></mesh>}
          </group>
        )}
        {accessory === "apron" && (
          <group position={[0, -0.05, 0.43]}>
            <mesh material={m.accent} scale={[1, 1.2, 0.25]}><sphereGeometry args={[0.38, 32, 32, 0, Math.PI * 2, 0.3, 2.2]} /></mesh>
            <mesh material={m.dark} position={[0, 0.05, 0.1]}><sphereGeometry args={[0.05, 16, 16]} /></mesh>
          </group>
        )}
      </group>
      {/* head */}
      <group ref={head} position={[0, 2.05, 0]}>
        <mesh material={m.body} castShadow scale={[1.2, 1.0, 1.02]}><sphereGeometry args={[0.74, 64, 64]} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} material={m.belly} position={[k * 0.55, -0.22, 0.3]} rotation={[0, 0, k * 0.5]} scale={[0.7, 0.45, 0.6]}><sphereGeometry args={[0.36, 32, 32]} /></mesh>)}
        {/* white face mask + muzzle */}
        <mesh material={m.belly} position={[0, -0.2, 0.42]} scale={[1.25, 0.75, 0.75]}><sphereGeometry args={[0.42, 48, 48]} /></mesh>
        <mesh material={m.dark} position={[0, -0.06, 0.76]} scale={[1.25, 0.9, 0.9]}><sphereGeometry args={[0.085, 24, 24]} /></mesh>
        <mesh material={m.white} position={[0.03, -0.03, 0.83]}><sphereGeometry args={[0.022, 12, 12]} /></mesh>
        {/* mouth: a smile curve, or open with tongue when happy */}
        {smile ? (
          <group position={[0, -0.27, 0.69]}>
            <mesh material={m.dark} scale={[1.3, 0.8, 0.5]}><sphereGeometry args={[0.11, 32, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
            <mesh material={m.pink} position={[0, -0.05, 0.02]} scale={[1, 0.6, 0.6]}><sphereGeometry args={[0.08, 24, 24]} /></mesh>
          </group>
        ) : (
          <mesh material={m.dark} position={[0, -0.24, 0.72]} rotation={[0.2, 0, mood === "sad" ? 0 : Math.PI]}><torusGeometry args={[0.07, 0.017, 8, 24, Math.PI]} /></mesh>
        )}
        {/* eyes: white, big dark iris, two sparkles; whole group squashes to blink */}
        <group ref={eyes} position={[0, 0.1, 0.66]}>
          {[-0.27, 0.27].map((x) => <mesh key={x} material={m.white} position={[x, 0, 0]} scale={[0.9, 1.12, 0.55]}><sphereGeometry args={[0.2, 32, 32]} /></mesh>)}
          <group ref={pupils}>
            {[-0.27, 0.27].map((x) => (
              <group key={x} position={[x, -0.01, 0.08]}>
                <mesh material={m.dark} scale={[0.85, 1, 0.5]}><sphereGeometry args={[0.15, 32, 32]} /></mesh>
                <mesh material={m.white} position={[0.04, 0.05, 0.06]}><sphereGeometry args={[0.035, 16, 16]} /></mesh>
                <mesh material={m.white} position={[-0.035, -0.04, 0.06]}><sphereGeometry args={[0.015, 12, 12]} /></mesh>
              </group>
            ))}
          </group>
        </group>
        <mesh ref={browL} material={m.dark} position={[-0.27, 0.44, 0.7]} rotation={[0, 0, 0]}><capsuleGeometry args={[0.028, 0.1, 4, 8]} /></mesh>
        <mesh ref={browR} material={m.dark} position={[0.27, 0.44, 0.7]} rotation={[0, 0, 0]}><capsuleGeometry args={[0.025, 0.12, 4, 8]} /></mesh>
        {/* blush */}
        {[-0.45, 0.45].map((x) => <mesh key={x} material={m.pink} position={[x, -0.12, 0.5]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.08, 16, 16]} /></mesh>)}
        {/* ears */}
        {[-1, 1].map((s) => (
          <group key={s} ref={s < 0 ? earL : earR} position={[s * 0.5, 0.58, 0]}>
            {earGeo ? (
              <group position={[0, 0.26, 0]}>
                <mesh material={m.body} geometry={earGeo} scale={earScale} castShadow />
                <mesh material={m.inner} geometry={earGeo} position={[0, -0.05, 0.07]} scale={[0.62, 0.72, 0.2]} />
              </group>
            ) : ears === "bear" ? (
              <group><mesh material={m.body}><sphereGeometry args={[0.22, 32, 32]} /></mesh>
                <mesh material={m.inner} position={[0, 0, 0.12]} scale={[0.65, 0.65, 0.3]}><sphereGeometry args={[0.22, 32, 32]} /></mesh></group>
            ) : (
              <mesh material={m.accent} position={[s * 0.12, -0.25, 0]} rotation={[0, 0, s * 0.3]} scale={[0.6, 1.4, 0.35]}><sphereGeometry args={[0.28, 32, 32]} /></mesh>
            )}
          </group>
        ))}
        {accessory === "glasses" && (
          <group position={[0, 0.12, 0.78]}>
            {[-0.25, 0.25].map((x) => <mesh key={x} material={m.dark} position={[x, 0, 0]}><torusGeometry args={[0.19, 0.025, 12, 40]} /></mesh>)}
            <mesh material={m.dark}><boxGeometry args={[0.14, 0.03, 0.03]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
}

export function Mascot3D({ palette = PALETTES.blue, ears = "fox", accessory = "bandana", mood = "idle", onPoke, className, style, label = "Buddy, the 3D mascot. Tap it." }: Props) {
  return (
    <div className={className} style={{ width: "100%", height: "100%", minHeight: 320, touchAction: "pan-y", ...style }} role="img" aria-label={label}>
      <Canvas shadows camera={{ position: [0, 1.6, 7.4], fov: 30 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}
        onCreated={({ camera }) => camera.lookAt(0, 1.3, 0)}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <group position={[0, -0.15, 0]}>
          <Character palette={palette} ears={ears} accessory={accessory} mood={mood} onPoke={onPoke} />
          <ContactShadows position={[0, 0.02, 0]} opacity={0.35} scale={5} blur={2.6} far={2} />
        </group>
        <Environment resolution={256}>
          <Lightformer intensity={2.5} position={[0, 5, 3]} scale={[8, 3, 1]} />
          <Lightformer intensity={1.5} position={[-5, 1, 2]} scale={[2, 6, 1]} />
          <Lightformer intensity={1} position={[5, 2, -2]} scale={[2, 6, 1]} color={palette.body} />
        </Environment>
      </Canvas>
    </div>
  );
}
