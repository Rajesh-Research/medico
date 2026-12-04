"use client";

import * as React from "react";
import { LOBBY_RADIUS } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { AssetSlot } from "@/components/hospital/scene/AssetSlot";
import { LobbyPortalRing } from "@/components/hospital/scene/LobbyPortalRing";
import { NeuralDNAHelix } from "@/components/hospital/scene/NeuralDNAHelix";
import { WalkableFloor } from "@/components/hospital/scene/WalkableFloor";

interface CentralLobbyProps {
  graphicsMode: GraphicsPreference;
}

const ARCH_COUNT = 12;

export function CentralLobby({ graphicsMode }: CentralLobbyProps) {
  const arches = React.useMemo(() => {
    return Array.from({ length: ARCH_COUNT }, (_, idx) => {
      const angle = (idx / ARCH_COUNT) * Math.PI * 2;
      return {
        key: idx,
        x: Math.sin(angle) * (LOBBY_RADIUS - 0.8),
        z: Math.cos(angle) * (LOBBY_RADIUS - 0.8),
        rotY: angle,
      };
    });
  }, []);

  return (
    <group name="central-digital-hospital-lobby">
      <WalkableFloor
        radius={LOBBY_RADIUS}
        floorColor="#e8edf3"
        accentColor="#7A1C24"
        graphicsMode={graphicsMode}
      />

      {/* AVEERANEX Maroon Atrium Perimeter Arches & Columns */}
      {arches.map((arch) => (
        <group
          key={arch.key}
          position={[arch.x, 0, arch.z]}
          rotation={[0, arch.rotY, 0]}
        >
          <mesh position={[0, 3.2, 0]} castShadow>
            <boxGeometry args={[0.55, 6.4, 0.55]} />
            <meshStandardMaterial color="#7A1C24" roughness={0.38} />
          </mesh>
          <mesh position={[0, 6.5, -1.1]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[0.42, 0.35, 3.2]} />
            <meshStandardMaterial color="#ffffff" roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Upper Atrium Skylight Crown */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.6, 0]}>
        <torusGeometry args={[10.5, 0.28, 12, 64]} />
        <meshStandardMaterial color="#7A1C24" roughness={0.3} metalness={0.25} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.55, 0]}>
        <torusGeometry args={[6.2, 0.12, 10, 48]} />
        <meshStandardMaterial
          color="#2563EB"
          emissive="#2563EB"
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* Rotating 50-Node Neural-DNA Progress Helix */}
      <AssetSlot assetKey="lobby-neural-dna-helix">
        <NeuralDNAHelix />
      </AssetSlot>

      {/* 5 Radial MeshPortalMaterial Room Doorways */}
      <LobbyPortalRing />
    </group>
  );
}
