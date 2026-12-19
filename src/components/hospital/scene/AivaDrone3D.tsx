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
  const bodyRef = React.useRef<THREE.Group>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);
  const innerRingRef = React.useRef<THREE.Mesh>(null);

  const aivaMood = useHospital3DStore((s) => s.aivaMood);
  const visorColor = MOOD_COLORS[aivaMood];

  useFrame((state, delta) => {
    const storeState = useHospital3DStore.getState();
    const [tx, ty, tz] = storeState.aivaTargetPosition;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (droneRef.current) {
      const hoverY = ty + Math.sin(t * 2.5) * 0.12;
      droneRef.current.position.x = THREE.MathUtils.damp(
        droneRef.current.position.x,
        tx,
        6.5,
        dt
      );
      droneRef.current.position.y = THREE.MathUtils.damp(
        droneRef.current.position.y,
        hoverY,
        6.5,
        dt
      );
      droneRef.current.position.z = THREE.MathUtils.damp(
        droneRef.current.position.z,
        tz,
        6.5,
        dt
      );
      droneRef.current.lookAt(
        state.camera.position.x,
        droneRef.current.position.y,
        state.camera.position.z
      );

      if (bodyRef.current) {
        const vx = tx - droneRef.current.position.x;
        const vz = tz - droneRef.current.position.z;
        const targetPitch = Math.max(-0.18, Math.min(0.18, vz * 0.06));
        const targetRoll = Math.max(-0.22, Math.min(0.22, -vx * 0.06));
        bodyRef.current.rotation.x = THREE.MathUtils.damp(
          bodyRef.current.rotation.x,
          targetPitch,
          8,
          dt
        );
        bodyRef.current.rotation.z = THREE.MathUtils.damp(
          bodyRef.current.rotation.z,
          targetRoll,
          8,
          dt
        );
      }
    }

    const spinSpeed = storeState.aivaMood === "alert" ? 2.1 : 1.05;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * spinSpeed;
      outerRingRef.current.rotation.x = Math.sin(t * 1.35) * 0.32;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= dt * (spinSpeed * 1.35);
    }
  });

  return (
    <group ref={droneRef} position={[2.8, 2.45, 2.6]} name="aiva-drone-3d">
      <group ref={bodyRef}>
        {/* Clinical White Spherical Chassis */}
        <mesh castShadow>
          <sphereGeometry args={[0.36, 32, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.22} />
        </mesh>

        {/* AVEERANEX Maroon Equatorial Collar */}
        <mesh>
          <cylinderGeometry args={[0.375, 0.375, 0.12, 36]} />
          <meshStandardMaterial color="#7A1C24" roughness={0.28} metalness={0.32} />
        </mesh>

        {/* Dark Visor Plate */}
        <mesh position={[0, 0.04, 0.28]}>
          <boxGeometry args={[0.4, 0.18, 0.14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.18} metalness={0.5} />
        </mesh>

        {/* Expressive LED Eyes */}
        <mesh position={[-0.09, 0.04, 0.36]}>
          <sphereGeometry args={[0.042, 16, 16]} />
          <meshStandardMaterial
            color={visorColor}
            emissive={visorColor}
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.09, 0.04, 0.36]}>
          <sphereGeometry args={[0.042, 16, 16]} />
          <meshStandardMaterial
            color={visorColor}
            emissive={visorColor}
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>

        {/* Dual Gyroscopic Rings */}
        <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.025, 20, 64]} />
          <meshStandardMaterial
            color={visorColor}
            emissive={visorColor}
            emissiveIntensity={1.05}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[0.47, 0.018, 16, 56]} />
          <meshStandardMaterial color="#7A1C24" metalness={0.45} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
