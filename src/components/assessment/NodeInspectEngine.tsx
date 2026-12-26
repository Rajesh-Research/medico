"use client";

import * as React from "react";
import { Flag, Loader2, ShieldAlert } from "lucide-react";
import type {
  ChallengeSubmission,
  NodeInspectPublicPayload,
} from "@/data/kb/types";
import { Button } from "@/components/ui/button";

interface NodeInspectEngineProps {
  data: NodeInspectPublicPayload;
  accentHex: string;
  isSubmitting: boolean;
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

export function NodeInspectEngine({
  data,
  accentHex,
  isSubmitting,
  onSubmit,
}: NodeInspectEngineProps) {
  const [flaggedIds, setFlaggedIds] = React.useState<string[]>([]);

  const toggleFlag = (id: string) => {
    setFlaggedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    await onSubmit({
      interactionType: "NODE_INSPECT",
      flaggedHotspotIds: flaggedIds,
    });
  };

  return (
    <div className="space-y-4 text-[#FFFFFF]">
      <div className="rounded-2xl border border-[#474B4F] bg-[#1C2024] p-4 sm:p-5">
        <p className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
          Question
        </p>
        <p className="mt-1.5 text-base font-bold leading-snug text-[#FFFFFF] sm:text-lg">
          {data.documentHeader}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#D4D7D9]">
          {data.documentBody}
        </p>
      </div>

      <div className="space-y-3" role="group" aria-label="Question statements">
        {data.hotspots.map((hotspot) => {
          const isFlagged = flaggedIds.includes(hotspot.id);
          return (
            <button
              key={hotspot.id}
              type="button"
              aria-pressed={isFlagged}
              onClick={() => toggleFlag(hotspot.id)}
              className={`w-full rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                isFlagged
                  ? "border-rose-400 bg-[#3B1D24] text-[#FFFFFF] shadow-2xs"
                  : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232] hover:bg-[#2A2E32]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
                  {hotspot.label}
                </span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    isFlagged
                      ? "bg-rose-500 text-white"
                      : "border border-[#5A6066] bg-[#14171A] text-[#E6E9EB]"
                  }`}
                >
                  {isFlagged ? (
                    <>
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Flagged
                    </>
                  ) : (
                    <>
                      <Flag className="h-3.5 w-3.5" />
                      Flag Error
                    </>
                  )}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F1F5F9] sm:text-[15px]">
                {hotspot.excerpt}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <span className="text-sm font-semibold text-[#D4D7D9]">
          {flaggedIds.length} selected
        </span>
        <Button
          type="button"
          size="default"
          disabled={isSubmitting}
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
