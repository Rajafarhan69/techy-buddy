"use client";
// Furry 3D monster with a horror touch (fangs, stitched scar, eyes that turn red when it roars).
// Built from shapes in code: thousands of instanced fur strands, ridged horns, glossy eyes. No model files.
// Alive: breathes, blinks, follows the mouse anywhere on the page, grins on hover, roars + shakes on tap.
// `peek`: it slides in from the right edge and leans in, like it is peeking into the page.
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export type MonsterMood = "idle" | "happy" | "scare" | "sad" | "wow";
export type MonsterPalette = { fur: string; tip: string; horn: string; iris: string; mouth: string; nose: string };

export const MONSTER_PALETTES: Record<string, MonsterPalette> = {
  plum: { fur: "#8A3FD0", tip: "#D9A6FF", horn: "#6A4AB8", iris: "#1E9E8E", mouth: "#4A0A14", nose: "#E07A9A" },
  toxic: { fur: "#4FA82A", tip: "#B8F07A", horn: "#8A5AD0", iris: "#1E9E8E", mouth: "#4A0A14", nose: "#E07A9A" },
  blood: { fur: "#C0283A", tip: "#FF8A7A", horn: "#8A5AD0", iris: "#1E9E8E", mouth: "#4A0A14", nose: "#F28FA0" },
};

const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });
}

// Fur: short tapered strands over an ellipsoid, pointing out along the surface normal with a little random lean.
function Fur({ count, radius, scale, base, tip, position }: { count: number; radius: number; scale: [number, number, number]; base: string; tip: string; position?: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.021, 0.3, 4); g.translate(0, 0.13, 0);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const k = 0.32 + 0.68 * Math.min(1, Math.max(0, (pos.getY(i) + 0.02) / 0.3)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, vertexColors: true }), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), c0 = new THREE.Color(base), c1 = new THREE.Color(tip), c = new THREE.Color();
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      const n = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
      o.position.set(n.x * radius * scale[0], n.y * radius * scale[1], n.z * radius * scale[2]);
      const dir = n.clone().multiplyScalar(0.55).add(new THREE.Vector3((Math.random() - .5) * .35, -0.55 - Math.random() * .25, (Math.random() - .5) * .35)).normalize();
      o.quaternion.setFromUnitVectors(up, dir);
      // face stays clear: very short fuzz where the eyes and mouth are
      const face = scale[1] < 1.2 && n.z > 0.5 && n.y > -0.55 && n.y < 0.72;
      const s = face ? 0.22 + Math.random() * 0.12 : 0.55 + Math.random() * 0.55; o.scale.set(s * 0.9, s * (0.7 + Math.random() * 0.5), s * 0.9);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      // blood: stained patches around the mouth/chin and one shoulder
      const stained = (n.z > 0.5 && n.y < -0.35 && n.y > -0.85 && Math.random() < 0.55) || (n.x > 0.55 && n.y < 0 && n.y > -0.5 && n.z > 0 && Math.random() < 0.4);
      m.setColorAt(i, stained ? c.set(Math.random() < 0.5 ? "#7A0A14" : "#A0101E") : c.copy(c0).lerp(c1, Math.random() * 0.6));
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count, radius, scale, base, tip]);
  return <instancedMesh ref={ref} args={[geo, mat, count]} position={position} castShadow />;
}

// Horn: a curved chain of shrinking spheres = ridged horn.
function Horn({ side, color }: { side: 1 | -1; color: string }) {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.6 }), [color]);
  const pts = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(side * 0.55, 0.25, 0), new THREE.Vector3(side * 0.6, 0.95, -0.05), new THREE.Vector3(side * 0.12, 1.35, -0.1));
    return Array.from({ length: 40 }, (_, i) => ({ p: curve.getPoint(i / 39), r: (0.22 * (1 - i / 42) + 0.012) * (i % 3 === 0 ? 1.06 : 1) }));
  }, [side]);
  return <group>{pts.map((q, i) => <mesh key={i} material={mat} position={q.p} castShadow><sphereGeometry args={[q.r, 20, 16]} /></mesh>)}</group>;
}

// Chef's knife: extruded blade profile with a bevelled edge, steel bolster, wooden handle with 3 rivets, blood smeared on both faces.
function Knife({ blood }: { blood: THREE.Material }) {
  const parts = useMemo(() => {
    const blade = new THREE.Shape();
    blade.moveTo(-0.1, 0); blade.lineTo(0.11, 0); blade.lineTo(0.11, 0.5);
    blade.quadraticCurveTo(0.11, 0.92, -0.08, 1.12); blade.lineTo(-0.1, 1.06); blade.lineTo(-0.1, 0);
    const bladeGeo = new THREE.ExtrudeGeometry(blade, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 });
    bladeGeo.translate(0, 0, -0.004);
    const smear = new THREE.Shape();
    smear.moveTo(0.1, 0.3); smear.lineTo(0.1, 0.62); smear.quadraticCurveTo(0.09, 0.8, 0.02, 0.92);
    smear.quadraticCurveTo(0.0, 0.8, 0.04, 0.7); smear.quadraticCurveTo(0.01, 0.6, 0.05, 0.52);
    smear.lineTo(0.03, 0.36); smear.quadraticCurveTo(0.05, 0.3, 0.1, 0.3);
    const smearGeo = new THREE.ShapeGeometry(smear, 16);
    return {
      bladeGeo, smearGeo,
      steel: new THREE.MeshPhysicalMaterial({ color: "#C9CED3", metalness: 1, roughness: 0.16, clearcoat: 0.6, envMapIntensity: 2.2 }),
      wood: new THREE.MeshPhysicalMaterial({ color: "#3A2014", roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.3 }),
      rivet: new THREE.MeshPhysicalMaterial({ color: "#E7D7B0", metalness: 1, roughness: 0.25 }),
    };
  }, []);
  return (
    <group position={[0, 0.25, 0]}>
      <mesh geometry={parts.bladeGeo} material={parts.steel} castShadow />
      <mesh geometry={parts.smearGeo} material={blood} position={[0, 0, 0.0125]} />
      <mesh geometry={parts.smearGeo} material={blood} position={[0, 0, -0.0125]} rotation={[0, Math.PI, 0]} scale={[-1, 1, 1]} />
      <mesh material={blood} position={[0.1, 0.27, 0.014]}><capsuleGeometry args={[0.012, 0.06, 4, 8]} /></mesh>
      <mesh material={parts.steel} position={[0, -0.025, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.035, 0.2, 8, 16]} /></mesh>
      <RoundedBox args={[0.17, 0.46, 0.075]} radius={0.034} smoothness={4} position={[0.005, -0.29, 0]} material={parts.wood} castShadow />
      {[-0.15, -0.29, -0.43].map((y) => (
        <mesh key={y} material={parts.rivet} position={[0.005, y, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.082, 16]} /></mesh>
      ))}
    </group>
  );
}

const EYES: [number, number, number][] = [[-0.37, 0.28, 0.3], [0.39, 0.3, 0.34]];

function Monster({ palette, mood: moodProp, peek, walk, slash, onPoke }: { palette: MonsterPalette; mood: MonsterMood; peek: boolean; walk: boolean; slash: boolean; onPoke?: () => void }) {
  const walkW = useRef(0), slashAt = useRef(-1);
  const root = useRef<THREE.Group>(null), head = useRef<THREE.Group>(null), lids = useRef<THREE.Group>(null);
  const pupils = useRef<THREE.Group>(null), mouth = useRef<THREE.Mesh>(null), armR = useRef<THREE.Group>(null), armL = useRef<THREE.Group>(null);
  const browL = useRef<THREE.Mesh>(null), browR = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const [roar, setRoar] = useState(false);
  const roarT = useRef(0), blink = useRef(0), nextBlink = useRef(2), enter = useRef(peek ? 0 : 1);
  const mood: MonsterMood = roar ? "scare" : hover && moodProp === "idle" ? "happy" : moodProp;

  const m = useMemo(() => ({
    fur: new THREE.MeshPhysicalMaterial({ color: palette.fur, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(palette.tip), sheenRoughness: 0.5 }),
    white: new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.05, clearcoat: 1 }),
    iris: new THREE.MeshPhysicalMaterial({ color: palette.iris, roughness: 0.1, clearcoat: 1, emissive: new THREE.Color("#000") }),
    black: new THREE.MeshPhysicalMaterial({ color: "#05060A", roughness: 0.05, clearcoat: 1 }),
    mouth: new THREE.MeshStandardMaterial({ color: palette.mouth, roughness: 0.6 }),
    tooth: new THREE.MeshPhysicalMaterial({ color: "#FFF8EC", roughness: 0.2, clearcoat: 1 }),
    nose: new THREE.MeshPhysicalMaterial({ color: palette.nose, roughness: 0.3, clearcoat: 0.8 }),
    stitch: new THREE.MeshStandardMaterial({ color: "#1A0A10", roughness: 0.8 }),
    claw: new THREE.MeshPhysicalMaterial({ color: "#5A0A12", roughness: 0.2, clearcoat: 1 }),
    steel: new THREE.MeshPhysicalMaterial({ color: "#E9EDF0", metalness: 0.55, roughness: 0.22, clearcoat: 1, emissive: new THREE.Color("#3A3F44") }),
    handle: new THREE.MeshPhysicalMaterial({ color: "#1A1110", roughness: 0.5, clearcoat: 0.5 }),
    muzzle: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(palette.fur).lerp(new THREE.Color(palette.tip), 0.55), roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(palette.tip) }),
    blood: new THREE.MeshPhysicalMaterial({ color: "#8E0612", roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
    inner: new THREE.MeshStandardMaterial({ color: palette.nose, roughness: 0.6 }),
  }), [palette]);
  const red = useMemo(() => new THREE.Color("#C4121F"), []), glow = useMemo(() => new THREE.Color("#FF1A1A"), []);
  const iris = useMemo(() => new THREE.Color(palette.iris), [palette.iris]), none = useMemo(() => new THREE.Color("#000"), []);

  useEffect(() => { if (!roar) return; const t = setTimeout(() => setRoar(false), 1500); return () => clearTimeout(t); }, [roar]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime, d = THREE.MathUtils.damp, px = pointer.x, py = pointer.y;
    enter.current = Math.min(1, enter.current + dt * 0.55);
    const e = 1 - Math.pow(1 - enter.current, 3);
    roarT.current = roar ? roarT.current + dt : 0;
    // walk weight eases in/out so starting and stopping is never a jump
    walkW.current = d(walkW.current, walk ? 1 : 0, 5, dt);
    const w = walkW.current, step = t * 6.5;
    // knife swing timeline (seconds since the swing started)
    if (slash && slashAt.current < 0) slashAt.current = t;
    if (!slash) slashAt.current = -1;
    const st = slashAt.current < 0 ? -1 : t - slashAt.current;
    const ease = (x: number) => x * x * (3 - 2 * x), seg = (a: number, b: number) => Math.min(1, Math.max(0, (st - a) / (b - a)));
    // arm angle: rest -> wind up over the head -> fast strike -> bounce back off the button -> settle
    let armZ = 0.35 + Math.sin(t * 2) * 0.05, lean = 0, shake = 0;
    if (st >= 0) {
      const up = ease(seg(0, 0.45)), down = ease(seg(0.45, 0.58)), back = ease(seg(0.58, 0.8)), rest = ease(seg(0.8, 1.5));
      armZ = THREE.MathUtils.lerp(THREE.MathUtils.lerp(THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.35, 2.7, up), 0.75, down), 1.7, back), 0.5, rest);
      lean = -0.12 * up + 0.32 * down - 0.42 * back + 0.22 * rest;
      shake = st > 0.85 ? Math.sin((st - 0.85) * 16) * 0.32 * Math.max(0, 1 - (st - 0.85) / 0.75) : 0;
    }
    if (root.current) {
      root.current.position.x = peek ? THREE.MathUtils.lerp(3.2, -0.15, e) : 0;
      const idleZ = peek ? THREE.MathUtils.lerp(0, 0.16, e) + Math.sin(t * 1.4) * 0.02 : Math.sin(t * 1.2) * 0.015;
      root.current.rotation.z = idleZ * (1 - w) + Math.sin(step) * 0.06 * w;
      root.current.position.y = Math.sin(t * 2) * 0.03 * (1 - w) + Math.pow(Math.sin(step), 2) * 0.07 * w + (roar && st < 0 ? Math.sin(roarT.current * 40) * 0.03 : 0);
      // while walking it turns toward where it is going (screen right) and leans in; otherwise it watches the mouse
      root.current.rotation.y = d(root.current.rotation.y, slash ? -0.55 : w > 0.3 ? 0.55 : px * 0.4 - (peek ? 0.2 : 0), 4, dt);
      root.current.rotation.x = d(root.current.rotation.x, 0.08 * w + lean, st >= 0 ? 14 : 5, dt);
      root.current.scale.setScalar(d(root.current.scale.x, roar && st < 0 ? 1.08 : 1, 6, dt));
    }
    if (head.current) {
      head.current.rotation.x = d(head.current.rotation.x, -py * 0.3 * (1 - w) + (mood === "sad" ? 0.2 : 0), 8, dt);
      head.current.rotation.y = d(head.current.rotation.y, px * 0.35 * (1 - w) + shake, 10, dt);
      head.current.scale.y = 1 + Math.sin(t * 2.4) * 0.015;
    }
    if (pupils.current) {
      pupils.current.position.x = d(pupils.current.position.x, px * 0.08, 20, dt);
      pupils.current.position.y = d(pupils.current.position.y, py * 0.06, 20, dt);
    }
    nextBlink.current -= dt;
    if (nextBlink.current < 0) { blink.current = 1; nextBlink.current = 2.2 + Math.random() * 3; }
    blink.current = Math.max(0, blink.current - dt * 7);
    if (lids.current) {
      const closed = Math.sin(blink.current * Math.PI);
      const base = mood === "scare" ? 0.05 : mood === "sad" ? 0.45 : mood === "happy" ? 0.25 : 0.12;
      lids.current.scale.y = d(lids.current.scale.y, Math.max(base, closed), 22, dt);
    }
    m.iris.emissive.lerp(mood === "scare" ? glow : none, 0.15);
    m.iris.color.lerp(mood === "scare" ? red : iris, 0.15);
    if (mouth.current) {
      const open = mood === "scare" ? 1.9 : mood === "wow" ? 1.4 : mood === "happy" ? 1.15 : mood === "sad" ? 0.5 : 0.8;
      mouth.current.scale.y = d(mouth.current.scale.y, 0.55 * open, 10, dt);
    }
    const browTilt = mood === "scare" ? 0.45 : mood === "sad" ? -0.4 : mood === "wow" ? -0.1 : 0.12;
    if (browL.current) browL.current.rotation.z = d(browL.current.rotation.z, Math.PI / 2 - browTilt, 8, dt);
    if (browR.current) browR.current.rotation.z = d(browR.current.rotation.z, Math.PI / 2 + browTilt, 8, dt);
    if (armR.current) {
      armR.current.rotation.z = d(armR.current.rotation.z, roar && st < 0 ? 2.2 + Math.sin(t * 14) * 0.35 : 0.4 + Math.sin(t * 2) * 0.05 - Math.sin(step) * 0.25 * w, 9, dt);
      armR.current.rotation.x = d(armR.current.rotation.x, -0.3, 9, dt);
    }
    if (armL.current) {
      const target = st >= 0 ? -armZ : roar ? -2.3 + Math.sin(t * 18 + 1) * 0.15 : -0.35 - Math.sin(t * 2) * 0.05 + Math.sin(step) * 0.25 * w;
      armL.current.rotation.z = d(armL.current.rotation.z, target, st >= 0 ? 30 : 9, dt);
      armL.current.rotation.x = d(armL.current.rotation.x, st >= 0 ? -0.2 : -0.45, 9, dt);
    }
  });

  const poke = () => { setRoar(true); onPoke?.(); };
  const BODY: [number, number, number] = useMemo(() => [1.08, 0.98, 0.95], []);
  const LOWER: [number, number, number] = useMemo(() => [1.25, 1.3, 1.05], []);
  const LEG: [number, number, number] = useMemo(() => [0.85, 1.5, 0.85], []);

  return (
    <group ref={root} onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }} onClick={(e) => { e.stopPropagation(); poke(); }}>
      {/* furry legs + big clawed feet */}
      {[-0.42, 0.42].map((x) => (
        <group key={x} position={[x, 0, 0.1]}>
          <mesh material={m.fur} position={[0, 0.42, 0]} castShadow><capsuleGeometry args={[0.24, 0.45, 8, 16]} /></mesh>
          <Fur count={1300} radius={0.3} scale={LEG} base={palette.fur} tip={palette.tip} position={[0, 0.42, 0]} />
          <mesh material={m.fur} position={[0, 0.1, 0.12]} scale={[1.25, 0.6, 1.5]} castShadow><sphereGeometry args={[0.24, 24, 24]} /></mesh>
          {[-0.12, 0, 0.12].map((cx) => <mesh key={cx} material={m.claw} position={[cx, 0.06, 0.47]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.04, 0.12, 10]} /></mesh>)}
        </group>
      ))}
      <group position={[0, 1.15, 0]}>
        <mesh material={m.fur} scale={[1.25, 1.3, 1.05]} castShadow><sphereGeometry args={[0.72, 40, 40]} /></mesh>
        <Fur count={8000} radius={0.72} scale={LOWER} base={palette.fur} tip={palette.tip} />
      </group>
      <group ref={head} position={[0, 2.0, 0]}>
        <mesh material={m.fur} scale={BODY} castShadow><sphereGeometry args={[0.98, 48, 48]} /></mesh>
        <Fur count={12000} radius={0.98} scale={BODY} base={palette.fur} tip={palette.tip} />
        <group position={[-0.45, 0.78, -0.05]} rotation={[0, 0, 0.1]}><Horn side={-1} color={palette.horn} /></group>
        <group position={[0.45, 0.78, -0.05]} rotation={[0, 0, -0.1]}><Horn side={1} color={palette.horn} /></group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.0, 0.42, -0.05]} rotation={[0, s * 0.3, s * -1.05]} scale={1.5}>
            <mesh material={m.fur} scale={[1, 1, 0.35]}><coneGeometry args={[0.2, 0.5, 20]} /></mesh>
            <mesh material={m.inner} position={[0, -0.02, 0.06]} scale={[0.7, 0.8, 0.2]}><coneGeometry args={[0.2, 0.5, 20]} /></mesh>
          </group>
        ))}
        {EYES.map(([x, y, r], i) => <mesh key={i} material={m.white} position={[x, y, 0.72]}><sphereGeometry args={[r, 32, 32]} /></mesh>)}
        <group ref={pupils}>
          {EYES.map(([x, y, r], i) => (
            <group key={i} position={[x, y, 0.72 + r * 0.82]}>
              <mesh material={m.iris} scale={[1, 1, 0.4]}><sphereGeometry args={[r * 0.55, 32, 32]} /></mesh>
              <mesh material={m.black} position={[0, 0, r * 0.18]} scale={[1, 1, 0.4]}><sphereGeometry args={[r * 0.3, 24, 24]} /></mesh>
              <mesh material={m.white} position={[r * 0.18, r * 0.2, r * 0.26]}><sphereGeometry args={[r * 0.1, 12, 12]} /></mesh>
            </group>
          ))}
        </group>
        <group ref={lids} position={[0, 0.66, 0.8]} scale={[1, 0.12, 1]}>
          <mesh material={m.fur} position={[-0.37, -0.1, 0]} scale={[1.05, 1.6, 0.6]}><sphereGeometry args={[0.31, 24, 24]} /></mesh>
          <mesh material={m.fur} position={[0.39, -0.08, 0]} scale={[1.05, 1.6, 0.6]}><sphereGeometry args={[0.35, 24, 24]} /></mesh>
        </group>
        <mesh ref={browL} material={m.fur} position={[-0.37, 0.68, 0.86]}><capsuleGeometry args={[0.06, 0.32, 6, 12]} /></mesh>
        <mesh ref={browR} material={m.fur} position={[0.4, 0.73, 0.86]}><capsuleGeometry args={[0.06, 0.34, 6, 12]} /></mesh>
        <mesh material={m.nose} position={[0.02, -0.02, 0.98]} scale={[1.5, 0.9, 0.8]}><sphereGeometry args={[0.11, 24, 24]} /></mesh>
        <mesh material={m.muzzle} position={[0, -0.22, 0.62]} scale={[1.25, 0.75, 0.55]}><sphereGeometry args={[0.5, 32, 24]} /></mesh>
        {/* wide grin: dark mouth, a row of teeth, two fangs, tongue */}
        <group position={[0, -0.3, 0.84]} rotation={[0, 0, -0.06]}>
          {/* bottom half of a squashed sphere = flat top, round bottom: a wide "D" grin */}
          <mesh ref={mouth} material={m.mouth} position={[0, 0.12, 0.02]} scale={[1, 0.6, 0.45]}><sphereGeometry args={[0.55, 40, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
          <mesh material={m.nose} position={[0.05, -0.12, 0.08]} scale={[1, 0.3, 0.6]}><sphereGeometry args={[0.26, 24, 16]} /></mesh>
          {[-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].map((tx) => (
            <mesh key={tx} material={m.tooth} position={[tx, 0.11 - Math.abs(tx) * 0.12, 0.2 - Math.abs(tx) * 0.2]}><boxGeometry args={[0.09, 0.08, 0.05]} /></mesh>
          ))}
          <mesh material={m.tooth} position={[-0.3, 0.02, 0.17]} rotation={[0.2, 0, Math.PI]}><coneGeometry args={[0.06, 0.2, 14]} /></mesh>
          <mesh material={m.tooth} position={[0.32, 0.02, 0.15]} rotation={[0.2, 0, Math.PI]}><coneGeometry args={[0.07, 0.24, 14]} /></mesh>
          <mesh material={m.blood} position={[0.32, -0.1, 0.17]}><sphereGeometry args={[0.03, 12, 12]} /></mesh>
        </group>
        {/* blood dripping from the mouth corners */}
        <mesh material={m.blood} position={[-0.55, -0.48, 0.74]} rotation={[0, 0, 0.15]}><capsuleGeometry args={[0.035, 0.22, 6, 12]} /></mesh>
        <mesh material={m.blood} position={[-0.57, -0.64, 0.73]}><sphereGeometry args={[0.05, 16, 16]} /></mesh>
        <mesh material={m.blood} position={[0.5, -0.56, 0.78]} rotation={[0, 0, -0.1]}><capsuleGeometry args={[0.03, 0.36, 6, 12]} /></mesh>
        <mesh material={m.blood} position={[0.51, -0.8, 0.77]}><sphereGeometry args={[0.045, 16, 16]} /></mesh>
        <mesh material={m.blood} position={[0.1, -0.62, 0.86]} scale={[1.6, 1, 0.4]}><sphereGeometry args={[0.07, 16, 16]} /></mesh>
        <group position={[-0.62, -0.05, 0.72]} rotation={[0, -0.6, 0.5]}>
          <mesh material={m.stitch}><boxGeometry args={[0.34, 0.025, 0.03]} /></mesh>
          {[-0.12, -0.04, 0.04, 0.12].map((sx) => <mesh key={sx} material={m.stitch} position={[sx, 0, 0.01]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.02, 0.11, 0.03]} /></mesh>)}
        </group>
        <group ref={armL} position={[-1.0, -0.6, 0.25]}>
          <mesh material={m.fur} position={[0, -0.3, 0]} castShadow><capsuleGeometry args={[0.2, 0.6, 8, 16]} /></mesh>
          <group position={[-0.05, -0.85, 0.22]} rotation={[0.15, -0.3, 0.9]} scale={1.3}>
            <Knife blood={m.blood} />
          </group>
          {[-0.07, 0.07].map((cx) => <mesh key={cx} material={m.claw} position={[cx, -0.75, 0.05]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.035, 0.12, 10]} /></mesh>)}
        </group>
        <group ref={armR} position={[1.0, -0.6, 0.25]}>
          <mesh material={m.fur} position={[0, -0.3, 0]} castShadow><capsuleGeometry args={[0.2, 0.6, 8, 16]} /></mesh>

          {[-0.07, 0.07].map((cx) => <mesh key={cx} material={m.claw} position={[cx, -0.75, 0.05]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.035, 0.12, 10]} /></mesh>)}
        </group>
      </group>
    </group>
  );
}

type Props = { palette?: MonsterPalette; mood?: MonsterMood; peek?: boolean; walk?: boolean; slash?: boolean; onPoke?: () => void; className?: string; style?: React.CSSProperties; label?: string };

export function Monster3D({ palette = MONSTER_PALETTES.plum, mood = "idle", peek = false, walk = false, slash = false, onPoke, className, style, label = "A furry 3D monster. Tap it and it roars." }: Props) {
  return (
    <div className={className} style={{ width: "100%", height: "100%", touchAction: "pan-y", ...style }} role="img" aria-label={label}>
      <Canvas shadows camera={{ position: [0, 2.0, 10.2], fov: 32 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}
        onCreated={({ camera }) => camera.lookAt(0, 1.75, 0)}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[-3, 1, 2]} intensity={6} color="#FF3B30" distance={8} />
        <directionalLight position={[-2, 4, -5]} intensity={2.2} color={palette.tip} />
        <Monster palette={palette} mood={mood} peek={peek} walk={walk} slash={slash} onPoke={onPoke} />
        <ContactShadows position={[0, 0.01, 0]} opacity={0.45} scale={6} blur={2.6} far={2} />
        <Environment resolution={256}>
          <Lightformer intensity={2.2} position={[0, 5, 3]} scale={[8, 3, 1]} />
          <Lightformer intensity={1.2} position={[-5, 1, 2]} scale={[2, 6, 1]} color="#FF6B5B" />
          <Lightformer intensity={1} position={[5, 2, -2]} scale={[2, 6, 1]} color={palette.tip} />
        </Environment>
      </Canvas>
    </div>
  );
}
