import fs from "node:fs";
import path from "node:path";
import type { LevelRoomId } from "../../src/data/hospital-layout";
import { CHALLENGES_BY_LEVEL } from "../../src/data/kb/registry";
import type { ServerChallengeDefinition } from "../../src/data/kb/types";

function sqlText(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlJson(value: unknown): string {
  return `${sqlText(JSON.stringify(value))}::jsonb`;
}

function buildLevelSeedSql(
  levelCode: LevelRoomId,
  levelTitle: string,
  challenges: ServerChallengeDefinition[]
): string {
  const lines: string[] = [];
  lines.push(`-- AVEERANEX DIGITAL WHITE COAT`);
  lines.push(
    `-- Phase 4 Seed: Complete ${levelCode} (${levelTitle}) Deterministic Knowledge Base (10 Challenges)`
  );
  lines.push(`-- Strictly synthetic educational data only. Zero runtime LLMs.`);
  lines.push(``);
  lines.push(`BEGIN;`);
  lines.push(``);

  // 1. Challenges
  lines.push(`-- 1. Upsert all 10 ${levelCode} challenges`);
  lines.push(`INSERT INTO public.challenges (`);
  lines.push(`  level_id,`);
  lines.push(`  challenge_number,`);
  lines.push(`  slug,`);
  lines.push(`  station_code,`);
  lines.push(`  interaction_type,`);
  lines.push(`  is_mandatory_safety,`);
  lines.push(`  points`);
  lines.push(`)`);
  lines.push(`VALUES`);

  challenges.forEach((c, idx) => {
    const comma = idx < challenges.length - 1 ? "," : "";
    lines.push(
      `  ((SELECT id FROM public.levels WHERE code = ${sqlText(levelCode)}), ${c.challengeNumber}, ${sqlText(c.slug)}, ${sqlText(c.stationId)}, ${sqlText(c.interactionType)}, ${c.isMandatorySafety}, ${c.points})${comma}`
    );
  });

  lines.push(`ON CONFLICT (level_id, challenge_number) DO UPDATE SET`);
  lines.push(`  slug = EXCLUDED.slug,`);
  lines.push(`  station_code = EXCLUDED.station_code,`);
  lines.push(`  interaction_type = EXCLUDED.interaction_type,`);
  lines.push(`  is_mandatory_safety = EXCLUDED.is_mandatory_safety,`);
  lines.push(`  points = EXCLUDED.points;`);
  lines.push(``);

  // 2. Published challenge_versions
  lines.push(`-- 2. Upsert published version 1 for all 10 ${levelCode} challenges`);
  lines.push(`INSERT INTO public.challenge_versions (`);
  lines.push(`  challenge_id,`);
  lines.push(`  version_number,`);
  lines.push(`  status,`);
  lines.push(`  title,`);
  lines.push(`  scenario_brief,`);
  lines.push(`  aiva_intro_dialogue,`);
  lines.push(`  station_payload,`);
  lines.push(`  learning_objective,`);
  lines.push(`  published_at`);
  lines.push(`)`);
  lines.push(`VALUES`);

  challenges.forEach((c, idx) => {
    const comma = idx < challenges.length - 1 ? "," : "";
    const payloadObj = c.storyConsequence
      ? { payload: c.payload, storyConsequence: c.storyConsequence }
      : c.payload;
    lines.push(
      `  ((SELECT id FROM public.challenges WHERE station_code = ${sqlText(c.stationId)}), 1, 'published', ${sqlText(c.title)}, ${sqlText(c.subtitle)}, ${sqlJson(c.aivaIntroDialogue)}, ${sqlJson(payloadObj)}, ${sqlText(c.learningObjective)}, timezone('utc', now()))${comma}`
    );
  });

  lines.push(`ON CONFLICT (challenge_id, version_number) DO UPDATE SET`);
  lines.push(`  status = EXCLUDED.status,`);
  lines.push(`  title = EXCLUDED.title,`);
  lines.push(`  scenario_brief = EXCLUDED.scenario_brief,`);
  lines.push(`  aiva_intro_dialogue = EXCLUDED.aiva_intro_dialogue,`);
  lines.push(`  station_payload = EXCLUDED.station_payload,`);
  lines.push(`  learning_objective = EXCLUDED.learning_objective,`);
  lines.push(`  published_at = EXCLUDED.published_at;`);
  lines.push(``);

  // 3. Link active_version_id
  lines.push(`-- 3. Link challenges.active_version_id for ${levelCode}`);
  lines.push(`UPDATE public.challenges c`);
  lines.push(`SET active_version_id = cv.id`);
  lines.push(`FROM public.challenge_versions cv`);
  lines.push(`JOIN public.levels l ON l.id = c.level_id`);
  lines.push(`WHERE cv.challenge_id = c.id`);
  lines.push(`  AND cv.version_number = 1`);
  lines.push(`  AND l.code = ${sqlText(levelCode)};`);
  lines.push(``);

  // 4. Story nodes & edges (real multi-node branching graphs for TRIAGE_ROUTER; entry + terminal for others)
  lines.push(`-- 4. Seed story_nodes & story_edges for ${levelCode}`);
  for (const c of challenges) {
    if (c.storyGraph) {
      const nodes = Object.values(c.storyGraph.nodes);
      for (const node of nodes) {
        lines.push(
          `INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)`
        );
        lines.push(
          `VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = ${sqlText(c.stationId)}), ${sqlText(node.id)}, ${sqlText(node.nodeType)}, ${sqlText(node.aivaMood)}, ${sqlText(node.speaker)}, ${sqlText(node.dialogueText)}, ${sqlJson({ promptQuestion: node.promptQuestion, stationCode: c.stationId })})`
        );
        lines.push(
          `ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;`
        );
      }

      for (const edge of c.storyGraph.edges) {
        lines.push(
          `INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)`
        );
        lines.push(`SELECT cv_id, n_from.id, n_to.id, ${sqlText(edge.edgeId)}, ${sqlText(edge.label)}, ${edge.triggersAlert}`);
        lines.push(
          `FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = ${sqlText(c.stationId)}) sub`
        );
        lines.push(
          `JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = ${sqlText(edge.fromNodeId)}`
        );
        lines.push(
          `JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = ${sqlText(edge.toNodeId)}`
        );
        lines.push(
          `WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = ${sqlText(edge.edgeId)});`
        );
      }
    } else {
      lines.push(
        `INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)`
      );
      lines.push(
        `VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = ${sqlText(c.stationId)}), 'entry', 'entry', ${c.isMandatorySafety ? "'alert'" : "'neutral'"}, 'AIVA', ${sqlText(c.aivaIntroDialogue[0] ?? c.subtitle)}, ${sqlJson({ stationCode: c.stationId })})`
      );
      lines.push(
        `ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;`
      );
      lines.push(
        `INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)`
      );
      lines.push(
        `VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = ${sqlText(c.stationId)}), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', ${sqlText(c.postSubmissionSummary)}, ${sqlJson({ stationCode: c.stationId })})`
      );
      lines.push(
        `ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;`
      );
    }
  }
  lines.push(``);

  // 5. Answer Rubrics
  lines.push(`-- 5. Seed answer_rubrics for all 10 ${levelCode} challenges (RLS protected)`);
  lines.push(`INSERT INTO public.answer_rubrics (`);
  lines.push(`  challenge_version_id,`);
  lines.push(`  interaction_type,`);
  lines.push(`  rubric_config,`);
  lines.push(`  max_points,`);
  lines.push(`  explanation_text`);
  lines.push(`)`);
  lines.push(`VALUES`);

  challenges.forEach((c, idx) => {
    const comma = idx < challenges.length - 1 ? "," : "";
    lines.push(
      `  ((SELECT active_version_id FROM public.challenges WHERE station_code = ${sqlText(c.stationId)}), ${sqlText(c.interactionType)}, ${sqlJson(c.rubric)}, 10, ${sqlText(c.postSubmissionSummary)})${comma}`
    );
  });

  lines.push(`ON CONFLICT (challenge_version_id) DO UPDATE SET`);
  lines.push(`  interaction_type = EXCLUDED.interaction_type,`);
  lines.push(`  rubric_config = EXCLUDED.rubric_config,`);
  lines.push(`  max_points = EXCLUDED.max_points,`);
  lines.push(`  explanation_text = EXCLUDED.explanation_text;`);
  lines.push(``);
  lines.push(`COMMIT;`);
  lines.push(``);

  return lines.join("\n");
}

const LEVEL_META: Array<{ code: LevelRoomId; title: string; filename: string }> = [
  { code: "L2", title: "AI Communicator", filename: "level_2_kb.sql" },
  { code: "L3", title: "AI Verifier", filename: "level_3_kb.sql" },
  { code: "L4", title: "AI Guardian", filename: "level_4_kb.sql" },
  { code: "L5", title: "Responsible AI Integrator", filename: "level_5_kb.sql" },
];

const seedsDir = path.join(process.cwd(), "supabase", "seeds");
fs.mkdirSync(seedsDir, { recursive: true });

for (const meta of LEVEL_META) {
  const sql = buildLevelSeedSql(
    meta.code,
    meta.title,
    CHALLENGES_BY_LEVEL[meta.code]
  );
  const outPath = path.join(seedsDir, meta.filename);
  fs.writeFileSync(outPath, sql, "utf8");
  console.log(`Generated ${outPath} (${CHALLENGES_BY_LEVEL[meta.code].length} challenges)`);
}
