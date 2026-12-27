"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Lock,
  Search,
  ShieldAlert,
  Sparkles,
  Unlock,
  Zap,
} from "lucide-react";
import {
  ALL_PROMPT_CASES,
  ALL_PROMPT_LABS,
  CORE_PROMPT_RECIPE,
  COURSE_REFERENCES,
  HERO_DEMO_EXAMPLES,
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_LEVELS,
  PROMPT_COURSE_META,
  PROMPT_MODULES,
  SAFETY_AND_INTEGRITY_RULES,
  TOOL_AND_UPLOAD_RULES,
  getPromptLevelSlugForCode,
  type PromptCourseCheckoutCode,
  type PromptCourseLevel,
  type PromptCourseLevelCode,
  type PromptCoursePackage,
  type RecipeElementKey,
} from "@/data/courses/prompt-engineering";
import { CourseCheckoutModal } from "@/components/courses/CourseCheckoutModal";
import { ModuleWorkflowSvg } from "@/components/courses/ModuleWorkflowSvg";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface PromptCourseOverviewClientProps {
  initialUnlockedLevels: PromptCourseLevelCode[];
  actor: {
    fullName: string;
    email: string;
    state: string;
  } | null;
  isSandboxMode: boolean;
}

export function PromptCourseOverviewClient({
  initialUnlockedLevels,
  actor,
  isSandboxMode,
}: PromptCourseOverviewClientProps) {
  const [unlockedLevels, setUnlockedLevels] = React.useState<
    PromptCourseLevelCode[]
  >(initialUnlockedLevels);
  const [checkoutLevel, setCheckoutLevel] = React.useState<
    PromptCourseLevel | PromptCoursePackage | null
  >(null);
  const [checkoutOpen, setCheckoutOpen] = React.useState(false);

  // Hero static token-saver demo state
  const [heroDemoId, setHeroDemoId] = React.useState(HERO_DEMO_EXAMPLES[0].id);
  const [heroMode, setHeroMode] = React.useState<"weak" | "engineered">(
    "engineered"
  );

  // Core prompt recipe interactive highlighter
  const [activeRecipeKey, setActiveRecipeKey] =
    React.useState<RecipeElementKey>("task");

  // Searchable course index state
  const [indexTab, setIndexTab] = React.useState<"cases" | "labs">("cases");
  const [levelFilter, setLevelFilter] = React.useState<
    "ALL" | PromptCourseLevelCode
  >("ALL");
  const [moduleFilter, setModuleFilter] = React.useState<number | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  const activeDemo =
    HERO_DEMO_EXAMPLES.find((d) => d.id === heroDemoId) ??
    HERO_DEMO_EXAMPLES[0];
  const tokenSavingsPct = Math.round(
    ((activeDemo.weakTokens - activeDemo.engineeredTokens) /
      activeDemo.weakTokens) *
      100
  );
  const minsSaved = Number(
    (activeDemo.weakMinutes - activeDemo.engineeredMinutes).toFixed(1)
  );

  const allLevelsUnlocked = PROMPT_COURSE_LEVELS.every((l) =>
    unlockedLevels.includes(l.code)
  );

  const openUnlock = (item: PromptCourseLevel | PromptCoursePackage) => {
    setCheckoutLevel(item);
    setCheckoutOpen(true);
  };

  const handleUnlocked = (levelCode: PromptCourseCheckoutCode) => {
    if (levelCode === "ALL") {
      setUnlockedLevels(["PE1", "PE2", "PE3", "PE4"]);
      return;
    }
    setUnlockedLevels((prev) =>
      prev.includes(levelCode) ? prev : [...prev, levelCode]
    );
  };

  const filteredCases = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_PROMPT_CASES.filter((c) => {
      if (levelFilter !== "ALL") {
        const mod = PROMPT_MODULES.find(
          (m) => m.moduleNumber === c.moduleNumber
        );
        if (mod?.levelCode !== levelFilter) return false;
      }
      if (moduleFilter !== "ALL" && c.moduleNumber !== moduleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.technique.toLowerCase().includes(q) ||
        c.goal.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, moduleFilter, searchQuery]);

  const filteredLabs = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_PROMPT_LABS.filter((lab) => {
      if (levelFilter !== "ALL") {
        const mod = PROMPT_MODULES.find(
          (m) => m.moduleNumber === lab.moduleNumber
        );
        if (mod?.levelCode !== levelFilter) return false;
      }
      if (moduleFilter !== "ALL" && lab.moduleNumber !== moduleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lab.id.toLowerCase().includes(q) ||
        lab.title.toLowerCase().includes(q) ||
        lab.purpose.toLowerCase().includes(q) ||
        lab.exercises.some((ex) => ex.title.toLowerCase().includes(q))
      );
    });
  }, [levelFilter, moduleFilter, searchQuery]);

  const activeRecipeItem =
    CORE_PROMPT_RECIPE.find((r) => r.key === activeRecipeKey) ??
    CORE_PROMPT_RECIPE[0];

  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      {/* HERO: Campaign Banner + Interactive Static Token & Time Saver */}
      <section className="hospital-grid-bg border-b border-[#474B4F]/70 py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1320px] items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#61892F] bg-[#26321D] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-[#BEF264] uppercase">
                <GraduationCap className="h-3.5 w-3.5" />
                AVEERANEX Courses
              </span>
              <span className="rounded-full border border-[#474B4F] bg-[#1B1E21] px-3 py-1 text-[11px] font-semibold text-[#D4D7D9]">
                Sample AI Responses &middot; Practice PDFs
              </span>
            </div>

            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold tracking-wide text-[#86C232] uppercase sm:text-base">
                <Sparkles className="h-4 w-4 shrink-0" />
                {PROMPT_COURSE_META.tagline}
              </p>
              <p className="text-xs font-bold tracking-[0.14em] text-[#D4D7D9] uppercase">
                {PROMPT_COURSE_META.byline}
              </p>
            </div>

            <h1 className="text-[34px] font-bold leading-[1.1] tracking-tight text-[#FFFFFF] sm:text-[44px]">
              {PROMPT_COURSE_META.title}
            </h1>

            <p className="text-base leading-relaxed text-[#D4D7D9]">
              {PROMPT_COURSE_META.subtitle}. Practise structured prompting
              techniques with curated static LLM responses, compare token and
              time savings side by side, and download watermarked level PDF
              workbooks.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Levels", value: "4" },
                { label: "Modules", value: "6" },
                { label: "Worked Cases", value: "150" },
                { label: "Practice Labs", value: "48" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#474B4F] bg-[#1B1E21] px-3 py-2.5 text-center"
                >
                  <p className="text-xl font-bold text-[#BEF264]">{stat.value}</p>
                  <p className="text-[11px] font-semibold text-[#D4D7D9]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" asChild>
                <Link href="/courses/prompt-engineering/basics">
                  Start Module 1 Free
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              {!allLevelsUnlocked ? (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => openUnlock(PROMPT_COURSE_ALL_PACKAGE)}
                >
                  Unlock All 4 Levels (₹{PROMPT_COURSE_ALL_PACKAGE.priceRupees})
                </Button>
              ) : null}
              <Button size="lg" variant="outline" asChild>
                <a href="/api/courses/prompt-engineering/PE1/pdf?module=1&download=1">
                  <Download className="h-4 w-4" />
                  Free Module 1 PDF
                </a>
              </Button>
            </div>
          </div>

          {/* Right Column: Interactive Static Token & Time Saver Visualizer */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#34383C] pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                    Live Static Preview
                  </p>
                  <h2 className="text-base font-bold text-[#FFFFFF]">
                    See How a Clear Prompt Saves Time &amp; Tokens
                  </h2>
                </div>
                <span className="rounded-full border border-[#61892F] bg-[#26321D] px-2.5 py-0.5 text-[11px] font-bold text-[#BEF264]">
                  {tokenSavingsPct}% Tokens Saved &middot; ~{minsSaved}m Saved
                </span>
              </div>

              {/* Task Switcher */}
              <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Choose example medical task">
                {HERO_DEMO_EXAMPLES.map((demo) => {
                  const active = demo.id === activeDemo.id;
                  return (
                    <button
                      key={demo.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHeroDemoId(demo.id)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors",
                        active
                          ? "border-[#86C232] bg-[#26321D] text-[#BEF264]"
                          : "border-[#474B4F] bg-[#222629] text-[#D4D7D9] hover:text-white"
                      )}
                    >
                      {demo.levelCode}: {demo.label}
                    </button>
                  );
                })}
              </div>

              {/* Weak vs Engineered Toggle */}
              <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#14171A] p-1">
                <button
                  type="button"
                  onClick={() => setHeroMode("weak")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                    heroMode === "weak"
                      ? "bg-[#3B1D24] text-rose-200"
                      : "text-[#9FA3A6] hover:text-white"
                  )}
                >
                  Weak Prompt ({activeDemo.weakTokens} tokens)
                </button>
                <button
                  type="button"
                  onClick={() => setHeroMode("engineered")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                    heroMode === "engineered"
                      ? "bg-[#26321D] text-[#BEF264]"
                      : "text-[#9FA3A6] hover:text-white"
                  )}
                >
                  Better Prompt ({activeDemo.engineeredTokens} tokens)
                </button>
              </div>

              {/* Animated Visual Token Meter */}
              <div className="mt-4 space-y-2 rounded-xl border border-[#34383C] bg-[#14171A] p-3">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-[#D4D7D9]">
                    <Zap className="h-3.5 w-3.5 text-[#86C232]" />
                    AI Response Length
                  </span>
                  <span className="text-[#FFFFFF]">
                    {heroMode === "engineered"
                      ? `${activeDemo.engineeredTokens} tokens`
                      : `${activeDemo.weakTokens} tokens`}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#2A2E32]">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      heroMode === "engineered"
                        ? "bg-[#86C232]"
                        : "bg-rose-500"
                    )}
                    style={{
                      width:
                        heroMode === "engineered"
                          ? `${Math.max(18, Math.round((activeDemo.engineeredTokens / activeDemo.weakTokens) * 100))}%`
                          : "100%",
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#9FA3A6]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Est. reading &amp; retry time:{" "}
                    <strong className="text-[#FFFFFF]">
                      {heroMode === "engineered"
                        ? `${activeDemo.engineeredMinutes} min`
                        : `${activeDemo.weakMinutes} min`}
                    </strong>
                  </span>
                  <span>Sample response (offline)</span>
                </div>
              </div>

              {/* Prompt + Standard Static Response */}
              <div className="mt-3 space-y-2.5">
                <div className="rounded-xl border border-[#34383C] bg-[#222629] p-3">
                  <p className="text-[10px] font-bold tracking-wider text-[#9FA3A6] uppercase">
                    {heroMode === "engineered"
                      ? "Clear Prompt"
                      : "Weak Prompt"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#FFFFFF]">
                    &ldquo;
                    {heroMode === "engineered"
                      ? activeDemo.engineeredPrompt
                      : activeDemo.weakPrompt}
                    &rdquo;
                  </p>
                </div>

                <div
                  className={cn(
                    "rounded-xl border p-3",
                    heroMode === "engineered"
                      ? "border-[#61892F] bg-[#1E2B18]/70"
                      : "border-rose-500/40 bg-[#3B1D24]/60"
                  )}
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#BEF264] uppercase">
                    {heroMode === "engineered"
                      ? "Sample AI Response (Clear & Safe)"
                      : "Sample AI Response (Long & Risky)"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#E6E9EB]">
                    {heroMode === "engineered"
                      ? activeDemo.engineeredResponse
                      : activeDemo.weakResponse}
                  </p>
                </div>

                <p className="text-[11px] font-semibold text-[#A3DA54]">
                  {activeDemo.takeaway}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* 4-Level Roadmap & Direct Pricing / Unlock / PDF */}
        <section id="levels" className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
              Four Progressive Tracks
            </p>
            <h2 className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
              Choose Your Level &amp; Download Practice PDF
            </h2>
            <p className="text-sm text-[#D4D7D9]">
              Level 1 Module 1 is free with direct PDF download. Unlock single
              levels or grab the{" "}
              <strong className="text-[#BEF264]">
                Entire Course — All 4 Levels Package for ₹
                {PROMPT_COURSE_ALL_PACKAGE.priceRupees}
              </strong>{" "}
              (one-time, incl. 18% GST — save ₹
              {PROMPT_COURSE_ALL_PACKAGE.savingsRupees}).
            </p>
          </div>

          {/* Entire Course All-4-Levels Package Card (₹799) */}
          <div
            data-testid="course-all-package-card"
            className="overflow-hidden rounded-2xl border-2 border-[#86C232] bg-gradient-to-br from-[#23301A] via-[#1B1E21] to-[#1A1F24]"
          >
            <div className="flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#61892F] px-2.5 py-0.5 text-[11px] font-bold text-white uppercase">
                    Entire Course · Best Value
                  </span>
                  <span className="rounded-full border border-[#86C232]/70 bg-[#26321D] px-2.5 py-0.5 text-[11px] font-bold text-[#BEF264]">
                    Save ₹{PROMPT_COURSE_ALL_PACKAGE.savingsRupees} vs ₹
                    {PROMPT_COURSE_ALL_PACKAGE.individualSumRupees} separate
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-[#FFFFFF]">
                  {PROMPT_COURSE_ALL_PACKAGE.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#D4D7D9]">
                  {PROMPT_COURSE_ALL_PACKAGE.description}
                </p>
                <div className="grid gap-2 text-xs text-[#E6E9EB] sm:grid-cols-2">
                  {PROMPT_COURSE_ALL_PACKAGE.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86C232]" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-3 rounded-xl border border-[#474B4F] bg-[#14171A]/90 p-5 lg:min-w-[240px] lg:items-end lg:text-right">
                <div>
                  <div className="flex items-baseline gap-2 lg:justify-end">
                    <span className="text-sm font-semibold text-[#9FA3A6] line-through">
                      ₹{PROMPT_COURSE_ALL_PACKAGE.individualSumRupees}
                    </span>
                    <span className="text-3xl font-extrabold text-[#BEF264]">
                      ₹{PROMPT_COURSE_ALL_PACKAGE.priceRupees}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#D4D7D9]">
                    Base {PROMPT_COURSE_ALL_PACKAGE.price.formattedBase} + 18%
                    GST ({PROMPT_COURSE_ALL_PACKAGE.price.formattedGst})
                  </p>
                </div>

                {allLevelsUnlocked ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#61892F] bg-[#26321D] px-3 py-1.5 text-xs font-bold text-[#BEF264]">
                    <Unlock className="h-3.5 w-3.5" />
                    All 4 Levels Unlocked
                  </span>
                ) : (
                  <Button
                    size="lg"
                    data-testid="unlock-course-ALL"
                    onClick={() => openUnlock(PROMPT_COURSE_ALL_PACKAGE)}
                    className="w-full"
                  >
                    Unlock Entire Course (₹
                    {PROMPT_COURSE_ALL_PACKAGE.priceRupees})
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {PROMPT_COURSE_LEVELS.map((lvl) => {
              const isUnlocked = unlockedLevels.includes(lvl.code);
              const isPartialFree = lvl.code === "PE1" && !isUnlocked;
              return (
                <div
                  key={lvl.code}
                  data-testid={`course-level-card-${lvl.code}`}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#474B4F] bg-[#1B1E21]"
                >
                  <div>
                    <div
                      className="h-1.5 w-full"
                      style={{ backgroundColor: lvl.accentHex }}
                    />
                    <div className="space-y-4 p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                              style={{ backgroundColor: lvl.accentHex }}
                            >
                              {lvl.code}
                            </span>
                            {isUnlocked ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#61892F] bg-[#26321D] px-2.5 py-0.5 text-[11px] font-bold text-[#BEF264]">
                                <Unlock className="h-3 w-3" />
                                {lvl.code === "PE1"
                                  ? "Full Level 1 Unlocked"
                                  : "Unlocked"}
                              </span>
                            ) : isPartialFree ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#61892F] bg-[#26321D] px-2.5 py-0.5 text-[11px] font-bold text-[#BEF264]">
                                <Unlock className="h-3 w-3" />
                                Mod 1 Free &middot; Mod 2 ₹{lvl.priceRupees}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                                <Lock className="h-3 w-3" />
                                Locked
                              </span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold text-[#FFFFFF]">
                            {lvl.title}
                          </h3>
                          <p className="text-xs font-semibold text-[#A3DA54]">
                            {lvl.audience}
                          </p>
                        </div>

                        <div className="text-right">
                          {lvl.code === "PE1" ? (
                            <>
                              <p className="text-sm font-bold text-[#BEF264]">
                                Mod 1: FREE
                              </p>
                              <p className="text-xl font-bold text-[#FFFFFF]">
                                Mod 2: ₹{lvl.priceRupees}
                              </p>
                            </>
                          ) : (
                            <p className="text-2xl font-bold text-[#FFFFFF]">
                              ₹{lvl.priceRupees}
                            </p>
                          )}
                          <p className="text-[10px] font-semibold text-[#9FA3A6]">
                            One-time · Incl. 18% GST
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#D4D7D9]">
                        {lvl.description}
                      </p>

                      <ul className="space-y-1.5 text-xs text-[#E6E9EB]">
                        {lvl.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              style={{ color: lvl.accentHex }}
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-[#34383C] bg-[#14171A]/80 px-6 py-4">
                    <Button asChild size="sm">
                      <Link href={`/courses/prompt-engineering/${lvl.slug}`}>
                        {isUnlocked
                          ? lvl.code === "PE1"
                            ? "Open Full Level 1"
                            : "Open Practice Studio"
                          : isPartialFree
                            ? "Open Module 1 Free"
                            : "Preview Level"}
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </Button>

                    {!isUnlocked ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        data-testid={`unlock-course-${lvl.code}`}
                        onClick={() => openUnlock(lvl)}
                      >
                        {isPartialFree
                          ? `Unlock Module 2 (₹${lvl.priceRupees})`
                          : `Unlock for ₹${lvl.priceRupees}`}
                      </Button>
                    ) : null}

                    {isUnlocked ? (
                      <Button size="sm" variant="outline" asChild>
                        <a
                          href={`/api/courses/prompt-engineering/${lvl.code}/pdf?download=1`}
                        >
                          <Download className="h-3.5 w-3.5" />
                          {lvl.code === "PE1"
                            ? "Download Full PDF"
                            : "Download PDF"}
                        </a>
                      </Button>
                    ) : isPartialFree ? (
                      <Button size="sm" variant="outline" asChild>
                        <a href="/api/courses/prompt-engineering/PE1/pdf?module=1&download=1">
                          <Download className="h-3.5 w-3.5" />
                          Free Mod 1 PDF
                        </a>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openUnlock(lvl)}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        Level PDF
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive 7-Part Core Prompt Recipe */}
        <section className="space-y-5 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6 sm:p-8">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
              Interactive Blueprint
            </p>
            <h2 className="text-2xl font-bold text-[#FFFFFF]">
              The 7-Part Core Prompt Recipe
            </h2>
            <p className="text-sm text-[#D4D7D9]">
              Click any element below to inspect how it fits inside a disciplined
              medical prompt.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CORE_PROMPT_RECIPE.map((item) => {
              const active = item.key === activeRecipeKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveRecipeKey(item.key)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors",
                    active
                      ? "border-transparent text-white"
                      : "border-[#474B4F] bg-[#222629] text-[#D4D7D9] hover:text-white"
                  )}
                  style={
                    active ? { backgroundColor: item.accentHex } : undefined
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#34383C] bg-[#14171A] p-4 text-sm leading-relaxed text-[#E6E9EB]">
            {CORE_PROMPT_RECIPE.map((item, idx) => {
              const active = item.key === activeRecipeKey;
              return (
                <React.Fragment key={item.key}>
                  <span
                    onClick={() => setActiveRecipeKey(item.key)}
                    className={cn(
                      "cursor-pointer rounded px-1.5 py-0.5 transition-colors",
                      active ? "font-bold text-white" : "text-[#B6BCC2]"
                    )}
                    style={
                      active
                        ? { backgroundColor: `${item.accentHex}55` }
                        : undefined
                    }
                  >
                    {item.exampleClause}
                  </span>
                  {idx < CORE_PROMPT_RECIPE.length - 1 ? " " : ""}
                </React.Fragment>
              );
            })}
          </div>

          <p className="text-xs font-semibold text-[#BEF264]">
            {activeRecipeItem.label}:{" "}
            <span className="font-normal text-[#E6E9EB]">
              {activeRecipeItem.shortDesc}
            </span>
          </p>
        </section>

        {/* 6 Module Details & SVG Workflows */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
              Curriculum Modules
            </p>
            <h2 className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
              Six Progressive Modules &amp; Learning Workflows
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {PROMPT_MODULES.map((mod) => {
              const targetSlug = getPromptLevelSlugForCode(mod.levelCode);
              return (
                <div
                  key={mod.moduleNumber}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                          style={{ backgroundColor: mod.accentHex }}
                        >
                          Module {mod.moduleNumber} &middot; {mod.levelCode}
                        </span>
                        {mod.moduleNumber === 1 ? (
                          <span className="rounded-full border border-[#61892F] bg-[#26321D] px-2 py-0.5 text-[10px] font-bold text-[#BEF264]">
                            FREE
                          </span>
                        ) : mod.moduleNumber === 2 ? (
                          <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                            {unlockedLevels.includes("PE1") ? "Unlocked" : "₹49"}
                          </span>
                        ) : null}
                      </div>
                      <span className="text-xs font-semibold text-[#D4D7D9]">
                        {mod.caseCount} cases &middot; {mod.labCount} labs
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#FFFFFF]">
                      {mod.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#A3DA54]">
                      Audience: {mod.audience}
                    </p>
                    <p className="text-xs leading-relaxed text-[#D4D7D9]">
                      <strong className="text-[#FFFFFF]">Outcome:</strong>{" "}
                      {mod.outcome}
                    </p>

                    <div className="rounded-xl border border-[#34383C] bg-[#222629] p-3">
                      <ModuleWorkflowSvg
                        steps={mod.workflowSteps}
                        accentHex={mod.accentHex}
                        moduleNumber={mod.moduleNumber}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#34383C] pt-3">
                    <span className="text-[11px] text-[#9FA3A6]">
                      Includes worked scenario + capstone Case {mod.moduleNumber}.25
                    </span>
                    <Link
                      href={`/courses/prompt-engineering/${targetSlug}?module=${mod.moduleNumber}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#86C232] hover:underline"
                    >
                      Open Module
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Complete Searchable Index: 150 Cases & 48 Guided Practice Labs */}
        <section
          id="course-index"
          data-testid="course-index-section"
          className="space-y-6 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="space-y-1">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                Complete Course Index
              </p>
              <h2 className="text-2xl font-bold text-[#FFFFFF]">
                150 Worked Prompt Cases &amp; 48 Practice Labs
              </h2>
            </div>

            <div className="flex gap-1.5 rounded-xl bg-[#14171A] p-1">
              <button
                type="button"
                onClick={() => setIndexTab("cases")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors",
                  indexTab === "cases"
                    ? "bg-[#26321D] text-[#BEF264]"
                    : "text-[#D4D7D9] hover:text-white"
                )}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Cases ({filteredCases.length})
              </button>
              <button
                type="button"
                onClick={() => setIndexTab("labs")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors",
                  indexTab === "labs"
                    ? "bg-[#26321D] text-[#BEF264]"
                    : "text-[#D4D7D9] hover:text-white"
                )}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Labs ({filteredLabs.length})
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9FA3A6]" />
              <Input
                aria-label="Search course index"
                placeholder="Search case title, ID (e.g. 3.04), or technique..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-[#474B4F] bg-[#14171A] pl-9 text-sm text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 md:col-span-7">
              {(["ALL", "PE1", "PE2", "PE3", "PE4"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setLevelFilter(code);
                    setModuleFilter("ALL");
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                    levelFilter === code
                      ? "border-[#86C232] bg-[#26321D] text-[#BEF264]"
                      : "border-[#474B4F] bg-[#222629] text-[#D4D7D9] hover:text-white"
                  )}
                >
                  {code === "ALL" ? "All Levels" : code}
                </button>
              ))}
              <select
                aria-label="Filter by module"
                value={moduleFilter}
                onChange={(e) =>
                  setModuleFilter(
                    e.target.value === "ALL" ? "ALL" : Number(e.target.value)
                  )
                }
                className="rounded-lg border border-[#474B4F] bg-[#14171A] px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <option value="ALL">All 6 Modules</option>
                {PROMPT_MODULES.map((m) => (
                  <option key={m.moduleNumber} value={m.moduleNumber}>
                    Module {m.moduleNumber} ({m.levelCode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {indexTab === "cases" ? (
            <div className="grid max-h-[540px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCases.map((c) => {
                const mod = PROMPT_MODULES.find(
                  (m) => m.moduleNumber === c.moduleNumber
                );
                const levelCode = mod?.levelCode ?? "PE1";
                const slug = getPromptLevelSlugForCode(levelCode);
                return (
                  <Link
                    key={c.id}
                    href={`/courses/prompt-engineering/${slug}?case=${c.id}`}
                    className="group rounded-xl border border-[#34383C] bg-[#222629] p-3.5 transition-colors hover:border-[#86C232]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span
                        className="rounded px-1.5 py-0.5 text-white"
                        style={{ backgroundColor: mod?.accentHex ?? "#2563EB" }}
                      >
                        Case {c.id}
                      </span>
                      <span className="text-[#9FA3A6]">{c.technique}</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#FFFFFF] group-hover:text-[#BEF264]">
                      {c.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#D4D7D9]">
                      {c.goal}
                    </p>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="grid max-h-[540px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLabs.map((lab) => {
                const mod = PROMPT_MODULES.find(
                  (m) => m.moduleNumber === lab.moduleNumber
                );
                const levelCode = mod?.levelCode ?? "PE1";
                const slug = getPromptLevelSlugForCode(levelCode);
                return (
                  <Link
                    key={lab.id}
                    href={`/courses/prompt-engineering/${slug}?tab=labs&lab=${lab.id}`}
                    className="group rounded-xl border border-[#34383C] bg-[#222629] p-4 transition-colors hover:border-[#86C232]"
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span
                        className="rounded px-1.5 py-0.5 text-white"
                        style={{ backgroundColor: mod?.accentHex ?? "#2563EB" }}
                      >
                        {lab.title}
                      </span>
                      <span className="text-[#9FA3A6]">{lab.caseRange}</span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#FFFFFF] group-hover:text-[#BEF264]">
                      Module {lab.moduleNumber} &middot; 3 Exercises
                    </p>
                    <p className="mt-1 text-xs text-[#D4D7D9]">{lab.purpose}</p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Safety, Tools & References */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6 lg:col-span-7">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#FFFFFF]">
              <ShieldAlert className="h-5 w-5 text-amber-400" />
              Safety, Integrity &amp; Tool Upload Rules
            </h2>
            <div className="space-y-2.5">
              {SAFETY_AND_INTEGRITY_RULES.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-xl border border-[#34383C] bg-[#222629] p-3.5"
                >
                  <p className="text-xs font-bold text-[#FFFFFF]">
                    {rule.title}
                    {rule.ref ? (
                      <span className="ml-1.5 text-[#86C232]">[{rule.ref}]</span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#D4D7D9]">
                    {rule.body}
                  </p>
                </div>
              ))}
            </div>
            <ul className="space-y-1.5 border-t border-[#34383C] pt-3 text-xs text-[#D4D7D9]">
              {TOOL_AND_UPLOAD_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#86C232]" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#FFFFFF]">
              <FileText className="h-5 w-5 text-[#86C232]" />
              References &amp; Further Reading
            </h2>
            <ol className="space-y-2.5 text-xs text-[#D4D7D9]">
              {COURSE_REFERENCES.map((ref) => (
                <li
                  key={ref.number}
                  className="rounded-lg border border-[#34383C] bg-[#222629] p-3"
                >
                  <span className="font-bold text-[#BEF264]">
                    [{ref.number}]
                  </span>{" "}
                  {ref.citation}{" "}
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-[#86C232] hover:underline"
                  >
                    Link <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <NonClinicalNotice includeSyntheticNotice />
      </div>

      <CourseCheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        level={checkoutLevel}
        actor={actor}
        isSandboxMode={isSandboxMode}
        returnPath="/courses/prompt-engineering"
        onUnlocked={handleUnlocked}
      />
    </div>
  );
}
