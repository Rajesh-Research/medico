"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StationSpec } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";

interface FloorConduitsProps {
  entrancePoint: [number, number, number];
  stations: StationSpec[];
  accentHex: string;
}

export function FloorConduits({
  entrancePoint,
  stations,
  accentHex,
}: FloorConduitsProps) {
  const completedStations = useHospital3DStore((s) => s.completedStations);
  const completedSetRef = React.useRef<Set<string>>(new Set(completedStations));
  const pulseMatRefs = React.useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  React.useEffect(() => {
    completedSetRef.current = new Set(completedStations);
  }, [completedStations]);

  const segments = React.useMemo(() => {
    const points: [number, number, number][] = [
      entrancePoint,
      ...stations.map(
        (st) => [st.position[0], 0.04, st.position[2]] as [number, number, number]
      ),
    ];

    return stations.map((station, idx) => {
      const start = new THREE.Vector3(...points[idx]);
      const end = new THREE.Vector3(...points[idx + 1]);
      const mid = start.clone().lerp(end, 0.5);
      // Slight inward curve toward floor center for clean architectural routing
      mid.multiplyScalar(0.92);
      mid.y = 0.04;

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const geometry = new THREE.TubeGeometry(curve, 28, 0.045, 12, false);
      return {
        stationId: station.id,
        geometry,
      };
    });
  }, [entrancePoint, stations]);

  React.useEffect(() => {
    return () => {
      for (const seg of segments) {
        seg.geometry.dispose();
      }
    };
  }, [segments]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const completedSet = completedSetRef.current;

    segments.forEach((seg, idx) => {
      const mat = pulseMatRefs.current[idx];
      if (!mat) return;
      const isLit = completedSet.has(seg.stationId);
      mat.emissiveIntensity = isLit
        ? 1.55 + Math.sin(t * 3 + idx) * 0.25
        : 0.45 + Math.sin(t * 2 + idx * 0.5) * 0.1;
    });
  });

  return (
    <group name="floor-conduits">
      {segments.map((seg, idx) => {
        const isCompleted = completedStations.includes(seg.stationId);
        return (
          <mesh key={seg.stationId} geometry={seg.geometry}>
            <meshStandardMaterial
              ref={(el) => {
                pulseMatRefs.current[idx] = el;
              }}
              color={isCompleted ? "#10b981" : accentHex}
              emissive={isCompleted ? "#10b981" : accentHex}
              emissiveIntensity={isCompleted ? 1.55 : 0.45}
              toneMapped={!isCompleted}
            />
          </mesh>
        );
      })}

      {/* Junction Rings under Every Station */}
      {stations.map((station) => {
        const isCompleted = completedStations.includes(station.id);
        return (
          <mesh
            key={`junction-${station.id}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[station.position[0], 0.018, station.position[2]]}
          >
            <ringGeometry args={[0.72, 0.86, 28]} />
            <meshStandardMaterial
              color={isCompleted ? "#10b981" : accentHex}
              emissive={isCompleted ? "#10b981" : accentHex}
              emissiveIntensity={isCompleted ? 1.4 : 0.55}
              toneMapped={!isCompleted}
            />
          </mesh>
        );
      })}
    </group>
  );
}
