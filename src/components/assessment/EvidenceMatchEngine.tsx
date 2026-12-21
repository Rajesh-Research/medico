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
    <div className="space-y-3.5 text-[#FFFFFF]">
      {/* Supplied Reference Excerpts */}
      <div className="space-y-2 rounded-xl border border-[#474B4F] bg-[#101316] p-3.5 text-[#E6E9EB]">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-4 w-4 text-violet-300" />
          <p className="text-[13px] font-bold text-[#FFFFFF]">
            {data.sourceTitle}
          </p>
        </div>
        <p className="text-[11px] font-medium text-[#9FA3A6]">
          {data.sourceReference}
        </p>
        <div className="space-y-1.5">
          {data.sourceExcerpts.map((excerpt) => (
            <div
              key={excerpt.anchor}
              className="rounded-lg border border-[#34383C] bg-[#181B1E] p-2.5 text-xs leading-relaxed text-[#E2E8F0]"
            >
              <span className="mr-1.5 font-bold text-violet-300">
                [{excerpt.anchor}]
              </span>
              {excerpt.text}
            </div>
          ))}
        </div>
      </div>

      {/* Claims to Classify */}
      <div className="space-y-2.5">
        {data.claims.map((claim, idx) => {
          const selected = verdicts[claim.id];
          return (
            <div
              key={claim.id}
              className="space-y-2.5 rounded-xl border border-[#5A6066] bg-[#222629] p-3.5"
            >
              <p className="text-[13px] font-semibold leading-relaxed text-[#FFFFFF]">
                Claim {idx + 1}: {claim.statement}
              </p>
              <div
                className="grid grid-cols-3 gap-2"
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
                      className={`rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors ${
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

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-[#D4D7D9]">
          {Object.keys(verdicts).length} / {data.claims.length} classified
        </span>
        <Button
          type="button"
          size="sm"
          disabled={!allAnswered || isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="font-bold text-white hover:opacity-95"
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
