"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getRoomById, getStationsByRoom } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { AssetSlot } from "@/components/hospital/scene/AssetSlot";
import { FloorConduits } from "@/components/hospital/scene/FloorConduits";
import { WalkableFloor } from "@/components/hospital/scene/WalkableFloor";
import { WorkstationNode } from "@/components/hospital/scene/WorkstationNode";

interface RoomProps {
  graphicsMode: GraphicsPreference;
}

export function FutureHospital2040Room({ graphicsMode }: RoomProps) {
  const room = getRoomById("L5");
  const stations = getStationsByRoom("L5");
  const orbitalRef = React.useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!orbitalRef.current) return;
    orbitalRef.current.rotation.y += delta * 0.35;
  });

  return (
    <group name="room-l5-future-hospital-2040">
      <WalkableFloor
        radius={room.walkRadius}
        floorColor="#261119"
        accentColor={room.accentHex}
        graphicsMode={graphicsMode}
      />

      <FloorConduits
        entrancePoint={room.entrancePoint}
        stations={stations}
        accentHex={room.accentHex}
      />

      {/* Central 2040 Command Bridge Dais & Orbital White Coat Ring */}
      <AssetSlot assetKey="l5-command-bridge-core" position={[0, 0, -0.8]}>
        <mesh position={[0, 0.42, 0]} receiveShadow>
          <cylinderGeometry args={[2.35, 2.65, 0.84, 32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 0.08, 32]} />
          <meshStandardMaterial
            color="#7A1C24"
            emissive={room.accentHex}
            emissiveIntensity={1.0}
          />
        </mesh>

        <group ref={orbitalRef} position={[0, 2.25, 0]}>
          <mesh rotation={[Math.PI / 5, 0, 0]}>
            <torusGeometry args={[1.45, 0.06, 12, 48]} />
            <meshStandardMaterial
              color={room.accentHex}
              emissive={room.accentHex}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 4, 0.4, 0]}>
            <torusGeometry args={[1.05, 0.045, 10, 40]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fda4af"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      </AssetSlot>

      {/* Human-Oversight Escalation Bay Rear Arch */}
      <mesh position={[0, 3.2, -11.2]}>
        <torusGeometry args={[4.4, 0.22, 12, 36, Math.PI]} />
        <meshStandardMaterial
          color="#7A1C24"
          emissive={room.accentHex}
          emissiveIntensity={0.75}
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
