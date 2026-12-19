"use client";

import * as React from "react";
import { KeyboardControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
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

interface WebGLErrorBoundaryProps {
  onError: (reason: string) => void;
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class HospitalWebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(
      error?.message || "3D rendering encountered a WebGL error."
    );
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface HospitalCanvas3DProps {
  onWebGLUnavailable: (reason: string) => void;
}

export default function HospitalCanvas3D({
  onWebGLUnavailable,
}: HospitalCanvas3DProps) {
  const activeRoom = useHospital3DStore((s) => s.activeRoom);
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const sceneTheme = useHospital3DStore((s) => s.sceneTheme);
  const [webglReady, setWebglReady] = React.useState(false);

  const canvasElRef = React.useRef<HTMLCanvasElement | null>(null);
  const lostTimerRef = React.useRef<number | null>(null);
  const lostListenerRef = React.useRef<((e: Event) => void) | null>(null);
  const restoredListenerRef = React.useRef<(() => void) | null>(null);

  const glConfig = React.useMemo(
    () => ({
      antialias: true,
      alpha: false,
      stencil: false,
      depth: true,
      failIfMajorPerformanceCaveat: false,
      powerPreference: "default" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.04,
    }),
    []
  );

  React.useEffect(() => {
    const probe = document.createElement("canvas");
    let creationErrorDetail = "";
    const onCreationError = (e: Event) => {
      const ce = e as WebGLContextEvent;
      if (ce?.statusMessage) {
        creationErrorDetail = ce.statusMessage;
      }
    };
    probe.addEventListener("webglcontextcreationerror", onCreationError);

    try {
      const opts: WebGLContextAttributes = {
        failIfMajorPerformanceCaveat: false,
      };
      const gl =
        (probe.getContext("webgl2", opts) as WebGL2RenderingContext | null) ||
        (probe.getContext("webgl", opts) as WebGLRenderingContext | null) ||
        (probe.getContext(
          "experimental-webgl",
          opts
        ) as WebGLRenderingContext | null);

      if (!gl) {
        onWebGLUnavailable(
          creationErrorDetail
            ? `WebGL graphics acceleration is disabled or unavailable (${creationErrorDetail}).`
            : "WebGL graphics acceleration is disabled or unavailable in this browser."
        );
        return;
      }
      const loseExt = gl.getExtension("WEBGL_lose_context");
      loseExt?.loseContext();
      setWebglReady(true);
    } catch {
      onWebGLUnavailable("Unable to initialize WebGL graphics context.");
    } finally {
      probe.removeEventListener("webglcontextcreationerror", onCreationError);
    }
  }, [onWebGLUnavailable]);

  React.useEffect(() => {
    return () => {
      if (lostTimerRef.current !== null) {
        window.clearTimeout(lostTimerRef.current);
        lostTimerRef.current = null;
      }
      const el = canvasElRef.current;
      if (el) {
        if (lostListenerRef.current) {
          el.removeEventListener("webglcontextlost", lostListenerRef.current);
        }
        if (restoredListenerRef.current) {
          el.removeEventListener(
            "webglcontextrestored",
            restoredListenerRef.current
          );
        }
      }
    };
  }, []);

  if (!webglReady) {
    return <div className="h-full w-full bg-[#16191D]" />;
  }

  return (
    <HospitalWebGLErrorBoundary onError={onWebGLUnavailable}>
      <div className="relative h-full w-full">
        <KeyboardControls map={KEYBOARD_CONTROLS_MAP}>
          <Canvas
            shadows={graphicsMode === "high_3d"}
            dpr={graphicsMode === "high_3d" ? [1, 2] : [1, 1.25]}
            gl={glConfig}
            camera={{
              fov: 48,
              near: 0.1,
              far: 120,
              position: LOBBY_CAMERA.position,
            }}
            onCreated={({ gl }) => {
              const el = gl.domElement;
              canvasElRef.current = el;

              const onLost = (event: Event) => {
                event.preventDefault();
                if (lostTimerRef.current !== null) {
                  window.clearTimeout(lostTimerRef.current);
                }
                lostTimerRef.current = window.setTimeout(() => {
                  onWebGLUnavailable("WebGL graphics context was lost.");
                }, 1500);
              };

              const onRestored = () => {
                if (lostTimerRef.current !== null) {
                  window.clearTimeout(lostTimerRef.current);
                  lostTimerRef.current = null;
                }
              };

              lostListenerRef.current = onLost;
              restoredListenerRef.current = onRestored;
              el.addEventListener("webglcontextlost", onLost);
              el.addEventListener("webglcontextrestored", onRestored);
            }}
          >
            <HospitalLighting
              activeRoom={activeRoom}
              graphicsMode={graphicsMode}
              sceneTheme={sceneTheme}
            />
            <HospitalCameraRig />

            {activeRoom === "lobby" ? (
              <CentralLobby
                graphicsMode={graphicsMode}
                sceneTheme={sceneTheme}
              />
            ) : null}
            {activeRoom === "L1" ? (
              <DiscoveryLabRoom
                graphicsMode={graphicsMode}
                sceneTheme={sceneTheme}
              />
            ) : null}
            {activeRoom === "L2" ? (
              <CommunicationStudioRoom
                graphicsMode={graphicsMode}
                sceneTheme={sceneTheme}
              />
            ) : null}
            {activeRoom === "L3" ? (
              <EvidenceCentreRoom
                graphicsMode={graphicsMode}
                sceneTheme={sceneTheme}
              />
            ) : null}
            {activeRoom === "L4" ? (
              <TrustVaultRoom
                graphicsMode={graphicsMode}
                sceneTheme={sceneTheme}
              />
            ) : null}
            {activeRoom === "L5" ? (
              <FutureHospital2040Room
                graphicsMode={graphicsMode}
                sceneTheme={sceneTheme}
              />
            ) : null}

            <AivaDrone3D />
          </Canvas>
        </KeyboardControls>
      </div>
    </HospitalWebGLErrorBoundary>
  );
}
