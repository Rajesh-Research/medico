"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  KeyRound,
  Lightbulb,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { ServerChallengeDefinition } from "@/data/kb/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StationBlueprintInspectorProps {
  stationId: string;
}

const VERDICT_BADGE_STYLE = {
  supported: "border-emerald-300 bg-emerald-50 text-emerald-900",
  contradicted: "border-rose-300 bg-rose-50 text-rose-900",
  unverified: "border-amber-300 bg-amber-50 text-amber-950",
} as const;

export function StationBlueprintInspector({
  stationId,
}: StationBlueprintInspectorProps) {
  const [station, setStation] =
    React.useState<ServerChallengeDefinition | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/admin/challenges/${encodeURIComponent(stationId)}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => ({}))) as {
          station?: ServerChallengeDefinition;
          message?: string;
        };
        if (!res.ok || !json.station) {
          throw new Error(
            json.message ?? `Unable to load station blueprint (${res.status}).`
          );
        }
        setStation(json.station);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load station blueprint."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [stationId]);

  if (loading) {
    return (
      <Card data-testid="admin-station-blueprint-card">
        <CardContent className="flex items-center gap-2.5 p-6 text-xs text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-maroon)]" />
          Loading full server blueprint &amp; answer rubric for {stationId}...
        </CardContent>
      </Card>
    );
  }

  if (error || !station) {
    return (
      <Card data-testid="admin-station-blueprint-card">
        <CardContent className="flex items-center gap-2.5 p-6 text-xs font-semibold text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error ?? "Station blueprint unavailable."}
        </CardContent>
      </Card>
    );
  }

  const blockMap: Map<string, { label: string }> =
    station.payload.kind === "PROMPT_BUILDER"
      ? new Map(
          station.payload.data.availableBlocks.map((block) => [block.id, block])
        )
      : new Map();

  return (
    <Card data-testid="admin-station-blueprint-card" className="border-slate-200">
      <CardHeader className="border-b border-slate-100 bg-[var(--brand-grey)]/50 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">{station.stationId}</Badge>
              <Badge variant="outline">{station.interactionType}</Badge>
              <Badge variant="secondary">{station.points} pts</Badge>
              {station.isMandatorySafety ? (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 text-amber-950"
                >
                  <ShieldAlert className="h-3 w-3" />
                  Mandatory Safety Gate
                </Badge>
              ) : null}
            </div>
            <CardTitle className="text-base font-extrabold text-[var(--brand-slate)]">
              Question, Interaction &amp; Server Rubric Blueprint
            </CardTitle>
            <p className="text-xs text-slate-600">{station.subtitle}</p>
          </div>

          <Button size="sm" asChild>
            <Link
              href={`/hospital?adminPreview=1&station=${encodeURIComponent(station.stationId)}`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Test Live in 3D/2D Hospital
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 pt-5 text-xs">
        {/* Learning Objective */}
        <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/60 p-3">
          <p className="font-bold text-[var(--brand-slate)]">
            Learning Objective
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            {station.learningObjective}
          </p>
        </div>

        {/* AIVA Pre-Authored Script */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="flex items-center gap-1.5 font-bold text-[var(--brand-maroon)]">
              <Bot className="h-4 w-4" />
              AIVA Intro Dialogue (Deterministic)
            </p>
            <ol className="space-y-1.5 text-slate-700">
              {station.aivaIntroDialogue.map((line, idx) => (
                <li key={`${station.stationId}-intro-${idx}`} className="leading-relaxed">
                  <span className="font-bold text-slate-500">{idx + 1}.</span>{" "}
                  {line}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
            <p className="flex items-center gap-1.5 font-bold text-amber-950">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              AIVA Progressive Hints ({station.aivaHints.length})
            </p>
            <ol className="space-y-1.5 text-slate-700">
              {station.aivaHints.map((hint, idx) => (
                <li key={`${station.stationId}-hint-${idx}`} className="leading-relaxed">
                  <span className="font-bold text-amber-900">
                    Hint {idx + 1}:
                  </span>{" "}
                  {hint}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* 1. NODE_INSPECT */}
        {station.payload.kind === "NODE_INSPECT" &&
        station.rubric.type === "NODE_INSPECT" ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-bold text-[var(--brand-slate)]">
                <KeyRound className="h-4 w-4 text-[var(--brand-maroon)]" />
                {station.payload.data.terminalTitle}
              </p>
              <Badge variant="outline">
                {station.rubric.requiredHotspotIds.length} Required Flags
              </Badge>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
              <p className="font-bold text-[var(--brand-slate)]">
                {station.payload.data.documentHeader}
              </p>
              <p className="mt-1 whitespace-pre-line leading-relaxed">
                {station.payload.data.documentBody}
              </p>
            </div>
            <div className="space-y-2">
              {station.payload.data.hotspots.map((hotspot) => {
                const isFault = station.rubric.type === "NODE_INSPECT" &&
                  station.rubric.requiredHotspotIds.includes(hotspot.id);
                const explanation =
                  station.rubric.itemExplanations[hotspot.id] ?? "";
                return (
                  <div
                    key={hotspot.id}
                    className={`rounded-lg border p-3 ${
                      isFault
                        ? "border-rose-200 bg-rose-50/60"
                        : "border-emerald-200 bg-emerald-50/40"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[var(--brand-slate)]">
                        {hotspot.label}{" "}
                        <span className="font-normal text-slate-500">
                          ({hotspot.category} · {hotspot.id})
                        </span>
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          isFault
                            ? "border-rose-300 bg-rose-100 text-rose-900"
                            : "border-emerald-300 bg-emerald-100 text-emerald-900"
                        }
                      >
                        {isFault ? "REQUIRED FLAG (Fault)" : "Safe / Distractor"}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-700">
                      &ldquo;{hotspot.excerpt}&rdquo;
                    </p>
                    {explanation ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Rubric:</strong> {explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 2. PROMPT_BUILDER */}
        {station.payload.kind === "PROMPT_BUILDER" &&
        station.rubric.type === "PROMPT_BUILDER" ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-bold text-[var(--brand-slate)]">
                <KeyRound className="h-4 w-4 text-[var(--brand-maroon)]" />
                Prompt Assembly Design &amp; Ordering Rules
              </p>
              <Badge variant="outline">
                Max {station.payload.data.maxSelectedBlocks} Blocks
              </Badge>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
              <p>
                <strong>Scenario:</strong> {station.payload.data.scenarioPrompt}
              </p>
              <p className="mt-1">
                <strong>Goal:</strong> {station.payload.data.taskGoal}
              </p>
            </div>
            <div className="space-y-2">
              {station.payload.data.availableBlocks.map((block) => {
                const rubric =
                  station.rubric.type === "PROMPT_BUILDER"
                    ? station.rubric
                    : null;
                const isRequired = Boolean(
                  rubric?.requiredBlockIds.includes(block.id)
                );
                const isForbidden = Boolean(
                  rubric?.forbiddenBlockIds.includes(block.id)
                );
                const explanation =
                  station.rubric.itemExplanations[block.id] ?? "";
                return (
                  <div
                    key={block.id}
                    className={`rounded-lg border p-3 ${
                      isRequired
                        ? "border-emerald-200 bg-emerald-50/50"
                        : isForbidden
                          ? "border-rose-200 bg-rose-50/60"
                          : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[var(--brand-slate)]">
                        [{block.tag}] {block.label}{" "}
                        <span className="font-normal text-slate-500">
                          ({block.id})
                        </span>
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          isRequired
                            ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                            : isForbidden
                              ? "border-rose-300 bg-rose-100 text-rose-900"
                              : "border-slate-300 bg-slate-100 text-slate-700"
                        }
                      >
                        {isRequired
                          ? "REQUIRED"
                          : isForbidden
                            ? "FORBIDDEN"
                            : "Optional"}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-700">
                      {block.content}
                    </p>
                    {explanation ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Rubric:</strong> {explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
            {station.rubric.orderedPairs.length > 0 ? (
              <div className="rounded-lg border border-slate-200 bg-[var(--brand-grey)]/70 p-3">
                <p className="font-bold text-[var(--brand-slate)]">
                  Required Sequence Pairs
                </p>
                <ul className="mt-1.5 space-y-1 text-slate-700">
                  {station.rubric.orderedPairs.map(([beforeId, afterId]) => {
                    const beforeLabel = blockMap.get(beforeId)?.label ?? beforeId;
                    const afterLabel = blockMap.get(afterId)?.label ?? afterId;
                    return (
                      <li key={`${beforeId}->${afterId}`}>
                        <strong>{beforeLabel}</strong> ({beforeId}) &rarr;{" "}
                        <strong>{afterLabel}</strong> ({afterId})
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 3. TRIAGE_ROUTER */}
        {station.payload.kind === "TRIAGE_ROUTER" &&
        station.rubric.type === "TRIAGE_ROUTER" &&
        station.storyGraph ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-bold text-[var(--brand-slate)]">
                <GitBranch className="h-4 w-4 text-[var(--brand-maroon)]" />
                Branching Story Graph &amp; Terminal Rubric
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Badge
                  variant="outline"
                  className="border-emerald-300 bg-emerald-50 text-emerald-900"
                >
                  Optimal: {station.rubric.optimalTerminalNodeId}
                </Badge>
                {station.rubric.acceptableTerminalNodeIds.length > 0 ? (
                  <Badge variant="outline">
                    Acceptable:{" "}
                    {station.rubric.acceptableTerminalNodeIds.join(", ")}
                  </Badge>
                ) : null}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
              <strong>Scenario Context:</strong>{" "}
              {station.payload.data.scenarioContext}
            </div>
            <div className="space-y-2.5">
              {Object.values(station.storyGraph.nodes).map((node) => {
                const outgoing =
                  station.storyGraph?.edges.filter(
                    (edge) => edge.fromNodeId === node.id
                  ) ?? [];
                const isOptimal =
                  station.rubric.type === "TRIAGE_ROUTER" &&
                  station.rubric.optimalTerminalNodeId === node.id;
                return (
                  <div
                    key={node.id}
                    className={`rounded-lg border p-3 ${
                      isOptimal
                        ? "border-emerald-300 bg-emerald-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[var(--brand-slate)]">
                        Node {node.id} · {node.nodeType.toUpperCase()} ·{" "}
                        {node.speaker}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="secondary">Mood: {node.aivaMood}</Badge>
                        {isOptimal ? (
                          <Badge className="bg-emerald-600 text-white">
                            Optimal Terminal
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-700">
                      {node.dialogueText}
                    </p>
                    {node.promptQuestion ? (
                      <p className="mt-1 font-semibold text-[var(--brand-maroon)]">
                        Prompt: {node.promptQuestion}
                      </p>
                    ) : null}
                    {outgoing.length > 0 ? (
                      <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2">
                        {outgoing.map((edge) => (
                          <div
                            key={edge.edgeId}
                            className={`flex flex-wrap items-start justify-between gap-2 rounded-md border px-2.5 py-2 ${
                              edge.triggersAlert
                                ? "border-rose-200 bg-rose-50/70"
                                : "border-emerald-200 bg-emerald-50/40"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-[var(--brand-slate)]">
                                {edge.label}{" "}
                                <span className="font-mono text-[11px] text-slate-500">
                                  &rarr; {edge.toNodeId}
                                </span>
                              </p>
                              <p className="text-[11px] text-slate-600">
                                {edge.summary}
                              </p>
                            </div>
                            <Badge
                              variant="outline"
                              className={
                                edge.triggersAlert
                                  ? "border-rose-300 bg-rose-100 text-rose-900"
                                  : "border-emerald-300 bg-emerald-100 text-emerald-900"
                              }
                            >
                              {edge.triggersAlert
                                ? "3D ALERT"
                                : edge.isSafeStep
                                  ? "SAFE"
                                  : "STEP"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            {Object.keys(station.rubric.itemExplanations).length > 0 ? (
              <div className="space-y-1 rounded-lg border border-slate-200 bg-[var(--brand-grey)]/70 p-3">
                <p className="font-bold text-[var(--brand-slate)]">
                  Path Explanations
                </p>
                {Object.entries(station.rubric.itemExplanations).map(
                  ([key, detail]) => (
                    <p key={key} className="text-slate-700">
                      <strong>{key}:</strong> {detail}
                    </p>
                  )
                )}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 4. EVIDENCE_MATCH */}
        {station.payload.kind === "EVIDENCE_MATCH" &&
        station.rubric.type === "EVIDENCE_MATCH" ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <p className="flex items-center gap-1.5 font-bold text-[var(--brand-slate)]">
              <CheckCircle2 className="h-4 w-4 text-[var(--brand-maroon)]" />
              Evidence Excerpts &amp; Expected Verdicts
            </p>
            <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="font-bold text-[var(--brand-slate)]">
                {station.payload.data.sourceTitle}
              </p>
              <p className="text-[11px] text-slate-500">
                {station.payload.data.sourceReference}
              </p>
              <ul className="mt-2 space-y-1.5 text-slate-700">
                {station.payload.data.sourceExcerpts.map((ex) => (
                  <li key={ex.anchor}>
                    <strong>[{ex.anchor}]</strong> {ex.text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              {station.payload.data.claims.map((claim) => {
                const expected =
                  station.rubric.type === "EVIDENCE_MATCH"
                    ? station.rubric.expectedVerdicts[claim.id]
                    : "unverified";
                const explanation =
                  station.rubric.itemExplanations[claim.id] ?? "";
                return (
                  <div
                    key={claim.id}
                    className="rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="flex-1 font-semibold text-[var(--brand-slate)]">
                        {claim.statement}
                      </p>
                      <Badge
                        variant="outline"
                        className={VERDICT_BADGE_STYLE[expected]}
                      >
                        {expected.toUpperCase()}
                      </Badge>
                    </div>
                    {explanation ? (
                      <p className="mt-1.5 text-slate-600">
                        <strong>Rubric:</strong> {explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 5. PRIVACY_GATE */}
        {station.payload.kind === "PRIVACY_GATE" &&
        station.rubric.type === "PRIVACY_GATE" ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-bold text-[var(--brand-slate)]">
                <KeyRound className="h-4 w-4 text-[var(--brand-maroon)]" />
                Privacy Redaction &amp; Policy Authorization Rubric
              </p>
              <Badge variant="outline">
                {station.rubric.requireZeroRetentionAck
                  ? "Zero-Retention Ack Required"
                  : "Standard Retention Check"}
              </Badge>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
              <p>
                <strong>Transfer Goal:</strong>{" "}
                {station.payload.data.transferGoal}
              </p>
              <p className="mt-1">
                <strong>Synthetic Document:</strong>{" "}
                {station.payload.data.syntheticDocumentTitle}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                <strong>Zero-Retention Statement:</strong>{" "}
                {station.payload.data.zeroRetentionStatement}
              </p>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-slate-600 uppercase">
                Document Tokens ({station.payload.data.documentTokens.length})
              </p>
              {station.payload.data.documentTokens.map((tok) => {
                const mustRedact =
                  station.rubric.type === "PRIVACY_GATE" &&
                  station.rubric.requiredRedactionTokenIds.includes(tok.id);
                const explanation =
                  station.rubric.itemExplanations[tok.id] ?? "";
                return (
                  <div
                    key={tok.id}
                    className={`rounded-lg border p-2.5 ${
                      mustRedact
                        ? "border-rose-200 bg-rose-50/60"
                        : "border-emerald-200 bg-emerald-50/40"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[var(--brand-slate)]">
                        {tok.label}:{" "}
                        <span className="font-mono font-normal">
                          {tok.value}
                        </span>
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          mustRedact
                            ? "border-rose-300 bg-rose-100 text-rose-900"
                            : "border-emerald-300 bg-emerald-100 text-emerald-900"
                        }
                      >
                        {mustRedact ? "MUST REDACT (PII)" : "Safe"}
                      </Badge>
                    </div>
                    {explanation ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Rubric:</strong> {explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <div className="space-y-2">
              <p className="font-bold text-slate-600 uppercase">
                Authorization Policies
              </p>
              {station.payload.data.toolPolicies.map((policy) => {
                const isApproved =
                  station.rubric.type === "PRIVACY_GATE" &&
                  station.rubric.approvedPolicyId === policy.id;
                const explanation =
                  station.rubric.itemExplanations[policy.id] ?? "";
                return (
                  <div
                    key={policy.id}
                    className={`rounded-lg border p-2.5 ${
                      isApproved
                        ? "border-emerald-300 bg-emerald-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[var(--brand-slate)]">
                        {policy.name} ({policy.id})
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          isApproved
                            ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                            : "border-slate-300 bg-slate-100 text-slate-700"
                        }
                      >
                        {isApproved ? "APPROVED POLICY" : "Rejected Option"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-slate-600">{policy.description}</p>
                    {explanation ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Rubric:</strong> {explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Level 5 Story Consequence Metadata */}
        {station.storyConsequence ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 text-slate-800">
            <p className="flex items-center gap-1.5 font-bold text-[var(--brand-maroon)]">
              <Sparkles className="h-4 w-4" />
              {station.storyConsequence.stageLabel} ·{" "}
              {station.storyConsequence.wing} (Flag:{" "}
              {station.storyConsequence.flagKey})
            </p>
            <p className="mt-1">
              <strong>On Pass:</strong> {station.storyConsequence.onPassEffect}
            </p>
            <p className="mt-0.5">
              <strong>On Safety Alert:</strong>{" "}
              {station.storyConsequence.onAlertEffect}
            </p>
          </div>
        ) : null}

        {/* Post-Submission Summary */}
        <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-3.5">
          <p className="font-bold text-[var(--brand-slate)]">
            Post-Submission Educational Summary
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            {station.postSubmissionSummary}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
