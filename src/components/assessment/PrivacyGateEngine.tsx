"use client";

import * as React from "react";
import { EyeOff, Loader2, LockKeyhole } from "lucide-react";
import type {
  ChallengeSubmission,
  PrivacyGatePublicPayload,
} from "@/data/kb/types";
import { Button } from "@/components/ui/button";

interface PrivacyGateEngineProps {
  data: PrivacyGatePublicPayload;
  accentHex: string;
  isSubmitting: boolean;
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

export function PrivacyGateEngine({
  data,
  accentHex,
  isSubmitting,
  onSubmit,
}: PrivacyGateEngineProps) {
  const [redactedIds, setRedactedIds] = React.useState<string[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = React.useState<string>("");
  const [zeroRetentionConfirmed, setZeroRetentionConfirmed] =
    React.useState(false);

  const toggleToken = (id: string) => {
    setRedactedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (!selectedPolicyId) return;
    await onSubmit({
      interactionType: "PRIVACY_GATE",
      redactedTokenIds: redactedIds,
      selectedPolicyId,
      zeroRetentionConfirmed,
    });
  };

  return (
    <div className="space-y-3.5 text-[#FFFFFF]">
      <div className="rounded-xl border border-amber-400/50 bg-[#2B2418] p-3.5 text-[13px] text-amber-100">
        <p className="font-bold text-[#FFFFFF]">
          {data.syntheticDocumentTitle}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-amber-100">
          Transfer Goal: {data.transferGoal}
        </p>
      </div>

      {/* Step 1: Synthetic Token Redaction */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#FFFFFF]">
          1. Click to Redact Synthetic Personal Identifiers
        </p>
        <div className="space-y-2">
          {data.documentTokens.map((tok) => {
            const isRedacted = redactedIds.includes(tok.id);
            return (
              <button
                key={tok.id}
                type="button"
                aria-pressed={isRedacted}
                onClick={() => toggleToken(tok.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs transition-all ${
                  isRedacted
                    ? "border-[#86C232] bg-[#1B2616] text-[#ECFCCB]"
                    : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232]/70 hover:bg-[#2A2E32]"
                }`}
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9FA3A6]">
                    {tok.label}
                  </span>
                  <p className="mt-0.5 text-[13px] font-bold">
                    {isRedacted ? "[REDACTED IDENTIFIER]" : tok.value}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isRedacted
                      ? "bg-[#86C232] text-[#181B1E]"
                      : "border border-[#5A6066] bg-[#14171A] text-[#E6E9EB]"
                  }`}
                >
                  <EyeOff className="h-3 w-3" />
                  {isRedacted ? "Redacted" : "Keep"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Tool Authorization Scope */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#FFFFFF]">
          2. Authorize Tool Channel
        </p>
        <div className="space-y-2">
          {data.toolPolicies.map((policy) => {
            const active = selectedPolicyId === policy.id;
            return (
              <button
                key={policy.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedPolicyId(policy.id)}
                className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                  active
                    ? "border-[#86C232] bg-[#24301C] text-[#FFFFFF]"
                    : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232]/70 hover:bg-[#2A2E32]"
                }`}
              >
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#FFFFFF]">
                  <LockKeyhole className="h-3.5 w-3.5 text-[#86C232]" />
                  {policy.name}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#D4D7D9]">
                  {policy.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Zero Retention Attestation */}
      <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#5A6066] bg-[#14171A] p-3 text-xs leading-relaxed text-[#E6E9EB]">
        <input
          type="checkbox"
          checked={zeroRetentionConfirmed}
          onChange={(e) => setZeroRetentionConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#6B6E70] accent-[#86C232]"
        />
        <span>{data.zeroRetentionStatement}</span>
      </label>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-[#D4D7D9]">
          {redactedIds.length} token(s) redacted
        </span>
        <Button
          type="button"
          size="sm"
          disabled={!selectedPolicyId || isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="font-bold text-white hover:opacity-95"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Checking Gate...
            </>
          ) : (
            "Run Privacy Gate Check"
          )}
        </Button>
      </div>
    </div>
  );
}
