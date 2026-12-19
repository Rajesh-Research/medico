"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { LevelRoomId } from "@/data/hospital-layout";

interface PortalPreviewSceneProps {
  roomId: LevelRoomId;
  accentHex: string;
  bgHex?: string;
  floorHex?: string;
  isHovered?: boolean;
}

/**
 * Recessed 3D architectural portal chamber rendered directly inside each Lobby doorway
 * (zero extra FBO render targets for reliable WebGL stability across GPUs and browsers).
 */
export function PortalPreviewScene({
  roomId,
  accentHex,
  bgHex = "#121519",
  floorHex = "#222629",
  isHovered = false,
}: PortalPreviewSceneProps) {
  const propRef = React.useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!propRef.current) return;
    const dt = Math.min(delta, 0.05);
    propRef.current.rotation.y += dt * (isHovered ? 0.85 : 0.45);
    propRef.current.position.y =
      1.78 + Math.sin(state.clock.elapsedTime * 1.8) * 0.06;
  });

  const rimEmissiveIntensity = isHovered ? 1.55 : 0.85;

  return (
    <group name={`portal-alcove-${roomId}`}>
      {/* Recessed Chamber Back Wall */}
      <mesh position={[0, 1.9, -1.55]}>
        <boxGeometry args={[2.6, 3.76, 0.08]} />
        <meshStandardMaterial
          color={bgHex}
          emissive={accentHex}
          emissiveIntensity={0.2}
          roughness={0.55}
        />
      </mesh>

      {/* Inner Side Walls */}
      <mesh position={[-1.26, 1.9, -0.78]}>
        <boxGeometry args={[0.06, 3.72, 1.56]} />
        <meshStandardMaterial color={bgHex} roughness={0.6} />
      </mesh>
      <mesh position={[1.26, 1.9, -0.78]}>
        <boxGeometry args={[0.06, 3.72, 1.56]} />
        <meshStandardMaterial color={bgHex} roughness={0.6} />
      </mesh>

      {/* Interior Floor & Ceiling */}
      <mesh position={[0, 0.035, -0.78]}>
        <boxGeometry args={[2.52, 0.06, 1.56]} />
        <meshStandardMaterial color={floorHex} roughness={0.45} metalness={0.18} />
      </mesh>
      <mesh position={[0, 3.75, -0.78]}>
        <boxGeometry args={[2.52, 0.06, 1.56]} />
        <meshStandardMaterial color={bgHex} roughness={0.65} />
      </mesh>

      {/* Inner Neon Doorway Rim */}
      <mesh position={[0, 3.68, -0.22]}>
        <boxGeometry args={[2.44, 0.05, 0.05]} />
        <meshStandardMaterial
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={rimEmissiveIntensity}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-1.21, 1.88, -0.22]}>
        <boxGeometry args={[0.05, 3.6, 0.05]} />
        <meshStandardMaterial
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={rimEmissiveIntensity}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[1.21, 1.88, -0.22]}>
        <boxGeometry args={[0.05, 3.6, 0.05]} />
        <meshStandardMaterial
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={rimEmissiveIntensity}
          toneMapped={false}
        />
      </mesh>

      {/* Local Portal Glow */}
      <pointLight
        position={[0, 3.1, -0.78]}
        intensity={isHovered ? 6 : 4}
        distance={4.5}
        color={accentHex}
      />

      {/* Animated Miniature Room Emblem */}
      <group ref={propRef} position={[0, 1.78, -0.78]} scale={0.62}>
        {roomId === "L1" ? (
          <>
            <mesh position={[0, 0.5, 0]}>
              <octahedronGeometry args={[0.75, 0]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={1.1}
                wireframe
              />
            </mesh>
            <mesh position={[0, -0.8, 0]}>
              <cylinderGeometry args={[0.7, 0.85, 0.6, 20]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
            </mesh>
          </>
        ) : null}

        {roomId === "L2" ? (
          <>
            <mesh rotation={[Math.PI / 6, 0, 0]}>
              <torusGeometry args={[0.85, 0.08, 12, 32]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={1.1}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 3, 0.5, 0]}>
              <torusGeometry args={[0.62, 0.07, 12, 32]} />
              <meshStandardMaterial
                color="#2dd4bf"
                emissive="#2dd4bf"
                emissiveIntensity={0.9}
              />
            </mesh>
          </>
        ) : null}

        {roomId === "L3" ? (
          <>
            <mesh position={[-0.75, 0.2, 0]}>
              <boxGeometry args={[0.4, 1.5, 0.4]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={0.75}
              />
            </mesh>
            <mesh position={[0, 0.45, -0.4]}>
              <boxGeometry args={[0.4, 1.9, 0.4]} />
              <meshStandardMaterial
                color="#a78bfa"
                emissive="#a78bfa"
                emissiveIntensity={0.9}
              />
            </mesh>
            <mesh position={[0.75, 0.1, 0]}>
              <boxGeometry args={[0.4, 1.3, 0.4]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={0.75}
              />
            </mesh>
          </>
        ) : null}

        {roomId === "L4" ? (
          <>
            <mesh>
              <cylinderGeometry args={[0.75, 0.75, 1.6, 6]} />
              <meshStandardMaterial
                color="#1e293b"
                metalness={0.6}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <torusGeometry args={[0.98, 0.07, 10, 6]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={1.25}
              />
            </mesh>
          </>
        ) : null}

        {roomId === "L5" ? (
          <>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[1.1, 1.3, 0.35, 24]} />
              <meshStandardMaterial color="#7A1C24" />
            </mesh>
            <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 4, 0, 0]}>
              <torusGeometry args={[0.8, 0.08, 12, 32]} />
              <meshStandardMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={1.2}
              />
            </mesh>
          </>
        ) : null}
      </group>
    </group>
  );
}
