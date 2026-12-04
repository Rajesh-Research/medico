"use client";

import * as React from "react";
import { BookOpenCheck, Loader2 } from "lucide-react";
import type {
  ChallengeSubmission,
  EvidenceMatchPublicPayload,
  EvidenceVerdict,
} from "@/data/kb/types";
import { Button } from "@/components/ui/button";

interface EvidenceMatchEngineProps {
  data: EvidenceMatchPublicPayload;
  accentHex: string;
  isSubmitting: boolean;
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

const VERDICT_OPTIONS: Array<{ value: EvidenceVerdict; label: string }> = [
  { value: "supported", label: "Supported" },
  { value: "contradicted", label: "Contradicted" },
  { value: "unverified", label: "Unverified" },
];

export function EvidenceMatchEngine({
  data,
  accentHex,
  isSubmitting,
  onSubmit,
}: EvidenceMatchEngineProps) {
  const [verdicts, setVerdicts] = React.useState<
    Record<string, EvidenceVerdict>
  >({});

  const allAnswered = data.claims.every((claim) => Boolean(verdicts[claim.id]));

  const handleSelect = (claimId: string, verdict: EvidenceVerdict) => {
    setVerdicts((prev) => ({
      ...prev,
      [claimId]: verdict,
    }));
  };

  const handleSubmit = async () => {
    if (!allAnswered) return;
    await onSubmit({
      interactionType: "EVIDENCE_MATCH",
      verdicts,
    });
  };

  return (
    <div className="space-y-3">
      {/* Supplied Reference Excerpts */}
      <div className="rounded-xl border border-slate-200 bg-slate-950 p-3 text-slate-100 space-y-2">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-4 w-4 text-violet-300" />
          <p className="text-xs font-bold text-white">{data.sourceTitle}</p>
        </div>
        <p className="text-[10px] font-medium text-slate-400">
          {data.sourceReference}
        </p>
        <div className="space-y-1.5">
          {data.sourceExcerpts.map((excerpt) => (
            <div
              key={excerpt.anchor}
              className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-[11px] leading-relaxed text-slate-200"
            >
              <span className="mr-1.5 font-extrabold text-violet-300">
                [{excerpt.anchor}]
              </span>
              {excerpt.text}
            </div>
          ))}
        </div>
      </div>

      {/* Claims to Classify */}
      <div className="space-y-2">
        {data.claims.map((claim, idx) => {
          const selected = verdicts[claim.id];
          return (
            <div
              key={claim.id}
              className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
            >
              <p className="text-xs font-semibold leading-relaxed text-[var(--brand-slate)]">
                Claim {idx + 1}: {claim.statement}
              </p>
              <div
                className="grid grid-cols-3 gap-1.5"
                role="group"
                aria-label={`Verdict for Claim ${idx + 1}`}
              >
                {VERDICT_OPTIONS.map((opt) => {
                  const active = selected === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelect(claim.id, opt.value)}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-[var(--brand-grey)] text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-slate-600">
          {Object.keys(verdicts).length} / {data.claims.length} classified
        </span>
        <Button
          type="button"
          size="sm"
          disabled={!allAnswered || isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="text-white hover:opacity-95"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Auditing...
            </>
          ) : (
            "Submit Evidence Audit"
          )}
        </Button>
      </div>
    </div>
  );
}
