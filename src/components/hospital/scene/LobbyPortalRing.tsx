"use client";

import * as React from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOBBY_PORTALS, type PortalSpec } from "@/data/hospital-layout";
import {
  useHospital3DStore,
  type HospitalSceneTheme,
} from "@/store/useHospital3DStore";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";
import { PortalPreviewScene } from "@/components/hospital/scene/PortalPreviewScenes";

interface PortalDoorwayProps {
  portal: PortalSpec;
  sceneTheme: HospitalSceneTheme;
  isUnlocked: boolean;
  isHovered: boolean;
}

function PortalDoorway({
  portal,
  sceneTheme,
  isUnlocked,
  isHovered,
}: PortalDoorwayProps) {
  const enterRoom = useHospital3DStore((s) => s.enterRoom);
  const setHoveredPortal = useHospital3DStore((s) => s.setHoveredPortal);
  const palette = getHospitalSceneTheme(sceneTheme, "lobby");
  const beaconRef = React.useRef<THREE.Mesh>(null);
  const trimMatRef = React.useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (beaconRef.current) {
      const targetY = isHovered
        ? 4.68 + Math.sin(state.clock.elapsedTime * 4) * 0.05
        : 4.54;
      beaconRef.current.position.y = THREE.MathUtils.damp(
        beaconRef.current.position.y,
        targetY,
        10,
        dt
      );
      const targetScale = isHovered ? 1.24 : 1.0;
      const nextScale = THREE.MathUtils.damp(
        beaconRef.current.scale.x,
        targetScale,
        10,
        dt
      );
      beaconRef.current.scale.setScalar(nextScale);
    }
    if (trimMatRef.current) {
      trimMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        trimMatRef.current.emissiveIntensity,
        isHovered ? 1.85 : 0.9,
        10,
        dt
      );
    }
  });

  return (
    <group
      position={portal.position}
      rotation={[0, portal.rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredPortal(portal.roomId);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHoveredPortal(null);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        enterRoom(portal.roomId);
      }}
    >
      {/* Left & Right Architectural Portal Pillars */}
      <mesh position={[-1.45, 2.0, 0]} castShadow>
        <boxGeometry args={[0.38, 4.0, 0.45]} />
        <meshStandardMaterial
          color={palette.portalFrameColor}
          roughness={0.34}
          metalness={0.24}
        />
      </mesh>
      <mesh position={[1.45, 2.0, 0]} castShadow>
        <boxGeometry args={[0.38, 4.0, 0.45]} />
        <meshStandardMaterial
          color={palette.portalFrameColor}
          roughness={0.34}
          metalness={0.24}
        />
      </mesh>

      {/* Top Arch Lintel */}
      <mesh position={[0, 4.12, 0]} castShadow>
        <boxGeometry args={[3.45, 0.45, 0.5]} />
        <meshStandardMaterial
          color={palette.portalLintelColor}
          roughness={0.28}
          metalness={0.35}
        />
      </mesh>

      {/* Level Accent Trim */}
      <mesh position={[0, 3.88, 0.18]}>
        <boxGeometry args={[2.56, 0.1, 0.16]} />
        <meshStandardMaterial
          ref={trimMatRef}
          color={portal.accentHex}
          emissive={portal.accentHex}
          emissiveIntensity={0.9}
          toneMapped={false}
        />
      </mesh>

      {/* Lock / Unlock Indicator Crown */}
      <mesh ref={beaconRef} position={[0, 4.54, 0.12]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial
          color={isUnlocked ? "#86C232" : "#f59e0b"}
          emissive={isUnlocked ? "#86C232" : "#f59e0b"}
          emissiveIntensity={isHovered ? 1.8 : 1.0}
          toneMapped={false}
        />
      </mesh>

      {/* Recessed 3D Portal Alcove Into Each Wing */}
      <PortalPreviewScene
        roomId={portal.roomId}
        accentHex={portal.accentHex}
        bgHex={palette.portalPreviewBgHex}
        floorHex={palette.portalPreviewFloorHex}
        isHovered={isHovered}
      />

      {/* Floor Threshold Step */}
      <mesh position={[0, 0.03, 0.35]}>
        <boxGeometry args={[2.7, 0.06, 0.7]} />
        <meshStandardMaterial
          color={portal.accentHex}
          emissive={portal.accentHex}
          emissiveIntensity={isHovered ? 0.9 : 0.35}
        />
      </mesh>

      {isHovered ? (
        <Html
          position={[0, 5.15, 0]}
          center
          distanceFactor={14}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="pointer-events-none w-56 rounded-xl border border-[#474B4F] bg-[#181B1E]/95 px-3 py-2 text-center shadow-xl">
            <p
              className="text-[11px] font-bold tracking-wider uppercase"
              style={{ color: isUnlocked ? "#86C232" : portal.accentHex }}
            >
              {portal.roomId} &middot;{" "}
              {isUnlocked ? "Unlocked" : `Locked · ${portal.priceLabel}`}
            </p>
            <p className="text-xs font-bold text-[#FFFFFF]">{portal.roomName}</p>
            <p className="text-[11px] text-[#D4D7D9]">
              {isUnlocked
                ? "Click to enter wing"
                : "Click to unlock via INR checkout"}
            </p>
          </div>
        </Html>
      ) : null}
    </group>
  );
}

export function LobbyPortalRing() {
  const sceneTheme = useHospital3DStore((s) => s.sceneTheme);
  const unlockedRooms = useHospital3DStore((s) => s.unlockedRooms);
  const hoveredPortalRoom = useHospital3DStore((s) => s.hoveredPortalRoom);

  return (
    <group>
      {LOBBY_PORTALS.map((portal) => (
        <PortalDoorway
          key={portal.roomId}
          portal={portal}
          sceneTheme={sceneTheme}
          isUnlocked={unlockedRooms.includes(portal.roomId)}
          isHovered={hoveredPortalRoom === portal.roomId}
        />
      ))}
    </group>
  );
}
