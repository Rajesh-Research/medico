"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HOSPITAL_ROOMS, type HospitalRoomId } from "@/data/hospital-layout";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import {
  useHospital3DStore,
  type HospitalSceneTheme,
} from "@/store/useHospital3DStore";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";

interface HospitalLightingProps {
  activeRoom: HospitalRoomId;
  graphicsMode: GraphicsPreference;
  sceneTheme: HospitalSceneTheme;
}

export function HospitalLighting({
  activeRoom,
  graphicsMode,
  sceneTheme,
}: HospitalLightingProps) {
  const palette = getHospitalSceneTheme(sceneTheme, activeRoom);
  const accentColor =
    activeRoom === "lobby"
      ? palette.crownAccentColor
      : HOSPITAL_ROOMS[activeRoom].accentHex;
  const pointLightRef = React.useRef<THREE.PointLight>(null);
  const baseColorRef = React.useRef(new THREE.Color(accentColor));
  const alertColorRef = React.useRef(new THREE.Color("#ef4444"));
  const wasAlertRef = React.useRef(false);

  React.useEffect(() => {
    baseColorRef.current.set(accentColor);
    if (pointLightRef.current && !wasAlertRef.current) {
      pointLightRef.current.color.copy(baseColorRef.current);
      pointLightRef.current.intensity = palette.pointLightIntensity;
    }
  }, [accentColor, palette.pointLightIntensity]);

  useFrame((state, delta) => {
    if (!pointLightRef.current) return;
    const dt = Math.min(delta, 0.05);
    const isAlert = useHospital3DStore.getState().visualAlertActive;
    if (isAlert) {
      const pulse =
        palette.pointLightIntensity +
        Math.sin(state.clock.elapsedTime * 7.5) * 9;
      pointLightRef.current.intensity = THREE.MathUtils.damp(
        pointLightRef.current.intensity,
        pulse,
        10,
        dt
      );
      pointLightRef.current.color.lerp(alertColorRef.current, 1 - Math.exp(-12 * dt));
      wasAlertRef.current = true;
    } else if (wasAlertRef.current) {
      pointLightRef.current.intensity = THREE.MathUtils.damp(
        pointLightRef.current.intensity,
        palette.pointLightIntensity,
        8,
        dt
      );
      pointLightRef.current.color.lerp(baseColorRef.current, 1 - Math.exp(-10 * dt));
      if (
        Math.abs(pointLightRef.current.intensity - palette.pointLightIntensity) < 0.1
      ) {
        pointLightRef.current.intensity = palette.pointLightIntensity;
        pointLightRef.current.color.copy(baseColorRef.current);
        wasAlertRef.current = false;
      }
    }
  });

  const hemiSky =
    sceneTheme === "clinical_white"
      ? "#ffffff"
      : sceneTheme === "mixed"
        ? "#f8fafc"
        : "#e2e8f0";
  const hemiGround =
    sceneTheme === "clinical_white"
      ? "#cbd5e1"
      : sceneTheme === "mixed"
        ? "#334155"
        : "#181b1e";

  return (
    <>
      <color attach="background" args={[palette.backgroundHex]} />
      <fog
        attach="fog"
        args={[palette.fogHex, palette.fogNear, palette.fogFar]}
      />

      <ambientLight intensity={palette.ambientIntensity * 0.9} />
      <hemisphereLight
        args={[hemiSky, hemiGround, palette.ambientIntensity * 1.15]}
      />
      <directionalLight
        position={[11, 17, 13]}
        intensity={palette.keyLightIntensity}
        color="#f8fafc"
        castShadow={graphicsMode === "high_3d"}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={2}
        shadow-camera-far={48}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      <directionalLight
        position={[-12, 9, -11]}
        intensity={palette.rimLightIntensity}
        color="#cbd5e1"
      />
      <directionalLight
        position={[0, 10, -12]}
        intensity={palette.rimLightIntensity * 0.65}
        color="#f1f5f9"
      />
      <pointLight
        ref={pointLightRef}
        position={[0, 6.8, 0]}
        intensity={palette.pointLightIntensity}
        distance={28}
        color={accentColor}
      />
    </>
  );
}
