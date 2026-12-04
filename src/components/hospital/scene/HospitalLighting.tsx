"use client";

import * as React from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { HOSPITAL_ROOMS, type HospitalRoomId } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";

interface HospitalLightingProps {
  activeRoom: HospitalRoomId;
  graphicsMode: GraphicsPreference;
}

export function HospitalLighting({
  activeRoom,
  graphicsMode,
}: HospitalLightingProps) {
  const accentColor =
    activeRoom === "lobby"
      ? "#7A1C24"
      : HOSPITAL_ROOMS[activeRoom].accentHex;
  const pointLightRef = React.useRef<THREE.PointLight>(null);
  const baseColorRef = React.useRef(new THREE.Color(accentColor));
  const alertColorRef = React.useRef(new THREE.Color("#ef4444"));

  React.useEffect(() => {
    baseColorRef.current.set(accentColor);
  }, [accentColor]);

  useFrame((state) => {
    if (!pointLightRef.current) return;
    const isAlert = useHospital3DStore.getState().visualAlertActive;
    if (isAlert) {
      const pulse = 18 + Math.sin(state.clock.elapsedTime * 7.5) * 10;
      pointLightRef.current.intensity = pulse;
      pointLightRef.current.color.copy(alertColorRef.current);
    } else {
      pointLightRef.current.intensity = 18;
      pointLightRef.current.color.copy(baseColorRef.current);
    }
  });

  return (
    <>
      <color
        attach="background"
        args={[activeRoom === "lobby" ? "#eef2f6" : "#0f172a"]}
      />
      <fog
        attach="fog"
        args={[activeRoom === "lobby" ? "#eef2f6" : "#0f172a", 22, 58]}
      />

      <ambientLight intensity={activeRoom === "lobby" ? 0.65 : 0.48} />
      <directionalLight
        position={[10, 16, 12]}
        intensity={1.25}
        castShadow={graphicsMode === "high_3d"}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={2}
        shadow-camera-far={45}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />
      <pointLight
        ref={pointLightRef}
        position={[0, 6.5, 0]}
        intensity={18}
        distance={26}
        color={accentColor}
      />

      {/* Procedural Environment with zero external HDRI network fetches */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#ffffff"
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color={accentColor}
          position={[-10, 4, -6]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#e2e8f0"
          position={[10, 4, 6]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[8, 4, 1]}
        />
      </Environment>

      {graphicsMode === "high_3d" ? (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.08}
            intensity={0.38}
          />
        </EffectComposer>
      ) : null}
    </>
  );
}
