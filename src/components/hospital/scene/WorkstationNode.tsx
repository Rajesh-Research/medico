"use client";

import * as React from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StationSpec } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { AssetSlot } from "@/components/hospital/scene/AssetSlot";

interface WorkstationNodeProps {
  station: StationSpec;
  accentHex: string;
}

export function WorkstationNode({ station, accentHex }: WorkstationNodeProps) {
  const activeStationId = useHospital3DStore((s) => s.activeStationId);
  const hoveredStationId = useHospital3DStore((s) => s.hoveredStationId);
  const completedStations = useHospital3DStore((s) => s.completedStations);
  const focusStation = useHospital3DStore((s) => s.focusStation);
  const setHoveredStation = useHospital3DStore((s) => s.setHoveredStation);

  const haloRef = React.useRef<THREE.Mesh>(null);
  const visualAlertActive = useHospital3DStore((s) => s.visualAlertActive);
  const visualAlertStationId = useHospital3DStore((s) => s.visualAlertStationId);
  const isFocused = activeStationId === station.id;
  const isHovered = hoveredStationId === station.id;
  const isCompleted = completedStations.includes(station.id);
  const isAlertTarget =
    visualAlertActive && visualAlertStationId === station.id;

  useFrame((state) => {
    if (!haloRef.current) return;
    if (isAlertTarget) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.14;
      haloRef.current.scale.set(pulse, pulse, 1);
    } else if (station.isMandatorySafety || isFocused) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.8) * 0.08;
      haloRef.current.scale.set(pulse, pulse, 1);
    } else {
      haloRef.current.scale.set(1, 1, 1);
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
          <cylinderGeometry args={[0.42, 0.56, 0.96, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.32} metalness={0.18} />
        </mesh>

        {/* Maroon Collar */}
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.48, 0.45, 0.1, 16]} />
          <meshStandardMaterial color="#7A1C24" roughness={0.35} />
        </mesh>

        {/* Interaction-Type Specific Console Geometry */}
        {station.interactionType === "EVIDENCE_MATCH" ? (
          <group position={[0, 1.52, -0.05]}>
            <mesh position={[-0.36, 0, 0]} rotation={[0, 0.14, 0]}>
              <boxGeometry args={[0.62, 0.54, 0.06]} />
              <meshStandardMaterial
                color="#0f172a"
                emissive={screenColor}
                emissiveIntensity={isFocused || isHovered ? 0.85 : 0.45}
              />
            </mesh>
            <mesh position={[0.36, 0, 0]} rotation={[0, -0.14, 0]}>
              <boxGeometry args={[0.62, 0.54, 0.06]} />
              <meshStandardMaterial
                color="#0f172a"
                emissive={screenColor}
                emissiveIntensity={isFocused || isHovered ? 0.85 : 0.45}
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

        {/* Active / Safety Halo Ring */}
        <mesh
          ref={haloRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.03, 0]}
        >
          <ringGeometry args={[0.56, 0.68, 28]} />
          <meshStandardMaterial
            color={screenColor}
            emissive={screenColor}
            emissiveIntensity={
              isFocused ? 1.9 : station.isMandatorySafety ? 1.3 : 0.6
            }
            toneMapped={false}
          />
        </mesh>

        {/* Diegetic Screen Badge (Hover preview only; hidden while focused so HUD stays clear) */}
        {isHovered && !isFocused ? (
          <Html
            position={[0, 2.38, 0]}
            center
            distanceFactor={10}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div className="pointer-events-none w-56 rounded-xl border border-slate-200 bg-white/95 p-2.5 text-left shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
                  style={{ backgroundColor: screenColor }}
                >
                  {station.id}
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  {station.interactionType}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold leading-snug text-slate-900">
                {station.title}
              </p>
              {station.isMandatorySafety ? (
                <p className="mt-1 text-[10px] font-bold text-amber-700">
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
