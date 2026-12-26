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
  { value: "unverified", label: "Not Mentioned" },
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
    <div className="space-y-4 text-[#FFFFFF]">
      {/* Source Reference Points */}
      <div className="space-y-2.5 rounded-2xl border border-[#474B4F] bg-[#1C2024] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-4 w-4 text-violet-300" />
          <p className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
            Source Reference — {data.sourceTitle}
          </p>
        </div>
        <div className="space-y-2 pt-1">
          {data.sourceExcerpts.map((excerpt) => (
            <div
              key={excerpt.anchor}
              className="rounded-xl border border-[#34383C] bg-[#14171A] px-3.5 py-2.5 text-sm leading-relaxed text-[#F1F5F9]"
            >
              <span className="mr-2 font-bold text-violet-300">
                [{excerpt.anchor}]
              </span>
              {excerpt.text}
            </div>
          ))}
        </div>
      </div>

      {/* Question Header + Claims */}
      <div className="space-y-3">
        <p className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
          Question · Mark each claim below as Supported, Contradicted, or Not Mentioned
        </p>
        {data.claims.map((claim, idx) => {
          const selected = verdicts[claim.id];
          return (
            <div
              key={claim.id}
              className="space-y-3 rounded-2xl border border-[#5A6066] bg-[#222629] p-4 sm:p-5"
            >
              <p className="text-sm font-semibold leading-relaxed text-[#FFFFFF] sm:text-[15px]">
                {idx + 1}. {claim.statement}
              </p>
              <div
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                role="group"
                aria-label={`Answer for claim ${idx + 1}`}
              >
                {VERDICT_OPTIONS.map((opt) => {
                  const active = selected === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelect(claim.id, opt.value)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                        active
                          ? "border-[#86C232] bg-[#86C232] text-[#181B1E]"
                          : "border-[#5A6066] bg-[#14171A] text-[#E6E9EB] hover:border-[#86C232]/70 hover:text-[#FFFFFF]"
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

      <div className="flex items-center justify-between gap-3 pt-2">
        <span className="text-sm font-semibold text-[#D4D7D9]">
          {Object.keys(verdicts).length} / {data.claims.length} answered
        </span>
        <Button
          type="button"
          size="default"
          disabled={!allAnswered || isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="px-6 font-bold text-white hover:opacity-95"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking...
            </>
          ) : (
            "Submit Answer"
          )}
        </Button>
      </div>
    </div>
  );
}
