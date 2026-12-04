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
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-950 p-3 text-slate-100">
        <p className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
          {data.terminalTitle}
        </p>
        <p className="mt-1 text-xs font-bold text-white">{data.documentHeader}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
          {data.documentBody}
        </p>
      </div>

      <div className="space-y-2" role="group" aria-label="Terminal hotspots">
        {data.hotspots.map((hotspot) => {
          const isFlagged = flaggedIds.includes(hotspot.id);
          return (
            <button
              key={hotspot.id}
              type="button"
              aria-pressed={isFlagged}
              onClick={() => toggleFlag(hotspot.id)}
              className={`w-full rounded-xl border p-3 text-left transition-all ${
                isFlagged
                  ? "border-rose-500 bg-rose-50/90 shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--brand-slate)]">
                    {hotspot.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {hotspot.category}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    isFlagged
                      ? "bg-rose-600 text-white"
                      : "bg-slate-100 text-slate-600"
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
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {hotspot.excerpt}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold text-slate-600">
          {flaggedIds.length} hotspot(s) flagged
        </span>
        <Button
          type="button"
          size="sm"
          disabled={isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="text-white hover:opacity-95"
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
