"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { AivaMood } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";

const MOOD_COLORS: Record<AivaMood, string> = {
  neutral: "#38bdf8",
  hinting: "#2dd4bf",
  alert: "#f59e0b",
  celebrating: "#10b981",
};

export function AivaDrone3D() {
  const droneRef = React.useRef<THREE.Group>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);
  const innerRingRef = React.useRef<THREE.Mesh>(null);
  const targetVecRef = React.useRef(new THREE.Vector3(2.8, 2.45, 2.6));

  const aivaMood = useHospital3DStore((s) => s.aivaMood);
  const visorColor = MOOD_COLORS[aivaMood];

  useFrame((state, delta) => {
    const storeState = useHospital3DStore.getState();
    const [tx, ty, tz] = storeState.aivaTargetPosition;
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.05);

    if (droneRef.current) {
      targetVecRef.current.set(tx, ty + Math.sin(t * 2.4) * 0.14, tz);
      droneRef.current.position.lerp(targetVecRef.current, clampedDelta * 4.5);
      droneRef.current.lookAt(
        state.camera.position.x,
        droneRef.current.position.y,
        state.camera.position.z
      );
    }

    const spinSpeed = storeState.aivaMood === "alert" ? 2.8 : 1.25;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += clampedDelta * spinSpeed;
      outerRingRef.current.rotation.x = Math.sin(t * 1.1) * 0.35;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= clampedDelta * (spinSpeed * 1.3);
    }
  });

  return (
    <group ref={droneRef} position={[2.8, 2.45, 2.6]} name="aiva-drone-3d">
      {/* Clinical White Spherical Chassis */}
      <mesh castShadow>
        <sphereGeometry args={[0.36, 24, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.22} metalness={0.18} />
      </mesh>

      {/* AVEERANEX Maroon Equatorial Collar */}
      <mesh>
        <cylinderGeometry args={[0.375, 0.375, 0.12, 24]} />
        <meshStandardMaterial color="#7A1C24" roughness={0.32} metalness={0.28} />
      </mesh>

      {/* Dark Visor Plate */}
      <mesh position={[0, 0.04, 0.28]}>
        <boxGeometry args={[0.4, 0.18, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.45} />
      </mesh>

      {/* Expressive LED Eyes */}
      <mesh position={[-0.09, 0.04, 0.36]}>
        <sphereGeometry args={[0.042, 12, 12]} />
        <meshStandardMaterial
          color={visorColor}
          emissive={visorColor}
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.09, 0.04, 0.36]}>
        <sphereGeometry args={[0.042, 12, 12]} />
        <meshStandardMaterial
          color={visorColor}
          emissive={visorColor}
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>

      {/* Dual Gyroscopic Rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.56, 0.025, 10, 40]} />
        <meshStandardMaterial
          color={visorColor}
          emissive={visorColor}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[0.47, 0.018, 10, 36]} />
        <meshStandardMaterial color="#7A1C24" metalness={0.45} roughness={0.25} />
      </mesh>
    </group>
  );
}
