"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { LevelRoomId } from "@/data/hospital-layout";
import type { PublicChallengePayload } from "@/data/kb/types";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { AivaAudioController } from "@/components/hospital/AivaAudioController";
import { Hospital2DAccessibleView } from "@/components/hospital/Hospital2DAccessibleView";
import { HospitalHUD } from "@/components/hospital/HospitalHUD";
import { HospitalSoftware3DCanvas } from "@/components/hospital/HospitalSoftware3DCanvas";
import { LevelUnlockGateModal } from "@/components/hospital/LevelUnlockGateModal";

const HospitalCanvas3D = dynamic(
  () => import("@/components/hospital/HospitalCanvas3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#16191D] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#86C232]" />
        <p className="text-sm font-semibold">
          Loading AVEERANEX 3D Digital Hospital...
        </p>
      </div>
    ),
  }
);

const GUEST_SEED_STORAGE_KEY = "aveeranex_guest_qseed";

export interface HospitalAdminQaInfo {
  allowed: boolean;
  active: boolean;
  roleLabel?: string;
  initialStationId?: string | null;
}

export interface HospitalShellProps {
  initialPrefs: {
    graphicsMode: GraphicsPreference;
    unlockedRooms: LevelRoomId[];
  };
  publicChallenges?: Record<string, PublicChallengePayload>;
  questionOrderSeed?: string | null;
  adminQa?: HospitalAdminQaInfo;
}

export function HospitalShell({
  initialPrefs,
  publicChallenges = {},
  questionOrderSeed = null,
  adminQa,
}: HospitalShellProps) {
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const hydrateFromProfile = useHospital3DStore((s) => s.hydrateFromProfile);
  const [renderEngine, setRenderEngine] = React.useState<
    "webgl" | "software_3d"
  >("webgl");
  const [webglDiagnostic, setWebglDiagnostic] = React.useState<string | null>(
    null
  );
  const [canvasKey, setCanvasKey] = React.useState(0);
  const [resolvedGuestSeed, setResolvedGuestSeed] = React.useState<
    string | null
  >(null);

  React.useEffect(() => {
    hydrateFromProfile(initialPrefs);
    if (adminQa?.active && adminQa.initialStationId) {
      const roomId = adminQa.initialStationId.slice(0, 2) as LevelRoomId;
      const store = useHospital3DStore.getState();
      store.enterRoom(roomId);
      store.focusStation(adminQa.initialStationId);
    }
  }, [
    hydrateFromProfile,
    initialPrefs,
    adminQa?.active,
    adminQa?.initialStationId,
  ]);

  React.useEffect(() => {
    if (questionOrderSeed !== "visitor-session" || typeof window === "undefined") {
      setResolvedGuestSeed(null);
      return;
    }
    try {
      const existing = window.sessionStorage.getItem(GUEST_SEED_STORAGE_KEY);
      if (existing) {
        setResolvedGuestSeed(existing);
        return;
      }
      const nextSeed = `guest-${Math.random().toString(36).slice(2, 12)}`;
      window.sessionStorage.setItem(GUEST_SEED_STORAGE_KEY, nextSeed);
      setResolvedGuestSeed(nextSeed);
    } catch {
      setResolvedGuestSeed("guest-fallback");
    }
  }, [questionOrderSeed]);

  const effectiveQuestionOrderSeed =
    questionOrderSeed === "visitor-session"
      ? (resolvedGuestSeed ?? "visitor-session")
      : questionOrderSeed;

  const handleWebGLUnavailable = React.useCallback((reason: string) => {
    setWebglDiagnostic(
      reason || "WebGL 3D rendering is unavailable on this browser context."
    );
    setRenderEngine("software_3d");
  }, []);

  const handleRetryWebGL = React.useCallback(
    (targetMode?: GraphicsPreference) => {
      setWebglDiagnostic(null);
      setRenderEngine("webgl");
      setCanvasKey((prev) => prev + 1);
      const nextMode =
        targetMode && targetMode !== "accessible_2d" ? targetMode : "high_3d";
      useHospital3DStore.getState().setGraphicsMode(nextMode);
    },
    []
  );

  const show2DAccessible = graphicsMode === "accessible_2d";

  return (
    <div className="relative w-full">
      <AivaAudioController />
      <LevelUnlockGateModal />

      {show2DAccessible ? (
        <Hospital2DAccessibleView
          webglFallbackNotice={false}
          onRetry3D={handleRetryWebGL}
          publicChallenges={publicChallenges}
          questionOrderSeed={effectiveQuestionOrderSeed}
          adminQa={adminQa}
        />
      ) : (
        <div className="relative h-[calc(100vh-4.5rem)] min-h-[640px] w-full overflow-hidden bg-[#16191D]">
          {renderEngine === "webgl" ? (
            <HospitalCanvas3D
              key={canvasKey}
              onWebGLUnavailable={handleWebGLUnavailable}
            />
          ) : (
            <HospitalSoftware3DCanvas />
          )}
          <HospitalHUD
            publicChallenges={publicChallenges}
            questionOrderSeed={effectiveQuestionOrderSeed}
            adminQa={adminQa}
            renderEngine={renderEngine}
            webglDiagnostic={webglDiagnostic}
            onRetryWebGL={() => handleRetryWebGL()}
          />
        </div>
      )}
    </div>
  );
}
