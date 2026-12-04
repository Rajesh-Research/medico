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

const NEURAL_NODE_COUNT = 24;

export function DiscoveryLabRoom({ graphicsMode }: RoomProps) {
  const room = getRoomById("L1");
  const stations = getStationsByRoom("L1");
  const latticeRef = React.useRef<THREE.InstancedMesh>(null);
  const dummy = React.useMemo(() => new THREE.Object3D(), []);

  React.useEffect(() => {
    if (!latticeRef.current) return;
    for (let i = 0; i < NEURAL_NODE_COUNT; i++) {
      const layer = Math.floor(i / 8);
      const angle = (i % 8) * (Math.PI / 4);
      const radius = layer === 1 ? 1.45 : 0.95;
      dummy.position.set(
        Math.cos(angle) * radius,
        1.45 + layer * 0.68,
        Math.sin(angle) * radius
      );
      dummy.updateMatrix();
      latticeRef.current.setMatrixAt(i, dummy.matrix);
    }
    latticeRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((_, delta) => {
    if (!latticeRef.current) return;
    latticeRef.current.rotation.y += delta * 0.28;
  });

  return (
    <group name="room-l1-discovery-lab">
      <WalkableFloor
        radius={room.walkRadius}
        floorColor="#162238"
        accentColor={room.accentHex}
        graphicsMode={graphicsMode}
      />

      <FloorConduits
        entrancePoint={room.entrancePoint}
        stations={stations}
        accentHex={room.accentHex}
      />

      {/* Central Holographic Neural-Network Lattice Table */}
      <AssetSlot assetKey="l1-neural-network-table" position={[0, 0, -0.5]}>
        <mesh position={[0, 0.45, 0]} receiveShadow>
          <cylinderGeometry args={[1.85, 2.05, 0.9, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[1.7, 1.7, 0.06, 24]} />
          <meshStandardMaterial
            color={room.accentHex}
            emissive={room.accentHex}
            emissiveIntensity={1.1}
          />
        </mesh>
        <instancedMesh
          ref={latticeRef}
          args={[undefined, undefined, NEURAL_NODE_COUNT]}
        >
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#2563EB"
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </instancedMesh>
      </AssetSlot>

      {/* Overhead Blue Lab Halo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5.8, 0]}>
        <torusGeometry args={[6.4, 0.14, 10, 48]} />
        <meshStandardMaterial
          color={room.accentHex}
          emissive={room.accentHex}
          emissiveIntensity={1.1}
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
