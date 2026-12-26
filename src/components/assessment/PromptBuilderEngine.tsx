"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import type {
  ChallengeSubmission,
  PromptBuilderPublicPayload,
} from "@/data/kb/types";
import { Button } from "@/components/ui/button";

interface PromptBuilderEngineProps {
  data: PromptBuilderPublicPayload;
  accentHex: string;
  isSubmitting: boolean;
  hideScenarioPrompt?: boolean;
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

export function PromptBuilderEngine({
  data,
  accentHex,
  isSubmitting,
  hideScenarioPrompt = false,
  onSubmit,
}: PromptBuilderEngineProps) {
  const [orderedIds, setOrderedIds] = React.useState<string[]>([]);

  const blockMap = React.useMemo(
    () => new Map(data.availableBlocks.map((b) => [b.id, b])),
    [data.availableBlocks]
  );

  const addBlock = (id: string) => {
    setOrderedIds((prev) => {
      if (prev.includes(id) || prev.length >= data.maxSelectedBlocks) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const removeBlock = (id: string) => {
    setOrderedIds((prev) => prev.filter((item) => item !== id));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    setOrderedIds((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const handleSubmit = async () => {
    if (orderedIds.length === 0) return;
    await onSubmit({
      interactionType: "PROMPT_BUILDER",
      orderedBlockIds: orderedIds,
    });
  };

  const unselectedBlocks = data.availableBlocks.filter(
    (b) => !orderedIds.includes(b.id)
  );

  return (
    <div className="space-y-4 text-[#FFFFFF]">
      <div className="rounded-2xl border border-[#474B4F] bg-[#1C2024] p-4 sm:p-5">
        <p className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
          Question
        </p>
        <p className="mt-1.5 text-base font-bold leading-snug text-[#FFFFFF] sm:text-lg">
          {data.taskGoal}
        </p>
        {!hideScenarioPrompt ? (
          <p className="mt-1.5 text-sm leading-relaxed text-[#D4D7D9]">
            {data.scenarioPrompt}
          </p>
        ) : null}
      </div>

      {/* Selected Ordered Steps */}
      <div className="space-y-2.5 rounded-2xl border border-[#5A6066] bg-[#181B1E] p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#FFFFFF]">
            Selected Order ({orderedIds.length} / {data.maxSelectedBlocks})
          </span>
        </div>

        {orderedIds.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#5A6066] bg-[#222629] px-4 py-5 text-center text-sm text-[#D4D7D9]">
            Click &ldquo;Add&rdquo; on up to {data.maxSelectedBlocks} steps below in the right order.
          </p>
        ) : (
          <ol className="space-y-2.5">
            {orderedIds.map((id, idx) => {
              const block = blockMap.get(id);
              if (!block) return null;
              return (
                <li
                  key={id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#61892F] bg-[#24301C] px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
                      {idx + 1}. {block.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#F1F5F9]">
                      {block.content}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveBlock(idx, -1)}
                      aria-label={`Move ${block.label} up`}
                      className="rounded-lg border border-[#5A6066] bg-[#14171A] p-1.5 text-[#FFFFFF] hover:border-[#86C232] disabled:opacity-40"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedIds.length - 1}
                      onClick={() => moveBlock(idx, 1)}
                      aria-label={`Move ${block.label} down`}
                      className="rounded-lg border border-[#5A6066] bg-[#14171A] p-1.5 text-[#FFFFFF] hover:border-[#86C232] disabled:opacity-40"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(id)}
                      aria-label={`Remove ${block.label}`}
                      className="rounded-lg border border-rose-400/60 bg-[#3B1D24] p-1.5 text-rose-200 hover:bg-rose-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Available Options */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold tracking-wider text-[#D4D7D9] uppercase">
          Available Options
        </p>
        <div className="space-y-2.5">
          {unselectedBlocks.map((block) => (
            <div
              key={block.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#5A6066] bg-[#222629] p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#FFFFFF] sm:text-[15px]">
                  {block.label}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#E6E9EB]">
                  {block.content}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={orderedIds.length >= data.maxSelectedBlocks}
                onClick={() => addBlock(block.id)}
                className="h-9 shrink-0 border-[#61892F] bg-[#14171A] px-3.5 text-xs font-bold text-[#BEF264] hover:bg-[#24301C] hover:text-[#FFFFFF]"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="button"
          size="default"
          disabled={orderedIds.length === 0 || isSubmitting}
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
            "Submit Order"
          )}
        </Button>
      </div>
    </div>
  );
}
