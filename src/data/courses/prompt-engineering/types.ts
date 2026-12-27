import type { PriceBreakdown } from "@/data/catalog";

export type PromptCourseLevelCode = "PE1" | "PE2" | "PE3" | "PE4";

export type PromptCourseCheckoutCode = PromptCourseLevelCode | "ALL";

export type PaidPromptCourseLevelCode = "PE1" | "PE2" | "PE3" | "PE4";

export interface PromptCoursePackage {
  code: "ALL";
  sku: string;
  title: string;
  shortTitle: string;
  checkoutTitle: string;
  tagline: string;
  description: string;
  accentHex: string;
  priceRupees: number;
  individualSumRupees: number;
  savingsRupees: number;
  price: PriceBreakdown;
  includedLevelCodes: readonly PromptCourseLevelCode[];
  caseCount: number;
  labCount: number;
  highlights: readonly string[];
}

export type PromptCourseLevelSlug =
  | "basics"
  | "medical-doctors"
  | "clinicians-practitioners"
  | "professionals-researchers";

export type RecipeElementKey =
  | "task"
  | "source"
  | "audience"
  | "scope"
  | "format"
  | "length"
  | "uncertainty";

export interface PromptRecipeItem {
  key: RecipeElementKey;
  label: string;
  shortDesc: string;
  exampleClause: string;
  accentHex: string;
}

export interface ModuleWorkedScenario {
  situation: string;
  prompt: string;
  whatToLookFor: string;
}

export interface PromptModuleMeta {
  moduleNumber: 1 | 2 | 3 | 4 | 5 | 6;
  levelCode: PromptCourseLevelCode;
  title: string;
  shortTitle: string;
  audience: string;
  outcome: string;
  workflowSteps: readonly [string, string, string, string];
  caseCount: number;
  labCount: number;
  accentHex: string;
  workedScenario: ModuleWorkedScenario;
  thesisRule?: string;
}

export interface PromptCase {
  id: string;
  moduleNumber: 1 | 2 | 3 | 4 | 5 | 6;
  caseNumber: number;
  title: string;
  audience: string;
  technique: string;
  scenario: string;
  goal: string;
  techniqueDetail: string;
  engineeredPrompt: string;
  followUpPrompt: string;
  reviewBeforeUsing: string;
  applyIt: string;
  isIndependentCapstone: boolean;
}

export interface PromptLabExercise {
  number: number;
  title: string;
  instruction: string;
}

export interface PromptPracticeLab {
  id: string;
  moduleNumber: 1 | 2 | 3 | 4 | 5 | 6;
  labNumber: number;
  title: string;
  caseRange: string;
  purpose: string;
  exercises: PromptLabExercise[];
  reflection: string;
}

export interface PromptStaticSimulation {
  caseId: string;
  isFeatured: boolean;
  weakPrompt: string;
  weakResponse: string;
  weakTokens: number;
  weakMinutes: number;
  weakPasses: number;
  engineeredResponse: string;
  engineeredTokens: number;
  engineeredMinutes: number;
  engineeredPasses: number;
  followUpResponse: string;
  whyItSavesTokens: string;
  recipeBreakdown: Partial<Record<RecipeElementKey, string>>;
  verificationChecks: string[];
}

export interface PromptCourseLevel {
  code: PromptCourseLevelCode;
  levelNumber: 1 | 2 | 3 | 4;
  slug: PromptCourseLevelSlug;
  title: string;
  shortTitle: string;
  audience: string;
  tagline: string;
  description: string;
  accentHex: string;
  sku: string;
  isFree: boolean;
  priceRupees: number;
  price: PriceBreakdown | null;
  moduleNumbers: readonly (1 | 2 | 3 | 4 | 5 | 6)[];
  freeModuleNumbers: readonly (1 | 2 | 3 | 4 | 5 | 6)[];
  paidModuleNumbers: readonly (1 | 2 | 3 | 4 | 5 | 6)[];
  checkoutTitle: string;
  priceLabel: string;
  caseCount: number;
  labCount: number;
  highlights: readonly string[];
  pdfFilename: string;
  hasThesisToolkit?: boolean;
}

export interface ThesisStage {
  stageNumber: number;
  title: string;
  description: string;
}

export interface ThesisTemplate {
  key: string;
  label: string;
  prompt: string;
  verifyHint: string;
}

export interface EquatorGuidelineItem {
  studyDesign: string;
  guideline: string;
  focus: string;
  url: string;
}

export interface CourseReference {
  number: number;
  citation: string;
  url: string;
}

export interface HeroDemoExample {
  id: string;
  label: string;
  levelCode: PromptCourseLevelCode;
  weakPrompt: string;
  weakResponse: string;
  weakTokens: number;
  weakMinutes: number;
  engineeredPrompt: string;
  engineeredResponse: string;
  engineeredTokens: number;
  engineeredMinutes: number;
  takeaway: string;
}
