"use client";

import * as React from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";

interface WalkableFloorProps {
  radius: number;
  floorColor: string;
  accentColor: string;
  graphicsMode: GraphicsPreference;
}

export function WalkableFloor({
  radius,
  floorColor,
  accentColor,
  graphicsMode,
}: WalkableFloorProps) {
  const pointerDownRef = React.useRef<{ x: number; y: number } | null>(null);
  const ringRef = React.useRef<THREE.Mesh>(null);
  const waypointTarget = useHospital3DStore((s) => s.waypointTarget);
  const setWaypoint = useHospital3DStore((s) => s.setWaypoint);

  useFrame((state) => {
    if (!ringRef.current) return;
    const t = state.clock.elapsedTime;
    const scale = 1 + Math.sin(t * 4) * 0.12;
    ringRef.current.scale.set(scale, scale, 1);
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

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        <circleGeometry args={[radius, 64]} />
        {graphicsMode === "high_3d" ? (
          <MeshReflectorMaterial
            blur={[220, 60]}
            resolution={512}
            mixBlur={0.88}
            mixStrength={12}
            roughness={0.5}
            depthScale={0.7}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={floorColor}
            metalness={0.15}
          />
        ) : (
          <meshStandardMaterial
            color={floorColor}
            roughness={0.55}
            metalness={0.12}
          />
        )}
      </mesh>

      {/* Subtle architectural floor grid rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[radius - 0.18, radius - 0.06, 64]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.45}
        />
      </mesh>

      {waypointTarget ? (
        <mesh
          ref={ringRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[waypointTarget[0], 0.025, waypointTarget[2]]}
        >
          <ringGeometry args={[0.38, 0.54, 32]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}
