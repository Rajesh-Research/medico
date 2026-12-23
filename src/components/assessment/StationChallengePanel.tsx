"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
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
import { randomizeChallengePayloadForUser } from "@/lib/assessment/randomize";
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
  questionOrderSeed?: string | null;
  adminPreview?: boolean;
}

export function StationChallengePanel({
  station,
  accentHex,
  challenge,
  questionOrderSeed = null,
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

  const displayChallenge = React.useMemo(() => {
    if (!challenge) return undefined;
    return questionOrderSeed
      ? randomizeChallengePayloadForUser(challenge, questionOrderSeed)
      : challenge;
  }, [challenge, questionOrderSeed]);

  if (!displayChallenge) {
    return (
      <div className="space-y-3 text-[#FFFFFF]">
        <div className="rounded-xl border border-[#474B4F] bg-[#14171A] p-3.5 text-[13px] leading-relaxed text-[#E6E9EB]">
          <p className="font-bold text-[#86C232]">AIVA Station Briefing</p>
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

        <p className="text-xs text-[#D4D7D9]">
          All {station.roomId} curriculum challenges are active in the knowledge
          base registry; reload the hospital session if this station payload was
          not attached.
        </p>
      </div>
    );
  }

  const savedRecord = stationGrades[station.id];

  const handleRequestHint = () => {
    if (displayChallenge.aivaHints.length === 0) return;
    const hint =
      displayChallenge.aivaHints[hintIndex % displayChallenge.aivaHints.length];
    setActiveHint(hint);
    setHintIndex((prev) => prev + 1);
    setAivaState("hinting", hint, station.id);
  };

  const handleSubmit = async (submission: ChallengeSubmission) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitChallengeResponseAction({
        stationId: displayChallenge.stationId,
        adminPreview: adminPreview || undefined,
        submission,
      });
      setGradeResult(result);
      recordStationGrade(result, displayChallenge.storyConsequence?.flagKey);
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
      displayChallenge.aivaIntroDialogue[0] ?? station.aivaDialogue,
      station.id
    );
  };

  return (
    <div className="space-y-3.5 text-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#474B4F] bg-[#14171A] px-3.5 py-2.5">
        <div className="text-xs leading-relaxed text-[#E6E9EB]">
          <span className="font-bold text-[#FFFFFF]">Objective: </span>
          {displayChallenge.learningObjective}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {savedRecord ? (
            <Badge
              variant="outline"
              className={
                savedRecord.passed
                  ? "border-[#61892F] bg-[#24301C] text-[#BEF264]"
                  : "border-amber-400/60 bg-[#2E2616] text-amber-200"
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
            className="h-7 border-[#5A6066] bg-[#222629] px-2.5 text-[11px] font-bold text-[#FFFFFF] hover:border-[#86C232] hover:text-[#86C232]"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
            AIVA Hint
          </Button>
          <a
            href={`/api/resources/${station.roomId}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="station-study-resource-pdf"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[#61892F] bg-[#1B1E21] px-2.5 text-[11px] font-bold text-[#BEF264] transition-colors hover:border-[#86C232] hover:bg-[#24301C] hover:text-[#FFFFFF]"
          >
            <FileText className="h-3 w-3" />
            Study Material (PDF)
          </a>
          {adminPreview ? (
            <Link
              href={`/admin?tab=challenges&station=${displayChallenge.stationId}`}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#5A6066] bg-[#222629] px-2.5 text-[11px] font-bold text-[#A3DA54] transition-colors hover:border-[#86C232] hover:bg-[#26321D]"
            >
              <ExternalLink className="h-3 w-3" />
              Inspect Rubric in /admin
            </Link>
          ) : null}
        </div>
      </div>

      {displayChallenge.storyConsequence
        ? (() => {
            const flagStatus =
              level5StoryFlags[displayChallenge.storyConsequence.flagKey];
            const isClean = flagStatus === "clean";
            const isCompromised = flagStatus === "compromised";
            const badgeText = isClean
              ? "Clean Wing Status"
              : isCompromised
                ? "Remediation Flag"
                : "Pending Bridge Action";
            const effectText = isClean
              ? displayChallenge.storyConsequence.onPassEffect
              : isCompromised
                ? displayChallenge.storyConsequence.onAlertEffect
                : `Pending Bridge Effect: ${displayChallenge.storyConsequence.onPassEffect}`;
            const containerClass = isClean
              ? "border-[#61892F] bg-[#1E2B18] text-[#ECFCCB]"
              : isCompromised
                ? "border-rose-400/60 bg-[#3B1D24] text-rose-100"
                : "border-[#5A6066] bg-[#222629] text-[#E6E9EB]";
            const pillClass = isClean
              ? "border-[#86C232]/60 bg-[#26321D] text-[#BEF264]"
              : isCompromised
                ? "border-rose-400/60 bg-rose-900/60 text-rose-100"
                : "border-[#5A6066] bg-[#31363B] text-[#E6E9EB]";

            return (
              <div
                data-testid="l5-story-consequence-card"
                className={`rounded-xl border p-3 text-xs ${containerClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold tracking-tight text-[#FFFFFF]">
                    {displayChallenge.storyConsequence.stageLabel} ·{" "}
                    {displayChallenge.storyConsequence.wing}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${pillClass}`}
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
        <div className="rounded-xl border border-teal-400/50 bg-[#13292A] p-3 text-xs text-teal-50">
          <p className="flex items-center gap-1.5 font-bold text-teal-200">
            <Sparkles className="h-3.5 w-3.5 text-teal-300" />
            AIVA Deterministic Hint
          </p>
          <p className="mt-1 leading-relaxed">{activeHint}</p>
        </div>
      ) : null}

      {submitError ? (
        <div className="rounded-xl border border-rose-400/60 bg-[#3B1D24] p-3 text-xs font-bold text-rose-100">
          {submitError}
        </div>
      ) : null}

      {gradeResult ? (
        <div className="space-y-3">
          <div
            className={`rounded-xl border p-4 text-xs ${
              gradeResult.passed
                ? "border-[#86C232] bg-[#1E2B18] text-[#ECFCCB]"
                : "border-rose-400/70 bg-[#3B1D24] text-rose-100"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FFFFFF]">
                {gradeResult.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-[#86C232]" />
                ) : gradeResult.safetyFailed ? (
                  <ShieldAlert className="h-4 w-4 text-rose-300" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-300" />
                )}
                {gradeResult.passed ? "Station Passed" : "Needs Revision"}
              </span>
              <span className="rounded-full border border-[#5A6066] bg-[#14171A] px-2.5 py-0.5 text-xs font-bold text-[#FFFFFF]">
                {gradeResult.scoreAwarded} / {gradeResult.maxPoints} pts
              </span>
            </div>
            <p className="mt-2 text-[13px] font-bold text-[#FFFFFF]">
              {gradeResult.feedbackSummary}
            </p>
            <p className="mt-1 leading-relaxed text-[#E6E9EB]">
              {gradeResult.postSubmissionSummary}
            </p>
          </div>

          {gradeResult.detailedBreakdown.length > 0 ? (
            <div className="space-y-2">
              {gradeResult.detailedBreakdown.map((item) => (
                <div
                  key={item.key}
                  className={`rounded-lg border p-3 text-xs ${
                    item.correct
                      ? "border-[#61892F] bg-[#1B2616] text-[#E6E9EB]"
                      : "border-rose-400/50 bg-[#2E1A20] text-[#FCE7F3]"
                  }`}
                >
                  <p className="font-bold text-[#FFFFFF]">
                    {item.correct ? "✓ " : "✕ "}
                    {item.label}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#D4D7D9]">
                    {item.detail}
                  </p>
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
          {displayChallenge.payload.kind === "NODE_INSPECT" ? (
            <NodeInspectEngine
              data={displayChallenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}

          {displayChallenge.payload.kind === "PROMPT_BUILDER" ? (
            <PromptBuilderEngine
              data={displayChallenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}

          {displayChallenge.payload.kind === "TRIAGE_ROUTER" ? (
            <TriageRouterEngine
              stationId={displayChallenge.stationId}
              data={displayChallenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              questionOrderSeed={questionOrderSeed}
              adminPreview={adminPreview}
              onSubmit={handleSubmit}
            />
          ) : null}

          {displayChallenge.payload.kind === "EVIDENCE_MATCH" ? (
            <EvidenceMatchEngine
              data={displayChallenge.payload.data}
              accentHex={accentHex}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          ) : null}

          {displayChallenge.payload.kind === "PRIVACY_GATE" ? (
            <PrivacyGateEngine
              data={displayChallenge.payload.data}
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
