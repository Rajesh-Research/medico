"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOBBY_PORTALS, LOBBY_RADIUS } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import type { HospitalSceneTheme } from "@/store/useHospital3DStore";
import { AssetSlot } from "@/components/hospital/scene/AssetSlot";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";
import { LobbyPortalRing } from "@/components/hospital/scene/LobbyPortalRing";
import { NeuralDNAHelix } from "@/components/hospital/scene/NeuralDNAHelix";
import { WalkableFloor } from "@/components/hospital/scene/WalkableFloor";

interface CentralLobbyProps {
  graphicsMode: GraphicsPreference;
  sceneTheme: HospitalSceneTheme;
}

const ARCH_COUNT = 12;

export function CentralLobby({
  graphicsMode,
  sceneTheme,
}: CentralLobbyProps) {
  const palette = getHospitalSceneTheme(sceneTheme, "lobby");
  const constellationRef = React.useRef<THREE.Mesh>(null);

  const arches = React.useMemo(() => {
    return Array.from({ length: ARCH_COUNT }, (_, idx) => {
      const angle = ((idx + 0.5) / ARCH_COUNT) * Math.PI * 2;
      return {
        key: idx,
        x: Math.sin(angle) * (LOBBY_RADIUS - 0.8),
        z: Math.cos(angle) * (LOBBY_RADIUS - 0.8),
        rotY: angle,
      };
    });
  }, []);

  const portalPaths = React.useMemo(() => {
    return LOBBY_PORTALS.map((portal) => {
      const angle = Math.atan2(portal.position[0], portal.position[2]);
      const dist = Math.hypot(portal.position[0], portal.position[2]);
      const length = Math.max(2, dist - 2.1);
      const midDist = 1.7 + length / 2;
      return {
        roomId: portal.roomId,
        accentHex: portal.accentHex,
        x: Math.sin(angle) * midDist,
        z: Math.cos(angle) * midDist,
        rotY: angle,
        length,
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (!constellationRef.current) return;
    constellationRef.current.rotation.z += Math.min(delta, 0.05) * 0.14;
  });

  return (
    <group name="central-digital-hospital-lobby">
      <WalkableFloor
        radius={LOBBY_RADIUS}
        floorColor={palette.floorColor}
        accentColor={palette.crownAccentColor}
        gridColor={palette.floorGridHex}
        reflectorMixStrength={palette.reflectorMixStrength}
        reflectorRoughness={palette.reflectorRoughness}
        reflectorMetalness={palette.reflectorMetalness}
        graphicsMode={graphicsMode}
      />

      {/* Crisp Radial Conduits Linking DNA Pedestal to All 5 Portals */}
      {portalPaths.map((p) => (
        <mesh
          key={`conduit-${p.roomId}`}
          position={[p.x, 0.015, p.z]}
          rotation={[0, p.rotY, 0]}
        >
          <boxGeometry args={[0.09, 0.02, p.length]} />
          <meshStandardMaterial
            color={p.accentHex}
            emissive={p.accentHex}
            emissiveIntensity={0.65}
          />
        </mesh>
      ))}

      {/* Perimeter Architectural Columns & Beams */}
      {arches.map((arch) => (
        <group
          key={arch.key}
          position={[arch.x, 0, arch.z]}
          rotation={[0, arch.rotY, 0]}
        >
          {/* Base Plinth */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <boxGeometry args={[0.78, 0.36, 0.78]} />
            <meshStandardMaterial
              color={palette.columnTrimColor}
              roughness={0.35}
              metalness={0.28}
            />
          </mesh>
          {/* Main Column Shaft */}
          <mesh position={[0, 3.3, 0]} castShadow>
            <boxGeometry args={[0.52, 6.2, 0.52]} />
            <meshStandardMaterial
              color={palette.columnColor}
              roughness={0.36}
              metalness={0.24}
            />
          </mesh>
          {/* Ribbed Overhead Beam */}
          <mesh position={[0, 6.5, -1.1]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[0.38, 0.32, 3.25]} />
            <meshStandardMaterial
              color={palette.beamColor}
              roughness={0.28}
              metalness={0.18}
            />
          </mesh>
        </group>
      ))}

      {/* Upper Atrium Skylight Crown & Geometric Halo Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.6, 0]}>
        <torusGeometry args={[10.5, 0.24, 24, 96]} />
        <meshStandardMaterial
          color={palette.crownPrimaryColor}
          roughness={0.3}
          metalness={0.3}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.55, 0]}>
        <torusGeometry args={[6.2, 0.11, 20, 80]} />
        <meshStandardMaterial
          color={palette.crownAccentColor}
          emissive={palette.crownAccentColor}
          emissiveIntensity={0.85}
        />
      </mesh>
      <mesh
        ref={constellationRef}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 7.45, 0]}
      >
        <torusGeometry args={[8.3, 0.045, 8, 7]} />
        <meshStandardMaterial
          color={palette.crownAccentColor}
          emissive={palette.crownAccentColor}
          emissiveIntensity={0.55}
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
