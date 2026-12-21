import type { Metadata } from "next";
import { COMPANY_INFO, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import { getPublicAllChallengesMap } from "@/data/kb/registry";
import type { PublicChallengePayload } from "@/data/kb/types";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { canInspectCurriculum } from "@/lib/admin/rbac";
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

const ALL_LEVEL_CODES: LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];
const STATION_ID_REGEX = /^L[1-5]-S(0[1-9]|10)$/;

export default async function HospitalPage({
  searchParams,
}: {
  searchParams?: Promise<{ adminPreview?: string; station?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  let graphicsMode: GraphicsPreference = "high_3d";
  let authenticatedUserId: string | null = null;
  const { unlockedLevels: studentUnlockedRooms } =
    await getUnlockedLevelsForCurrentUser();

  const adminActor = await resolveCurrentAdminActor();
  const adminQaAllowed = Boolean(
    adminActor && canInspectCurriculum(adminActor.role)
  );
  const isAdminQaPreview =
    adminQaAllowed && resolvedSearchParams.adminPreview === "1";

  const requestedStation = resolvedSearchParams.station?.trim().toUpperCase();
  const initialStationId =
    isAdminQaPreview && requestedStation && STATION_ID_REGEX.test(requestedStation)
      ? requestedStation
      : null;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        authenticatedUserId = user.id;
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
  } else {
    authenticatedUserId = "sandbox-learner";
  }

  // Super Admin QA inspects canonical order; every learner receives a unique randomized order.
  const questionOrderSeed = isAdminQaPreview
    ? null
    : (authenticatedUserId ?? "visitor-session");

  const effectiveUnlockedRooms = isAdminQaPreview
    ? ALL_LEVEL_CODES
    : studentUnlockedRooms;

  // Filter strictly server-side so payloads for locked levels never leave the server
  const unlockedSet = new Set(effectiveUnlockedRooms);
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
          unlockedRooms: effectiveUnlockedRooms,
        }}
        publicChallenges={publicChallenges}
        questionOrderSeed={questionOrderSeed}
        adminQa={{
          allowed: adminQaAllowed,
          active: isAdminQaPreview,
          roleLabel: adminActor?.roleLabel,
          initialStationId,
        }}
      />
      <div className="border-t border-[#474B4F] bg-[#181B1E] px-4 py-3 text-center text-xs text-[#D4D7D9]">
        {NON_CLINICAL_DISCLAIMER}
      </div>
    </div>
  );
}
