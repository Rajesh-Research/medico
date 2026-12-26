import type { LevelRoomId } from "@/data/hospital-layout";
import type { AivaMood, InteractionType } from "@/lib/supabase/database.types";

export interface NodeInspectHotspot {
  id: string;
  label: string;
  excerpt: string;
  category: string;
}

export interface NodeInspectPublicPayload {
  terminalTitle: string;
  documentHeader: string;
  documentBody: string;
  hotspots: NodeInspectHotspot[];
}

export interface PromptBlockOption {
  id: string;
  label: string;
  content: string;
  tag: string;
}

export interface PromptBuilderPublicPayload {
  scenarioPrompt: string;
  taskGoal: string;
  availableBlocks: PromptBlockOption[];
  maxSelectedBlocks: number;
}

export interface PublicStoryChoice {
  edgeId: string;
  label: string;
  summary: string;
}

export interface PublicStoryNode {
  id: string;
  nodeType: "entry" | "prompt" | "decision" | "remediation" | "feedback" | "terminal";
  aivaMood: AivaMood;
  speaker: string;
  dialogueText: string;
  promptQuestion: string;
  choices: PublicStoryChoice[];
}

export interface TriageRouterPublicPayload {
  scenarioContext: string;
  entryNode: PublicStoryNode;
}

export interface EvidenceSourceExcerpt {
  anchor: string;
  text: string;
}

export interface EvidenceClaimItem {
  id: string;
  statement: string;
}

export type EvidenceVerdict = "supported" | "contradicted" | "unverified";

export interface EvidenceMatchPublicPayload {
  sourceTitle: string;
  sourceReference: string;
  sourceExcerpts: EvidenceSourceExcerpt[];
  claims: EvidenceClaimItem[];
}

export interface PrivacyDocumentToken {
  id: string;
  label: string;
  value: string;
  kind: "text" | "token";
}

export interface PrivacyToolPolicy {
  id: string;
  name: string;
  description: string;
}

export interface PrivacyGatePublicPayload {
  transferGoal: string;
  syntheticDocumentTitle: string;
  documentTokens: PrivacyDocumentToken[];
  toolPolicies: PrivacyToolPolicy[];
  zeroRetentionStatement: string;
}

export type ChallengePayloadUnion =
  | { kind: "NODE_INSPECT"; data: NodeInspectPublicPayload }
  | { kind: "PROMPT_BUILDER"; data: PromptBuilderPublicPayload }
  | { kind: "TRIAGE_ROUTER"; data: TriageRouterPublicPayload }
  | { kind: "EVIDENCE_MATCH"; data: EvidenceMatchPublicPayload }
  | { kind: "PRIVACY_GATE"; data: PrivacyGatePublicPayload };

export interface StoryConsequenceMeta {
  stageNumber: number;
  stageLabel: string;
  wing:
    | "Reception Wing"
    | "Research Console"
    | "Escalation Bay"
    | "Command Bridge";
  flagKey: string;
  onPassEffect: string;
  onAlertEffect: string;
}

export interface PublicChallengePayload {
  stationId: string;
  levelCode: LevelRoomId;
  challengeNumber: number;
  slug: string;
  title: string;
  subtitle: string;
  learningObjective: string;
  scenarioParagraph?: string;
  interactionType: InteractionType;
  isMandatorySafety: boolean;
  points: 10;
  aivaIntroDialogue: string[];
  aivaHints: string[];
  storyConsequence?: StoryConsequenceMeta;
  payload: ChallengePayloadUnion;
}

// Server-Only Rubric Types (NEVER sent to client before grading)
export interface NodeInspectRubric {
  type: "NODE_INSPECT";
  requiredHotspotIds: string[];
  itemExplanations: Record<string, string>;
}

export interface PromptBuilderRubric {
  type: "PROMPT_BUILDER";
  requiredBlockIds: string[];
  forbiddenBlockIds: string[];
  orderedPairs: Array<[string, string]>;
  itemExplanations: Record<string, string>;
}

export interface TriageRouterRubric {
  type: "TRIAGE_ROUTER";
  optimalTerminalNodeId: string;
  acceptableTerminalNodeIds: string[];
  itemExplanations: Record<string, string>;
}

export interface EvidenceMatchRubric {
  type: "EVIDENCE_MATCH";
  expectedVerdicts: Record<string, EvidenceVerdict>;
  itemExplanations: Record<string, string>;
}

export interface PrivacyGateRubric {
  type: "PRIVACY_GATE";
  requiredRedactionTokenIds: string[];
  approvedPolicyId: string;
  requireZeroRetentionAck: boolean;
  itemExplanations: Record<string, string>;
}

export type AnswerRubric =
  | NodeInspectRubric
  | PromptBuilderRubric
  | TriageRouterRubric
  | EvidenceMatchRubric
  | PrivacyGateRubric;

export interface ServerStoryEdge {
  edgeId: string;
  fromNodeId: string;
  toNodeId: string;
  label: string;
  summary: string;
  triggersAlert: boolean;
  isSafeStep: boolean;
}

export interface ServerStoryNode {
  id: string;
  nodeType: "entry" | "prompt" | "decision" | "remediation" | "feedback" | "terminal";
  aivaMood: AivaMood;
  speaker: string;
  dialogueText: string;
  promptQuestion: string;
}

export interface ServerStoryGraph {
  entryNodeId: string;
  nodes: Record<string, ServerStoryNode>;
  edges: ServerStoryEdge[];
}

export interface ServerChallengeDefinition extends PublicChallengePayload {
  rubric: AnswerRubric;
  storyGraph?: ServerStoryGraph;
  postSubmissionSummary: string;
}

export type ChallengeSubmission =
  | {
      interactionType: "NODE_INSPECT";
      flaggedHotspotIds: string[];
    }
  | {
      interactionType: "PROMPT_BUILDER";
      orderedBlockIds: string[];
    }
  | {
      interactionType: "TRIAGE_ROUTER";
      visitedNodeIds: string[];
      visitedEdgeIds: string[];
      terminalNodeId: string;
    }
  | {
      interactionType: "EVIDENCE_MATCH";
      verdicts: Record<string, EvidenceVerdict>;
    }
  | {
      interactionType: "PRIVACY_GATE";
      redactedTokenIds: string[];
      selectedPolicyId: string;
      zeroRetentionConfirmed: boolean;
    };

export interface FeedbackItem {
  key: string;
  label: string;
  correct: boolean;
  detail: string;
}

export interface GradeResult {
  stationId: string;
  scoreAwarded: number;
  maxPoints: 10;
  passed: boolean;
  isMandatorySafety: boolean;
  safetyFailed: boolean;
  feedbackSummary: string;
  detailedBreakdown: FeedbackItem[];
  postSubmissionSummary: string;
  aivaMood: AivaMood;
  aivaReaction: string;
  triggersVisualAlert: boolean;
  persistedToDb: boolean;
}

export interface TriageStepResult {
  stationId: string;
  nextNode: PublicStoryNode;
  isTerminal: boolean;
  triggersVisualAlert: boolean;
  remediationTriggered: boolean;
  aivaMood: AivaMood;
  aivaDialogue: string;
}

export interface LevelEvaluationSummary {
  levelCode: LevelRoomId;
  completedCount: number;
  totalStations: number;
  totalScore: number;
  maxScore: number;
  safetyPassed: boolean;
  levelPassed: boolean;
  status: "in_progress" | "passed" | "needs_retry";
  summaryMessage: string;
}
