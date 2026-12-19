"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { StationSpec } from "@/data/hospital-layout";
import type {
  ChallengeSubmission,
  GradeResult,
  PublicChallengePayload,
} from "@/data/kb/types";
import { submitChallengeResponseAction } from "@/lib/actions/assessment";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { EvidenceMatchEngine } from "@/components/assessment/EvidenceMatchEngine";
import { NodeInspectEngine } from "@/components/assessment/NodeInspectEngine";
import { PrivacyGateEngine } from "@/components/assessment/PrivacyGateEngine";
import { PromptBuilderEngine } from "@/components/assessment/PromptBuilderEngine";
import { TriageRouterEngine } from "@/components/assessment/TriageRouterEngine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StationChallengePanelProps {
  station: StationSpec;
  accentHex: string;
  challenge?: PublicChallengePayload;
  adminPreview?: boolean;
}

export function StationChallengePanel({
  station,
  accentHex,
  challenge,
  adminPreview = false,
}: StationChallengePanelProps) {
  const [hintIndex, setHintIndex] = React.useState(0);
  const [activeHint, setActiveHint] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [gradeResult, setGradeResult] = React.useState<GradeResult | null>(null);
  const [attemptNonce, setAttemptNonce] = React.useState(0);

  const completedStations = useHospital3DStore((s) => s.completedStations);
  const stationGrades = useHospital3DStore((s) => s.stationGrades);
  const level5StoryFlags = useHospital3DStore((s) => s.level5StoryFlags);
  const recordStationGrade = useHospital3DStore((s) => s.recordStationGrade);
  const setAivaState = useHospital3DStore((s) => s.setAivaState);
  const toggleStationPreviewComplete = useHospital3DStore(
    (s) => s.toggleStationPreviewComplete
  );

  // Reset local interactive state cleanly whenever the user switches stations
  React.useEffect(() => {
    setHintIndex(0);
    setActiveHint(null);
    setSubmitError(null);
    setGradeResult(null);
    setAttemptNonce(0);
  }, [station.id]);

  if (!challenge) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)] p-3 text-xs leading-relaxed text-slate-700">
          <p className="font-bold text-[var(--brand-maroon)]">
            AIVA Station Briefing
          </p>
          <p className="mt-1">{station.aivaDialogue}</p>
        </div>

        <Button
          type="button"
          size="sm"
          className="w-full"
          onClick={() => toggleStationPreviewComplete(station.id)}
        >
          <CheckCircle2 className="h-4 w-4" />
          {completedStations.includes(station.id)
            ? "Inspected (Reset)"
            : "Mark Station Inspected"}
        </Button>

        <p className="text-[11px] text-slate-500">
          All {station.roomId} curriculum challenges are active in the knowledge
          base registry; reload the hospital session if this station payload was
          not attached.
        </p>
      </div>
    );
  }

  const savedRecord = stationGrades[station.id];

  const handleRequestHint = () => {
    if (challenge.aivaHints.length === 0) return;
    const hint = challenge.aivaHints[hintIndex % challenge.aivaHints.length];
    setActiveHint(hint);
    setHintIndex((prev) => prev + 1);
    setAivaState("hinting", hint, station.id);
  };

  const handleSubmit = async (submission: ChallengeSubmission) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitChallengeResponseAction({
        stationId: challenge.stationId,
        adminPreview: adminPreview || undefined,
        submission,
      });
      setGradeResult(result);
      recordStationGrade(result, challenge.storyConsequence?.flagKey);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to grade submission."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    setGradeResult(null);
    setSubmitError(null);
    setAttemptNonce((prev) => prev + 1);
    setAivaState(
      station.aivaMood,
      challenge.aivaIntroDialogue[0] ?? station.aivaDialogue,
      station.id
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[var(--brand-grey)]/80 px-3 py-2">
        <div className="text-[11px] text-slate-700">
          <span className="font-bold text-[var(--brand-slate)]">Objective: </span>
          {challenge.learningObjective}
        </div>
        <div className="flex items-center gap-2">
          {savedRecord ? (
            <Badge
              variant="outline"
              className={
                savedRecord.passed
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-amber-300 bg-amber-50 text-amber-950"
              }
            >
              Best: {savedRecord.scoreAwarded}/10
            </Badge>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleRequestHint}
            className="h-7 px-2.5 text-[11px]"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
            AIVA Hint
          </Button>
          {adminPreview ? (
            <Link
              href={`/admin?tab=challenges&station=${challenge.stationId}`}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-[11px] font-semibold text-[var(--brand-maroon)] transition-colors hover:bg-[var(--brand-maroon-soft)]"
            >
              <ExternalLink className="h-3 w-3" />
              Inspect Rubric in /admin
            </Link>
          ) : null}
        </div>
      </div>

      {challenge.storyConsequence
        ? (() => {
            const flagStatus = level5StoryFlags[challenge.storyConsequence.flagKey];
            const isClean = flagStatus === "clean";
            const isCompromised = flagStatus === "compromised";
            const badgeText = isClean
              ? "Clean Wing Status"
              : isCompromised
                ? "Remediation Flag"
                : "Pending Bridge Action";
            const effectText = isClean
              ? challenge.storyConsequence.onPassEffect
              : isCompromised
                ? challenge.storyConsequence.onAlertEffect
                : `Pending Bridge Effect: ${challenge.storyConsequence.onPassEffect}`;
            const containerClass = isClean
              ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
              : isCompromised
                ? "border-rose-200 bg-rose-50/80 text-rose-950"
                : "border-slate-200 bg-slate-50/90 text-slate-800";
            const pillClass = isClean
              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
              : isCompromised
                ? "bg-rose-100 text-rose-800 border-rose-200"
                : "bg-slate-200/70 text-slate-700 border-slate-300";

            return (
              <div
                data-testid="l5-story-consequence-card"
                className={`rounded-xl border p-2.5 text-xs ${containerClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold tracking-tight">
                    {challenge.storyConsequence.stageLabel} ·{" "}
                    {challenge.storyConsequence.wing}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${pillClass}`}
                  >
                    {badgeText}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed">{effectText}</p>
              </div>
            );
          })()
        : null}

      {activeHint ? (
        <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-2.5 text-xs text-teal-950">
          <p className="flex items-center gap-1.5 font-bold">
            <Sparkles className="h-3.5 w-3.5 text-teal-700" />
            AIVA Deterministic Hint
          </p>
          <p className="mt-0.5 leading-relaxed">{activeHint}</p>
        </div>
      ) : null}

      {submitError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
          {submitError}
        </div>
      ) : null}

      {gradeResult ? (
        <div className="space-y-3">
          <div
            className={`rounded-xl border p-3.5 text-xs ${
              gradeResult.passed
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-rose-300 bg-rose-50 text-rose-950"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-extrabold">
                {gradeResult.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : gradeResult.safetyFailed ? (
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                )}
                {gradeResult.passed ? "Station Passed" : "Needs Revision"}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 font-extrabold text-slate-900 shadow-2xs">
                {gradeResult.scoreAwarded} / {gradeResult.maxPoints} pts
              </span>
            </div>
            <p className="mt-1.5 font-semibold">{gradeResult.feedbackSummary}</p>
            <p className="mt-1 leading-relaxed opacity-90">
              {gradeResult.postSubmissionSummary}
            </p>
          </div>

          {gradeResult.detailedBreakdown.length > 0 ? (
            <div className="space-y-1.5">
              {gradeResult.detailedBreakdown.map((item) => (
                <div
                  key={item.key}
                  className={`rounded-lg border p-2.5 text-[11px] ${
                    item.correct
                      ? "border-emerald-200 bg-emerald-50/50 text-slate-800"
                      : "border-rose-200 bg-rose-50/60 text-slate-800"
                  }`}
                >
                  <p className="font-bold">
                    {item.correct ? "✓ " : "✕ "}
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button type="button" size="sm" variant="outline" onClick={handleRetry}>
              <RotateCcw className="h-3.5 w-3.5" />
              Try Station Again
            </Button>
          </div>
        </div>
      ) : (
        <div key={`${station.id}-${attemptNonce}`}>
          {challenge.payload.kind === "NODE_INSPECT" ? (
            <NodeInspectEngine
              data={challenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}

          {challenge.payload.kind === "PROMPT_BUILDER" ? (
            <PromptBuilderEngine
              data={challenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}

          {challenge.payload.kind === "TRIAGE_ROUTER" ? (
            <TriageRouterEngine
              stationId={challenge.stationId}
              data={challenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              adminPreview={adminPreview}
              onSubmit={handleSubmit}
            />
          ) : null}

          {challenge.payload.kind === "EVIDENCE_MATCH" ? (
            <EvidenceMatchEngine
              data={challenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}

          {challenge.payload.kind === "PRIVACY_GATE" ? (
            <PrivacyGateEngine
              data={challenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
