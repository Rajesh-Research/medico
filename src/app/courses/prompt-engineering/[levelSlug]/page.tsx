import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPromptCasesForLevel,
  getPromptLabsForLevel,
  getPromptLevelBySlug,
  getPromptModulesForLevel,
} from "@/data/courses/prompt-engineering";
import { getUnlockedPromptCourseLevelsForCurrentUser } from "@/lib/courses/payments";
import { isPaymentSandboxMode } from "@/lib/payments/config";
import { PromptLevelStudioClient } from "@/components/courses/PromptLevelStudioClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ levelSlug: string }>;
}): Promise<Metadata> {
  const { levelSlug } = await params;
  const level = getPromptLevelBySlug(levelSlug);
  if (!level) {
    return { title: "Course Level Not Found | AVEERANEX" };
  }
  return {
    title: `${level.title} — Prompt Engineering for Medicos | AVEERANEX`,
    description: `${level.tagline}. ${level.caseCount} static practice cases, ${level.labCount} guided labs, and watermarked workbook PDF download.`,
  };
}

export default async function PromptEngineeringLevelPage({
  params,
  searchParams,
}: {
  params: Promise<{ levelSlug: string }>;
  searchParams: Promise<{
    case?: string;
    lab?: string;
    tab?: string;
    module?: string;
  }>;
}) {
  const { levelSlug } = await params;
  const resolvedSearch = await searchParams;
  const level = getPromptLevelBySlug(levelSlug);

  if (!level) {
    notFound();
  }

  const [{ actor, unlockedLevels }, modules, cases, labs] = await Promise.all([
    getUnlockedPromptCourseLevelsForCurrentUser(),
    Promise.resolve(getPromptModulesForLevel(level.code)),
    Promise.resolve(getPromptCasesForLevel(level.code)),
    Promise.resolve(getPromptLabsForLevel(level.code)),
  ]);

  const isUnlocked = level.isFree || unlockedLevels.includes(level.code);
  const initialTab =
    resolvedSearch.tab === "labs"
      ? "labs"
      : resolvedSearch.tab === "stats" && level.hasThesisToolkit
        ? "stats"
        : resolvedSearch.tab === "toolkit"
          ? "toolkit"
          : "cases";
  const initialModuleFilter = resolvedSearch.module
    ? Number(resolvedSearch.module)
    : undefined;

  return (
    <PromptLevelStudioClient
      level={level}
      modules={modules}
      cases={cases}
      labs={labs}
      initialUnlocked={isUnlocked}
      initialCaseId={resolvedSearch.case}
      initialLabId={resolvedSearch.lab}
      initialTab={initialTab}
      initialModuleFilter={initialModuleFilter}
      actor={
        actor
          ? {
              fullName: actor.fullName,
              email: actor.email,
              state: actor.state,
            }
          : null
      }
      isSandboxMode={isPaymentSandboxMode()}
    />
  );
}
