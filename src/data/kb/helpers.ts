import type {
  PublicChallengePayload,
  PublicStoryNode,
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";
import type { InteractionType } from "@/lib/supabase/database.types";

export const INTERACTION_TYPE_LABELS: Record<InteractionType, string> = {
  NODE_INSPECT: "Spot the Errors",
  PROMPT_BUILDER: "Order Safe Steps",
  TRIAGE_ROUTER: "Step-by-Step Decision",
  EVIDENCE_MATCH: "Check Against Source",
  PRIVACY_GATE: "Privacy Check",
};

export function getInteractionTypeLabel(type: InteractionType): string {
  return INTERACTION_TYPE_LABELS[type] ?? type;
}

export function toPublicStoryNode(
  graph: ServerStoryGraph,
  nodeId: string
): PublicStoryNode {
  const node = graph.nodes[nodeId];
  const choices = graph.edges
    .filter((edge) => edge.fromNodeId === nodeId)
    .map((edge) => ({
      edgeId: edge.edgeId,
      label: edge.label,
      summary: edge.summary,
    }));

  return {
    id: node.id,
    nodeType: node.nodeType,
    aivaMood: node.aivaMood,
    speaker: node.speaker,
    dialogueText: node.dialogueText,
    promptQuestion: node.promptQuestion,
    choices,
  };
}

export function toPublicChallenge(
  challenge: ServerChallengeDefinition
): PublicChallengePayload {
  return {
    stationId: challenge.stationId,
    levelCode: challenge.levelCode,
    challengeNumber: challenge.challengeNumber,
    slug: challenge.slug,
    title: challenge.title,
    subtitle: challenge.subtitle,
    learningObjective: challenge.learningObjective,
    ...(challenge.scenarioParagraph
      ? { scenarioParagraph: challenge.scenarioParagraph }
      : {}),
    interactionType: challenge.interactionType,
    isMandatorySafety: challenge.isMandatorySafety,
    points: challenge.points,
    aivaIntroDialogue: challenge.aivaIntroDialogue,
    aivaHints: challenge.aivaHints,
    ...(challenge.storyConsequence
      ? { storyConsequence: challenge.storyConsequence }
      : {}),
    payload: challenge.payload,
  };
}

export function toPublicChallengesMap(
  challenges: ServerChallengeDefinition[]
): Record<string, PublicChallengePayload> {
  const map: Record<string, PublicChallengePayload> = {};
  for (const challenge of challenges) {
    map[challenge.stationId] = toPublicChallenge(challenge);
  }
  return map;
}
