"use client";

import * as React from "react";
import { KeyboardControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { LOBBY_CAMERA } from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { CommunicationStudioRoom } from "@/components/hospital/rooms/CommunicationStudioRoom";
import { DiscoveryLabRoom } from "@/components/hospital/rooms/DiscoveryLabRoom";
import { EvidenceCentreRoom } from "@/components/hospital/rooms/EvidenceCentreRoom";
import { FutureHospital2040Room } from "@/components/hospital/rooms/FutureHospital2040Room";
import { TrustVaultRoom } from "@/components/hospital/rooms/TrustVaultRoom";
import { AivaDrone3D } from "@/components/hospital/scene/AivaDrone3D";
import { CentralLobby } from "@/components/hospital/scene/CentralLobby";
import {
  HospitalCameraRig,
  KEYBOARD_CONTROLS_MAP,
} from "@/components/hospital/scene/HospitalCameraRig";
import { HospitalLighting } from "@/components/hospital/scene/HospitalLighting";
import { Hospital2DAccessibleView } from "@/components/hospital/Hospital2DAccessibleView";

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class HospitalWebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  WebGLErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <Hospital2DAccessibleView webglFallbackNotice />;
    }
    return this.props.children;
  }
}

export default function HospitalCanvas3D() {
  const activeRoom = useHospital3DStore((s) => s.activeRoom);
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const setGraphicsMode = useHospital3DStore((s) => s.setGraphicsMode);

  return (
    <HospitalWebGLErrorBoundary>
      <div className="relative h-full w-full">
        <KeyboardControls map={KEYBOARD_CONTROLS_MAP}>
          <Canvas
            shadows={graphicsMode === "high_3d"}
            dpr={graphicsMode === "high_3d" ? [1, 1.5] : [0.75, 1]}
            gl={{
              antialias: graphicsMode === "high_3d",
              powerPreference:
                graphicsMode === "battery_saver_3d"
                  ? "low-power"
                  : "high-performance",
            }}
            camera={{
              fov: 48,
              near: 0.1,
              far: 120,
              position: LOBBY_CAMERA.position,
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (event) => {
                event.preventDefault();
                setGraphicsMode("accessible_2d");
              });
            }}
          >
            <HospitalLighting
              activeRoom={activeRoom}
              graphicsMode={graphicsMode}
            />
            <HospitalCameraRig />

            {activeRoom === "lobby" ? (
              <CentralLobby graphicsMode={graphicsMode} />
            ) : null}
            {activeRoom === "L1" ? (
              <DiscoveryLabRoom graphicsMode={graphicsMode} />
            ) : null}
            {activeRoom === "L2" ? (
              <CommunicationStudioRoom graphicsMode={graphicsMode} />
            ) : null}
            {activeRoom === "L3" ? (
              <EvidenceCentreRoom graphicsMode={graphicsMode} />
            ) : null}
            {activeRoom === "L4" ? (
              <TrustVaultRoom graphicsMode={graphicsMode} />
            ) : null}
            {activeRoom === "L5" ? (
              <FutureHospital2040Room graphicsMode={graphicsMode} />
            ) : null}

            <AivaDrone3D />
          </Canvas>
        </KeyboardControls>
      </div>
    </HospitalWebGLErrorBoundary>
  );
}
