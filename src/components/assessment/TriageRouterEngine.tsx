"use client";

import * as React from "react";
import { AlertTriangle, GitBranch, Loader2, RotateCcw } from "lucide-react";
import type {
  ChallengeSubmission,
  PublicStoryNode,
  TriageRouterPublicPayload,
} from "@/data/kb/types";
import { advanceTriageStepAction } from "@/lib/actions/assessment";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { Button } from "@/components/ui/button";

interface TriageRouterEngineProps {
  stationId: string;
  data: TriageRouterPublicPayload;
  accentHex: string;
  isSubmitting: boolean;
  adminPreview?: boolean;
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

export function TriageRouterEngine({
  stationId,
  data,
  accentHex,
  isSubmitting,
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
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[var(--brand-grey)] px-3 py-2 text-xs">
        <span className="font-semibold text-slate-700">
          {data.scenarioContext}
        </span>
        <button
          type="button"
          onClick={handleRestart}
          disabled={isStepping || isSubmitting}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="h-3 w-3" />
          Restart
        </button>
      </div>

      {remediationMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">Deterministic Remediation Alert</p>
            <p className="mt-0.5 leading-relaxed">{remediationMessage}</p>
          </div>
        </div>
      ) : null}

      {stepError ? (
        <p className="text-xs font-semibold text-rose-700">{stepError}</p>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          <GitBranch className="h-3.5 w-3.5" style={{ color: accentHex }} />
          <span>{currentNode.speaker} · Decision Node</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-700">
          {currentNode.dialogueText}
        </p>
        <p className="text-xs font-bold text-[var(--brand-slate)]">
          {currentNode.promptQuestion}
        </p>

        {isStepping || isSubmitting ? (
          <div className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            Evaluating deterministic branch...
          </div>
        ) : (
          <div className="space-y-2 pt-1">
            {currentNode.choices.map((choice) => (
              <Button
                key={choice.edgeId}
                type="button"
                variant="outline"
                onClick={() => handleSelectChoice(choice.edgeId, choice.label)}
                className="h-auto w-full flex-col items-start gap-0.5 whitespace-normal px-3.5 py-2.5 text-left hover:border-[var(--brand-maroon)]"
              >
                <span className="text-xs font-bold text-[var(--brand-slate)]">
                  {choice.label}
                </span>
                <span className="text-[11px] font-normal text-slate-600">
                  {choice.summary}
                </span>
              </Button>
            ))}
          </div>
        )}
      </div>

      {trailLabels.length > 0 ? (
        <div className="rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
          <span className="font-bold text-slate-700">Decision Trail: </span>
          {trailLabels.join(" -> ")}
        </div>
      ) : null}
    </div>
  );
}
