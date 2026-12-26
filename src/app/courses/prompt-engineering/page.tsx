import type { Metadata } from "next";
import { getUnlockedPromptCourseLevelsForCurrentUser } from "@/lib/courses/payments";
import { isPaymentSandboxMode } from "@/lib/payments/config";
import { PromptCourseOverviewClient } from "@/components/courses/PromptCourseOverviewClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prompt Engineering for Medicos | AVEERANEX Courses",
  description:
    "SAVE YOUR TIME & TOKENS WITH PROMPT ENGINEERING by AVEERANEX. Four progressive levels (Level 1 Free, L2 ₹99, L3 ₹299, L4 ₹499), 6 modules, 150 worked prompt cases, 48 practice labs, static LLM responses, and downloadable PDF workbooks.",
};

export default async function PromptEngineeringCoursePage() {
  const { actor, unlockedLevels } =
    await getUnlockedPromptCourseLevelsForCurrentUser();
  const sandboxMode = isPaymentSandboxMode();

  return (
    <PromptCourseOverviewClient
      initialUnlockedLevels={unlockedLevels}
      actor={
        actor
          ? {
              fullName: actor.fullName,
              email: actor.email,
              state: actor.state,
            }
          : null
      }
      isSandboxMode={sandboxMode}
    />
  );
}
