"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { LevelRoomId } from "@/data/hospital-layout";

interface PortalPreviewSceneProps {
  roomId: LevelRoomId;
  accentHex: string;
}

/**
 * Lightweight 3D room miniature rendered inside each Lobby MeshPortalMaterial doorway.
 */
export function PortalPreviewScene({
  roomId,
  accentHex,
}: PortalPreviewSceneProps) {
  const propRef = React.useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!propRef.current) return;
    propRef.current.rotation.y += delta * 0.55;
  });

  return (
    <>
      <color attach="background" args={["#0f172a"]} />
      <ambientLight intensity={0.75} />
      <pointLight position={[0, 3.5, 2]} intensity={14} color={accentHex} />

      {/* Portal Interior Floor & Back Wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.75, -2.4]}>
        <planeGeometry args={[6, 7]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.4, -5.2]}>
        <planeGeometry args={[6, 5]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={accentHex}
          emissiveIntensity={0.14}
        />
      </mesh>

      <group ref={propRef} position={[0, -0.35, -2.8]}>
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
              <meshStandardMaterial color="#e2e8f0" />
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
    </>
  );
}
