"use client";

import * as React from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";

interface WalkableFloorProps {
  radius: number;
  floorColor: string;
  accentColor: string;
  graphicsMode: GraphicsPreference;
  reflectorMixStrength?: number;
  reflectorRoughness?: number;
  reflectorMetalness?: number;
  gridColor?: string;
}

export function WalkableFloor({
  radius,
  floorColor,
  accentColor,
  graphicsMode,
  reflectorMixStrength = 1.25,
  reflectorRoughness = 0.42,
  reflectorMetalness = 0.22,
  gridColor = "#474B4F",
}: WalkableFloorProps) {
  const pointerDownRef = React.useRef<{ x: number; y: number } | null>(null);
  const ringRef = React.useRef<THREE.Mesh>(null);
  const waypointTarget = useHospital3DStore((s) => s.waypointTarget);
  const setWaypoint = useHospital3DStore((s) => s.setWaypoint);

  useFrame((state, delta) => {
    if (!ringRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetScale = 1 + Math.sin(t * 4.2) * 0.1;
    const nextScale = THREE.MathUtils.damp(
      ringRef.current.scale.x,
      targetScale,
      10,
      dt
    );
    ringRef.current.scale.set(nextScale, nextScale, 1);
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!pointerDownRef.current) return;
    const dist = Math.hypot(
      e.clientX - pointerDownRef.current.x,
      e.clientY - pointerDownRef.current.y
    );
    if (dist < 6) {
      setWaypoint([e.point.x, 0, e.point.z]);
    }
  };

  const satinOpacity = Math.min(0.24, 0.06 + reflectorMixStrength * 0.08);
  const sheenSpeedColor = graphicsMode === "high_3d" ? accentColor : gridColor;

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        <circleGeometry args={[radius, 96]} />
        <meshStandardMaterial
          color={floorColor}
          roughness={reflectorRoughness}
          metalness={reflectorMetalness}
        />
      </mesh>

      {/* Subtle Radial Satin Floor Sheen Ring (no extra FBO pass) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <circleGeometry args={[radius * 0.56, 72]} />
        <meshStandardMaterial
          color={sheenSpeedColor}
          transparent
          opacity={satinOpacity * 0.35}
          roughness={0.35}
          metalness={0.28}
        />
      </mesh>

      {/* Architectural Concentric Floor Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[radius * 0.42, radius * 0.426, 96]} />
        <meshStandardMaterial
          color={gridColor}
          roughness={0.45}
          metalness={0.2}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]}>
        <ringGeometry args={[radius * 0.72, radius * 0.726, 96]} />
        <meshStandardMaterial
          color={gridColor}
          roughness={0.45}
          metalness={0.2}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0]}>
        <ringGeometry args={[radius - 0.16, radius - 0.05, 96]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.65}
        />
      </mesh>

      {waypointTarget ? (
        <mesh
          ref={ringRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[waypointTarget[0], 0.025, waypointTarget[2]]}
        >
          <ringGeometry args={[0.38, 0.52, 40]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}
