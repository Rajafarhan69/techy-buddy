"use client";
// Real 3D glass helix (3D Website reference): a tube along a helix with a glass (transmission) material,
// lit by soft light panels (no network HDR). It turns slowly and tilts toward the pointer.
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private turns = 2.6, private radius = 0.95, private height = 6.4) { super(); }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    return target.set(Math.cos(a) * this.radius, (t - 0.5) * this.height, Math.sin(a) * this.radius);
  }
}

function Twist({ color, speed }: { color: string; speed: number }) {
  const bg = useMemo(() => new THREE.Color("#05070F"), []);
  const g = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.TubeGeometry(new Helix(), 400, 0.38, 48, false), []);
  const inner = useMemo(() => new THREE.TubeGeometry(new Helix(), 400, 0.1, 16, false), []);
  useFrame((state, dt) => {
    if (!g.current) return;
    g.current.rotation.y += dt * speed;
    // ease toward the pointer for a little parallax tilt
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, state.pointer.y * 0.25, 0.05);
    g.current.rotation.z = THREE.MathUtils.lerp(g.current.rotation.z, -0.35 + state.pointer.x * 0.2, 0.05);
  });
  return (
    <group ref={g} rotation={[0, 0, -0.35]}>
      <mesh geometry={geo}>
        <MeshTransmissionMaterial thickness={0.35} roughness={0.02} transmission={1} ior={1.25}
          background={bg} chromaticAberration={1} anisotropy={0.3} distortion={0.2} distortionScale={0.4}
          temporalDistortion={0.1} color="#dfe8ff" backside backsideThickness={0.2} samples={6} resolution={512} />
      </mesh>
      <mesh geometry={inner}><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} /></mesh>
    </group>
  );
}

export function GlassHelix({ color = "#2F6BFF", speed = 0.35, className, style }: {
  color?: string; speed?: number; className?: string; style?: React.CSSProperties;
}) {
  return (
    <div className={className} style={{ width: "100%", height: "100%", minHeight: 360, ...style }} aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 9.5], fov: 40 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.4} />
        <Twist color={color} speed={speed} />
        <Environment resolution={256}>
          <Lightformer intensity={4} position={[0, 5, -6]} scale={[10, 4, 1]} color="#ffffff" />
          <Lightformer intensity={3} position={[-6, 0, 2]} scale={[2, 8, 1]} color={color} />
          <Lightformer intensity={2} position={[6, -2, 2]} scale={[2, 6, 1]} color="#8FE7B6" />
          <Lightformer form="ring" intensity={3} position={[0, 0, 6]} scale={3} color="#ffffff" />
        </Environment>
      </Canvas>
    </div>
  );
}
