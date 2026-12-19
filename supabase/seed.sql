-- AVEERANEX DIGITAL WHITE COAT
-- Seed Data: Roles, Levels, Itemized GST Pricing, Badges & Representative Deterministic Challenges
-- Strictly synthetic, educational AI literacy data only. Zero runtime LLMs.

BEGIN;

-- 1. Roles (6)
INSERT INTO public.roles (slug, name, description)
VALUES
  ('student', 'Student', 'Individual medical student learner account with private-by-default progression.'),
  ('super_admin', 'Super Admin', 'Full system administration, role management, and security governance.'),
  ('content_admin', 'Content Admin', 'Authors deterministic knowledge-base scenarios, story nodes, and rubrics.'),
  ('medical_reviewer', 'Medical Reviewer', 'Reviews academic accuracy and non-clinical safety framing before publishing.'),
  ('finance_admin', 'Finance Admin', 'Manages INR level pricing, GST breakdowns, Razorpay orders, and refunds.'),
  ('support_admin', 'Support Admin', 'Resolves student tickets, unlock exceptions, and credential verification inquiries.')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- 2. Levels (5)
INSERT INTO public.levels (
  level_number,
  slug,
  code,
  title,
  badge_name,
  room_name,
  accent_hex,
  summary,
  learning_outcomes,
  pass_threshold_score,
  max_score,
  requires_safety_pass,
  is_published
)
VALUES
  (
    1,
    'level-1-ai-aware',
    'L1',
    'AI Aware',
    'AI Aware Crest',
    'AI Discovery Lab',
    '#2563EB',
    'Understand how probabilistic language and diagnostic support models work, why hallucinations happen, and where human judgment begins.',
    '[
      "Distinguish deterministic medical rules from probabilistic AI outputs",
      "Spot fabricated citations, normal-range errors, and overconfident hallucinations",
      "Recognize AI limitations in simulated student education workflows"
    ]'::jsonb,
    80,
    100,
    true,
    true
  ),
  (
    2,
    'level-2-ai-communicator',
    'L2',
    'AI Communicator',
    'AI Communicator Crest',
    'AI Communication Studio',
    '#0D9488',
    'Master structured prompting, context framing, ambiguity elimination, and clear patient-friendly translation of simulated outputs.',
    '[
      "Construct structured multi-constraint educational prompts without leaking identifiers",
      "Convert dense academic summaries into clear, empathetic patient-communication drafts",
      "Identify ambiguous inputs that cause unsafe or misleading model assumptions"
    ]'::jsonb,
    80,
    100,
    true,
    true
  ),
  (
    3,
    'level-3-ai-verifier',
    'L3',
    'AI Verifier',
    'AI Verifier Crest',
    'Evidence Investigation Centre',
    '#7C3AED',
    'Cross-examine claims side-by-side against supplied peer-reviewed excerpts, guidelines, and reference data before trusting any output.',
    '[
      "Audit AI-generated summaries against primary source excerpts line by line",
      "Flag subtle unit errors, fabricated DOIs, and outdated reference assertions",
      "Apply structured verification checklists across simulated study briefs"
    ]'::jsonb,
    80,
    100,
    true,
    true
  ),
  (
    4,
    'level-4-ai-guardian',
    'L4',
    'AI Guardian',
    'AI Guardian Crest',
    'Digital Trust Vault',
    '#D97706',
    'Protect privacy, redact synthetic identifiers, verify tool permissions, and enforce responsible data-handling governance.',
    '[
      "Detect and redact synthetic PII and protected identifiers prior to AI input",
      "Verify data-transfer permissions and least-privilege tool authorizations",
      "Prevent shadow-AI usage risks in simulated academic environments"
    ]'::jsonb,
    80,
    100,
    true,
    true
  ),
  (
    5,
    'level-5-responsible-ai-integrator',
    'L5',
    'Responsible AI Integrator',
    'Responsible AI Integrator Crest',
    'Future Digital Hospital 2030',
    '#BE123C',
    'Orchestrate multi-stage digital workflows combining communication, evidence verification, privacy gating, and human-in-the-loop escalation.',
    '[
      "Coordinate end-to-end digital literacy workflows across simulated hospital wings",
      "Trigger mandatory human-oversight escalation when confidence or safety thresholds fail",
      "Demonstrate holistic preparedness for the digital healthcare world of 2030"
    ]'::jsonb,
    80,
    100,
    true,
    true
  )
ON CONFLICT (level_number) DO UPDATE SET
  slug = EXCLUDED.slug,
  code = EXCLUDED.code,
  title = EXCLUDED.title,
  badge_name = EXCLUDED.badge_name,
  room_name = EXCLUDED.room_name,
  accent_hex = EXCLUDED.accent_hex,
  summary = EXCLUDED.summary,
  learning_outcomes = EXCLUDED.learning_outcomes,
  pass_threshold_score = EXCLUDED.pass_threshold_score,
  max_score = EXCLUDED.max_score,
  requires_safety_pass = EXCLUDED.requires_safety_pass,
  is_published = EXCLUDED.is_published;

-- 3. Level Prices (5 active pay-per-level INR SKUs + 1 admin-disabled bundle)
INSERT INTO public.level_prices (
  level_id,
  sku,
  currency,
  base_amount_paise,
  gst_rate_bps,
  gst_amount_paise,
  total_amount_paise,
  is_bundle,
  is_active
)
VALUES
  ((SELECT id FROM public.levels WHERE code = 'L1'), 'DWC_LEVEL_1', 'INR', 1017, 1800, 183, 1200, false, true),
  ((SELECT id FROM public.levels WHERE code = 'L2'), 'DWC_LEVEL_2', 'INR', 5169, 1800, 931, 6100, false, true),
  ((SELECT id FROM public.levels WHERE code = 'L3'), 'DWC_LEVEL_3', 'INR', 10424, 1800, 1876, 12300, false, true),
  ((SELECT id FROM public.levels WHERE code = 'L4'), 'DWC_LEVEL_4', 'INR', 31441, 1800, 5659, 37100, false, true),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 'DWC_LEVEL_5', 'INR', 83898, 1800, 15102, 99000, false, true),
  (NULL, 'BUNDLE_ALL_5', 'INR', 99900, 1800, 17982, 117882, true, false),
  (NULL, 'DWC_PACKAGE_ALL_5', 'INR', 131780, 1800, 23720, 155500, true, true)
ON CONFLICT (sku) DO UPDATE SET
  level_id = EXCLUDED.level_id,
  currency = EXCLUDED.currency,
  base_amount_paise = EXCLUDED.base_amount_paise,
  gst_rate_bps = EXCLUDED.gst_rate_bps,
  gst_amount_paise = EXCLUDED.gst_amount_paise,
  total_amount_paise = EXCLUDED.total_amount_paise,
  is_bundle = EXCLUDED.is_bundle,
  is_active = EXCLUDED.is_active;

-- 4. Badges (5 Level Badges + 1 Capstone Crest)
INSERT INTO public.badges (
  level_id,
  code,
  title,
  subtitle,
  badge_type,
  accent_hex,
  emblem_key,
  assessed_outcomes,
  non_clinical_disclaimer
)
VALUES
  (
    (SELECT id FROM public.levels WHERE code = 'L1'),
    'BADGE_L1',
    'AI Aware',
    'AVEERANEX AI-Ready Medico 2030 — Level 1',
    'level_badge',
    '#2563EB',
    'digital_eye_neural_node',
    '["AI Mechanics & Uncertainty", "Hallucination Detection", "Educational Boundary Awareness"]'::jsonb,
    'This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.'
  ),
  (
    (SELECT id FROM public.levels WHERE code = 'L2'),
    'BADGE_L2',
    'AI Communicator',
    'AVEERANEX AI-Ready Medico 2030 — Level 2',
    'level_badge',
    '#0D9488',
    'interlocking_dialogue_waves',
    '["Structured Prompt Architecture", "Ambiguity Elimination", "Clear Simulated Communication"]'::jsonb,
    'This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.'
  ),
  (
    (SELECT id FROM public.levels WHERE code = 'L3'),
    'BADGE_L3',
    'AI Verifier',
    'AVEERANEX AI-Ready Medico 2030 — Level 3',
    'level_badge',
    '#7C3AED',
    'optical_lens_reticle',
    '["Primary Source Cross-Checking", "Citation & Reference Auditing", "Claim Verification"]'::jsonb,
    'This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.'
  ),
  (
    (SELECT id FROM public.levels WHERE code = 'L4'),
    'BADGE_L4',
    'AI Guardian',
    'AVEERANEX AI-Ready Medico 2030 — Level 4',
    'level_badge',
    '#D97706',
    'hexagonal_privacy_shield',
    '["Synthetic PII Redaction", "Tool Permission Verification", "Responsible Governance"]'::jsonb,
    'This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.'
  ),
  (
    (SELECT id FROM public.levels WHERE code = 'L5'),
    'BADGE_L5',
    'Responsible AI Integrator',
    'AVEERANEX AI-Ready Medico 2030 — Level 5',
    'level_badge',
    '#BE123C',
    'five_point_clinical_tech_star',
    '["Multi-Stage Workflow Governance", "Human-Oversight Escalation", "2030 Digital Readiness"]'::jsonb,
    'This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.'
  ),
  (
    NULL,
    'DIGITAL_WHITE_COAT',
    'AVEERANEX AI-Ready Medico 2030',
    'Doctors in the Age of AI - AI Awareness and Future Readiness',
    'digital_white_coat',
    '#7A1C24',
    'white_coat_orbital_crest',
    '["L1 AI Aware", "L2 AI Communicator", "L3 AI Verifier", "L4 AI Guardian", "L5 Responsible AI Integrator"]'::jsonb,
    'This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.'
  )
ON CONFLICT (code) DO UPDATE SET
  level_id = EXCLUDED.level_id,
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  badge_type = EXCLUDED.badge_type,
  accent_hex = EXCLUDED.accent_hex,
  emblem_key = EXCLUDED.emblem_key,
  assessed_outcomes = EXCLUDED.assessed_outcomes,
  non_clinical_disclaimer = EXCLUDED.non_clinical_disclaimer;

-- 5. Representative Scaffold Challenges (1 per Level across all 5 interaction types)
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
  ((SELECT id FROM public.levels WHERE code = 'L1'), 1, 'l1-hallucination-spotter', 'L1-S01', 'NODE_INSPECT', true, 10),
  ((SELECT id FROM public.levels WHERE code = 'L2'), 1, 'l2-structured-prompt-assembly', 'L2-S01', 'PROMPT_BUILDER', true, 10),
  ((SELECT id FROM public.levels WHERE code = 'L3'), 1, 'l3-citation-evidence-audit', 'L3-S01', 'EVIDENCE_MATCH', true, 10),
  ((SELECT id FROM public.levels WHERE code = 'L4'), 1, 'l4-synthetic-pii-redaction-gate', 'L4-S01', 'PRIVACY_GATE', true, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 1, 'l5-escalation-bridge-triage', 'L5-S01', 'TRIAGE_ROUTER', true, 10)
ON CONFLICT (slug) DO UPDATE SET
  station_code = EXCLUDED.station_code,
  interaction_type = EXCLUDED.interaction_type,
  is_mandatory_safety = EXCLUDED.is_mandatory_safety;

-- Published versions for representative scaffold challenges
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
    (SELECT id FROM public.challenges WHERE slug = 'l1-hallucination-spotter'),
    1,
    'published',
    'Inspect the Simulated Lab Summary Terminal',
    'A simulated study assistant summarized a synthetic physiology report with confident formatting. Inspect the terminal hotspots and flag any fabricated reference values or unverified claims.',
    '["Welcome to the AI Discovery Lab! I am AIVA, your deterministic co-intern.", "Let us inspect Station L1-S01 together. Never trust fluent formatting without verifying values."]'::jsonb,
    '{"hotspots": [{"id": "hs_1", "label": "Reference Range Claim"}, {"id": "hs_2", "label": "Model Confidence Banner"}, {"id": "hs_3", "label": "Citation Metadata"}]}'::jsonb,
    'Detect confident hallucination artifacts in simulated educational summaries.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE slug = 'l2-structured-prompt-assembly'),
    1,
    'published',
    'Assemble a Context-Safe Study Prompt',
    'Order the modular prompt blocks so a simulated communication helper produces an understandable educational explanation without relying on ambiguous shorthand.',
    '["Step into the AI Communication Studio.", "Order the role, constraints, audience level, and verification check before executing the simulated draft."]'::jsonb,
    '{"blocks": ["Audience: First-year medical learner", "Constraint: Use plain language and list assumptions", "Exclude: Any personal identifiers", "Verification: Flag missing context"]}'::jsonb,
    'Structure deterministic prompt components to prevent ambiguity.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE slug = 'l3-citation-evidence-audit'),
    1,
    'published',
    'Cross-Check Simulated Guideline Excerpts',
    'Compare three highlighted statements from a simulated briefing against the reference excerpt side-by-side and classify each claim.',
    '["In the Evidence Investigation Centre, every claim must match a verified source excerpt.", "Compare each statement carefully against the supplied study text."]'::jsonb,
    '{"claims_count": 3, "source_title": "Simulated Academic Reference Excerpt #104"}'::jsonb,
    'Identify unsupported extrapolations and unit mismatches against reference text.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE slug = 'l4-synthetic-pii-redaction-gate'),
    1,
    'published',
    'Clear the Digital Trust Vault Redaction Gate',
    'Before transmitting a synthetic case study into an external educational tool, redact every synthetic personal identifier and confirm least-privilege authorization.',
    '["Attention in the Digital Trust Vault!", "Redact every synthetic identifier and check the tool authorization scope before simulation export."]'::jsonb,
    '{"fields": ["Synthetic Name", "Synthetic ID", "Age Group", "De-identified Topic"]}'::jsonb,
    'Enforce privacy-first redaction and tool scope checks.',
    timezone('utc', now())
  ),
  (
    (SELECT id FROM public.challenges WHERE slug = 'l5-escalation-bridge-triage'),
    1,
    'published',
    'Route the 2030 Command Bridge Workflow',
    'Navigate a multi-wing simulated hospital workflow where conflicting automated flags require deterministic escalation to human faculty oversight.',
    '["Welcome to the Future Digital Hospital 2030 Command Bridge.", "Choose the safest workflow path and escalate immediately when automated signals conflict."]'::jsonb,
    '{"wings": ["Reception", "Evidence Console", "Human-Oversight Escalation Bay"]}'::jsonb,
    'Demonstrate human-in-the-loop escalation in integrated digital workflows.',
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

-- Link challenges.active_version_id to published version 1
UPDATE public.challenges c
SET active_version_id = cv.id
FROM public.challenge_versions cv
WHERE cv.challenge_id = c.id
  AND cv.version_number = 1
  AND cv.status = 'published';

-- Representative story_nodes (entry + terminal per scaffold challenge)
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
  'neutral',
  'AIVA',
  'Station briefing ready. Review the scenario carefully using deterministic verification rules.',
  '{"step": 1}'::jsonb
FROM public.challenge_versions cv
ON CONFLICT (challenge_version_id, node_key) DO NOTHING;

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
  'complete',
  'terminal',
  'celebrating',
  'AIVA',
  'Verification step logged! Deterministic check complete.',
  '{"step": 2}'::jsonb
FROM public.challenge_versions cv
ON CONFLICT (challenge_version_id, node_key) DO NOTHING;

-- Representative story_edges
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
  'PASS_CHECK',
  'Complete station verification',
  false
FROM public.challenge_versions cv
JOIN public.story_nodes n_from ON n_from.challenge_version_id = cv.id AND n_from.node_key = 'entry'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = cv.id AND n_to.node_key = 'complete'
WHERE NOT EXISTS (
  SELECT 1 FROM public.story_edges se
  WHERE se.challenge_version_id = cv.id AND se.condition_key = 'PASS_CHECK'
);

-- Representative answer_rubrics (protected by strict RLS)
INSERT INTO public.answer_rubrics (
  challenge_version_id,
  interaction_type,
  rubric_config,
  max_points,
  explanation_text
)
SELECT
  cv.id,
  c.interaction_type,
  jsonb_build_object('scaffold', true, 'station_code', c.station_code),
  10,
  'Server-side deterministic rubric scaffold; full 50-challenge KB loaded in Phase 2.'
FROM public.challenges c
JOIN public.challenge_versions cv ON cv.challenge_id = c.id AND cv.version_number = 1
ON CONFLICT (challenge_version_id) DO NOTHING;

COMMIT;
