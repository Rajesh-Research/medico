"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getRoomById, getStationsByRoom } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import type { HospitalSceneTheme } from "@/store/useHospital3DStore";
import { AssetSlot } from "@/components/hospital/scene/AssetSlot";
import { FloorConduits } from "@/components/hospital/scene/FloorConduits";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";
import { WalkableFloor } from "@/components/hospital/scene/WalkableFloor";
import { WorkstationNode } from "@/components/hospital/scene/WorkstationNode";

interface RoomProps {
  graphicsMode: GraphicsPreference;
  sceneTheme: HospitalSceneTheme;
}

export function TrustVaultRoom({ graphicsMode, sceneTheme }: RoomProps) {
  const room = getRoomById("L4");
  const stations = getStationsByRoom("L4");
  const palette = getHospitalSceneTheme(sceneTheme, "L4");
  const coreRingRef = React.useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!coreRingRef.current) return;
    coreRingRef.current.rotation.z += Math.min(delta, 0.05) * 0.65;
  });

  return (
    <group name="room-l4-trust-vault">
      <WalkableFloor
        radius={room.walkRadius}
        floorColor={palette.floorColor}
        accentColor={room.accentHex}
        gridColor={palette.floorGridHex}
        reflectorMixStrength={palette.reflectorMixStrength}
        reflectorRoughness={palette.reflectorRoughness}
        reflectorMetalness={palette.reflectorMetalness}
        graphicsMode={graphicsMode}
      />

      <FloorConduits
        entrancePoint={room.entrancePoint}
        stations={stations}
        accentHex={room.accentHex}
      />

      {/* Central Encrypted Data-Core Hexagonal Pillar */}
      <AssetSlot assetKey="l4-encrypted-data-core" position={[0, 0, -0.5]}>
        <mesh position={[0, 1.85, 0]} castShadow>
          <cylinderGeometry args={[1.15, 1.35, 3.7, 6]} />
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.62}
            roughness={0.26}
          />
        </mesh>
        <mesh ref={coreRingRef} position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.75, 0.09, 8, 6]} />
          <meshStandardMaterial
            color={room.accentHex}
            emissive={room.accentHex}
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
      </AssetSlot>

      {/* Biometric Security Airlock Entry Frame */}
      <group position={[0, 0, 10.6]}>
        <mesh position={[-1.5, 1.9, 0]}>
          <boxGeometry args={[0.35, 3.8, 0.5]} />
          <meshStandardMaterial color="#7A1C24" />
        </mesh>
        <mesh position={[1.5, 1.9, 0]}>
          <boxGeometry args={[0.35, 3.8, 0.5]} />
          <meshStandardMaterial color="#7A1C24" />
        </mesh>
        <mesh position={[0, 3.9, 0]}>
          <boxGeometry args={[3.4, 0.35, 0.5]} />
          <meshStandardMaterial
            color={room.accentHex}
            emissive={room.accentHex}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {stations.map((station) => (
        <WorkstationNode
          key={station.id}
          station={station}
          accentHex={room.accentHex}
        />
      ))}
    </group>
  );
}
