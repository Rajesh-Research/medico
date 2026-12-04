"use client";

import * as React from "react";
import { Html, MeshPortalMaterial } from "@react-three/drei";
import { LOBBY_PORTALS, type PortalSpec } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { PortalPreviewScene } from "@/components/hospital/scene/PortalPreviewScenes";

interface PortalDoorwayProps {
  portal: PortalSpec;
  graphicsMode: GraphicsPreference;
  isUnlocked: boolean;
  isHovered: boolean;
}

function PortalDoorway({
  portal,
  graphicsMode,
  isUnlocked,
  isHovered,
}: PortalDoorwayProps) {
  const enterRoom = useHospital3DStore((s) => s.enterRoom);
  const setHoveredPortal = useHospital3DStore((s) => s.setHoveredPortal);

  const portalResolution = graphicsMode === "high_3d" ? 256 : 128;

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
      {/* Left & Right AVEERANEX Maroon Pillars */}
      <mesh position={[-1.45, 2.0, 0]} castShadow>
        <boxGeometry args={[0.38, 4.0, 0.45]} />
        <meshStandardMaterial color="#7A1C24" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[1.45, 2.0, 0]} castShadow>
        <boxGeometry args={[0.38, 4.0, 0.45]} />
        <meshStandardMaterial color="#7A1C24" roughness={0.35} metalness={0.2} />
      </mesh>

      {/* Top Arch Lintel */}
      <mesh position={[0, 4.12, 0]} castShadow>
        <boxGeometry args={[3.45, 0.45, 0.5]} />
        <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.3} />
      </mesh>

      {/* Level Accent Trim & Unlock/Lock Crown Beacon */}
      <mesh position={[0, 3.88, 0.18]}>
        <boxGeometry args={[2.56, 0.1, 0.16]} />
        <meshStandardMaterial
          color={portal.accentHex}
          emissive={portal.accentHex}
          emissiveIntensity={isHovered ? 1.8 : 1.0}
          toneMapped={false}
        />
      </mesh>

      {/* Lock / Unlock Indicator Crown */}
      <mesh position={[0, 4.55, 0.12]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial
          color={isUnlocked ? "#10b981" : "#f59e0b"}
          emissive={isUnlocked ? "#10b981" : "#f59e0b"}
          emissiveIntensity={isHovered ? 2.0 : 1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Live MeshPortalMaterial Window into Each Wing */}
      <mesh position={[0, 1.9, 0]}>
        <planeGeometry args={[2.52, 3.72]} />
        <MeshPortalMaterial resolution={portalResolution} blur={0}>
          <PortalPreviewScene
            roomId={portal.roomId}
            accentHex={portal.accentHex}
          />
        </MeshPortalMaterial>
      </mesh>

      {/* Floor Threshold Step */}
      <mesh position={[0, 0.03, 0.35]}>
        <boxGeometry args={[2.7, 0.06, 0.7]} />
        <meshStandardMaterial
          color={portal.accentHex}
          emissive={portal.accentHex}
          emissiveIntensity={isHovered ? 0.85 : 0.3}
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
          <div className="pointer-events-none w-52 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-center shadow-lg">
            <p
              className="text-[11px] font-extrabold uppercase tracking-wider"
              style={{ color: portal.accentHex }}
            >
              {portal.roomId} &middot;{" "}
              {isUnlocked ? "Unlocked" : `Locked · ${portal.priceLabel}`}
            </p>
            <p className="text-xs font-bold text-slate-900">{portal.roomName}</p>
            <p className="text-[11px] text-slate-500">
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
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const unlockedRooms = useHospital3DStore((s) => s.unlockedRooms);
  const hoveredPortalRoom = useHospital3DStore((s) => s.hoveredPortalRoom);

  return (
    <group>
      {LOBBY_PORTALS.map((portal) => (
        <PortalDoorway
          key={portal.roomId}
          portal={portal}
          graphicsMode={graphicsMode}
          isUnlocked={unlockedRooms.includes(portal.roomId)}
          isHovered={hoveredPortalRoom === portal.roomId}
        />
      ))}
    </group>
  );
}
