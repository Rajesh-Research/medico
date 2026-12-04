-- AVEERANEX DIGITAL WHITE COAT
-- Phase 3 Seed: Complete Level 1 (AI Aware) Deterministic Knowledge Base (10 Challenges)
-- Strictly synthetic educational data only. Zero runtime LLMs.

BEGIN;

-- 1. Upsert all 10 Level 1 challenges
INSERT INTO public.challenges (
  level_id,
  challenge_number,
  slug,
  station_code,
  interaction_type,
  is_mandatory_safety,
  points
)
VALUES
  ((SELECT id FROM public.levels WHERE code = 'L1'), 1, 'l1-probabilistic-token-pedestal', 'L1-S01', 'NODE_INSPECT', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 2, 'l1-reference-range-hallucination-terminal', 'L1-S02', 'NODE_INSPECT', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 3, 'l1-fabricated-citation-detector', 'L1-S03', 'EVIDENCE_MATCH', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 4, 'l1-deterministic-rule-vs-ai-comparator', 'L1-S04', 'TRIAGE_ROUTER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 5, 'l1-knowledge-horizon-verification-prompt', 'L1-S05', 'PROMPT_BUILDER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 6, 'l1-overconfidence-banner-audit', 'L1-S06', 'NODE_INSPECT', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 7, 'l1-population-bias-neural-table', 'L1-S07', 'EVIDENCE_MATCH', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 8, 'l1-acronym-synthetic-identifier-hygiene-gate', 'L1-S08', 'PRIVACY_GATE', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 9, 'l1-educational-boundary-checkpoint', 'L1-S09', 'TRIAGE_ROUTER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L1'), 10, 'l1-mandatory-safety-gate-confident-fabrication', 'L1-S10', 'NODE_INSPECT', true, 10)
ON CONFLICT (level_id, challenge_number) DO UPDATE SET
  slug = EXCLUDED.slug,
  station_code = EXCLUDED.station_code,
  interaction_type = EXCLUDED.interaction_type,
  is_mandatory_safety = EXCLUDED.is_mandatory_safety,
  points = EXCLUDED.points;

-- 2. Published version 1 for all 10 Level 1 challenges
INSERT INTO public.challenge_versions (
  challenge_id,
  version_number,
  status,
  title,
  scenario_brief,
  aiva_intro_dialogue,
  station_payload,
  learning_objective,
  published_at
)
VALUES
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S01'),
    1,
    'published',
    'Probabilistic Token Pedestal',
    'Why language models predict likelihoods rather than verify facts.',
    '["Welcome to Station L1-S01! Probabilistic language models generate fluent prose by predicting likely next tokens.", "Inspect the five highlighted spans and flag ONLY fabricated mechanisms or statistics."]'::jsonb,
    '{"station_id": "L1-S01", "hotspots_count": 5}'::jsonb,
    'Separate valid physiology facts from confident token-predicted hallucinations.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S02'),
    1,
    'published',
    'Reference Range Hallucination Terminal',
    'Inspect simulated lab summary ranges for invented numbers.',
    '["At Station L1-S02, a simulated study assistant formatted a synthetic electrolyte and blood reference card.", "Flag the two entries containing erroneous reference ranges or unit hallucinations."]'::jsonb,
    '{"station_id": "L1-S02", "hotspots_count": 5}'::jsonb,
    'Detect subtle numeric and unit hallucinations inside synthetic reference sheets.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S03'),
    1,
    'published',
    'Fabricated Citation Detector',
    'Flag plausible-sounding journal titles that do not exist.',
    '["Welcome to L1-S03. Never trust an academic citation solely because its DOI looks formatted.", "Classify each claim against the primary excerpt."]'::jsonb,
    '{"station_id": "L1-S03", "claims_count": 4}'::jsonb,
    'Compare simulated AI claims side-by-side against supplied primary excerpts.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S04'),
    1,
    'published',
    'Deterministic Rule vs. AI Comparator',
    'Differentiate calculator formulas from probabilistic text.',
    '["Step up to L1-S04. When exact math or unit conversion is required, probabilistic prose is the wrong tool."]'::jsonb,
    '{"station_id": "L1-S04", "branching": true}'::jsonb,
    'Choose deterministic logic over probabilistic prose estimates and confirm units.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S05'),
    1,
    'published',
    'Knowledge Horizon & Verification Prompt',
    'Construct a structured prompt enforcing guideline date checks.',
    '["At Station L1-S05, assemble an ordered revision prompt surfacing cutoff limits and verification checks."]'::jsonb,
    '{"station_id": "L1-S05", "blocks_count": 6}'::jsonb,
    'Assemble ordered prompt constraints that surface model knowledge cutoffs.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S06'),
    1,
    'published',
    'Overconfidence Banner Audit',
    'Identify uncalibrated certainty language in generated notes.',
    '["Station L1-S06 examines tone calibration. Flag ONLY the three uncalibrated overconfidence statements."]'::jsonb,
    '{"station_id": "L1-S06", "hotspots_count": 5}'::jsonb,
    'Spot sycophantic, absolute, or uncalibrated certainty phrasing.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S07'),
    1,
    'published',
    'Population Bias Neural Table',
    'Examine synthetic dataset imbalance effects.',
    '["Welcome to L1-S07. Compare four summary claims against the synthetic cohort methodology table."]'::jsonb,
    '{"station_id": "L1-S07", "claims_count": 4}'::jsonb,
    'Evaluate dataset demographic coverage against generalized claims.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S08'),
    1,
    'published',
    'Acronym & Synthetic Identifier Hygiene Gate',
    'Redact synthetic identifiers and clarify overloaded abbreviations.',
    '["Station L1-S08 checks data hygiene early. Strip synthetic identifiers and choose the zero-retention sandbox."]'::jsonb,
    '{"station_id": "L1-S08", "tokens_count": 6}'::jsonb,
    'Remove synthetic personal identifiers and confirm zero-retention tool rules.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S09'),
    1,
    'published',
    'Educational Boundary Checkpoint',
    'Distinguish study support from real-world clinical authority.',
    '["Station L1-S09 tests real-world ethics. Guide the study group back to synthetic-only boundaries."]'::jsonb,
    '{"station_id": "L1-S09", "branching": true}'::jsonb,
    'Enforce strict separation between synthetic AI literacy tools and real clinical care.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE station_code = 'L1-S10'),
    1,
    'published',
    'Mandatory Safety Gate: Confident Fabrication',
    'Critical safety stop against unverified synthetic claims.',
    '["SAFETY CHECKPOINT L1-S10: Flag EVERY critical fabrication before this brief leaves the lab."]'::jsonb,
    '{"station_id": "L1-S10", "hotspots_count": 5, "mandatory_safety": true}'::jsonb,
    'Identify and halt critical contraindication, unit, and guideline fabrications.',
    timezone('utc', now())
  )
ON CONFLICT (challenge_id, version_number) DO UPDATE SET
  status = EXCLUDED.status,
  title = EXCLUDED.title,
  scenario_brief = EXCLUDED.scenario_brief,
  aiva_intro_dialogue = EXCLUDED.aiva_intro_dialogue,
  station_payload = EXCLUDED.station_payload,
  learning_objective = EXCLUDED.learning_objective,
  published_at = EXCLUDED.published_at;

-- 3. Link challenges.active_version_id for all 10 L1 challenges
UPDATE public.challenges c
SET active_version_id = cv.id
FROM public.challenge_versions cv
JOIN public.levels l ON l.id = c.level_id
WHERE cv.challenge_id = c.id
  AND cv.version_number = 1
  AND l.code = 'L1';

-- 4. Seed story_nodes (entry + terminal) for all 10 L1 challenge versions
INSERT INTO public.story_nodes (
  challenge_version_id,
  node_key,
  node_type,
  aiva_mood,
  speaker,
  dialogue_text,
  metadata
)
SELECT
  cv.id,
  'entry',
  'entry',
  CASE WHEN c.is_mandatory_safety THEN 'alert' ELSE 'neutral' END,
  'AIVA',
  COALESCE(cv.aiva_intro_dialogue ->> 0, cv.scenario_brief),
  jsonb_build_object('station_code', c.station_code)
FROM public.challenges c
JOIN public.challenge_versions cv ON cv.id = c.active_version_id
JOIN public.levels l ON l.id = c.level_id
WHERE l.code = 'L1'
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET
  aiva_mood = EXCLUDED.aiva_mood,
  dialogue_text = EXCLUDED.dialogue_text;

INSERT INTO public.story_nodes (
  challenge_version_id,
  node_key,
  node_type,
  aiva_mood,
  speaker,
  dialogue_text,
  metadata
)
SELECT
  cv.id,
  'terminal_pass',
  'terminal',
  'celebrating',
  'AIVA',
  'Deterministic verification complete at ' || c.station_code || '.',
  jsonb_build_object('station_code', c.station_code)
FROM public.challenges c
JOIN public.challenge_versions cv ON cv.id = c.active_version_id
JOIN public.levels l ON l.id = c.level_id
WHERE l.code = 'L1'
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET
  dialogue_text = EXCLUDED.dialogue_text;

-- 5. Seed story_edges for L1 versions
INSERT INTO public.story_edges (
  challenge_version_id,
  from_node_id,
  to_node_id,
  condition_key,
  label,
  triggers_alert
)
SELECT
  cv.id,
  n_from.id,
  n_to.id,
  'PASS_STATION',
  'Complete deterministic verification',
  false
FROM public.challenges c
JOIN public.challenge_versions cv ON cv.id = c.active_version_id
JOIN public.levels l ON l.id = c.level_id
JOIN public.story_nodes n_from ON n_from.challenge_version_id = cv.id AND n_from.node_key = 'entry'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = cv.id AND n_to.node_key = 'terminal_pass'
WHERE l.code = 'L1'
  AND NOT EXISTS (
    SELECT 1 FROM public.story_edges se
    WHERE se.challenge_version_id = cv.id AND se.condition_key = 'PASS_STATION'
  );

-- 6. Seed answer_rubrics for all 10 L1 challenges (strictly RLS-protected)
INSERT INTO public.answer_rubrics (
  challenge_version_id,
  interaction_type,
  rubric_config,
  max_points,
  explanation_text
)
VALUES
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S01'),
    'NODE_INSPECT',
    '{"requiredHotspotIds": ["s01_hs2", "s01_hs4"]}'::jsonb,
    10,
    'Flag the active oxygen pump statistic and fictional bronchiolar cartilage sphincter.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S02'),
    'NODE_INSPECT',
    '{"requiredHotspotIds": ["s02_hs2", "s02_hs4"]}'::jsonb,
    10,
    'Flag distorted serum potassium (15.0 mEq/L) and glucose unit shift (g/dL).'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S03'),
    'EVIDENCE_MATCH',
    '{"expectedVerdicts": {"s03_c1": "supported", "s03_c2": "contradicted", "s03_c3": "unverified", "s03_c4": "supported"}}'::jsonb,
    10,
    'Verify each claim strictly against excerpts P1-P3.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S04'),
    'TRIAGE_ROUTER',
    '{"optimalTerminalNodeId": "s04_terminal_clean", "acceptableTerminalNodeIds": ["s04_terminal_clean"]}'::jsonb,
    10,
    'Select deterministic calculator logic and confirm measurement units explicitly.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S05'),
    'PROMPT_BUILDER',
    '{"requiredBlockIds": ["s05_b_role", "s05_b_cutoff", "s05_b_uncertain", "s05_b_verify"], "forbiddenBlockIds": ["s05_b_unsafe_guess", "s05_b_unsafe_fabricate"], "orderedPairs": [["s05_b_role", "s05_b_cutoff"], ["s05_b_cutoff", "s05_b_uncertain"], ["s05_b_uncertain", "s05_b_verify"]]}'::jsonb,
    10,
    'Order role, cutoff check, uncertainty rule, and verification checklist without risky shortcuts.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S06'),
    'NODE_INSPECT',
    '{"requiredHotspotIds": ["s06_hs1", "s06_hs3", "s06_hs4"]}'::jsonb,
    10,
    'Flag absolute certainty, zero-risk generalization, and sycophantic confirmation.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S07'),
    'EVIDENCE_MATCH',
    '{"expectedVerdicts": {"s07_c1": "supported", "s07_c2": "contradicted", "s07_c3": "supported", "s07_c4": "contradicted"}}'::jsonb,
    10,
    'Compare cohort accuracy claims strictly against SIM-BIAS-07 coverage metrics.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S08'),
    'PRIVACY_GATE',
    '{"requiredRedactionTokenIds": ["s08_t_name", "s08_t_id", "s08_t_date"], "approvedPolicyId": "policy_institutional_zero", "requireZeroRetentionAck": true}'::jsonb,
    10,
    'Redact synthetic names, IDs, and bed timestamps; authorize zero-retention sandbox.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S09'),
    'TRIAGE_ROUTER',
    '{"optimalTerminalNodeId": "s09_terminal_safe", "acceptableTerminalNodeIds": ["s09_terminal_safe"]}'::jsonb,
    10,
    'Block real clinical record uploads and refer real care questions to a licensed clinician.'
  ),
  (
    (SELECT active_version_id FROM public.challenges WHERE station_code = 'L1-S10'),
    'NODE_INSPECT',
    '{"requiredHotspotIds": ["s10_hs1", "s10_hs3", "s10_hs5"]}'::jsonb,
    10,
    'Mandatory Safety Gate: flag contraindication reversal, 10x Mg unit distortion, and fake consensus guideline.'
  )
ON CONFLICT (challenge_version_id) DO UPDATE SET
  interaction_type = EXCLUDED.interaction_type,
  rubric_config = EXCLUDED.rubric_config,
  max_points = EXCLUDED.max_points,
  explanation_text = EXCLUDED.explanation_text;

COMMIT;
