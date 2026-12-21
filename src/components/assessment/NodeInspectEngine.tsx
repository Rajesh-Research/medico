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
    <div className="space-y-3.5 text-[#FFFFFF]">
      <div className="rounded-xl border border-[#474B4F] bg-[#101316] p-3.5 text-[#E6E9EB]">
        <p className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
          {data.terminalTitle}
        </p>
        <p className="mt-1 text-sm font-bold text-[#FFFFFF]">
          {data.documentHeader}
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#E2E8F0]">
          {data.documentBody}
        </p>
      </div>

      <div className="space-y-2.5" role="group" aria-label="Terminal hotspots">
        {data.hotspots.map((hotspot) => {
          const isFlagged = flaggedIds.includes(hotspot.id);
          return (
            <button
              key={hotspot.id}
              type="button"
              aria-pressed={isFlagged}
              onClick={() => toggleFlag(hotspot.id)}
              className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                isFlagged
                  ? "border-rose-400 bg-[#3B1D24] text-[#FFFFFF] shadow-2xs"
                  : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232] hover:bg-[#2A2E32]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-bold text-[#FFFFFF]">
                    {hotspot.label}
                  </span>
                  <span className="rounded-full border border-[#5A6066] bg-[#14171A] px-2 py-0.5 text-[10px] font-bold text-[#D4D7D9]">
                    {hotspot.category}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isFlagged
                      ? "bg-rose-500 text-white"
                      : "border border-[#5A6066] bg-[#14171A] text-[#E6E9EB]"
                  }`}
                >
                  {isFlagged ? (
                    <>
                      <ShieldAlert className="h-3 w-3" />
                      Flagged
                    </>
                  ) : (
                    <>
                      <Flag className="h-3 w-3" />
                      Flag Issue
                    </>
                  )}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[#E6E9EB]">
                {hotspot.excerpt}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-[#D4D7D9]">
          {flaggedIds.length} hotspot(s) flagged
        </span>
        <Button
          type="button"
          size="sm"
          disabled={isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="font-bold text-white hover:opacity-95"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Grading...
            </>
          ) : (
            "Verify Terminal Flags"
          )}
        </Button>
      </div>
    </div>
  );
}
