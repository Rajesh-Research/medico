"use client";

import * as React from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StationSpec } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { AssetSlot } from "@/components/hospital/scene/AssetSlot";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";

interface WorkstationNodeProps {
  station: StationSpec;
  accentHex: string;
}

export function WorkstationNode({ station, accentHex }: WorkstationNodeProps) {
  const activeStationId = useHospital3DStore((s) => s.activeStationId);
  const hoveredStationId = useHospital3DStore((s) => s.hoveredStationId);
  const completedStations = useHospital3DStore((s) => s.completedStations);
  const sceneTheme = useHospital3DStore((s) => s.sceneTheme);
  const focusStation = useHospital3DStore((s) => s.focusStation);
  const setHoveredStation = useHospital3DStore((s) => s.setHoveredStation);
  const palette = getHospitalSceneTheme(sceneTheme, station.roomId);

  const haloRef = React.useRef<THREE.Mesh>(null);
  const headGroupRef = React.useRef<THREE.Group>(null);
  const visualAlertActive = useHospital3DStore((s) => s.visualAlertActive);
  const visualAlertStationId = useHospital3DStore((s) => s.visualAlertStationId);
  const isFocused = activeStationId === station.id;
  const isHovered = hoveredStationId === station.id;
  const isCompleted = completedStations.includes(station.id);
  const isAlertTarget =
    visualAlertActive && visualAlertStationId === station.id;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (haloRef.current) {
      let targetHaloScale = 1;
      if (isAlertTarget) {
        targetHaloScale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.12;
      } else if (station.isMandatorySafety || isFocused || isHovered) {
        targetHaloScale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.07;
      }
      const nextScale = THREE.MathUtils.damp(
        haloRef.current.scale.x,
        targetHaloScale,
        10,
        dt
      );
      haloRef.current.scale.set(nextScale, nextScale, 1);
    }

    if (headGroupRef.current) {
      const targetOffset = isHovered || isFocused ? 0.08 : 0;
      headGroupRef.current.position.y = THREE.MathUtils.damp(
        headGroupRef.current.position.y,
        targetOffset,
        12,
        dt
      );
    }
  });

  const screenColor = isAlertTarget
    ? "#ef4444"
    : isCompleted
      ? "#10b981"
      : station.isMandatorySafety
        ? "#f59e0b"
        : accentHex;

  return (
    <AssetSlot
      assetKey={`workstation:${station.id}`}
      position={station.position}
      rotation={[0, station.rotationY, 0]}
    >
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredStation(station.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredStation(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          focusStation(station.id);
        }}
      >
        {/* Base Pedestal */}
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.56, 0.96, 28]} />
          <meshStandardMaterial
            color={palette.pedestalBaseColor}
            roughness={0.3}
            metalness={0.2}
          />
        </mesh>

        {/* Maroon Collar */}
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.48, 0.45, 0.1, 28]} />
          <meshStandardMaterial color="#7A1C24" roughness={0.32} metalness={0.22} />
        </mesh>

        {/* Console Head with Smooth Hover Lift */}
        <group ref={headGroupRef}>
          {station.interactionType === "EVIDENCE_MATCH" ? (
            <group position={[0, 1.52, -0.05]}>
              <mesh position={[-0.36, 0, 0]} rotation={[0, 0.14, 0]}>
                <boxGeometry args={[0.62, 0.54, 0.06]} />
                <meshStandardMaterial
                  color="#0f172a"
                  emissive={screenColor}
                  emissiveIntensity={isFocused || isHovered ? 0.9 : 0.48}
                />
              </mesh>
              <mesh position={[0.36, 0, 0]} rotation={[0, -0.14, 0]}>
                <boxGeometry args={[0.62, 0.54, 0.06]} />
                <meshStandardMaterial
                  color="#0f172a"
                  emissive={screenColor}
                  emissiveIntensity={isFocused || isHovered ? 0.9 : 0.48}
                />
              </mesh>
            </group>
          ) : station.interactionType === "PROMPT_BUILDER" ? (
            <group position={[0, 1.28, 0.05]}>
              <mesh rotation={[-0.45, 0, 0]}>
                <boxGeometry args={[1.05, 0.1, 0.62]} />
                <meshStandardMaterial color="#1e293b" metalness={0.35} />
              </mesh>
              <mesh position={[-0.26, 0.34, -0.12]}>
                <boxGeometry args={[0.24, 0.18, 0.06]} />
                <meshStandardMaterial
                  color={screenColor}
                  emissive={screenColor}
                  emissiveIntensity={0.85}
                />
              </mesh>
              <mesh position={[0.04, 0.4, -0.12]}>
                <boxGeometry args={[0.24, 0.18, 0.06]} />
                <meshStandardMaterial
                  color="#ffffff"
                  emissive={screenColor}
                  emissiveIntensity={0.5}
                />
              </mesh>
              <mesh position={[0.34, 0.34, -0.12]}>
                <boxGeometry args={[0.24, 0.18, 0.06]} />
                <meshStandardMaterial
                  color={screenColor}
                  emissive={screenColor}
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
          ) : station.interactionType === "PRIVACY_GATE" ? (
            <group position={[0, 1.5, 0]}>
              <mesh>
                <cylinderGeometry args={[0.38, 0.38, 0.72, 6]} />
                <meshStandardMaterial
                  color="#1e293b"
                  metalness={0.55}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, 0.06, 0.34]}>
                <boxGeometry args={[0.46, 0.36, 0.05]} />
                <meshStandardMaterial
                  color={screenColor}
                  emissive={screenColor}
                  emissiveIntensity={isFocused || isHovered ? 1.15 : 0.55}
                />
              </mesh>
            </group>
          ) : (
            <group position={[0, 1.48, 0]}>
              <mesh rotation={[-0.14, 0, 0]}>
                <boxGeometry args={[0.96, 0.62, 0.08]} />
                <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.35} />
              </mesh>
              <mesh position={[0, 0, 0.045]} rotation={[-0.14, 0, 0]}>
                <planeGeometry args={[0.84, 0.5]} />
                <meshStandardMaterial
                  color={screenColor}
                  emissive={screenColor}
                  emissiveIntensity={isFocused || isHovered ? 1.25 : 0.65}
                />
              </mesh>
            </group>
          )}
        </group>

        {/* Active / Safety Halo Ring */}
        <mesh
          ref={haloRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.03, 0]}
        >
          <ringGeometry args={[0.56, 0.68, 40]} />
          <meshStandardMaterial
            color={screenColor}
            emissive={screenColor}
            emissiveIntensity={
              isFocused ? 1.65 : station.isMandatorySafety ? 1.2 : 0.65
            }
            toneMapped={false}
          />
        </mesh>

        {/* Diegetic Screen Badge */}
        {isHovered && !isFocused ? (
          <Html
            position={[0, 2.38, 0]}
            center
            distanceFactor={10}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div className="pointer-events-none w-56 rounded-xl border border-[#474B4F] bg-[#181B1E]/95 p-2.5 text-left shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                  style={{ backgroundColor: screenColor }}
                >
                  {station.id}
                </span>
                <span className="text-[10px] font-semibold text-[#9FA3A6]">
                  {station.interactionType}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold leading-snug text-[#FFFFFF]">
                {station.title}
              </p>
              {station.isMandatorySafety ? (
                <p className="mt-1 text-[10px] font-bold text-[#FCD34D]">
                  Mandatory Safety Station
                </p>
              ) : null}
            </div>
          </Html>
        ) : null}
      </group>
    </AssetSlot>
  );
}
