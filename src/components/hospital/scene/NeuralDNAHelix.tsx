"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HOSPITAL_STATIONS } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";

const LEVEL_HEX_MAP: Record<string, string> = {
  L1: "#2563EB",
  L2: "#0D9488",
  L3: "#7C3AED",
  L4: "#D97706",
  L5: "#BE123C",
};

export function NeuralDNAHelix() {
  const helixGroupRef = React.useRef<THREE.Group>(null);
  const completedStations = useHospital3DStore((s) => s.completedStations);

  const rungs = React.useMemo(() => {
    return HOSPITAL_STATIONS.map((station, idx) => {
      const ratio = idx / (HOSPITAL_STATIONS.length - 1);
      const y = 0.85 + ratio * 5.2;
      const angle = idx * 0.42;
      const radius = 0.88;
      const color = LEVEL_HEX_MAP[station.roomId];
      return {
        id: station.id,
        y,
        angle,
        radius,
        color,
        x1: Math.cos(angle) * radius,
        z1: Math.sin(angle) * radius,
        x2: Math.cos(angle + Math.PI) * radius,
        z2: Math.sin(angle + Math.PI) * radius,
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (!helixGroupRef.current) return;
    helixGroupRef.current.rotation.y += delta * 0.35;
  });

  const progressRatio = completedStations.length / HOSPITAL_STATIONS.length;

  return (
    <group position={[0, 0, 0]}>
      {/* Central Maroon & Pearl Holographic Pedestal */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[1.65, 1.9, 0.5, 48]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.45, 1.55, 0.08, 48]} />
        <meshStandardMaterial
          color="#7A1C24"
          emissive="#7A1C24"
          emissiveIntensity={0.4 + progressRatio * 0.8}
        />
      </mesh>

      {/* Progress Arc Halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.57, 0]}>
        <ringGeometry args={[1.55, 1.68, 48]} />
        <meshStandardMaterial
          color="#2563EB"
          emissive="#2563EB"
          emissiveIntensity={0.6 + progressRatio * 1.4}
          toneMapped={false}
        />
      </mesh>

      {/* Rotating 50-Node Neural-DNA Progress Helix */}
      <group ref={helixGroupRef}>
        {rungs.map((rung) => {
          const isCompleted = completedStations.includes(rung.id);
          return (
            <group key={rung.id} position={[0, rung.y, 0]} rotation={[0, -rung.angle, 0]}>
              <mesh position={[rung.radius, 0, 0]}>
                <sphereGeometry args={[isCompleted ? 0.095 : 0.07, 12, 12]} />
                <meshStandardMaterial
                  color={rung.color}
                  emissive={rung.color}
                  emissiveIntensity={isCompleted ? 1.85 : 0.4}
                  toneMapped={!isCompleted}
                />
              </mesh>
              <mesh position={[-rung.radius, 0, 0]}>
                <sphereGeometry args={[isCompleted ? 0.095 : 0.07, 12, 12]} />
                <meshStandardMaterial
                  color={rung.color}
                  emissive={rung.color}
                  emissiveIntensity={isCompleted ? 1.85 : 0.4}
                  toneMapped={!isCompleted}
                />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.022, 0.022, rung.radius * 2, 8]} />
                <meshStandardMaterial
                  color={isCompleted ? rung.color : "#94a3b8"}
                  emissive={isCompleted ? rung.color : "#475569"}
                  emissiveIntensity={isCompleted ? 1.5 : 0.25}
                  toneMapped={!isCompleted}
                />
              </mesh>
            </group>
          );
        })}

        {/* Central Core Spine */}
        <mesh position={[0, 3.45, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 5.4, 12]} />
          <meshStandardMaterial
            color="#7A1C24"
            emissive="#7A1C24"
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>
    </group>
  );
}
