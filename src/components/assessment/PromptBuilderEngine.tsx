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
  onSubmit: (submission: ChallengeSubmission) => Promise<void>;
}

export function PromptBuilderEngine({
  data,
  accentHex,
  isSubmitting,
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
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)] p-3 text-xs">
        <p className="font-bold text-[var(--brand-slate)]">Scenario</p>
        <p className="mt-1 leading-relaxed text-slate-700">
          {data.scenarioPrompt}
        </p>
        <p className="mt-1.5 font-semibold text-[var(--brand-maroon)]">
          Goal: {data.taskGoal}
        </p>
      </div>

      {/* Selected Ordered Prompt Stack */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--brand-slate)]">
            Ordered Prompt Stack ({orderedIds.length}/{data.maxSelectedBlocks})
          </span>
        </div>

        {orderedIds.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
            Select up to {data.maxSelectedBlocks} blocks below in logical order.
          </p>
        ) : (
          <ol className="space-y-1.5">
            {orderedIds.map((id, idx) => {
              const block = blockMap.get(id);
              if (!block) return null;
              return (
                <li
                  key={id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/60 px-2.5 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[var(--brand-slate)]">
                      #{idx + 1} · {block.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {block.content}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveBlock(idx, -1)}
                      aria-label={`Move ${block.label} up`}
                      className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedIds.length - 1}
                      onClick={() => moveBlock(idx, 1)}
                      aria-label={`Move ${block.label} down`}
                      className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(id)}
                      aria-label={`Remove ${block.label}`}
                      className="rounded border border-rose-200 bg-white p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Available Prompt Blocks */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-slate-600">
          Available Prompt Blocks
        </p>
        <div className="space-y-1.5">
          {unselectedBlocks.map((block) => (
            <div
              key={block.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-[var(--brand-slate)]">
                    {block.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {block.tag}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                  {block.content}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={orderedIds.length >= data.maxSelectedBlocks}
                onClick={() => addBlock(block.id)}
                className="h-8 shrink-0 px-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <Button
          type="button"
          size="sm"
          disabled={orderedIds.length === 0 || isSubmitting}
          onClick={handleSubmit}
          style={{ backgroundColor: accentHex }}
          className="text-white hover:opacity-95"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Evaluating...
            </>
          ) : (
            "Evaluate Prompt Structure"
          )}
        </Button>
      </div>
    </div>
  );
}
