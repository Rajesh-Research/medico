import type { Metadata } from "next";
import { COMPANY_INFO, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import { getPublicAllChallengesMap } from "@/data/kb/registry";
import type { PublicChallengePayload } from "@/data/kb/types";
import { getUnlockedLevelsForCurrentUser } from "@/lib/payments/gating";
import type { GraphicsPreference } from "@/lib/supabase/database.types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { HospitalShell } from "@/components/hospital/HospitalShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "3D Digital Hospital",
  description: `Explore the five-wing interactive 3D Digital Hospital and deterministic AIVA co-intern by ${COMPANY_INFO.legalName}.`,
};

export default async function HospitalPage() {
  let graphicsMode: GraphicsPreference = "high_3d";
  const { unlockedLevels: unlockedRooms } =
    await getUnlockedLevelsForCurrentUser();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("graphics_preference")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.graphics_preference) {
          graphicsMode = profile.graphics_preference;
        }
      }
    }
  }

  // Filter strictly server-side so payloads for locked levels never leave the server
  const unlockedSet = new Set(unlockedRooms);
  const allPublicChallenges = getPublicAllChallengesMap();
  const publicChallenges: Record<string, PublicChallengePayload> = {};
  for (const [stationId, payload] of Object.entries(allPublicChallenges)) {
    if (unlockedSet.has(payload.levelCode)) {
      publicChallenges[stationId] = payload;
    }
  }

  return (
    <div>
      <HospitalShell
        initialPrefs={{
          graphicsMode,
          unlockedRooms,
        }}
        publicChallenges={publicChallenges}
      />
      <div className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-600">
        {NON_CLINICAL_DISCLAIMER}
      </div>
    </div>
  );
}
