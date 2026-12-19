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

export function CommunicationStudioRoom({
  graphicsMode,
  sceneTheme,
}: RoomProps) {
  const room = getRoomById("L2");
  const stations = getStationsByRoom("L2");
  const palette = getHospitalSceneTheme(sceneTheme, "L2");
  const waveRingRef = React.useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!waveRingRef.current) return;
    const dt = Math.min(delta, 0.05);
    waveRingRef.current.rotation.z += dt * 0.48;
    const targetScale = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.05;
    const s = THREE.MathUtils.damp(
      waveRingRef.current.scale.x,
      targetScale,
      8,
      dt
    );
    waveRingRef.current.scale.set(s, s, 1);
  });

  return (
    <group name="room-l2-communication-studio">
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

      {/* Central Prompt-Assembly Holo-Table */}
      <AssetSlot assetKey="l2-prompt-holo-table" position={[0, 0, -0.4]}>
        <mesh position={[0, 0.45, 0]} receiveShadow>
          <cylinderGeometry args={[2.0, 2.2, 0.9, 40]} />
          <meshStandardMaterial color={palette.pedestalBaseColor} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[1.82, 1.82, 0.06, 40]} />
          <meshStandardMaterial
            color={room.accentHex}
            emissive={room.accentHex}
            emissiveIntensity={1.0}
          />
        </mesh>
        <mesh ref={waveRingRef} position={[0, 1.65, 0]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[1.05, 0.06, 18, 56]} />
          <meshStandardMaterial
            color="#2dd4bf"
            emissive="#0D9488"
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
      </AssetSlot>

      {/* Virtual Viva Booth Acoustic Frame */}
      <mesh position={[0, 2.8, -10.4]}>
        <boxGeometry args={[6.4, 3.8, 0.25]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={room.accentHex}
          emissiveIntensity={0.22}
        />
      </mesh>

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
