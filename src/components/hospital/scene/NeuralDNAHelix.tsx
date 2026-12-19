"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HOSPITAL_STATIONS } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";

const LEVEL_HEX_MAP: Record<string, string> = {
  L1: "#2563EB",
  L2: "#0D9488",
  L3: "#7C3AED",
  L4: "#D97706",
  L5: "#BE123C",
};

export function NeuralDNAHelix() {
  const helixGroupRef = React.useRef<THREE.Group>(null);
  const outerHaloRef = React.useRef<THREE.Mesh>(null);
  const nodesMeshRef = React.useRef<THREE.InstancedMesh>(null);
  const barsMeshRef = React.useRef<THREE.InstancedMesh>(null);
  const completedStations = useHospital3DStore((s) => s.completedStations);
  const sceneTheme = useHospital3DStore((s) => s.sceneTheme);
  const palette = getHospitalSceneTheme(sceneTheme, "lobby");

  const rungs = React.useMemo(() => {
    return HOSPITAL_STATIONS.map((station, idx) => {
      const ratio = idx / (HOSPITAL_STATIONS.length - 1);
      const y = 0.85 + ratio * 5.2;
      const angle = idx * 0.42;
      const radius = 0.88;
      const color = LEVEL_HEX_MAP[station.roomId];
      return {
        id: station.id,
        y,
        angle,
        radius,
        color,
      };
    });
  }, []);

  React.useLayoutEffect(() => {
    const nodesMesh = nodesMeshRef.current;
    const barsMesh = barsMeshRef.current;
    if (!nodesMesh || !barsMesh) return;

    const completedSet = new Set(completedStations);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const barPendingColor = new THREE.Color("#94a3b8");

    rungs.forEach((rung, idx) => {
      const isCompleted = completedSet.has(rung.id);
      const sphereRadius = isCompleted ? 0.095 : 0.07;
      const xOffset = Math.cos(rung.angle) * rung.radius;
      const zOffset = Math.sin(rung.angle) * rung.radius;

      color.set(rung.color);
      if (!isCompleted) {
        color.multiplyScalar(0.86);
      }

      // Strand A sphere
      dummy.position.set(xOffset, rung.y, zOffset);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(sphereRadius);
      dummy.updateMatrix();
      nodesMesh.setMatrixAt(idx * 2, dummy.matrix);
      nodesMesh.setColorAt(idx * 2, color);

      // Strand B sphere
      dummy.position.set(-xOffset, rung.y, -zOffset);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(sphereRadius);
      dummy.updateMatrix();
      nodesMesh.setMatrixAt(idx * 2 + 1, dummy.matrix);
      nodesMesh.setColorAt(idx * 2 + 1, color);

      // Connecting rung cylinder
      dummy.position.set(0, rung.y, 0);
      dummy.rotation.set(0, -rung.angle, Math.PI / 2, "YXZ");
      dummy.scale.set(1, rung.radius * 2, 1);
      dummy.updateMatrix();
      barsMesh.setMatrixAt(idx, dummy.matrix);
      barsMesh.setColorAt(idx, isCompleted ? color : barPendingColor);
    });

    nodesMesh.instanceMatrix.needsUpdate = true;
    if (nodesMesh.instanceColor) {
      nodesMesh.instanceColor.needsUpdate = true;
    }
    barsMesh.instanceMatrix.needsUpdate = true;
    if (barsMesh.instanceColor) {
      barsMesh.instanceColor.needsUpdate = true;
    }
  }, [rungs, completedStations]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (helixGroupRef.current) {
      helixGroupRef.current.rotation.y += dt * 0.34;
    }
    if (outerHaloRef.current) {
      outerHaloRef.current.rotation.z -= dt * 0.22;
    }
  });

  const progressRatio = completedStations.length / HOSPITAL_STATIONS.length;
  const ringAccent = palette.crownAccentColor;

  return (
    <group position={[0, 0, 0]}>
      {/* Central Architectural Pedestal */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[1.65, 1.9, 0.5, 64]} />
        <meshStandardMaterial
          color={palette.pedestalBaseColor}
          roughness={0.28}
          metalness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.45, 1.55, 0.08, 64]} />
        <meshStandardMaterial
          color="#7A1C24"
          emissive="#7A1C24"
          emissiveIntensity={0.45 + progressRatio * 0.8}
        />
      </mesh>

      {/* Progress Arc Halo & Counter-Rotating Precision Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.57, 0]}>
        <ringGeometry args={[1.55, 1.68, 64]} />
        <meshStandardMaterial
          color={ringAccent}
          emissive={ringAccent}
          emissiveIntensity={0.75 + progressRatio * 1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh
        ref={outerHaloRef}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0.62, 0]}
      >
        <torusGeometry args={[2.1, 0.028, 12, 64]} />
        <meshStandardMaterial
          color={ringAccent}
          emissive={ringAccent}
          emissiveIntensity={0.55}
        />
      </mesh>

      {/* Rotating 50-Node Neural-DNA Progress Helix (2 InstancedMesh Draw Calls) */}
      <group ref={helixGroupRef}>
        <instancedMesh
          ref={nodesMeshRef}
          args={[undefined, undefined, rungs.length * 2]}
          frustumCulled={false}
        >
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.22}
            metalness={0.22}
          />
        </instancedMesh>

        <instancedMesh
          ref={barsMeshRef}
          args={[undefined, undefined, rungs.length]}
          frustumCulled={false}
        >
          <cylinderGeometry args={[0.022, 0.022, 1, 12]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.32}
            metalness={0.24}
          />
        </instancedMesh>

        {/* Central Core Spine */}
        <mesh position={[0, 3.45, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 5.4, 20]} />
          <meshStandardMaterial
            color="#7A1C24"
            emissive="#7A1C24"
            emissiveIntensity={0.65}
          />
        </mesh>
      </group>
    </group>
  );
}
