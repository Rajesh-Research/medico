"use client";

import * as React from "react";
import {
  BarChart3,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Search,
  Sparkles,
  Table2,
} from "lucide-react";
import {
  DESCRIPTIVE_STATS_PROMPTS,
  GRAPH_CATEGORIES,
  GRAPH_VISUALIZATION_PROMPTS,
  STATISTICAL_MODEL_PROMPTS,
  type GraphCategory,
  type GraphIconKey,
} from "@/data/courses/prompt-engineering";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function MiniChartIcon({ kind }: { kind: GraphIconKey }) {
  const stroke = "#F59E0B";
  const lime = "#86C232";
  switch (kind) {
    case "bar":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58" stroke="#474B4F" strokeWidth="1.4" />
          <rect x="11" y="16" width="8" height="18" rx="1" fill={stroke} />
          <rect x="21" y="10" width="8" height="24" rx="1" fill={lime} />
          <rect x="36" y="20" width="8" height="14" rx="1" fill={stroke} />
          <rect x="46" y="12" width="8" height="22" rx="1" fill={lime} />
        </svg>
      );
    case "stacked-bar":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="22" height="8" rx="1" fill={stroke} />
          <rect x="31" y="8" width="15" height="8" rx="1" fill={lime} />
          <rect x="47" y="8" width="9" height="8" rx="1" fill="#38BDF8" />
          <rect x="8" y="22" width="14" height="8" rx="1" fill={stroke} />
          <rect x="23" y="22" width="20" height="8" rx="1" fill={lime} />
          <rect x="44" y="22" width="12" height="8" rx="1" fill="#38BDF8" />
        </svg>
      );
    case "box":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M20 7 V33 M15 7 H25 M15 33 H25" stroke="#94A3B8" strokeWidth="1.3" />
          <rect x="13" y="13" width="14" height="14" rx="1" fill="#222629" stroke={stroke} strokeWidth="1.6" />
          <path d="M13 21 H27" stroke={lime} strokeWidth="1.8" />
          <path d="M44 5 V31 M39 5 H49 M39 31 H49" stroke="#94A3B8" strokeWidth="1.3" />
          <rect x="37" y="11" width="14" height="13" rx="1" fill="#222629" stroke={lime} strokeWidth="1.6" />
          <path d="M37 17 H51" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "violin":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M20 6 C26 12,28 24,20 34 C12 24,14 12,20 6 Z" fill={stroke} fillOpacity="0.28" stroke={stroke} strokeWidth="1.4" />
          <path d="M20 14 V26" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M44 8 C52 14,50 22,44 33 C38 22,36 14,44 8 Z" fill={lime} fillOpacity="0.28" stroke={lime} strokeWidth="1.4" />
          <path d="M44 14 V24" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
    case "histogram":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58" stroke="#474B4F" strokeWidth="1.4" />
          {[
            [9, 27, 7],
            [16, 20, 14],
            [23, 12, 22],
            [30, 8, 26],
            [37, 14, 20],
            [44, 22, 12],
            [51, 29, 5],
          ].map(([x, y, h]) => (
            <rect key={x} x={x} y={y} width="6.5" height={h} fill={stroke} fillOpacity="0.7" />
          ))}
          <path d="M8 31 C16 26,24 8,33 8 C42 8,48 25,57 31" stroke={lime} strokeWidth="1.6" />
        </svg>
      );
    case "line":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58 M6 6 V34" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M10 26 L22 20 L34 22 L46 13 L56 10" stroke={lime} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10 18 L22 23 L34 15 L46 19 L56 16" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "scatter":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58 M6 6 V34" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M10 30 L54 9" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 2" />
          {[
            [14, 27], [19, 25], [24, 21], [29, 24], [34, 17], [39, 18], [45, 13], [51, 12],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" fill={lime} />
          ))}
        </svg>
      );
    case "bubble":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58 M6 6 V34" stroke="#474B4F" strokeWidth="1.2" />
          <circle cx="18" cy="24" r="5" fill={stroke} fillOpacity="0.6" />
          <circle cx="33" cy="18" r="8" fill={lime} fillOpacity="0.55" />
          <circle cx="48" cy="13" r="4" fill="#38BDF8" fillOpacity="0.65" />
          <circle cx="43" cy="26" r="3" fill={stroke} fillOpacity="0.65" />
        </svg>
      );
    case "kaplan-meier":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58 M6 6 V34" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M6 9 H18 V14 H32 V19 H46 V23 H56" stroke={lime} strokeWidth="1.8" />
          <path d="M6 9 H14 V18 H26 V26 H40 V31 H56" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "forest":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M32 5 V35" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
          {[
            [14, 10, 26], [22, 16, 36], [18, 22, 30],
          ].map(([x1, y, x2]) => (
            <React.Fragment key={y}>
              <path d={`M${x1} ${y} H${x2}`} stroke={stroke} strokeWidth="1.5" />
              <rect x={(x1 + x2) / 2 - 2} y={y - 2} width="4" height="4" fill={lime} />
            </React.Fragment>
          ))}
          <polygon points="24,28 29,31 24,34 19,31" fill={lime} />
        </svg>
      );
    case "funnel":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M32 7 L10 34 M32 7 L54 34 M32 7 V34" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
          {[[31,12],[34,15],[26,20],[38,22],[22,29],[41,30],[30,24]].map(([cx,cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill={stroke} />
          ))}
        </svg>
      );
    case "roc":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <rect x="14" y="6" width="36" height="28" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M14 34 L50 6" stroke="#64748B" strokeWidth="1.1" strokeDasharray="2 2" />
          <path d="M14 34 Q18 9,50 6" stroke={lime} strokeWidth="2" />
        </svg>
      );
    case "bland-altman":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M8 10 H56 M8 30 H56" stroke={stroke} strokeWidth="1.1" strokeDasharray="3 2" />
          <path d="M8 20 H56" stroke={lime} strokeWidth="1.3" />
          {[[14,18],[22,23],[29,16],[36,21],[43,19],[50,25]].map(([cx,cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="#FFFFFF" />
          ))}
        </svg>
      );
    case "heatmap":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={14 + c * 12}
                y={7 + r * 9}
                width="10.5"
                height="7.5"
                rx="1"
                fill={r === c ? lime : (r + c) % 2 === 0 ? stroke : "#38BDF8"}
                fillOpacity={r === c ? 0.9 : 0.45}
              />
            ))
          )}
        </svg>
      );
    case "donut":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <circle cx="32" cy="20" r="12" stroke={stroke} strokeWidth="6" strokeDasharray="42 36" />
          <circle cx="32" cy="20" r="12" stroke={lime} strokeWidth="6" strokeDasharray="24 54" strokeDashoffset="-42" />
        </svg>
      );
    case "lollipop":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M10 7 V34" stroke="#474B4F" strokeWidth="1.2" />
          {[[50, 11], [38, 20], [28, 29]].map(([x, y]) => (
            <React.Fragment key={y}>
              <path d={`M10 ${y} H${x}`} stroke={stroke} strokeWidth="1.6" />
              <circle cx={x} cy={y} r="3" fill={lime} />
            </React.Fragment>
          ))}
        </svg>
      );
    case "slope":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M16 6 V34 M48 6 V34" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M16 26 L48 12" stroke={lime} strokeWidth="1.7" />
          <path d="M16 14 L48 22" stroke={stroke} strokeWidth="1.4" />
          <path d="M16 30 L48 18" stroke="#94A3B8" strokeWidth="1.2" />
        </svg>
      );
    case "waterfall":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 19 H58" stroke="#94A3B8" strokeWidth="1.1" />
          <rect x="9" y="10" width="6" height="9" fill="#F43F5E" />
          <rect x="17" y="14" width="6" height="5" fill="#F43F5E" />
          <rect x="25" y="19" width="6" height="6" fill={lime} />
          <rect x="33" y="19" width="6" height="10" fill={lime} />
          <rect x="41" y="19" width="6" height="13" fill={lime} />
          <rect x="49" y="19" width="6" height="16" fill={lime} />
        </svg>
      );
    case "area":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 34 H58" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M8 34 L8 28 L20 22 L34 18 L46 11 L56 8 L56 34 Z" fill={stroke} fillOpacity="0.28" />
          <path d="M8 28 L20 22 L34 18 L46 11 L56 8" stroke={lime} strokeWidth="1.8" />
        </svg>
      );
    case "qq":
      return (
        <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
          <path d="M10 34 L54 6" stroke={stroke} strokeWidth="1.3" strokeDasharray="3 2" />
          {[[13,32],[20,27],[27,23],[33,19],[40,14],[47,10],[52,8]].map(([cx,cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" fill={lime} />
          ))}
        </svg>
      );
  }
}

interface Level4StatsGraphsSectionProps {
  isUnlocked: boolean;
  priceRupees: number;
  onRequestUnlock: () => void;
  focusAnchor?: "descriptive" | "models" | "graphs" | null;
}

export function Level4StatsGraphsSection({
  isUnlocked,
  priceRupees,
  onRequestUnlock,
  focusAnchor,
}: Level4StatsGraphsSectionProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [openSamples, setOpenSamples] = React.useState<Record<string, boolean>>({});
  const [graphCategory, setGraphCategory] = React.useState<"ALL" | GraphCategory>("ALL");
  const [graphQuery, setGraphQuery] = React.useState("");

  React.useEffect(() => {
    if (!focusAnchor) return;
    const el = document.getElementById(`pe4-${focusAnchor}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusAnchor]);

  const copyPrompt = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const toggleSample = (id: string) => {
    setOpenSamples((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredGraphs = React.useMemo(() => {
    const q = graphQuery.trim().toLowerCase();
    return GRAPH_VISUALIZATION_PROMPTS.filter((g) => {
      if (graphCategory !== "ALL" && g.category !== graphCategory) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.bestUsedFor.toLowerCase().includes(q)
      );
    });
  }, [graphCategory, graphQuery]);

  const jumpTo = (section: "descriptive" | "models" | "graphs") => {
    const el = document.getElementById(`pe4-${section}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-10" data-testid="level4-stats-graphs-section">
      {/* Intro & Quick Jump Bar */}
      <div className="rounded-2xl border border-[#D97706]/60 bg-[#1B1E21] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-[0.14em] text-amber-300 uppercase">
              Level 4 Exclusive &middot; Result Generation Suite
            </p>
            <h2 className="text-2xl font-bold text-[#FFFFFF]">
              Statistics Functions, Models &amp; 20 Graph Generation Prompts
            </h2>
            <p className="max-w-3xl text-sm text-[#D4D7D9]">
              Copy-ready prompts for descriptive summaries, choosing the right
              statistical test or regression model, and generating 20 journal-ready
              graphs using verified study numbers only.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => jumpTo("descriptive")}>
              <Table2 className="h-3.5 w-3.5" />
              Descriptive Stats (6)
            </Button>
            <Button size="sm" variant="secondary" onClick={() => jumpTo("models")}>
              <Calculator className="h-3.5 w-3.5" />
              Models (10)
            </Button>
            <Button size="sm" onClick={() => jumpTo("graphs")}>
              <BarChart3 className="h-3.5 w-3.5" />
              20 Graphs
            </Button>
          </div>
        </div>
      </div>

      {/* HEADING 1: Descriptive Statistics */}
      <section id="pe4-descriptive" className="scroll-mt-24 space-y-4">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 text-xl font-bold text-[#FFFFFF]">
            <Table2 className="h-5 w-5 text-[#86C232]" />
            Descriptive Statistics Prompts (6 Tasks)
          </h3>
          <p className="text-sm text-[#D4D7D9]">
            Clean Table 1 layouts, proportions, normality checks, missing-data
            audits, and neutral Results text.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {DESCRIPTIVE_STATS_PROMPTS.map((item, idx) => {
            const locked = !isUnlocked && idx > 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-amber-300 uppercase">
                        Task {item.number} &middot; {item.measures}
                      </p>
                      <h4 className="mt-0.5 text-base font-bold text-[#FFFFFF]">
                        {item.title}
                      </h4>
                    </div>
                    {locked ? (
                      <Lock className="h-4 w-4 shrink-0 text-amber-300" />
                    ) : null}
                  </div>
                  <p className="text-xs text-[#D4D7D9]">{item.whenToUse}</p>

                  {locked ? (
                    <div className="rounded-xl border border-amber-400/40 bg-[#2A2417] p-4 text-center">
                      <p className="text-xs font-semibold text-amber-100">
                        Unlock Level 4 (₹{priceRupees}) to view and copy this prompt.
                      </p>
                      <Button size="sm" className="mt-2.5" onClick={onRequestUnlock}>
                        Unlock Level 4 (₹{priceRupees})
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-3.5 text-xs leading-relaxed text-[#FFFFFF]">
                        &ldquo;{item.prompt}&rdquo;
                      </div>

                      {openSamples[item.id] ? (
                        <pre className="whitespace-pre-wrap rounded-xl border border-[#61892F] bg-[#1E2B18]/75 p-3.5 font-sans text-xs leading-relaxed text-[#ECFCCB]">
                          {item.sampleStaticOutput}
                        </pre>
                      ) : null}

                      <p className="inline-flex items-start gap-1.5 text-[11px] text-[#A3DA54]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Quick Check:</strong> {item.quickCheck}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                {!locked ? (
                  <div className="flex flex-wrap gap-2 border-t border-[#34383C] pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyPrompt(item.id, item.prompt)}
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-[#86C232]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === item.id ? "Copied" : "Copy Prompt"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleSample(item.id)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {openSamples[item.id] ? "Hide Sample Reply" : "Show Sample Reply"}
                    </Button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* HEADING 2: Statistical Models & Functions */}
      <section id="pe4-models" className="scroll-mt-24 space-y-4">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 text-xl font-bold text-[#FFFFFF]">
            <Calculator className="h-5 w-5 text-amber-400" />
            Statistical Models &amp; Functions by Research Task (10 Models)
          </h3>
          <p className="text-sm text-[#D4D7D9]">
            Pick the exact test or regression model matching your study design,
            check assumptions, and format software steps clearly.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {STATISTICAL_MODEL_PROMPTS.map((model, idx) => {
            const locked = !isUnlocked && idx > 0;
            return (
              <div
                key={model.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-[#86C232] uppercase">
                        Model {model.number} &middot; {model.dataType}
                      </p>
                      <h4 className="mt-0.5 text-base font-bold text-[#FFFFFF]">
                        {model.taskTitle}
                      </h4>
                      <p className="mt-0.5 text-xs font-semibold text-amber-300">
                        {model.models}
                      </p>
                    </div>
                    {locked ? (
                      <Lock className="h-4 w-4 shrink-0 text-amber-300" />
                    ) : null}
                  </div>

                  <p className="text-[11px] text-[#D4D7D9]">
                    <strong className="text-[#FFFFFF]">Key assumptions:</strong>{" "}
                    {model.assumptions}
                  </p>

                  {locked ? (
                    <div className="rounded-xl border border-amber-400/40 bg-[#2A2417] p-4 text-center">
                      <Button size="sm" onClick={onRequestUnlock}>
                        Unlock Level 4 (₹{priceRupees})
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-3.5 text-xs leading-relaxed text-[#FFFFFF]">
                        &ldquo;{model.prompt}&rdquo;
                      </div>

                      {openSamples[model.id] ? (
                        <pre className="whitespace-pre-wrap rounded-xl border border-[#61892F] bg-[#1E2B18]/75 p-3.5 font-sans text-xs leading-relaxed text-[#ECFCCB]">
                          {model.sampleStaticOutput}
                        </pre>
                      ) : null}

                      <p className="inline-flex items-start gap-1.5 text-[11px] text-[#A3DA54]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Quick Check:</strong> {model.quickCheck}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                {!locked ? (
                  <div className="flex flex-wrap gap-2 border-t border-[#34383C] pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyPrompt(model.id, model.prompt)}
                    >
                      {copiedId === model.id ? (
                        <Check className="h-3.5 w-3.5 text-[#86C232]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === model.id ? "Copied" : "Copy Prompt"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleSample(model.id)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {openSamples[model.id] ? "Hide Sample Reply" : "Show Sample Reply"}
                    </Button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* HEADING 3: 20 Data Visualization & Graph Generation Prompts */}
      <section id="pe4-graphs" className="scroll-mt-24 space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-xl font-bold text-[#FFFFFF]">
              <BarChart3 className="h-5 w-5 text-[#86C232]" />
              20 Data Visualization &amp; Graph Generation Prompts
            </h3>
            <p className="text-sm text-[#D4D7D9]">
              Bar, box, violin, histogram, line, scatter, Kaplan–Meier, forest,
              funnel, ROC, Bland–Altman, heatmap, and more — ready to copy for
              Results figures.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9FA3A6]" />
            <Input
              aria-label="Search 20 graphs"
              placeholder="Search bar, box, forest, ROC..."
              value={graphQuery}
              onChange={(e) => setGraphQuery(e.target.value)}
              className="border-[#474B4F] bg-[#14171A] pl-9 text-xs text-white"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...GRAPH_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setGraphCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                graphCategory === cat
                  ? "border-amber-400 bg-amber-500/20 text-amber-200"
                  : "border-[#474B4F] bg-[#1B1E21] text-[#D4D7D9] hover:text-white"
              )}
            >
              {cat === "ALL" ? "All 20 Graphs" : cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredGraphs.map((graph) => {
            const locked = !isUnlocked && graph.number > 1;
            return (
              <div
                key={graph.id}
                data-testid={`pe4-graph-card-${graph.number}`}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg border border-[#34383C] bg-[#14171A] p-1.5">
                      <MiniChartIcon kind={graph.iconKey} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[#474B4F] bg-[#222629] px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          #{graph.number} &middot; {graph.category}
                        </span>
                        {locked ? (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        ) : null}
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-[#FFFFFF]">
                        {graph.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#D4D7D9]">
                        {graph.bestUsedFor}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#B6BCC2]">
                    <strong className="text-[#FFFFFF]">Data needed:</strong>{" "}
                    {graph.dataNeeded}
                  </p>

                  {locked ? (
                    <div className="rounded-xl border border-amber-400/40 bg-[#2A2417] p-3.5 text-center">
                      <Button size="sm" onClick={onRequestUnlock}>
                        Unlock Level 4 (₹{priceRupees})
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-3 text-xs leading-relaxed text-[#FFFFFF]">
                        &ldquo;{graph.prompt}&rdquo;
                      </div>

                      {openSamples[graph.id] ? (
                        <pre className="whitespace-pre-wrap rounded-xl border border-[#61892F] bg-[#1E2B18]/75 p-3 font-sans text-xs leading-relaxed text-[#ECFCCB]">
                          {graph.sampleStaticOutput}
                        </pre>
                      ) : null}

                      <p className="inline-flex items-start gap-1.5 text-[11px] text-[#A3DA54]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Quick Check:</strong> {graph.quickCheck}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                {!locked ? (
                  <div className="flex flex-wrap gap-2 border-t border-[#34383C] pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyPrompt(graph.id, graph.prompt)}
                    >
                      {copiedId === graph.id ? (
                        <Check className="h-3.5 w-3.5 text-[#86C232]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === graph.id ? "Copied" : "Copy Prompt"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleSample(graph.id)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {openSamples[graph.id] ? "Hide Design Spec" : "Show Design Spec"}
                    </Button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
