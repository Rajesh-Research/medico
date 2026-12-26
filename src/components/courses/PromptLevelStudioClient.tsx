"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Lock,
  Sparkles,
  Unlock,
  Wrench,
  Zap,
} from "lucide-react";
import {
  CORE_PROMPT_RECIPE,
  EQUATOR_GUIDELINES,
  getStaticSimulationForCase,
  PROMPT_COURSE_META,
  SELF_SCORE_ELEMENTS,
  THESIS_STAGES,
  THESIS_TEMPLATES,
  type PaidPromptCourseLevelCode,
  type PromptCase,
  type PromptCourseLevel,
  type PromptModuleMeta,
  type PromptPracticeLab,
} from "@/data/courses/prompt-engineering";
import { CourseCheckoutModal } from "@/components/courses/CourseCheckoutModal";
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
  initialTab?: "cases" | "labs" | "toolkit";
  initialModuleFilter?: number;
  actor: {
    fullName: string;
    email: string;
    state: string;
  } | null;
  isSandboxMode: boolean;
}

type SelfScoreMap = Record<string, number>;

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

  const [tab, setTab] = React.useState<"cases" | "labs" | "toolkit">(initialTab);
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

  const [checkedItems, setCheckedItems] = React.useState<Record<string, boolean>>({});
  const [selfScores, setSelfScores] = React.useState<Record<string, SelfScoreMap>>({});
  const [labDrafts, setLabDrafts] = React.useState<Record<string, string>>({});
  const [selectedEquator, setSelectedEquator] = React.useState(0);

  // Hydrate private local progress safely
  React.useEffect(() => {
    try {
      const savedScores = window.localStorage.getItem(
        `avnx-pe-scores-${level.code}`
      );
      if (savedScores) {
        setSelfScores(JSON.parse(savedScores) as Record<string, SelfScoreMap>);
      }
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

  const updateScore = (itemKey: string, elementKey: string, value: number) => {
    setSelfScores((prev) => {
      const next = {
        ...prev,
        [itemKey]: { ...(prev[itemKey] ?? {}), [elementKey]: value },
      };
      try {
        window.localStorage.setItem(
          `avnx-pe-scores-${level.code}`,
          JSON.stringify(next)
        );
      } catch {
        // Ignore
      }
      return next;
    });
  };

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

  const activeCase =
    cases.find((c) => c.id === selectedCaseId) ?? cases[0];
  const isActiveCasePreviewAllowed = activeCase?.id === firstCaseId;
  const canViewActiveCase = isUnlocked || isActiveCasePreviewAllowed;

  const activeSim = React.useMemo(
    () => (activeCase ? getStaticSimulationForCase(activeCase) : null),
    [activeCase]
  );

  const activeLab = labs.find((l) => l.id === selectedLabId) ?? labs[0];
  const activeScoreMap = selfScores[`case-${activeCase?.id}`] ?? {};
  const totalCaseScore = SELF_SCORE_ELEMENTS.reduce(
    (sum, el) => sum + (activeScoreMap[el.key] ?? 0),
    0
  );

  const handleSelectCase = (c: PromptCase) => {
    setSelectedCaseId(c.id);
    setShowFollowUp(false);
    setPromptView("engineered");
    if (!isUnlocked && c.id !== firstCaseId) {
      setCheckoutOpen(true);
    }
  };

  const handleUnlocked = (code: PaidPromptCourseLevelCode) => {
    if (code === level.code) {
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
              {isUnlocked ? (
                <Button size="sm" asChild data-testid="level-download-pdf-btn">
                  <a
                    href={`/api/courses/prompt-engineering/${level.code}/pdf?download=1`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download {level.code} Practice PDF
                  </a>
                </Button>
              ) : (
                <Button
                  size="sm"
                  data-testid="level-unlock-btn"
                  onClick={() => setCheckoutOpen(true)}
                >
                  <Lock className="h-3.5 w-3.5" />
                  Unlock Level &amp; PDF (₹{level.priceRupees})
                </Button>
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
                      {level.isFree ? "FREE ACCESS" : "UNLOCKED"}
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
                  const locked = !isUnlocked && c.id !== firstCaseId;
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
                          <Lock className="h-3 w-3 text-amber-300" />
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
                      <span className="text-[#BEF264]">
                        Static Standard LLM Example · Zero Live API
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#FFFFFF]">
                      {activeCase.title}
                    </h2>
                  </div>

                  <div className="rounded-xl border border-[#61892F] bg-[#26321D] px-3 py-1.5 text-right">
                    <p className="text-xs font-bold text-[#BEF264]">
                      {pctSaved}% Fewer Tokens
                    </p>
                    <p className="text-[10px] text-[#D4D7D9]">
                      ~{minsSaved} min saved &middot; 1 pass vs {activeSim.weakPasses}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-xl border border-[#34383C] bg-[#14171A] p-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-bold text-[#A3DA54] uppercase">
                      Scenario
                    </p>
                    <p className="mt-1 leading-relaxed text-[#E6E9EB]">
                      {activeCase.scenario}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-[#A3DA54] uppercase">
                      Learning Goal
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
                      Unlock {level.title} to access Case {activeCase.id} and all{" "}
                      {level.caseCount} practice simulations
                    </p>
                    <p className="text-xs text-[#D4D7D9]">
                      One-time ₹{level.priceRupees} payment (incl. 18% GST) via
                      existing AVEERANEX Razorpay checkout, including direct
                      download of the watermarked PDF workbook.
                    </p>
                    <Button onClick={() => setCheckoutOpen(true)}>
                      Unlock for ₹{level.priceRupees}
                    </Button>
                  </div>
                ) : (
                  <div className="mt-5 space-y-5">
                    {/* Toggle + Token Visual Bar */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#14171A] p-1 sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setPromptView("engineered")}
                          className={cn(
                            "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                            promptView === "engineered"
                              ? "bg-[#26321D] text-[#BEF264]"
                              : "text-[#9FA3A6] hover:text-white"
                          )}
                        >
                          Engineered ({activeSim.engineeredTokens} tok)
                        </button>
                        <button
                          type="button"
                          onClick={() => setPromptView("weak")}
                          className={cn(
                            "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                            promptView === "weak"
                              ? "bg-[#3B1D24] text-rose-200"
                              : "text-[#9FA3A6] hover:text-white"
                          )}
                        >
                          Weak Prompt ({activeSim.weakTokens} tok)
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
                            Copied Prompt
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Engineered Prompt
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Visual Token Meter */}
                    <div className="space-y-1.5 rounded-xl border border-[#34383C] bg-[#14171A] p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#D4D7D9]">
                          <Zap className="h-3.5 w-3.5 text-[#86C232]" />
                          Estimated Token Footprint
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#9FA3A6]">
                          <Clock className="h-3.5 w-3.5" />
                          {promptView === "engineered"
                            ? `${activeSim.engineeredMinutes} min`
                            : `${activeSim.weakMinutes} min`}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#2A2E32]">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            promptView === "engineered"
                              ? "bg-[#86C232]"
                              : "bg-rose-500"
                          )}
                          style={{
                            width:
                              promptView === "engineered"
                                ? `${Math.max(18, Math.round((activeSim.engineeredTokens / activeSim.weakTokens) * 100))}%`
                                : "100%",
                          }}
                        />
                      </div>
                    </div>

                    {/* Prompt Box */}
                    <div className="rounded-xl border border-[#474B4F] bg-[#222629] p-4">
                      <p className="text-[10px] font-bold tracking-wider text-[#9FA3A6] uppercase">
                        {promptView === "engineered"
                          ? "Copy & Adapt Engineered Prompt"
                          : "Typical Weak / Unstructured Prompt"}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#FFFFFF]">
                        &ldquo;
                        {promptView === "engineered"
                          ? activeCase.engineeredPrompt
                          : activeSim.weakPrompt}
                        &rdquo;
                      </p>

                      {promptView === "engineered" ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {Object.entries(activeSim.recipeBreakdown).map(
                            ([k, val]) => {
                              const meta = CORE_PROMPT_RECIPE.find(
                                (r) => r.key === k
                              );
                              return (
                                <span
                                  key={k}
                                  className="rounded-full border border-[#474B4F] bg-[#14171A] px-2.5 py-0.5 text-[10px] text-[#E6E9EB]"
                                >
                                  <strong
                                    style={{
                                      color: meta?.accentHex ?? "#86C232",
                                    }}
                                  >
                                    {k.toUpperCase()}:
                                  </strong>{" "}
                                  {val}
                                </span>
                              );
                            }
                          )}
                        </div>
                      ) : null}
                    </div>

                    {/* Standard Static LLM Response */}
                    <div
                      data-testid="static-llm-response-panel"
                      className={cn(
                        "rounded-xl border p-4",
                        promptView === "engineered"
                          ? "border-[#61892F] bg-[#1E2B18]/75"
                          : "border-rose-500/45 bg-[#3B1D24]/60"
                      )}
                    >
                      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#BEF264] uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        {promptView === "engineered"
                          ? "Standard Static LLM Response (Engineered)"
                          : "Standard Static LLM Response (Unstructured / Risky)"}
                      </p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#F1F5F9]">
                        {promptView === "engineered"
                          ? activeSim.engineeredResponse
                          : activeSim.weakResponse}
                      </pre>
                    </div>

                    {/* Step 2: Follow-up Reveal */}
                    <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-[#A3DA54] uppercase">
                            Step 2 &middot; Follow-Up Prompt
                          </p>
                          <p className="mt-0.5 text-xs text-[#FFFFFF]">
                            &ldquo;{activeCase.followUpPrompt}&rdquo;
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setShowFollowUp((p) => !p)}
                        >
                          {showFollowUp
                            ? "Hide Follow-Up Output"
                            : "Reveal Static Output"}
                        </Button>
                      </div>
                      {showFollowUp ? (
                        <p className="mt-3 border-t border-[#34383C] pt-3 text-xs leading-relaxed text-[#E6E9EB]">
                          {activeSim.followUpResponse}
                        </p>
                      ) : null}
                    </div>

                    {/* Step 3: Verification Checklist */}
                    <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-4 space-y-2">
                      <p className="text-[10px] font-bold tracking-wider text-[#A3DA54] uppercase">
                        Step 3 &middot; Review Before Using
                      </p>
                      {activeSim.verificationChecks.map((item, idx) => {
                        const key = `${activeCase.id}-${idx}`;
                        const checked = Boolean(checkedItems[key]);
                        return (
                          <label
                            key={key}
                            className="flex cursor-pointer items-start gap-2.5 text-xs text-[#E6E9EB]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setCheckedItems((prev) => ({
                                  ...prev,
                                  [key]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 h-3.5 w-3.5 accent-[#86C232]"
                            />
                            <span
                              className={
                                checked ? "text-[#9FA3A6] line-through" : ""
                              }
                            >
                              {item}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {/* Step 4: Private 0-10 Self-Score Rubric */}
                    <div className="rounded-xl border border-[#474B4F] bg-[#222629] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-[#A3DA54] uppercase">
                            Step 4 &middot; Private Prompt Self-Score (Saved Locally)
                          </p>
                          <p className="text-[11px] text-[#D4D7D9]">
                            Rates prompt clarity — never a clinical competence score.
                          </p>
                        </div>
                        <span className="rounded-full border border-[#61892F] bg-[#26321D] px-3 py-1 text-sm font-bold text-[#BEF264]">
                          {totalCaseScore} / 10
                        </span>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {SELF_SCORE_ELEMENTS.map((el) => {
                          const currentVal = activeScoreMap[el.key] ?? 0;
                          return (
                            <div
                              key={el.key}
                              className="rounded-lg border border-[#34383C] bg-[#14171A] p-2.5"
                            >
                              <p className="text-xs font-bold text-[#FFFFFF]">
                                {el.label}
                              </p>
                              <p className="mt-0.5 text-[10px] text-[#9FA3A6]">
                                {el.hint}
                              </p>
                              <div className="mt-2 flex gap-1">
                                {[0, 1, 2].map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() =>
                                      updateScore(
                                        `case-${activeCase.id}`,
                                        el.key,
                                        val
                                      )
                                    }
                                    className={cn(
                                      "flex-1 rounded py-1 text-xs font-bold",
                                      currentVal === val
                                        ? "bg-[#86C232] text-[#14171A]"
                                        : "bg-[#222629] text-[#D4D7D9] hover:bg-[#2A2E32]"
                                    )}
                                  >
                                    {val}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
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
              {labs.map((lab) => (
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
                  <p className="text-[10px] font-bold text-[#A3DA54]">
                    {lab.title} &middot; {lab.caseRange}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#E6E9EB]">
                    {lab.purpose}
                  </p>
                </button>
              ))}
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

              {!isUnlocked ? (
                <div className="space-y-3 rounded-xl border border-amber-400/40 bg-[#2A2417] p-6 text-center">
                  <Lock className="mx-auto h-6 w-6 text-amber-300" />
                  <p className="text-sm font-bold text-white">
                    Unlock {level.title} to complete all {labs.length} guided
                    practice labs &amp; download the printable lab PDF
                  </p>
                  <Button onClick={() => setCheckoutOpen(true)}>
                    Unlock for ₹{level.priceRupees}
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
                          placeholder="Draft your structured prompt privately (saved in your browser)..."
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

        {/* Toolkit & Direct PDF Material Tab */}
        {tab === "toolkit" ? (
          <div className="space-y-6">
            {/* Direct Download PDF Card */}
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
                  featured static weak vs. engineered LLM responses, all{" "}
                  {level.caseCount} copy-and-adapt prompts, and all{" "}
                  {level.labCount} guided lab worksheets.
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
                    </div>
                  ))}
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
        level={level}
        actor={actor}
        isSandboxMode={isSandboxMode}
        returnPath={`/courses/prompt-engineering/${level.slug}`}
        onUnlocked={handleUnlocked}
      />
    </div>
  );
}
