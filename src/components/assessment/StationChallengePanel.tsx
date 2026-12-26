"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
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
  onNextQuestion?: () => void;
  hasNextQuestion?: boolean;
}

export function StationChallengePanel({
  station,
  accentHex,
  challenge,
  questionOrderSeed = null,
  adminPreview = false,
  onNextQuestion,
  hasNextQuestion = false,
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

  // Reset local interactive state cleanly whenever the user switches questions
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
      <div className="space-y-4 text-[#FFFFFF]">
        <div className="rounded-2xl border border-[#474B4F] bg-[#1C2024] p-5 text-[15px] leading-7 text-[#F1F5F9]">
          <p className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
            Scenario Briefing
          </p>
          <p className="mt-2">{station.aivaDialogue}</p>
        </div>

        <Button
          type="button"
          size="default"
          className="w-full"
          onClick={() => toggleStationPreviewComplete(station.id)}
        >
          <CheckCircle2 className="h-4 w-4" />
          {completedStations.includes(station.id)
            ? "Inspected (Reset)"
            : "Mark Station Inspected"}
        </Button>

        <p className="text-xs text-[#D4D7D9]">
          All {station.roomId} curriculum questions are active in the knowledge
          base registry; reload the session if this question payload was not
          attached.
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
        err instanceof Error ? err.message : "Failed to check your answer."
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

  const scenarioText =
    displayChallenge.scenarioParagraph?.trim() ||
    displayChallenge.learningObjective;

  return (
    <div className="space-y-5 text-[#FFFFFF]">
      {/* Dedicated Scenario Paragraph Card FIRST */}
      <div
        data-testid="station-scenario-card"
        className="rounded-2xl border border-[#474B4F] bg-[#1C2024] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
            Scenario
          </span>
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
              className="h-8 border-[#5A6066] bg-[#222629] px-3 text-xs font-bold text-[#FFFFFF] hover:border-[#86C232] hover:text-[#86C232]"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
              AIVA Hint
            </Button>
            <a
              href={`/api/resources/${station.roomId}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="station-study-resource-pdf"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#61892F] bg-[#14171A] px-3 text-xs font-bold text-[#BEF264] transition-colors hover:border-[#86C232] hover:bg-[#24301C] hover:text-[#FFFFFF]"
            >
              <FileText className="h-3.5 w-3.5" />
              Study Material (PDF)
            </a>
            {adminPreview ? (
              <Link
                href={`/admin?tab=challenges&station=${displayChallenge.stationId}`}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#5A6066] bg-[#222629] px-3 text-xs font-bold text-[#A3DA54] transition-colors hover:border-[#86C232] hover:bg-[#26321D]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Inspect in /admin
              </Link>
            ) : null}
          </div>
        </div>
        <p className="mt-3 text-[15px] leading-7 text-[#F1F5F9]">
          {scenarioText}
        </p>
      </div>

      {displayChallenge.storyConsequence
        ? (() => {
            const flagStatus =
              level5StoryFlags[displayChallenge.storyConsequence.flagKey];
            const isClean = flagStatus === "clean";
            const isCompromised = flagStatus === "compromised";
            const badgeText = isClean
              ? "Completed Cleanly"
              : isCompromised
                ? "Needs Review"
                : "Pending";
            const effectText = isClean
              ? displayChallenge.storyConsequence.onPassEffect
              : isCompromised
                ? displayChallenge.storyConsequence.onAlertEffect
                : displayChallenge.storyConsequence.onPassEffect;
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
                className={`rounded-xl border px-4 py-3 text-xs sm:text-sm ${containerClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold tracking-tight text-[#FFFFFF]">
                    {displayChallenge.storyConsequence.stageLabel} ·{" "}
                    {displayChallenge.storyConsequence.wing}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${pillClass}`}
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
        <div className="rounded-2xl border border-teal-400/50 bg-[#13292A] p-4 text-sm text-teal-50">
          <p className="flex items-center gap-1.5 font-bold text-teal-200">
            <Sparkles className="h-4 w-4 text-teal-300" />
            AIVA Hint
          </p>
          <p className="mt-1 leading-relaxed">{activeHint}</p>
        </div>
      ) : null}

      {submitError ? (
        <div className="rounded-xl border border-rose-400/60 bg-[#3B1D24] p-4 text-sm font-bold text-rose-100">
          {submitError}
        </div>
      ) : null}

      {gradeResult ? (
        <div className="space-y-4">
          <div
            className={`rounded-2xl border p-5 text-sm ${
              gradeResult.passed
                ? "border-[#86C232] bg-[#1E2B18] text-[#ECFCCB]"
                : "border-rose-400/70 bg-[#3B1D24] text-rose-100"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-base font-bold text-[#FFFFFF]">
                {gradeResult.passed ? (
                  <CheckCircle2 className="h-5 w-5 text-[#86C232]" />
                ) : gradeResult.safetyFailed ? (
                  <ShieldAlert className="h-5 w-5 text-rose-300" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-300" />
                )}
                {gradeResult.passed ? "Station Passed" : "Needs Revision"}
              </span>
              <span className="rounded-full border border-[#5A6066] bg-[#14171A] px-3 py-1 text-sm font-bold text-[#FFFFFF]">
                {gradeResult.scoreAwarded} / {gradeResult.maxPoints} pts
              </span>
            </div>
            <p className="mt-2.5 text-[15px] font-bold text-[#FFFFFF]">
              {gradeResult.feedbackSummary}
            </p>
            <p className="mt-1.5 leading-relaxed text-[#E6E9EB]">
              {gradeResult.postSubmissionSummary}
            </p>
          </div>

          {gradeResult.detailedBreakdown.length > 0 ? (
            <div className="space-y-2.5">
              {gradeResult.detailedBreakdown.map((item) => (
                <div
                  key={item.key}
                  className={`rounded-xl border p-4 text-sm ${
                    item.correct
                      ? "border-[#61892F] bg-[#1B2616] text-[#E6E9EB]"
                      : "border-rose-400/50 bg-[#2E1A20] text-[#FCE7F3]"
                  }`}
                >
                  <p className="font-bold text-[#FFFFFF]">
                    {item.correct ? "✓ " : "✕ "}
                    {item.label}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#D4D7D9]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <Button type="button" size="default" variant="outline" onClick={handleRetry}>
              <RotateCcw className="h-4 w-4" />
              Try Question Again
            </Button>
            {onNextQuestion && hasNextQuestion ? (
              <Button
                type="button"
                size="default"
                onClick={onNextQuestion}
                className="bg-[#86C232] font-bold text-[#181B1E] hover:bg-[#97D63F]"
              >
                Next Question
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : null}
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
              hideScenarioPrompt={Boolean(displayChallenge.scenarioParagraph)}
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
