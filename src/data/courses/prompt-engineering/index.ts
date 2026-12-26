import { PE1_CASES, PE1_LABS } from "@/data/courses/prompt-engineering/level-1-data";
import { PE2_CASES, PE2_LABS } from "@/data/courses/prompt-engineering/level-2-data";
import { PE3_CASES, PE3_LABS } from "@/data/courses/prompt-engineering/level-3-data";
import { PE4_CASES, PE4_LABS } from "@/data/courses/prompt-engineering/level-4-data";
import { PROMPT_MODULES } from "@/data/courses/prompt-engineering/modules-data";
import type {
  PromptCase,
  PromptCourseLevelCode,
  PromptModuleMeta,
  PromptPracticeLab,
} from "@/data/courses/prompt-engineering/types";

export * from "@/data/courses/prompt-engineering/types";
export * from "@/data/courses/prompt-engineering/catalog";
export * from "@/data/courses/prompt-engineering/modules-data";
export * from "@/data/courses/prompt-engineering/static-responses";
export * from "@/data/courses/prompt-engineering/level-4-stats-graphs";

export const ALL_PROMPT_CASES: readonly PromptCase[] = [
  ...PE1_CASES,
  ...PE2_CASES,
  ...PE3_CASES,
  ...PE4_CASES,
];

export const ALL_PROMPT_LABS: readonly PromptPracticeLab[] = [
  ...PE1_LABS,
  ...PE2_LABS,
  ...PE3_LABS,
  ...PE4_LABS,
];

export function getPromptCasesForLevel(
  levelCode: PromptCourseLevelCode
): readonly PromptCase[] {
  switch (levelCode) {
    case "PE1":
      return PE1_CASES;
    case "PE2":
      return PE2_CASES;
    case "PE3":
      return PE3_CASES;
    case "PE4":
      return PE4_CASES;
  }
}

export function getPromptLabsForLevel(
  levelCode: PromptCourseLevelCode
): readonly PromptPracticeLab[] {
  switch (levelCode) {
    case "PE1":
      return PE1_LABS;
    case "PE2":
      return PE2_LABS;
    case "PE3":
      return PE3_LABS;
    case "PE4":
      return PE4_LABS;
  }
}

export function getPromptModulesForLevel(
  levelCode: PromptCourseLevelCode
): readonly PromptModuleMeta[] {
  return PROMPT_MODULES.filter((m) => m.levelCode === levelCode);
}

export function getPromptCaseById(caseId: string): PromptCase | undefined {
  return ALL_PROMPT_CASES.find((c) => c.id === caseId);
}

export function getLevelCodeForCaseId(
  caseId: string
): PromptCourseLevelCode | undefined {
  const modNum = Number(caseId.split(".")[0]);
  const mod = PROMPT_MODULES.find((m) => m.moduleNumber === modNum);
  return mod?.levelCode;
}
