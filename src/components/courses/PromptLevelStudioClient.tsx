"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Lock,
  Sparkles,
  Table2,
  Unlock,
  Wrench,
} from "lucide-react";
import {
  DESCRIPTIVE_STATS_PROMPTS,
  EQUATOR_GUIDELINES,
  getStaticSimulationForCase,
  GRAPH_VISUALIZATION_PROMPTS,
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_META,
  THESIS_STAGES,
  THESIS_TEMPLATES,
  type PromptCase,
  type PromptCourseCheckoutCode,
  type PromptCourseLevel,
  type PromptModuleMeta,
  type PromptPracticeLab,
} from "@/data/courses/prompt-engineering";
import { CourseCheckoutModal } from "@/components/courses/CourseCheckoutModal";
import { Level4StatsGraphsSection } from "@/components/courses/Level4StatsGraphsSection";
import { ModuleWorkflowSvg } from "@/components/courses/ModuleWorkflowSvg";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PromptLevelStudioClientProps {
  level: PromptCourseLevel;
  modules: readonly PromptModuleMeta[];
  cases: readonly PromptCase[];
  labs: readonly PromptPracticeLab[];
  initialUnlocked: boolean;
  initialCaseId?: string;
  initialLabId?: string;
  initialTab?: "cases" | "labs" | "stats" | "toolkit";
  initialModuleFilter?: number;
  actor: {
    fullName: string;
    email: string;
    state: string;
  } | null;
  isSandboxMode: boolean;
}

export function PromptLevelStudioClient({
  level,
  modules,
  cases,
  labs,
  initialUnlocked,
  initialCaseId,
  initialLabId,
  initialTab = "cases",
  initialModuleFilter,
  actor,
  isSandboxMode,
}: PromptLevelStudioClientProps) {
  const [isUnlocked, setIsUnlocked] = React.useState(
    level.isFree || initialUnlocked
  );
  const [checkoutOpen, setCheckoutOpen] = React.useState(false);
  const [checkoutMode, setCheckoutMode] = React.useState<"level" | "all">(
    "level"
  );

  const [tab, setTab] = React.useState<"cases" | "labs" | "stats" | "toolkit">(
    initialTab
  );
  const [statsAnchor, setStatsAnchor] = React.useState<
    "descriptive" | "models" | "graphs" | null
  >(null);

  const openStatsSection = (anchor: "descriptive" | "models" | "graphs") => {
    setStatsAnchor(anchor);
    setTab("stats");
  };
  const [modFilter, setModFilter] = React.useState<number | "ALL">(
    initialModuleFilter && modules.some((m) => m.moduleNumber === initialModuleFilter)
      ? initialModuleFilter
      : "ALL"
  );

  const firstCaseId = cases[0]?.id ?? "";
  const [selectedCaseId, setSelectedCaseId] = React.useState(
    initialCaseId && cases.some((c) => c.id === initialCaseId)
      ? initialCaseId
      : firstCaseId
  );
  const [selectedLabId, setSelectedLabId] = React.useState(
    initialLabId && labs.some((l) => l.id === initialLabId)
      ? initialLabId
      : labs[0]?.id ?? ""
  );

  const [promptView, setPromptView] = React.useState<"engineered" | "weak">(
    "engineered"
  );
  const [showFollowUp, setShowFollowUp] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const [labDrafts, setLabDrafts] = React.useState<Record<string, string>>({});
  const [selectedEquator, setSelectedEquator] = React.useState(0);

  // Hydrate saved lab notes safely
  React.useEffect(() => {
    try {
      const savedDrafts = window.localStorage.getItem(
        `avnx-pe-drafts-${level.code}`
      );
      if (savedDrafts) {
        setLabDrafts(JSON.parse(savedDrafts) as Record<string, string>);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [level.code]);

  const updateDraft = (draftKey: string, value: string) => {
    setLabDrafts((prev) => {
      const next = { ...prev, [draftKey]: value };
      try {
        window.localStorage.setItem(
          `avnx-pe-drafts-${level.code}`,
          JSON.stringify(next)
        );
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const copyText = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const filteredCases =
    modFilter === "ALL"
      ? cases
      : cases.filter((c) => c.moduleNumber === modFilter);

  const isModuleFree = (modNum: number) =>
    level.freeModuleNumbers.some((n) => n === modNum);
  const isCaseOpen = (c: PromptCase) =>
    isUnlocked ||
    isModuleFree(c.moduleNumber) ||
    (level.freeModuleNumbers.length === 0 && c.id === firstCaseId);
  const isLabOpen = (lab: PromptPracticeLab) =>
    isUnlocked || isModuleFree(lab.moduleNumber);

  const activeCase =
    cases.find((c) => c.id === selectedCaseId) ?? cases[0];
  const canViewActiveCase = activeCase ? isCaseOpen(activeCase) : false;

  const activeSim = React.useMemo(
    () => (activeCase ? getStaticSimulationForCase(activeCase) : null),
    [activeCase]
  );

  const activeLab = labs.find((l) => l.id === selectedLabId) ?? labs[0];
  const canViewActiveLab = activeLab ? isLabOpen(activeLab) : false;
  const hasFreeModule = level.freeModuleNumbers.length > 0;

  const openLevelCheckout = () => {
    setCheckoutMode("level");
    setCheckoutOpen(true);
  };

  const openAllPackageCheckout = () => {
    setCheckoutMode("all");
    setCheckoutOpen(true);
  };

  const handleSelectCase = (c: PromptCase) => {
    setSelectedCaseId(c.id);
    setShowFollowUp(false);
    setPromptView("engineered");
    if (!isCaseOpen(c)) {
      openLevelCheckout();
    }
  };

  const handleUnlocked = (code: PromptCourseCheckoutCode) => {
    if (code === "ALL" || code === level.code) {
      setIsUnlocked(true);
    }
  };

  const pctSaved = activeSim
    ? Math.round(
        ((activeSim.weakTokens - activeSim.engineeredTokens) /
          activeSim.weakTokens) *
          100
      )
    : 0;
  const minsSaved = activeSim
    ? Number((activeSim.weakMinutes - activeSim.engineeredMinutes).toFixed(1))
    : 0;

  return (
    <div className="min-h-screen bg-[#222629] text-[#FFFFFF]">
      {/* Level Header Strip */}
      <div className="border-b border-[#474B4F] bg-[#16191D]">
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: level.accentHex }}
        />
        <div className="mx-auto max-w-[1320px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/courses/prompt-engineering"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4D7D9] hover:text-[#BEF264]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Course Overview &amp; 150-Case Index
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {level.code === "PE1" ? (
                <>
                  <Button size="sm" variant="outline" asChild>
                    <a href="/api/courses/prompt-engineering/PE1/pdf?module=1&download=1">
                      <Download className="h-3.5 w-3.5" />
                      Download Module 1 PDF (Free)
                    </a>
                  </Button>
                  {isUnlocked ? (
                    <Button size="sm" asChild data-testid="level-download-pdf-btn">
                      <a href="/api/courses/prompt-engineering/PE1/pdf?download=1">
                        <Download className="h-3.5 w-3.5" />
                        Download Full Level 1 PDF
                      </a>
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        data-testid="level-unlock-btn"
                        onClick={openLevelCheckout}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        Unlock Module 2 (₹49)
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={openAllPackageCheckout}
                      >
                        All 4 Levels (₹{PROMPT_COURSE_ALL_PACKAGE.priceRupees})
                      </Button>
                    </>
                  )}
                </>
              ) : isUnlocked ? (
                <Button size="sm" asChild data-testid="level-download-pdf-btn">
                  <a
                    href={`/api/courses/prompt-engineering/${level.code}/pdf?download=1`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download {level.code} Practice PDF
                  </a>
                </Button>
              ) : (
                <>
                  <Button
                    size="sm"
                    data-testid="level-unlock-btn"
                    onClick={openLevelCheckout}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Unlock Level &amp; PDF (₹{level.priceRupees})
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={openAllPackageCheckout}
                  >
                    All 4 Levels (₹{PROMPT_COURSE_ALL_PACKAGE.priceRupees})
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: level.accentHex }}
                >
                  {level.code}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#61892F] bg-[#26321D] px-2.5 py-0.5 text-[11px] font-bold text-[#BEF264]">
                  {isUnlocked ? (
                    <>
                      <Unlock className="h-3 w-3" />
                      {level.code === "PE1" ? "FULL LEVEL 1 UNLOCKED" : "UNLOCKED"}
                    </>
                  ) : hasFreeModule ? (
                    <>
                      <Unlock className="h-3 w-3" />
                      MOD 1 FREE &middot; MOD 2 ₹{level.priceRupees}
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      PREVIEW MODE &middot; CASE {firstCaseId} OPEN
                    </>
                  )}
                </span>
                <span className="text-[11px] font-semibold text-[#9FA3A6]">
                  {PROMPT_COURSE_META.tagline}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
                {level.title}
              </h1>
              <p className="text-sm text-[#D4D7D9]">{level.audience}</p>
            </div>

            {/* Studio Tabs */}
            <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#14171A] p-1">
              <button
                type="button"
                onClick={() => setTab("cases")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors",
                  tab === "cases"
                    ? "bg-[#26321D] text-[#BEF264]"
                    : "text-[#D4D7D9] hover:text-white"
                )}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Practice Cases ({cases.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("labs")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors",
                  tab === "labs"
                    ? "bg-[#26321D] text-[#BEF264]"
                    : "text-[#D4D7D9] hover:text-white"
                )}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Labs ({labs.length})
              </button>
              {level.hasThesisToolkit ? (
                <button
                  type="button"
                  data-testid="level4-stats-graphs-tab"
                  onClick={() => {
                    setStatsAnchor(null);
                    setTab("stats");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors",
                    tab === "stats"
                      ? "bg-[#26321D] text-[#BEF264]"
                      : "text-[#D4D7D9] hover:text-white"
                  )}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Stats &amp; 20 Graphs
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setTab("toolkit")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors",
                  tab === "toolkit"
                    ? "bg-[#26321D] text-[#BEF264]"
                    : "text-[#D4D7D9] hover:text-white"
                )}
              >
                <Wrench className="h-3.5 w-3.5" />
                {level.hasThesisToolkit ? "Thesis Toolkit & PDF" : "Toolkit & PDF"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Studio Workspace */}
      <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {tab === "cases" && activeCase && activeSim ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Sidebar: Case Rail */}
            <aside className="space-y-3 lg:col-span-4">
              {modules.length > 1 ? (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setModFilter("ALL")}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-bold",
                      modFilter === "ALL"
                        ? "border-[#86C232] bg-[#26321D] text-[#BEF264]"
                        : "border-[#474B4F] bg-[#1B1E21] text-[#D4D7D9]"
                    )}
                  >
                    All ({cases.length})
                  </button>
                  {modules.map((m) => (
                    <button
                      key={m.moduleNumber}
                      type="button"
                      onClick={() => setModFilter(m.moduleNumber)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] font-bold",
                        modFilter === m.moduleNumber
                          ? "border-[#86C232] bg-[#26321D] text-[#BEF264]"
                          : "border-[#474B4F] bg-[#1B1E21] text-[#D4D7D9]"
                      )}
                    >
                      Mod {m.moduleNumber}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="max-h-[680px] space-y-1.5 overflow-y-auto rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-2.5">
                {filteredCases.map((c) => {
                  const selected = c.id === activeCase.id;
                  const locked = !isCaseOpen(c);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCase(c)}
                      className={cn(
                        "w-full rounded-xl border p-3 text-left transition-colors",
                        selected
                          ? "border-[#86C232] bg-[#26321D]"
                          : "border-transparent bg-[#222629] hover:border-[#474B4F]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                        <span className="text-[#A3DA54]">
                          Case {c.id}
                          {c.isIndependentCapstone ? " · Capstone" : ""}
                        </span>
                        {locked ? (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Lock className="h-3 w-3" />
                            ₹{level.priceRupees}
                          </span>
                        ) : (
                          <span className="text-[#9FA3A6]">{c.technique}</span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-bold text-[#FFFFFF]">
                        {c.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main Practice Canvas */}
            <div className="space-y-5 lg:col-span-8">
              <div className="rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span
                        className="rounded px-2 py-0.5 text-white"
                        style={{ backgroundColor: level.accentHex }}
                      >
                        Case {activeCase.id}
                      </span>
                      <span className="rounded border border-[#474B4F] bg-[#222629] px-2 py-0.5 text-[#D4D7D9]">
                        {activeCase.technique}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#FFFFFF]">
                      {activeCase.title}
                    </h2>
                  </div>

                  <div className="rounded-xl border border-[#61892F] bg-[#26321D] px-3 py-1.5 text-right">
                    <p className="text-xs font-bold text-[#BEF264]">
                      Saves ~{pctSaved}% tokens &middot; ~{minsSaved} min faster
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-xl border border-[#34383C] bg-[#14171A] p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-bold text-[#A3DA54] uppercase">
                      Situation
                    </p>
                    <p className="mt-1 leading-relaxed text-[#E6E9EB]">
                      {activeCase.scenario}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#A3DA54] uppercase">
                      Goal
                    </p>
                    <p className="mt-1 leading-relaxed text-[#E6E9EB]">
                      {activeCase.goal}
                    </p>
                  </div>
                </div>

                {!canViewActiveCase ? (
                  <div className="mt-5 space-y-3 rounded-xl border border-amber-400/40 bg-[#2A2417] p-6 text-center">
                    <Lock className="mx-auto h-7 w-7 text-amber-300" />
                    <p className="text-sm font-bold text-[#FFFFFF]">
                      {level.code === "PE1"
                        ? `Unlock Module 2 (Textbooks, Documents & Images) to access Case ${activeCase.id}`
                        : `Unlock ${level.title} to access Case ${activeCase.id} and all ${level.caseCount} practice simulations`}
                    </p>
                    <p className="text-xs text-[#D4D7D9]">
                      One-time ₹{level.priceRupees} payment (incl. 18% GST) via
                      AVEERANEX Razorpay checkout, including direct PDF workbook
                      download.
                    </p>
                    <Button onClick={() => setCheckoutOpen(true)}>
                      {level.code === "PE1"
                        ? `Unlock Module 2 for ₹${level.priceRupees}`
                        : `Unlock for ₹${level.priceRupees}`}
                    </Button>
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">
                    {/* Prompt Switcher & Copy Button */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#14171A] p-1 sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setPromptView("engineered")}
                          className={cn(
                            "rounded-lg px-3 py-2 text-xs font-bold transition-colors",
                            promptView === "engineered"
                              ? "bg-[#26321D] text-[#BEF264]"
                              : "text-[#9FA3A6] hover:text-white"
                          )}
                        >
                          Better Prompt (~{activeSim.engineeredTokens} tokens)
                        </button>
                        <button
                          type="button"
                          onClick={() => setPromptView("weak")}
                          className={cn(
                            "rounded-lg px-3 py-2 text-xs font-bold transition-colors",
                            promptView === "weak"
                              ? "bg-[#3B1D24] text-rose-200"
                              : "text-[#9FA3A6] hover:text-white"
                          )}
                        >
                          Weak Prompt (~{activeSim.weakTokens} tokens)
                        </button>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          copyText(activeCase.id, activeCase.engineeredPrompt)
                        }
                      >
                        {copiedId === activeCase.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#86C232]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Prompt
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Clean Prompt Box */}
                    <div className="rounded-xl border border-[#474B4F] bg-[#222629] p-4">
                      <p className="text-[11px] font-bold tracking-wide text-[#A3DA54] uppercase">
                        {promptView === "engineered"
                          ? "Better Prompt — Copy & Use"
                          : "Weak Prompt — Too Broad"}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#FFFFFF] sm:text-base">
                        &ldquo;
                        {promptView === "engineered"
                          ? activeCase.engineeredPrompt
                          : activeSim.weakPrompt}
                        &rdquo;
                      </p>
                    </div>

                    {/* Sample AI Response */}
                    <div
                      data-testid="static-llm-response-panel"
                      className={cn(
                        "rounded-xl border p-4 sm:p-5",
                        promptView === "engineered"
                          ? "border-[#61892F] bg-[#1E2B18]/75"
                          : "border-rose-500/45 bg-[#3B1D24]/60"
                      )}
                    >
                      <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#BEF264] uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        {promptView === "engineered"
                          ? "Sample AI Response (Clear & Focused)"
                          : "Sample AI Response (Weak / Unstructured)"}
                      </p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#F1F5F9]">
                        {promptView === "engineered"
                          ? activeSim.engineeredResponse
                          : activeSim.weakResponse}
                      </pre>
                      <p className="mt-3 text-[11px] text-[#B6BCC2]">
                        Pre-written sample AI output for practice (no live AI
                        connection).
                      </p>
                    </div>

                    {/* Optional Follow-Up Prompt */}
                    <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold tracking-wide text-[#A3DA54] uppercase">
                            Optional Follow-Up Prompt
                          </p>
                          <p className="mt-0.5 text-sm text-[#FFFFFF]">
                            &ldquo;{activeCase.followUpPrompt}&rdquo;
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setShowFollowUp((p) => !p)}
                        >
                          {showFollowUp
                            ? "Hide Sample Reply"
                            : "Show Sample Reply"}
                        </Button>
                      </div>
                      {showFollowUp ? (
                        <p className="mt-3 border-t border-[#34383C] pt-3 text-sm leading-relaxed text-[#E6E9EB]">
                          {activeSim.followUpResponse}
                        </p>
                      ) : null}
                    </div>

                    {/* Single Calm Quick Check Reminder */}
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#61892F]/60 bg-[#26321D]/45 px-4 py-3 text-sm text-[#ECFCCB]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#86C232]" />
                      <p>
                        <strong className="text-[#BEF264]">Quick Check:</strong>{" "}
                        {activeCase.reviewBeforeUsing}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {/* Guided Practice Labs Tab */}
        {tab === "labs" && activeLab ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <aside className="max-h-[640px] space-y-1.5 overflow-y-auto rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-2.5 lg:col-span-4">
              {labs.map((lab) => {
                const locked = !isLabOpen(lab);
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setSelectedLabId(lab.id)}
                    className={cn(
                      "w-full rounded-xl border p-3 text-left",
                      lab.id === activeLab.id
                        ? "border-[#86C232] bg-[#26321D]"
                        : "border-transparent bg-[#222629] hover:border-[#474B4F]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className="text-[#A3DA54]">
                        {lab.title} &middot; {lab.caseRange}
                      </span>
                      {locked ? (
                        <span className="inline-flex items-center gap-0.5 text-amber-300">
                          <Lock className="h-3 w-3" />
                          ₹{level.priceRupees}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#E6E9EB]">
                      {lab.purpose}
                    </p>
                  </button>
                );
              })}
            </aside>

            <div className="space-y-4 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6 lg:col-span-8">
              <div>
                <p className="text-xs font-bold text-[#A3DA54]">
                  Module {activeLab.moduleNumber} &middot; {activeLab.caseRange}
                </p>
                <h2 className="text-xl font-bold text-[#FFFFFF]">
                  {activeLab.title}
                </h2>
                <p className="mt-1 text-xs text-[#D4D7D9]">
                  {activeLab.purpose}
                </p>
              </div>

              {!canViewActiveLab ? (
                <div className="space-y-3 rounded-xl border border-amber-400/40 bg-[#2A2417] p-6 text-center">
                  <Lock className="mx-auto h-6 w-6 text-amber-300" />
                  <p className="text-sm font-bold text-white">
                    {level.code === "PE1"
                      ? `Unlock Module 2 (₹${level.priceRupees}) to open Module 2 practice labs and the Module 2 PDF`
                      : `Unlock ${level.title} to complete all ${labs.length} guided practice labs & download the printable lab PDF`}
                  </p>
                  <Button onClick={() => setCheckoutOpen(true)}>
                    {level.code === "PE1"
                      ? `Unlock Module 2 for ₹${level.priceRupees}`
                      : `Unlock for ₹${level.priceRupees}`}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeLab.exercises.map((ex) => {
                    const draftKey = `${activeLab.id}-${ex.number}`;
                    return (
                      <div
                        key={ex.number}
                        className="rounded-xl border border-[#34383C] bg-[#14171A] p-4 space-y-2"
                      >
                        <p className="text-sm font-bold text-[#FFFFFF]">
                          Exercise {ex.number}: {ex.title}
                        </p>
                        <p className="text-xs text-[#D4D7D9]">
                          {ex.instruction}
                        </p>
                        <textarea
                          rows={3}
                          value={labDrafts[draftKey] ?? ""}
                          onChange={(e) => updateDraft(draftKey, e.target.value)}
                          placeholder="Write your practice prompt here..."
                          className="w-full rounded-lg border border-[#474B4F] bg-[#222629] p-2.5 text-xs text-white focus:border-[#86C232] focus:outline-none"
                        />
                      </div>
                    );
                  })}

                  <div className="rounded-xl border border-[#474B4F] bg-[#222629] p-4 space-y-2">
                    <p className="text-xs font-bold text-[#A3DA54]">
                      Review &amp; Reflection
                    </p>
                    <p className="text-xs text-[#D4D7D9]">
                      {activeLab.reflection}
                    </p>
                    <textarea
                      rows={2}
                      value={labDrafts[`${activeLab.id}-reflection`] ?? ""}
                      onChange={(e) =>
                        updateDraft(`${activeLab.id}-reflection`, e.target.value)
                      }
                      placeholder="Write one change you would make after checking against your source..."
                      className="w-full rounded-lg border border-[#474B4F] bg-[#14171A] p-2.5 text-xs text-white focus:border-[#86C232] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Level 4 Exclusive Statistics & 20 Graph Prompts Tab */}
        {tab === "stats" && level.hasThesisToolkit ? (
          <Level4StatsGraphsSection
            isUnlocked={isUnlocked}
            priceRupees={level.priceRupees}
            onRequestUnlock={() => setCheckoutOpen(true)}
            focusAnchor={statsAnchor}
          />
        ) : null}

        {/* Toolkit & Direct PDF Material Tab */}
        {tab === "toolkit" ? (
          <div className="space-y-6">
            {/* Direct Download PDF Card(s) */}
            {level.code === "PE1" ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#61892F] bg-[#1E2B18] p-6">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold tracking-wider text-[#BEF264] uppercase">
                      Free Download · Module 1
                    </p>
                    <h2 className="text-lg font-bold text-[#FFFFFF]">
                      Module 1 Practice Workbook PDF (FREE)
                    </h2>
                    <p className="text-xs text-[#D4D7D9]">
                      Covers Foundations (25 cases &amp; 8 labs) with watermarked
                      AVEERANEX layout and sample AI replies.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm">
                      <a href="/api/courses/prompt-engineering/PE1/pdf?module=1&download=1">
                        <Download className="h-4 w-4" />
                        Download Module 1 PDF
                      </a>
                    </Button>
                    <Button variant="secondary" size="sm" asChild>
                      <a
                        href="/api/courses/prompt-engineering/PE1/pdf?module=1"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FileText className="h-4 w-4" />
                        Preview
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-400/50 bg-[#2A2417] p-6">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold tracking-wider text-amber-200 uppercase">
                      {isUnlocked ? "Unlocked · Module 2" : "₹49 One-Time · Module 2"}
                    </p>
                    <h2 className="text-lg font-bold text-[#FFFFFF]">
                      Module 2 Practice Workbook PDF
                    </h2>
                    <p className="text-xs text-[#D4D7D9]">
                      Textbooks, Documents &amp; Educational Images (25 cases &amp;
                      8 labs) with watermarked AVEERANEX hologram seal.
                    </p>
                  </div>
                  {isUnlocked ? (
                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm">
                        <a href="/api/courses/prompt-engineering/PE1/pdf?module=2&download=1">
                          <Download className="h-4 w-4" />
                          Download Module 2 PDF
                        </a>
                      </Button>
                      <Button variant="secondary" size="sm" asChild>
                        <a href="/api/courses/prompt-engineering/PE1/pdf?download=1">
                          <FileText className="h-4 w-4" />
                          Full L1 PDF
                        </a>
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" onClick={() => setCheckoutOpen(true)}>
                      <Lock className="h-4 w-4" />
                      Unlock Module 2 (₹49)
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#61892F] bg-[#1E2B18] p-6 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold tracking-wider text-[#BEF264] uppercase">
                    Watermarked &amp; Hologram AVEERANEX Material
                  </p>
                  <h2 className="text-xl font-bold text-[#FFFFFF]">
                    {level.title} Practice Workbook PDF
                  </h2>
                  <p className="text-xs text-[#D4D7D9]">
                    Includes module workflow diagrams, 7-part Core Prompt Recipe,
                    featured sample AI replies, all {level.caseCount}{" "}
                    copy-and-adapt prompts, and all {level.labCount} guided lab
                    worksheets.
                  </p>
                </div>
                {isUnlocked ? (
                  <div className="flex flex-wrap gap-2">
                    <Button asChild>
                      <a
                        href={`/api/courses/prompt-engineering/${level.code}/pdf?download=1`}
                      >
                        <Download className="h-4 w-4" />
                        Download PDF
                      </a>
                    </Button>
                    <Button variant="secondary" asChild>
                      <a
                        href={`/api/courses/prompt-engineering/${level.code}/pdf`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FileText className="h-4 w-4" />
                        Preview
                      </a>
                    </Button>
                  </div>
                ) : (
                  <Button onClick={() => setCheckoutOpen(true)}>
                    <Lock className="h-4 w-4" />
                    Unlock to Download (₹{level.priceRupees})
                  </Button>
                )}
              </div>
            )}

            {/* Module Workflows */}
            <div className="grid gap-5 lg:grid-cols-2">
              {modules.map((mod) => (
                <div
                  key={mod.moduleNumber}
                  className="space-y-3 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-5"
                >
                  <h3 className="text-base font-bold text-[#FFFFFF]">
                    Module {mod.moduleNumber}: {mod.title}
                  </h3>
                  <ModuleWorkflowSvg
                    steps={mod.workflowSteps}
                    accentHex={mod.accentHex}
                    moduleNumber={mod.moduleNumber}
                  />
                  <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-3 text-xs text-[#D4D7D9]">
                    <p className="font-bold text-[#BEF264]">
                      Worked Scenario Prompt
                    </p>
                    <p className="mt-1 text-white">
                      &ldquo;{mod.workedScenario.prompt}&rdquo;
                    </p>
                    <p className="mt-2">
                      <strong className="text-[#FFFFFF]">What to look for:</strong>{" "}
                      {mod.workedScenario.whatToLookFor}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Level 4 Exclusive Thesis Toolkit */}
            {level.hasThesisToolkit ? (
              <div className="space-y-6 rounded-2xl border border-[#D97706]/60 bg-[#1B1E21] p-6">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.14em] text-amber-300 uppercase">
                    Level 4 Exclusive Research &amp; Thesis Suite
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                    7-Stage Thesis Sequence, Prompt Templates &amp; EQUATOR Guide
                  </h2>
                </div>

                {/* 7 Stages */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {THESIS_STAGES.map((stage) => (
                    <div
                      key={stage.stageNumber}
                      className="rounded-xl border border-[#34383C] bg-[#14171A] p-3.5"
                    >
                      <p className="text-[10px] font-bold text-amber-300 uppercase">
                        Stage {stage.stageNumber}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#FFFFFF]">
                        {stage.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#D4D7D9]">
                        {stage.description}
                      </p>
                      {stage.stageNumber === 5 ? (
                        <button
                          type="button"
                          onClick={() => openStatsSection("graphs")}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#A3DA54] hover:underline"
                        >
                          Open Stats &amp; 20 Graphs →
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>

                {/* Result Generation: Statistics, Models & 20 Graphs */}
                <div
                  data-testid="result-generation-stats-panel"
                  className="space-y-4 rounded-xl border border-[#61892F]/70 bg-[#182114] p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold tracking-wider text-[#BEF264] uppercase">
                        Result Generation · Stage 5 Companion
                      </p>
                      <h3 className="text-lg font-bold text-[#FFFFFF]">
                        Result Generation: Statistics &amp; 20 Graph Prompts
                      </h3>
                      <p className="max-w-2xl text-xs leading-relaxed text-[#D4D7D9]">
                        Pair clean descriptive statistics, the right statistical
                        model for your research question, and a publication-ready
                        graph when writing your Results section. Static prompts
                        only — paste verified software outputs, never patient IDs.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openStatsSection("descriptive")}
                    >
                      <Table2 className="h-3.5 w-3.5" />
                      Descriptive Stats (6)
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openStatsSection("models")}
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      Statistical Models (10)
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => openStatsSection("graphs")}
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      20 Graph Prompts
                    </Button>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {(
                      [
                        {
                          key: "rg-table1",
                          label: "Table 1 Demographics",
                          kind: "Descriptive",
                          text: DESCRIPTIVE_STATS_PROMPTS[0].prompt,
                          locked: false,
                        },
                        {
                          key: "rg-para",
                          label: "Neutral Results Paragraph",
                          kind: "Descriptive",
                          text: DESCRIPTIVE_STATS_PROMPTS[5].prompt,
                          locked: !isUnlocked,
                        },
                        {
                          key: "rg-bar",
                          label: "Bar Chart + Error Bars",
                          kind: "Graph #1",
                          text: GRAPH_VISUALIZATION_PROMPTS[0].prompt,
                          locked: false,
                        },
                        {
                          key: "rg-box",
                          label: "Box Plot (IQR)",
                          kind: "Graph #3",
                          text: GRAPH_VISUALIZATION_PROMPTS[2].prompt,
                          locked: !isUnlocked,
                        },
                        {
                          key: "rg-km",
                          label: "Kaplan–Meier Curve",
                          kind: "Graph #9",
                          text: GRAPH_VISUALIZATION_PROMPTS[8].prompt,
                          locked: !isUnlocked,
                        },
                        {
                          key: "rg-forest",
                          label: "Forest Plot (Meta-Analysis)",
                          kind: "Graph #10",
                          text: GRAPH_VISUALIZATION_PROMPTS[9].prompt,
                          locked: !isUnlocked,
                        },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#34383C] bg-[#14171A] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-[#A3DA54] uppercase">
                            {item.kind}
                          </p>
                          <p className="truncate text-xs font-bold text-[#FFFFFF]">
                            {item.label}
                          </p>
                        </div>
                        {item.locked ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCheckoutOpen(true)}
                            className="shrink-0"
                          >
                            <Lock className="h-3 w-3" />
                            Unlock
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyText(item.key, item.text)}
                            className="shrink-0"
                          >
                            {copiedId === item.key ? (
                              <Check className="h-3 w-3 text-[#86C232]" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            Copy
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7 Templates */}
                <div className="grid gap-3 md:grid-cols-2">
                  {THESIS_TEMPLATES.map((tpl) => (
                    <div
                      key={tpl.key}
                      className="space-y-2 rounded-xl border border-[#474B4F] bg-[#222629] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-[#FFFFFF]">
                          {tpl.label} Template
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyText(tpl.key, tpl.prompt)}
                        >
                          {copiedId === tpl.key ? (
                            <Check className="h-3.5 w-3.5 text-[#86C232]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Copy
                        </Button>
                      </div>
                      <p className="text-xs leading-relaxed text-[#E6E9EB]">
                        &ldquo;{tpl.prompt}&rdquo;
                      </p>
                      <p className="inline-flex items-start gap-1.5 text-[11px] text-[#A3DA54]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {tpl.verifyHint}
                      </p>
                    </div>
                  ))}
                </div>

                {/* EQUATOR Selector */}
                <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-4 space-y-3">
                  <p className="text-xs font-bold text-amber-300 uppercase">
                    EQUATOR Reporting Guideline Selector
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {EQUATOR_GUIDELINES.map((eq, idx) => (
                      <button
                        key={eq.guideline}
                        type="button"
                        onClick={() => setSelectedEquator(idx)}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-bold",
                          selectedEquator === idx
                            ? "border-amber-400 bg-amber-500/20 text-amber-200"
                            : "border-[#474B4F] bg-[#222629] text-[#D4D7D9]"
                        )}
                      >
                        {eq.guideline}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-lg border border-[#34383C] bg-[#222629] p-3 text-xs">
                    <p className="font-bold text-white">
                      {EQUATOR_GUIDELINES[selectedEquator].guideline} —{" "}
                      {EQUATOR_GUIDELINES[selectedEquator].studyDesign}
                    </p>
                    <p className="mt-1 text-[#D4D7D9]">
                      {EQUATOR_GUIDELINES[selectedEquator].focus}
                    </p>
                    <a
                      href={EQUATOR_GUIDELINES[selectedEquator].url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-bold text-[#86C232] hover:underline"
                    >
                      Open EQUATOR Checklist <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <NonClinicalNotice includeSyntheticNotice />
      </div>

      <CourseCheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        level={checkoutMode === "all" ? PROMPT_COURSE_ALL_PACKAGE : level}
        actor={actor}
        isSandboxMode={isSandboxMode}
        returnPath={`/courses/prompt-engineering/${level.slug}`}
        onUnlocked={handleUnlocked}
      />
    </div>
  );
}
