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

const ARCHIVE_STACK_POSITIONS: [number, number, number][] = [
  [-4.2, 2.6, -4.5],
  [4.2, 2.6, -4.5],
  [-4.6, 2.3, 1.5],
  [4.6, 2.3, 1.5],
];

export function EvidenceCentreRoom({ graphicsMode }: RoomProps) {
  const room = getRoomById("L3");
  const stations = getStationsByRoom("L3");
  const stackRefs = React.useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    stackRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = 2.4 + Math.sin(t * 1.4 + idx) * 0.22;
      mesh.rotation.y += 0.004;
    });
  });

  return (
    <group name="room-l3-evidence-centre">
      <WalkableFloor
        radius={room.walkRadius}
        floorColor="#1e1736"
        accentColor={room.accentHex}
        graphicsMode={graphicsMode}
      />

      <FloorConduits
        entrancePoint={room.entrancePoint}
        stations={stations}
        accentHex={room.accentHex}
      />

      {/* Central Citation Scanner Desk */}
      <AssetSlot assetKey="l3-citation-scanner-desk" position={[0, 0, -0.6]}>
        <mesh position={[0, 0.45, 0]} receiveShadow>
          <boxGeometry args={[3.2, 0.9, 1.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.93, 0]}>
          <boxGeometry args={[2.9, 0.06, 1.5]} />
          <meshStandardMaterial
            color={room.accentHex}
            emissive={room.accentHex}
            emissiveIntensity={0.95}
          />
        </mesh>
      </AssetSlot>

      {/* Floating Research Archive Stacks */}
      {ARCHIVE_STACK_POSITIONS.map((pos, idx) => (
        <mesh
          key={`archive-stack-${idx}`}
          ref={(el) => {
            stackRefs.current[idx] = el;
          }}
          position={pos}
        >
          <boxGeometry args={[0.75, 1.9, 0.75]} />
          <meshStandardMaterial
            color="#312e81"
            emissive={room.accentHex}
            emissiveIntensity={0.6}
          />
        </mesh>
      ))}

      {/* Side-by-Side Evidence Wall Backdrop */}
      <mesh position={[0, 3.0, -10.8]}>
        <boxGeometry args={[8.4, 3.8, 0.25]} />
        <meshStandardMaterial
          color="#1e1b4b"
          emissive={room.accentHex}
          emissiveIntensity={0.3}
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
