import { z } from "zod";

const nodeInspectSubmissionSchema = z.object({
  interactionType: z.literal("NODE_INSPECT"),
  flaggedHotspotIds: z.array(z.string().min(1).max(64)).max(20),
});

const promptBuilderSubmissionSchema = z.object({
  interactionType: z.literal("PROMPT_BUILDER"),
  orderedBlockIds: z.array(z.string().min(1).max(64)).min(1).max(12),
});

const triageRouterSubmissionSchema = z.object({
  interactionType: z.literal("TRIAGE_ROUTER"),
  visitedNodeIds: z.array(z.string().min(1).max(64)).min(1).max(20),
  visitedEdgeIds: z.array(z.string().min(1).max(64)).min(1).max(20),
  terminalNodeId: z.string().min(1).max(64),
});

const evidenceMatchSubmissionSchema = z.object({
  interactionType: z.literal("EVIDENCE_MATCH"),
  verdicts: z.record(
    z.string().min(1).max(64),
    z.enum(["supported", "contradicted", "unverified"])
  ),
});

const privacyGateSubmissionSchema = z.object({
  interactionType: z.literal("PRIVACY_GATE"),
  redactedTokenIds: z.array(z.string().min(1).max(64)).max(20),
  selectedPolicyId: z.string().min(1).max(64),
  zeroRetentionConfirmed: z.boolean(),
});

export const submitChallengeInputSchema = z.object({
  stationId: z.string().regex(/^L[1-5]-S(0[1-9]|10)$/, "Invalid station code."),
  adminPreview: z.boolean().optional(),
  submission: z.discriminatedUnion("interactionType", [
    nodeInspectSubmissionSchema,
    promptBuilderSubmissionSchema,
    triageRouterSubmissionSchema,
    evidenceMatchSubmissionSchema,
    privacyGateSubmissionSchema,
  ]),
});

export const advanceTriageStepInputSchema = z.object({
  stationId: z.string().regex(/^L[1-5]-S(0[1-9]|10)$/, "Invalid station code."),
  currentNodeId: z.string().min(1).max(64),
  edgeId: z.string().min(1).max(64),
  adminPreview: z.boolean().optional(),
});

export type SubmitChallengeInput = z.infer<typeof submitChallengeInputSchema>;
export type AdvanceTriageStepInput = z.infer<typeof advanceTriageStepInputSchema>;
