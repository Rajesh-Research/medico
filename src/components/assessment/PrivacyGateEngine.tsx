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
    <div className="space-y-3">
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
        <p className="font-bold">{data.syntheticDocumentTitle}</p>
        <p className="mt-1 leading-relaxed">Transfer Goal: {data.transferGoal}</p>
      </div>

      {/* Step 1: Synthetic Token Redaction */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-[var(--brand-slate)]">
          1. Click to Redact Synthetic Personal Identifiers
        </p>
        <div className="space-y-1.5">
          {data.documentTokens.map((tok) => {
            const isRedacted = redactedIds.includes(tok.id);
            return (
              <button
                key={tok.id}
                type="button"
                aria-pressed={isRedacted}
                onClick={() => toggleToken(tok.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition-all ${
                  isRedacted
                    ? "border-slate-800 bg-slate-900 text-slate-200"
                    : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                    {tok.label}
                  </span>
                  <p className="mt-0.5 font-semibold">
                    {isRedacted ? "[REDACTED IDENTIFIER]" : tok.value}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isRedacted
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-slate-100 text-slate-600"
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
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-[var(--brand-slate)]">
          2. Authorize Tool Channel
        </p>
        <div className="space-y-1.5">
          {data.toolPolicies.map((policy) => {
            const active = selectedPolicyId === policy.id;
            return (
              <button
                key={policy.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedPolicyId(policy.id)}
                className={`w-full rounded-xl border p-2.5 text-left text-xs transition-colors ${
                  active
                    ? "border-[var(--brand-maroon)] bg-[var(--brand-maroon-soft)]"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-[var(--brand-slate)]">
                  <LockKeyhole className="h-3.5 w-3.5 text-[var(--brand-maroon)]" />
                  {policy.name}
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  {policy.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Zero Retention Attestation */}
      <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-[var(--brand-grey)] p-3 text-xs leading-relaxed text-slate-700">
        <input
          type="checkbox"
          checked={zeroRetentionConfirmed}
          onChange={(e) => setZeroRetentionConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--brand-maroon)]"
        />
        <span>{data.zeroRetentionStatement}</span>
      </label>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-slate-600">
          {redactedIds.length} token(s) redacted
        </span>
        <Button
          type="button"
          size="sm"
          disabled={!selectedPolicyId || isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="text-white hover:opacity-95"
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
