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
import { LevelUnlockGateModal } from "@/components/hospital/LevelUnlockGateModal";

const HospitalCanvas3D = dynamic(
  () => import("@/components/hospital/HospitalCanvas3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-950 text-white">
        <Loader2 className="h-8 w-8 animate-spin text-rose-400" />
        <p className="text-sm font-semibold">
          Loading AVEERANEX 3D Digital Hospital...
        </p>
      </div>
    ),
  }
);

export interface HospitalShellProps {
  initialPrefs: {
    graphicsMode: GraphicsPreference;
    unlockedRooms: LevelRoomId[];
  };
  publicChallenges?: Record<string, PublicChallengePayload>;
}

export function HospitalShell({
  initialPrefs,
  publicChallenges = {},
}: HospitalShellProps) {
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const hydrateFromProfile = useHospital3DStore((s) => s.hydrateFromProfile);

  React.useEffect(() => {
    hydrateFromProfile(initialPrefs);
  }, [hydrateFromProfile, initialPrefs]);

  return (
    <div className="relative w-full">
      <AivaAudioController />
      <LevelUnlockGateModal />

      {graphicsMode === "accessible_2d" ? (
        <Hospital2DAccessibleView publicChallenges={publicChallenges} />
      ) : (
        <div className="relative h-[calc(100vh-4.5rem)] min-h-[640px] w-full overflow-hidden bg-slate-950">
          <HospitalCanvas3D />
          <HospitalHUD publicChallenges={publicChallenges} />
        </div>
      )}
    </div>
  );
}
