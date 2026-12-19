"use client";

import * as React from "react";
import { CameraControls, useKeyboardControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HOSPITAL_ROOMS, LOBBY_RADIUS } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";

export const KEYBOARD_CONTROLS_MAP = [
  { name: "forward", keys: ["ArrowUp", "KeyW"] },
  { name: "backward", keys: ["ArrowDown", "KeyS"] },
  { name: "left", keys: ["ArrowLeft", "KeyA"] },
  { name: "right", keys: ["ArrowRight", "KeyD"] },
];

export function HospitalCameraRig() {
  const controlsRef = React.useRef<React.ComponentRef<typeof CameraControls>>(null);
  const posVecRef = React.useRef(new THREE.Vector3());
  const targetVecRef = React.useRef(new THREE.Vector3());
  const [, getKeys] = useKeyboardControls();

  const cameraPosition = useHospital3DStore((s) => s.cameraPosition);
  const cameraTarget = useHospital3DStore((s) => s.cameraTarget);
  const cameraTransitionNonce = useHospital3DStore((s) => s.cameraTransitionNonce);

  React.useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    void controls.setLookAt(
      cameraPosition[0],
      cameraPosition[1],
      cameraPosition[2],
      cameraTarget[0],
      cameraTarget[1],
      cameraTarget[2],
      true
    );
  }, [cameraPosition, cameraTarget, cameraTransitionNonce]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const { forward, backward, left, right } = getKeys();
    if (!forward && !backward && !left && !right) return;

    const step = Math.min(delta, 0.05) * 6.5;
    if (forward) void controls.forward(step, false);
    if (backward) void controls.forward(-step, false);
    if (left) void controls.truck(-step, 0, false);
    if (right) void controls.truck(step, 0, false);

    // Keep camera inside active room radius
    const activeRoom = useHospital3DStore.getState().activeRoom;
    const maxRadius =
      activeRoom === "lobby"
        ? LOBBY_RADIUS + 1.5
        : HOSPITAL_ROOMS[activeRoom].walkRadius + 2.5;

    controls.getPosition(posVecRef.current);
    const horizontalDist = Math.hypot(posVecRef.current.x, posVecRef.current.z);
    if (horizontalDist > maxRadius) {
      const ratio = maxRadius / horizontalDist;
      controls.getTarget(targetVecRef.current);
      void controls.setPosition(
        posVecRef.current.x * ratio,
        Math.max(1.2, posVecRef.current.y),
        posVecRef.current.z * ratio,
        false
      );
    }
  });

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.3}
      draggingSmoothTime={0.16}
      minDistance={2.2}
      maxDistance={26}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI / 2 - 0.06}
    />
  );
}
