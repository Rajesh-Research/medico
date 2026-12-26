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
    <div className="space-y-5 text-[#FFFFFF]">
      <div className="rounded-2xl border border-[#474B4F] bg-[#1C2024] p-4 sm:p-5">
        <p className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
          Question · {data.syntheticDocumentTitle}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#F1F5F9] sm:text-[15px]">
          {data.transferGoal}
        </p>
      </div>

      {/* Part 1: Select Personal Details to Hide */}
      <div className="space-y-2.5">
        <p className="text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
          1. Click to Hide Personal Details (leave general study items visible)
        </p>
        <div className="space-y-2.5">
          {data.documentTokens.map((tok) => {
            const isRedacted = redactedIds.includes(tok.id);
            return (
              <button
                key={tok.id}
                type="button"
                aria-pressed={isRedacted}
                onClick={() => toggleToken(tok.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                  isRedacted
                    ? "border-[#86C232] bg-[#1B2616] text-[#ECFCCB]"
                    : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232]/70 hover:bg-[#2A2E32]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B6BAC0]">
                    {tok.label}
                  </span>
                  <p className="mt-1 text-sm font-bold sm:text-[15px]">
                    {isRedacted ? "[HIDDEN]" : tok.value}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    isRedacted
                      ? "bg-[#86C232] text-[#181B1E]"
                      : "border border-[#5A6066] bg-[#14171A] text-[#E6E9EB]"
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  {isRedacted ? "Hidden" : "Hide"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Part 2: Safe Tool / Channel Selection */}
      <div className="space-y-2.5">
        <p className="text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
          2. Choose the Safe Tool / Channel
        </p>
        <div className="space-y-2.5">
          {data.toolPolicies.map((policy) => {
            const active = selectedPolicyId === policy.id;
            return (
              <button
                key={policy.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedPolicyId(policy.id)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? "border-[#86C232] bg-[#24301C] text-[#FFFFFF]"
                    : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232]/70 hover:bg-[#2A2E32]"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
                  <LockKeyhole className="h-4 w-4 shrink-0 text-[#86C232]" />
                  {policy.name}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D7D9]">
                  {policy.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Part 3: Confirmation */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
          3. Confirmation
        </p>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#5A6066] bg-[#14171A] p-4 text-sm leading-relaxed text-[#F1F5F9]">
          <input
            type="checkbox"
            checked={zeroRetentionConfirmed}
            onChange={(e) => setZeroRetentionConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 rounded border-[#6B6E70] accent-[#86C232]"
          />
          <span>{data.zeroRetentionStatement}</span>
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <span className="text-sm font-semibold text-[#D4D7D9]">
          {redactedIds.length} item(s) hidden
        </span>
        <Button
          type="button"
          size="default"
          disabled={!selectedPolicyId || isSubmitting}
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
            "Submit Privacy Check"
          )}
        </Button>
      </div>
    </div>
  );
}
