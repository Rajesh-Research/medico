"use client";

import * as React from "react";
import { AlertTriangle, GitBranch, Loader2, RotateCcw } from "lucide-react";
import type {
  ChallengeSubmission,
  PublicStoryNode,
  TriageRouterPublicPayload,
} from "@/data/kb/types";
import { advanceTriageStepAction } from "@/lib/actions/assessment";
import { shuffleWithSeed } from "@/lib/assessment/randomize";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { Button } from "@/components/ui/button";

interface TriageRouterEngineProps {
  stationId: string;
  data: TriageRouterPublicPayload;
  accentHex: string;
  isSubmitting: boolean;
  questionOrderSeed?: string | null;
  adminPreview?: boolean;
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

export function TriageRouterEngine({
  stationId,
  data,
  accentHex,
  isSubmitting,
  questionOrderSeed = null,
  adminPreview = false,
  onSubmit,
}: TriageRouterEngineProps) {
  const [currentNode, setCurrentNode] = React.useState<PublicStoryNode>(
    data.entryNode
  );
  const [visitedNodeIds, setVisitedNodeIds] = React.useState<string[]>([
    data.entryNode.id,
  ]);
  const [visitedEdgeIds, setVisitedEdgeIds] = React.useState<string[]>([]);
  const [trailLabels, setTrailLabels] = React.useState<string[]>([]);
  const [remediationMessage, setRemediationMessage] = React.useState<string | null>(
    null
  );
  const [stepError, setStepError] = React.useState<string | null>(null);
  const [isStepping, setIsStepping] = React.useState(false);

  const setAivaState = useHospital3DStore((s) => s.setAivaState);
  const triggerVisualAlert = useHospital3DStore((s) => s.triggerVisualAlert);
  const clearVisualAlert = useHospital3DStore((s) => s.clearVisualAlert);

  const orderedChoices = React.useMemo(() => {
    if (!questionOrderSeed) {
      return currentNode.choices;
    }
    return shuffleWithSeed(
      currentNode.choices,
      `aveeranex-triage-v1:${questionOrderSeed}:${stationId}:${currentNode.id}`
    );
  }, [currentNode.choices, currentNode.id, questionOrderSeed, stationId]);

  const handleRestart = () => {
    setCurrentNode(data.entryNode);
    setVisitedNodeIds([data.entryNode.id]);
    setVisitedEdgeIds([]);
    setTrailLabels([]);
    setRemediationMessage(null);
    setStepError(null);
    clearVisualAlert();
    setAivaState(data.entryNode.aivaMood, data.entryNode.dialogueText, stationId);
  };

  const handleSelectChoice = async (edgeId: string, choiceLabel: string) => {
    setIsStepping(true);
    setStepError(null);
    try {
      const result = await advanceTriageStepAction({
        stationId,
        currentNodeId: currentNode.id,
        edgeId,
        adminPreview: adminPreview || undefined,
      });

      const nextNodes = [...visitedNodeIds, result.nextNode.id];
      const nextEdges = [...visitedEdgeIds, edgeId];

      setCurrentNode(result.nextNode);
      setVisitedNodeIds(nextNodes);
      setVisitedEdgeIds(nextEdges);
      setTrailLabels((prev) => [...prev, choiceLabel]);

      setAivaState(result.aivaMood, result.aivaDialogue, stationId);

      if (result.triggersVisualAlert) {
        triggerVisualAlert(stationId);
        setRemediationMessage(result.aivaDialogue);
      } else {
        clearVisualAlert();
        setRemediationMessage(null);
      }

      if (result.isTerminal) {
        await onSubmit({
          interactionType: "TRIAGE_ROUTER",
          visitedNodeIds: nextNodes,
          visitedEdgeIds: nextEdges,
          terminalNodeId: result.nextNode.id,
        });
      }
    } catch (err) {
      setStepError(
        err instanceof Error ? err.message : "Unable to advance triage step."
      );
    } finally {
      setIsStepping(false);
    }
  };

  return (
    <div className="space-y-3.5 text-[#FFFFFF]">
      <div className="flex items-start justify-between gap-2.5 rounded-xl border border-[#474B4F] bg-[#14171A] px-3.5 py-2.5 text-xs">
        <span className="leading-relaxed font-semibold text-[#E6E9EB]">
          {data.scenarioContext}
        </span>
        <button
          type="button"
          onClick={handleRestart}
          disabled={isStepping || isSubmitting}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#5A6066] bg-[#222629] px-2.5 py-1 text-[11px] font-bold text-[#FFFFFF] hover:border-[#86C232] hover:text-[#86C232]"
        >
          <RotateCcw className="h-3 w-3" />
          Restart
        </button>
      </div>

      {remediationMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-400/70 bg-[#3B1D24] p-3.5 text-xs text-rose-100"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <div>
            <p className="font-bold text-[#FFFFFF]">
              Deterministic Remediation Alert
            </p>
            <p className="mt-1 leading-relaxed">{remediationMessage}</p>
          </div>
        </div>
      ) : null}

      {stepError ? (
        <p className="text-xs font-bold text-rose-300">{stepError}</p>
      ) : null}

      <div className="space-y-3 rounded-xl border border-[#5A6066] bg-[#222629] p-4">
        <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#A3DA54] uppercase">
          <GitBranch className="h-3.5 w-3.5" style={{ color: accentHex }} />
          <span>{currentNode.speaker} · Decision Node</span>
        </div>
        <p className="text-[13px] leading-relaxed text-[#E6E9EB]">
          {currentNode.dialogueText}
        </p>
        <p className="text-sm font-bold text-[#FFFFFF]">
          {currentNode.promptQuestion}
        </p>

        {isStepping || isSubmitting ? (
          <div className="flex items-center gap-2 py-2 text-xs font-semibold text-[#D4D7D9]">
            <Loader2 className="h-4 w-4 animate-spin text-[#86C232]" />
            Evaluating deterministic branch...
          </div>
        ) : (
          <div className="space-y-2 pt-1">
            {orderedChoices.map((choice) => (
              <Button
                key={choice.edgeId}
                type="button"
                variant="outline"
                onClick={() => handleSelectChoice(choice.edgeId, choice.label)}
                className="h-auto w-full flex-col items-start gap-1 whitespace-normal border-[#5A6066] bg-[#14171A] px-3.5 py-3 text-left text-[#FFFFFF] hover:border-[#86C232] hover:bg-[#24301C] hover:text-[#FFFFFF]"
              >
                <span className="text-[13px] font-bold text-[#FFFFFF]">
                  {choice.label}
                </span>
                <span className="text-xs font-normal leading-relaxed text-[#D4D7D9]">
                  {choice.summary}
                </span>
              </Button>
            ))}
          </div>
        )}
      </div>

      {trailLabels.length > 0 ? (
        <div className="rounded-xl border border-[#474B4F] bg-[#14171A] p-3 text-xs text-[#D4D7D9]">
          <span className="font-bold text-[#FFFFFF]">Decision Trail: </span>
          {trailLabels.join(" -> ")}
        </div>
      ) : null}
    </div>
  );
}
