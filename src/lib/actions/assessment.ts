"use server";

import { createClient } from "@supabase/supabase-js";
import { getServerChallengeById } from "@/data/kb/registry";
import type { GradeResult, TriageStepResult } from "@/data/kb/types";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { canInspectCurriculum } from "@/lib/admin/rbac";
import {
  evaluateTriageStep,
  gradeChallengeSubmission,
} from "@/lib/assessment/engine";
import { getCredentialRepository } from "@/lib/credentials/store";
import { assertLevelUnlockedForCurrentUser } from "@/lib/payments/gating";
import type { Database, Json } from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  advanceTriageStepInputSchema,
  submitChallengeInputSchema,
  type AdvanceTriageStepInput,
  type SubmitChallengeInput,
} from "@/lib/validators/assessment";

function getServiceRoleClient() {
  const env = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !env ||
    !serviceKey ||
    serviceKey === "your-supabase-service-role-key"
  ) {
    return null;
  }

  return createClient<Database>(env.url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

async function isAuthorizedAdminQaSession(
  requested?: boolean
): Promise<boolean> {
  if (requested !== true) {
    return false;
  }
  const actor = await resolveCurrentAdminActor();
  return Boolean(actor && canInspectCurriculum(actor.role));
}

export async function advanceTriageStepAction(
  rawInput: AdvanceTriageStepInput
): Promise<TriageStepResult> {
  const parsed = advanceTriageStepInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error("Invalid triage step parameters.");
  }

  const challenge = getServerChallengeById(parsed.data.stationId);
  if (!challenge) {
    throw new Error(`Challenge ${parsed.data.stationId} not found.`);
  }

  const isAdminQa = await isAuthorizedAdminQaSession(parsed.data.adminPreview);
  if (!isAdminQa) {
    await assertLevelUnlockedForCurrentUser(challenge.levelCode);
  }

  return evaluateTriageStep(
    challenge,
    parsed.data.currentNodeId,
    parsed.data.edgeId
  );
}

export async function submitChallengeResponseAction(
  rawInput: SubmitChallengeInput
): Promise<GradeResult> {
  const parsed = submitChallengeInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error("Invalid challenge submission payload.");
  }

  const challenge = getServerChallengeById(parsed.data.stationId);
  if (!challenge) {
    throw new Error(`Challenge ${parsed.data.stationId} not found.`);
  }

  const isAdminQa = await isAuthorizedAdminQaSession(parsed.data.adminPreview);
  if (!isAdminQa) {
    await assertLevelUnlockedForCurrentUser(challenge.levelCode);
  }

  const grade = gradeChallengeSubmission(challenge, parsed.data.submission);

  // Admin QA previews grade against server rubrics without mutating student records
  if (isAdminQa) {
    return grade;
  }

  // Best-effort persistence into PostgreSQL when authenticated & service role is configured
  if (!isSupabaseConfigured()) {
    return grade;
  }

  try {
    const authClient = await createSupabaseServerClient();
    const adminClient = getServiceRoleClient();
    if (!authClient || !adminClient) {
      return grade;
    }

    const {
      data: { user },
    } = await authClient.auth.getUser();

    if (!user) {
      return grade;
    }

    const { data: levelRow } = await adminClient
      .from("levels")
      .select("id")
      .eq("code", challenge.levelCode)
      .maybeSingle();

    const { data: challengeRow } = await adminClient
      .from("challenges")
      .select("id, active_version_id")
      .eq("station_code", challenge.stationId)
      .maybeSingle();

    if (!levelRow || !challengeRow || !challengeRow.active_version_id) {
      return grade;
    }

    // Find or create an active attempt for this user + level
    const { data: existingAttempt } = await adminClient
      .from("assessment_attempts")
      .select("id")
      .eq("user_id", user.id)
      .eq("level_id", levelRow.id)
      .eq("status", "in_progress")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    let attemptId = existingAttempt?.id;
    if (!attemptId) {
      const { count } = await adminClient
        .from("assessment_attempts")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("level_id", levelRow.id);

      const { data: createdAttempt } = await adminClient
        .from("assessment_attempts")
        .insert({
          user_id: user.id,
          level_id: levelRow.id,
          attempt_number: (count ?? 0) + 1,
          status: "in_progress",
        })
        .select("id")
        .single();

      attemptId = createdAttempt?.id;
    }

    if (!attemptId) {
      return grade;
    }

    await adminClient.from("assessment_responses").upsert(
      {
        attempt_id: attemptId,
        user_id: user.id,
        challenge_id: challengeRow.id,
        challenge_version_id: challengeRow.active_version_id,
        submitted_payload: parsed.data.submission as unknown as Json,
        score_awarded: grade.scoreAwarded,
        is_correct: grade.passed,
        feedback_summary: grade.feedbackSummary,
        graded_at: new Date().toISOString(),
      },
      { onConflict: "attempt_id,challenge_id" }
    );

    const { data: allResponses } = await adminClient
      .from("assessment_responses")
      .select("challenge_id, score_awarded, is_correct")
      .eq("attempt_id", attemptId);

    const completedCount = allResponses?.length ?? 1;
    const totalScore = (allResponses ?? []).reduce(
      (sum, row) => sum + row.score_awarded,
      0
    );

    const { data: safetyRow } = await adminClient
      .from("challenges")
      .select("id")
      .eq("level_id", levelRow.id)
      .eq("is_mandatory_safety", true)
      .maybeSingle();

    const safetyPassed = safetyRow
      ? Boolean(
          allResponses?.find(
            (r) => r.challenge_id === safetyRow.id && r.is_correct
          )
        )
      : false;

    const levelCompleted =
      completedCount >= 10 && totalScore >= 80 && safetyPassed;

    await adminClient
      .from("assessment_attempts")
      .update({
        total_score: totalScore,
        safety_passed: safetyPassed,
        status: levelCompleted ? "passed" : "in_progress",
        completed_at: levelCompleted ? new Date().toISOString() : null,
      })
      .eq("id", attemptId);

    await adminClient.from("student_progress").upsert(
      {
        user_id: user.id,
        level_id: levelRow.id,
        completed_challenges_count: completedCount,
        best_score: totalScore,
        safety_challenge_passed: safetyPassed,
        status: levelCompleted ? "completed" : "in_progress",
        last_station_code: challenge.stationId,
        completed_at: levelCompleted ? new Date().toISOString() : null,
      },
      { onConflict: "user_id,level_id" }
    );

    if (levelCompleted) {
      const { data: profileRow } = await adminClient
        .from("profiles")
        .select("full_name, institution_name")
        .eq("id", user.id)
        .maybeSingle();

      await getCredentialRepository().issueLevelBadgeIfEligible({
        userId: user.id,
        levelCode: challenge.levelCode,
        score: totalScore,
        safetyPassed,
        completedCount,
        recipientName:
          profileRow?.full_name || "AVEERANEX AI-Ready Medico 2030 Learner",
        institutionName: profileRow?.institution_name || "",
      });
    }

    return {
      ...grade,
      persistedToDb: true,
    };
  } catch {
    // Graceful degradation if database schema hasn't been seeded yet
    return grade;
  }
}
