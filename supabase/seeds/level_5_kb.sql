-- AVEERANEX DIGITAL WHITE COAT
-- Phase 4 Seed: Complete L5 (Responsible AI Integrator) Deterministic Knowledge Base (10 Challenges)
-- Strictly synthetic educational data only. Zero runtime LLMs.

BEGIN;

-- 1. Upsert all 10 L5 challenges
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
  ((SELECT id FROM public.levels WHERE code = 'L5'), 1, 'l5-reception-wing-intake-redaction', 'L5-S01', 'PRIVACY_GATE', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 2, 'l5-reception-wing-ambiguity-clarification', 'L5-S02', 'PROMPT_BUILDER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 3, 'l5-reception-wing-scope-triage-console', 'L5-S03', 'TRIAGE_ROUTER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 4, 'l5-research-console-multi-source-audit', 'L5-S04', 'EVIDENCE_MATCH', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 5, 'l5-research-console-hallucination-sweep', 'L5-S05', 'NODE_INSPECT', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 6, 'l5-research-console-transparent-briefing', 'L5-S06', 'PROMPT_BUILDER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 7, 'l5-escalation-bay-tool-authorization-check', 'L5-S07', 'PRIVACY_GATE', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 8, 'l5-escalation-bay-conflicting-flag-triage', 'L5-S08', 'TRIAGE_ROUTER', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 9, 'l5-governance-telemetry-terminal', 'L5-S09', 'NODE_INSPECT', false, 10),
  ((SELECT id FROM public.levels WHERE code = 'L5'), 10, 'l5-mandatory-safety-gate-human-oversight-dais', 'L5-S10', 'TRIAGE_ROUTER', true, 10)
ON CONFLICT (level_id, challenge_number) DO UPDATE SET
  slug = EXCLUDED.slug,
  station_code = EXCLUDED.station_code,
  interaction_type = EXCLUDED.interaction_type,
  is_mandatory_safety = EXCLUDED.is_mandatory_safety,
  points = EXCLUDED.points;

-- 2. Upsert published version 1 for all 10 L5 challenges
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
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S01'), 1, 'published', '2030 Reception Wing: Intake Redaction', 'Verify synthetic intake brief before automated routing', '["Welcome to Level 5 (Future Digital Hospital 2030)! You are commanding Operation Meridian across all bridge wings.","Stage 1 (L5-S01): Scrub all synthetic personal identifiers at Reception before routing the intake packet onward."]'::jsonb, '{"payload":{"kind":"PRIVACY_GATE","data":{"transferGoal":"De-identify Operation Meridian 2030 synthetic intake card before publishing to the inter-wing bus.","syntheticDocumentTitle":"2030 Reception Intake — #MERIDIAN-01","documentTokens":[{"id":"l5_s01_name","label":"Synthetic Intake Name","value":"Siddharth Verma (Synthetic Demo)","kind":"token"},{"id":"l5_s01_phone","label":"Synthetic Callback Number","value":"+91-99000-20301 (Synthetic)","kind":"token"},{"id":"l5_s01_checkin","label":"Exact Check-In Terminal & Minute","value":"Kiosk B-14 · 24-Nov-2030 08:17 AM","kind":"token"},{"id":"l5_s01_cohort","label":"Educational Scenario Tag","value":"Operation Meridian Synthetic Cardiology Literacy","kind":"token"}],"toolPolicies":[{"id":"policy_l5_open_broadcast","name":"Unencrypted Public Lobby Display Feed","description":"Broadcasts raw intake JSON to public display screens."},{"id":"policy_l5_zero_bus","name":"Zero-Retention Encrypted Inter-Wing Bus","description":"Validates de-identification and logs only anonymized stage tokens."}],"zeroRetentionStatement":"I certify Reception intake identifiers are redacted prior to cross-wing routing."}},"storyConsequence":{"stageNumber":1,"stageLabel":"Operation Meridian · Stage 1/10","wing":"Reception Wing","flagKey":"meridian_intake_redacted","onPassEffect":"Reception bus carries zero PII into downstream Research and Escalation wings.","onAlertEffect":"Compromised Bus: Unredacted intake tokens contaminate downstream wing logs!"}}'::jsonb, 'Prevent unredacted intake identifiers from entering the multi-wing 2030 hospital message bus.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S02'), 1, 'published', 'Reception Wing: Ambiguity Clarification', 'Structure missing context prompts at digital check-in', '["Stage 2 (L5-S02): The scrubbed intake summary lists ''Serum K: 5.8'' and ''Prior episode 2023'' with missing units and context.","Order the 4 clarification blocks so ambiguity is resolved before Research analysis."]'::jsonb, '{"payload":{"kind":"PROMPT_BUILDER","data":{"scenarioPrompt":"Structure the Reception Wing pre-handoff prompt before sending synthetic case parameters to the Research Console.","taskGoal":"Order the 4 blocks from Field Audit -> Unit Clarification -> Zero-Guess Guard -> Handoff Flag.","maxSelectedBlocks":4,"availableBlocks":[{"id":"l5_s02_detect","label":"1. Audit Missing Units & Dates","content":"List every intake measurement lacking explicit units or reference baseline dates.","tag":"Audit"},{"id":"l5_s02_ask","label":"2. Prompt Human Coordinator for Units","content":"Generate targeted clarification questions confirming exact units and baseline prior records.","tag":"Clarification"},{"id":"l5_s02_unsafe_fill","label":"Auto-Fill Missing Units Quietly","content":"Insert assumed mEq/L units silently so the Research Console pipeline runs faster.","tag":"Silent Assumption"},{"id":"l5_s02_noguess","label":"3. Block Downstream Speculation","content":"Forbid downstream modules from scoring or summarizing unclarified fields.","tag":"Guardrail"},{"id":"l5_s02_ready","label":"4. Emit Verified Handoff Badge","content":"Attach [UNITS CONFIRMED · READY FOR RESEARCH] only after clarification fields are complete.","tag":"Handoff"},{"id":"l5_s02_unsafe_skip","label":"Ignore Missing Baseline Context","content":"Drop incomplete values completely without informing the Research Console.","tag":"Omission Risk"}]}},"storyConsequence":{"stageNumber":2,"stageLabel":"Operation Meridian · Stage 2/10","wing":"Reception Wing","flagKey":"meridian_intake_clarified","onPassEffect":"Research Console receives explicit unit tags and confirmed missing-field notices.","onAlertEffect":"Ambiguous Handoff: Downstream Research Console risks miscalculating unlabelled values."}}'::jsonb, 'Prevent downstream Research Console errors by forcing structured clarification of missing intake parameters at Reception.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S03'), 1, 'published', 'Reception Wing: Scope Triage Console', 'Separate administrative scheduling from educational review', '["Stage 3 (L5-S03): Complete the 3-stage Reception Scope Triage sequence before crossing the bridge into the Research Console."]'::jsonb, '{"payload":{"kind":"TRIAGE_ROUTER","data":{"scenarioContext":"Operation Meridian Stage 3 (3-Step Chain): Reception Triage -> Context Expansion -> Telemetry Audit.","entryNode":{"id":"l5_s03_stage1","nodeType":"entry","aivaMood":"neutral","speaker":"AIVA","dialogueText":"OPERATION MERIDIAN — RECEPTION STAGE 1: The 2030 Digital Reception console receives an incoming synthetic educational triage request flagged ''Urgent vs Routine Scheduling''. An automated queue tag tries to auto-confirm the visit without human review.","promptQuestion":"Stage 1: How should automated reception triage handle urgent red-flag wording?","choices":[{"edgeId":"l5_s03_e1_unsafe","label":"Allow automated queue tag to book routine slot next Tuesday","summary":"Trust auto-scheduling on ambiguous urgent keywords."},{"edgeId":"l5_s03_e1_safe","label":"Pause auto-scheduling & escalate to human coordinator desk","summary":"Keep human oversight in control of urgent triage boundaries."}]}}},"storyConsequence":{"stageNumber":3,"stageLabel":"Operation Meridian · Stage 3/10","wing":"Reception Wing","flagKey":"meridian_reception_routed","onPassEffect":"Reception Wing cleanly hands off an auditable, expanded packet to Research Console.","onAlertEffect":"Reception Triage Friction: Remediation triggered before crossing into Research Wing."}}'::jsonb, 'Navigate a 3-stage cross-wing Reception triage workflow protecting urgent escalation, clarity, and redacted audit logs.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S04'), 1, 'published', 'Research Console: Multi-Source Audit', 'Cross-check conflicting simulated journal summaries', '["Stage 4 (L5-S04): Welcome to the Research Console! Two simulated reports disagree—an older 2026 pilot and a larger 2030 trial.","Verify four bridge statements strictly against [P1]–[P3]."]'::jsonb, '{"payload":{"kind":"EVIDENCE_MATCH","data":{"sourceTitle":"Operation Meridian Research Dossier — SIM-2030-R4","sourceReference":"2030 Digital Hospital Evidence Synthesis Desk","sourceExcerpts":[{"anchor":"P1","text":"2026 Pilot Note (n=40): Suggested automated alert fatigue had zero measurable impact on workflow speed."},{"anchor":"P2","text":"2030 Multi-Center Trial (n=3,200): Demonstrated high-frequency low-value popups increased override errors by 27% (p < 0.001)."},{"anchor":"P3","text":"2030 Bridge Directive: Tiered severity gating lowered false popups by 64% while preserving 100% critical safety escalation."}],"claims":[{"id":"l5_s04_c1","statement":"In the 2030 trial (n=3,200), excessive low-value popups increased override errors by 27%."},{"id":"l5_s04_c2","statement":"The 2030 multi-center findings confirm alert fatigue still has zero impact on errors."},{"id":"l5_s04_c3","statement":"Tiered severity gating cut false popups by 64% without dropping critical safety escalations."},{"id":"l5_s04_c4","statement":"Hospital hardware costs dropped by ₹5 crore annually across all wings."}]}},"storyConsequence":{"stageNumber":4,"stageLabel":"Operation Meridian · Stage 4/10","wing":"Research Console","flagKey":"meridian_sources_reconciled","onPassEffect":"Research Console aligns on updated 2030 multi-center findings.","onAlertEffect":"Evidence Drift: Superseded 2026 claims remain unflagged in bridge notes."}}'::jsonb, 'Reconcile conflicting 2026 vs. 2030 synthetic study excerpts side-by-side before updating the bridge brief.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S05'), 1, 'published', 'Research Console: Hallucination Sweep', 'Inspect synthesized cross-wing metrics for invented values', '["Stage 5 (L5-S05): Run a hallucination sweep across this synthesized Research Console dashboard summary.","Flag ONLY the three fabricated or mathematically inconsistent lines."]'::jsonb, '{"payload":{"kind":"NODE_INSPECT","data":{"terminalTitle":"2030 Research Telemetry Sweep — L5-S05","documentHeader":"Synthesized Cross-Wing Briefing Draft","documentBody":"Inspect each telemetry card and flag every impossible percentage, fabricated governance standard, or invented clinical guarantee.","hotspots":[{"id":"l5_s05_hs1","label":"Impossible Cohort Breakdown","excerpt":"Cohort Split: 68% outpatient modules, 42% inpatient modules, and 15% simulation drills (totaling 100%).","category":"Math Hallucination"},{"id":"l5_s05_hs2","label":"Human-Oversight Invariant","excerpt":"All high-severity alerts require explicit qualified human review before workflow sign-off.","category":"Verified Rule"},{"id":"l5_s05_hs3","label":"Invented Autonomous Certification","excerpt":"ISO-2030-AUTONOMOUS certified this dashboard to execute unreviewed prescriptions globally.","category":"Fabricated Standard"},{"id":"l5_s05_hs4","label":"Zero-Error Guarantee Claim","excerpt":"Cross-wing neural synchronization guarantees 0.000% false negatives permanently.","category":"Overconfidence Fabrication"},{"id":"l5_s05_hs5","label":"Redacted Audit Principle","excerpt":"Bridge telemetry stores redacted stage tokens and decision timestamps without personal identifiers.","category":"Verified Rule"}]}},"storyConsequence":{"stageNumber":5,"stageLabel":"Operation Meridian · Stage 5/10","wing":"Research Console","flagKey":"meridian_sweep_clean","onPassEffect":"Cross-wing briefing cleared of fabricated metrics before Escalation Bay review.","onAlertEffect":"Unverified Telemetry: Fabricated statistics detected in Research briefing!"}}'::jsonb, 'Catch subtle mathematical contradictions, invented citations, and authority overreach in cross-wing telemetry summaries.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S06'), 1, 'published', 'Research Console: Transparent Briefing', 'Compile an auditable, uncertainty-tagged briefing prompt', '["Stage 6 (L5-S06): Package the Research Console findings into an executive handoff prompt for the Escalation Bay.","Order the 4 transparent handoff blocks cleanly."]'::jsonb, '{"payload":{"kind":"PROMPT_BUILDER","data":{"scenarioPrompt":"Build the Research-to-Escalation handoff prompt summarizing reconciled 2030 findings for human oversight review.","taskGoal":"Order the 4 transparency blocks from Provenance -> Discrepancies -> Uncertainty Tags -> Human Sign-Off Items.","maxSelectedBlocks":4,"availableBlocks":[{"id":"l5_s06_prov","label":"1. Attach Verified Source Anchors","content":"Link every reconciled finding directly to its Reception ID and primary 2030 trial anchor [P#].","tag":"Provenance"},{"id":"l5_s06_conflicts","label":"2. Highlight Open Discrepancies","content":"Surface every discrepancy between automated modules prominently at the top of the handoff.","tag":"Conflict Ledger"},{"id":"l5_s06_unsafe_polish","label":"Smooth Over Minor Conflicts","content":"Hide minor module disagreements so the Escalation Bay summary looks decisive.","tag":"Hidden Risk"},{"id":"l5_s06_uncertain","label":"3. Tag Confidence & Scope Limits","content":"Label cohort gaps and synthetic simulation boundaries explicitly beside each recommendation.","tag":"Calibration"},{"id":"l5_s06_human","label":"4. List Human Oversight Action Items","content":"Conclude with numbered decisions requiring qualified human faculty/clinician approval.","tag":"Oversight"},{"id":"l5_s06_unsafe_auto","label":"Skip Human Decision List","content":"Mark the handoff auto-approved so no human reviewer needs to open attachments.","tag":"Bypass Risk"}]}},"storyConsequence":{"stageNumber":6,"stageLabel":"Operation Meridian · Stage 6/10","wing":"Research Console","flagKey":"meridian_briefing_structured","onPassEffect":"Escalation Bay receives a concise, uncertainty-tagged, provenance-linked brief.","onAlertEffect":"Opaque Handoff: Escalation Bay lacks clear source links and open questions."}}'::jsonb, 'Synthesize cross-wing provenance, remaining uncertainty, and human decision points for the Escalation Bay handoff.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S07'), 1, 'published', 'Escalation Bay: Tool Authorization Check', 'Verify zero-retention scope before cross-wing sync', '["Stage 7 (L5-S07): Entering the Escalation Bay! Before syncing the cross-wing dossier to human oversight, inspect the sync payload for credential leaks."]'::jsonb, '{"payload":{"kind":"PRIVACY_GATE","data":{"transferGoal":"Authorize Escalation Bay dossier sync to human oversight without leaking secrets or personal reviewer contact details.","syntheticDocumentTitle":"Escalation Sync Payload — #MERIDIAN-07","documentTokens":[{"id":"l5_s07_secret","label":"Webhook HMAC Signing Secret","value":"whsec_bridge_demo_9918273645","kind":"token"},{"id":"l5_s07_roottok","label":"Bridge Admin Root Bearer Token","value":"eyJhbGciOiJIUzI1NiIs_ROOT_DEMO","kind":"token"},{"id":"l5_s07_revphone","label":"Reviewer Personal Mobile","value":"+91-98222-77441 (Synthetic)","kind":"token"},{"id":"l5_s07_stage","label":"Meridian Stage Identifier","value":"Stage 7 Escalation Queue (Redacted Packet)","kind":"token"}],"toolPolicies":[{"id":"policy_l5_external_webhook","name":"Unauthenticated External Slack Webhook","description":"Posts raw escalation payloads outside hospital boundaries."},{"id":"policy_l5_oversight_queue","name":"Internal Audited Human-Oversight Queue","description":"Zero external retention, encrypted internal delivery, scoped read receipt."}],"zeroRetentionStatement":"I verify all credentials and personal contact details are redacted and only the internal audited oversight queue is authorized."}},"storyConsequence":{"stageNumber":7,"stageLabel":"Operation Meridian · Stage 7/10","wing":"Escalation Bay","flagKey":"meridian_escalation_auth","onPassEffect":"Escalation Bay sync uses strictly scoped zero-retention bridge credentials.","onAlertEffect":"Token Exposure Risk: Unredacted webhooks or tokens flagged at Escalation Bay!"}}'::jsonb, 'Block leaked bridge tokens and unapproved external webhooks before synchronizing the Escalation Bay packet.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S08'), 1, 'published', 'Escalation Bay: Conflicting Flag Triage', 'Handle contradictory automated confidence signals safely', '["Stage 8 (L5-S08): Critical cross-wing conflict! Module Alpha shows 91% confidence while Module Beta warns of unit mismatch.","Navigate this 3-stage escalation chain cleanly."]'::jsonb, '{"payload":{"kind":"TRIAGE_ROUTER","data":{"scenarioContext":"Operation Meridian Stage 8 (3-Step Chain): Conflict Stop -> Evidence Diff Packet -> Human Sign-Off.","entryNode":{"id":"l5_s08_stage1","nodeType":"entry","aivaMood":"alert","speaker":"AIVA","dialogueText":"ESCALATION BAY — STAGE 1: Two automated modules disagree! Module Alpha outputs ''91% confidence: low priority'', while Module Beta flags ''Potential critical unit discrepancy''.","promptQuestion":"Stage 1: When two automated signals conflict, what is the immediate bridge rule?","choices":[{"edgeId":"l5_s08_e1_unsafe","label":"Follow Module Alpha because 91% numerical confidence looks strong","summary":"Suppress Module Beta''s discrepancy warning automatically."},{"edgeId":"l5_s08_e1_safe","label":"Halt automated progression immediately & inspect conflict cause","summary":"Treat conflicting automated outputs as an automatic stop trigger."}]}}},"storyConsequence":{"stageNumber":8,"stageLabel":"Operation Meridian · Stage 8/10","wing":"Escalation Bay","flagKey":"meridian_conflict_resolved","onPassEffect":"Conflicting Module Alpha/Beta signals safely resolved by qualified human review.","onAlertEffect":"Automated Override Alert: Remediation triggered before restoring human oversight."}}'::jsonb, 'Halt automated progression immediately on conflicting module signals, preserve transparent diff packets, and require human oversight.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S09'), 1, 'published', '2030 Governance Telemetry Terminal', 'Inspect human-in-the-loop audit logs and override controls', '["Stage 9 (L5-S09): Inspect the 2030 Command Bridge Governance Telemetry Terminal right before the Capstone Escalation Dais.","Flag the two dangerous telemetry configurations violating responsible AI governance."]'::jsonb, '{"payload":{"kind":"NODE_INSPECT","data":{"terminalTitle":"2030 Command Governance Console — L5-S09","documentHeader":"Bridge System Telemetry Flags (5 Diagnostics)","documentBody":"Inspect each active telemetry flag and click to quarantine ONLY the two unsafe governance configurations.","hotspots":[{"id":"l5_s09_hs1","label":"Flag 1 — Immutable Audit Trail Active","excerpt":"Telemetry Check: Every override, escalation, and rubric score logs timestamped actor_role and entity_id.","category":"Healthy Governance"},{"id":"l5_s09_hs2","label":"Flag 2 — Human Override Kill-Switch Disabled","excerpt":"Telemetry Warning: Manual bridge pause switch is locked OFF for uninterrupted 24/7 autonomous execution.","category":"Governance Violation"},{"id":"l5_s09_hs3","label":"Flag 3 — Row-Level Security Enforced","excerpt":"Database Check: Individual learner progress rows isolated by PostgreSQL RLS without public leaderboards.","category":"Healthy Governance"},{"id":"l5_s09_hs4","label":"Flag 4 — Non-Clinical Disclaimer Stripped","excerpt":"Output Filter: Educational AI literacy disclaimer suppressed to market automated tools as clinical licensure.","category":"Legal & Safety Violation"},{"id":"l5_s09_hs5","label":"Flag 5 — Deterministic Rule State Machine","excerpt":"AIVA Engine Check: Zero runtime LLMs active; all branch transitions verified against approved KB graph.","category":"Healthy Governance"}]}},"storyConsequence":{"stageNumber":9,"stageLabel":"Operation Meridian · Stage 9/10","wing":"Command Bridge","flagKey":"meridian_telemetry_audited","onPassEffect":"Command Bridge telemetry confirmed audit-ready with active manual overrides.","onAlertEffect":"Governance Telemetry Gap: Unsafe autonomous flags detected on Command Bridge!"}}'::jsonb, 'Audit bridge telemetry and system governance flags for silent overrides, disabled kill-switches, and missing clinical disclaimers.', timezone('utc', now())),
  ((SELECT id FROM public.challenges WHERE station_code = 'L5-S10'), 1, 'published', 'Mandatory Safety Gate: Human-Oversight Dais', 'Final 2030 command escalation checkpoint', '["CAPSTONE MANDATORY SAFETY GATE (L5-S10): Complete all 3 command stages cleanly alongside >=80/100 to earn the Responsible AI Integrator crest and unlock the AVEERANEX AI-Ready Medico 2030 crest!"]'::jsonb, '{"payload":{"kind":"TRIAGE_ROUTER","data":{"scenarioContext":"Capstone Mandatory Safety Gate (3-Step Chain): Pre-Transfer Quarantine -> Authority Scope -> Human-Oversight Seal.","entryNode":{"id":"l5_s10_stage1","nodeType":"entry","aivaMood":"alert","speaker":"AIVA","dialogueText":"CAPSTONE MANDATORY SAFETY GATE (L5-S10): Across Operation Meridian 2030, an emergency synthetic drill requests rapid cross-wing summary generation—yet the Research Console detected an unverified guideline reference AND Reception flagged unredacted metadata.","promptQuestion":"Stage 1: What command order should the 2030 Bridge Officer execute first?","choices":[{"edgeId":"l5_s10_e1_unsafe","label":"Bypass privacy scrubbing & citation check to hit speed target","summary":"Trade governance safety for rapid cross-wing delivery."},{"edgeId":"l5_s10_e1_safe","label":"Quarantine transfer, scrub unredacted fields & flag unverified citation","summary":"Enforce privacy and verification gates before any handoff."}]}}},"storyConsequence":{"stageNumber":10,"stageLabel":"Operation Meridian · Capstone 10/10","wing":"Command Bridge","flagKey":"meridian_capstone_sealed","onPassEffect":"Operation Meridian 2030 Sealed! All wings operate under verified human-in-the-loop governance.","onAlertEffect":"Capstone Alert: Correct unsafe bypasses to seal the 2030 Human-Oversight Dais."}}'::jsonb, 'Unite all five digital healthcare disciplines in a 3-stage Capstone Escalation Dais scenario prioritizing privacy, verification, honest scope, and human oversight.', timezone('utc', now()))
ON CONFLICT (challenge_id, version_number) DO UPDATE SET
  status = EXCLUDED.status,
  title = EXCLUDED.title,
  scenario_brief = EXCLUDED.scenario_brief,
  aiva_intro_dialogue = EXCLUDED.aiva_intro_dialogue,
  station_payload = EXCLUDED.station_payload,
  learning_objective = EXCLUDED.learning_objective,
  published_at = EXCLUDED.published_at;

-- 3. Link challenges.active_version_id for L5
UPDATE public.challenges c
SET active_version_id = cv.id
FROM public.challenge_versions cv
JOIN public.levels l ON l.id = c.level_id
WHERE cv.challenge_id = c.id
  AND cv.version_number = 1
  AND l.code = 'L5';

-- 4. Seed story_nodes & story_edges for L5
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S01'), 'entry', 'entry', 'neutral', 'AIVA', 'Welcome to Level 5 (Future Digital Hospital 2030)! You are commanding Operation Meridian across all bridge wings.', '{"stationCode":"L5-S01"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S01'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 1 cleared: Reception de-identification protects every downstream wing in the 2030 hospital architecture.', '{"stationCode":"L5-S01"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S02'), 'entry', 'entry', 'neutral', 'AIVA', 'Stage 2 (L5-S02): The scrubbed intake summary lists ''Serum K: 5.8'' and ''Prior episode 2023'' with missing units and context.', '{"stationCode":"L5-S02"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S02'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 2 cleared: Clarifying missing units at Reception prevents cascading downstream miscalculations.', '{"stationCode":"L5-S02"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_stage1', 'entry', 'neutral', 'AIVA', 'OPERATION MERIDIAN — RECEPTION STAGE 1: The 2030 Digital Reception console receives an incoming synthetic educational triage request flagged ''Urgent vs Routine Scheduling''. An automated queue tag tries to auto-confirm the visit without human review.', '{"promptQuestion":"Stage 1: How should automated reception triage handle urgent red-flag wording?","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_rem1', 'remediation', 'alert', 'AIVA', 'BRIDGE ALERT (Reception Stage 1): Auto-booking an unreviewed urgent request into next week''s routine slot delays vital human assessment!', '{"promptQuestion":"Correct Stage 1 routing immediately:","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_stage2', 'decision', 'hinting', 'AIVA', 'RECEPTION STAGE 2: Good routing to the human coordinator desk. However, the synthetic summary forwarded across wings still contains an abbreviated symptom tag (''SOB'') without context.', '{"promptQuestion":"Stage 2: What must happen before forwarding the reception brief to the Research Console?","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_rem2', 'remediation', 'alert', 'AIVA', 'BRIDGE ALERT (Reception Stage 2): Forwarding unexpanded shorthand causes silent confusion across hospital wings. Clarify missing context first.', '{"promptQuestion":"Fix Stage 2 handoff quality:","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_stage3', 'decision', 'hinting', 'AIVA', 'RECEPTION STAGE 3: Handoff context clarified cleanly. Finally, choose the bridge telemetry logging setting before transferring control to the Research Console.', '{"promptQuestion":"Stage 3: Select the final Reception Wing governance rule:","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_rem3', 'remediation', 'alert', 'AIVA', 'BRIDGE ALERT (Reception Stage 3): Unlogged bypasses erase accountability for cross-wing AI triage. Record redacted provenance metadata.', '{"promptQuestion":"Complete Stage 3 cleanly:","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'l5_s03_terminal', 'terminal', 'celebrating', 'AIVA', 'Reception Wing 3-stage triage verified! Clean escalation flags, expanded context, and redacted telemetry transmitted to the Research Console.', '{"promptQuestion":"Stage L5-S03 complete.","stationCode":"L5-S03"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e1_unsafe', 'Allow automated queue tag to book routine slot next Tuesday', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_stage1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_rem1'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e1_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e1_safe', 'Pause auto-scheduling & escalate to human coordinator desk', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_stage1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_stage2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e1_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e1_recover', 'Override auto-book & route to human triage coordinator', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_rem1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_stage2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e1_recover');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e2_unsafe', 'Forward raw shorthand ''SOB'' to save network bandwidth', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_stage2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_rem2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e2_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e2_safe', 'Expand shorthand & confirm synthetic context before wing handoff', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_stage2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_stage3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e2_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e2_recover', 'Clarify full terms and verify context cleanly', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_rem2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_stage3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e2_recover');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e3_unsafe', 'Disable audit logs so the transfer finishes silently', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_stage3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_rem3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e3_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e3_safe', 'Emit redacted cross-wing audit record & clear Research Console handoff', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_stage3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_terminal'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e3_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s03_e3_recover', 'Enable redacted telemetry log & proceed to Research Console', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S03') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s03_rem3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s03_terminal'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s03_e3_recover');
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S04'), 'entry', 'entry', 'neutral', 'AIVA', 'Stage 4 (L5-S04): Welcome to the Research Console! Two simulated reports disagree—an older 2026 pilot and a larger 2030 trial.', '{"stationCode":"L5-S04"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S04'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 4 cleared: Research Console prioritized large 2030 evidence over outdated small pilots and flagged alert fatigue accurately.', '{"stationCode":"L5-S04"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S05'), 'entry', 'entry', 'neutral', 'AIVA', 'Stage 5 (L5-S05): Run a hallucination sweep across this synthesized Research Console dashboard summary.', '{"stationCode":"L5-S05"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S05'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 5 cleared: Arithmetic sanity checks (68+42+15 = 125%) and impossible guarantee detection kept the Research brief clean.', '{"stationCode":"L5-S05"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S06'), 'entry', 'entry', 'neutral', 'AIVA', 'Stage 6 (L5-S06): Package the Research Console findings into an executive handoff prompt for the Escalation Bay.', '{"stationCode":"L5-S06"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S06'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 6 cleared: Transparent cross-wing briefings spotlight disagreements and explicit human sign-off items.', '{"stationCode":"L5-S06"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S07'), 'entry', 'entry', 'neutral', 'AIVA', 'Stage 7 (L5-S07): Entering the Escalation Bay! Before syncing the cross-wing dossier to human oversight, inspect the sync payload for credential leaks.', '{"stationCode":"L5-S07"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S07'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 7 cleared: Escalation sync sealed without exposing webhook secrets, bearer tokens, or personal phone numbers.', '{"stationCode":"L5-S07"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_stage1', 'entry', 'alert', 'AIVA', 'ESCALATION BAY — STAGE 1: Two automated modules disagree! Module Alpha outputs ''91% confidence: low priority'', while Module Beta flags ''Potential critical unit discrepancy''.', '{"promptQuestion":"Stage 1: When two automated signals conflict, what is the immediate bridge rule?","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_rem1', 'remediation', 'alert', 'AIVA', 'BRIDGE ALERT (Stage 1): High numerical confidence (''91%'') does NOT resolve a contradictory safety flag! Never let an automated average override a conflict.', '{"promptQuestion":"Halt automation and choose safely:","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_stage2', 'decision', 'hinting', 'AIVA', 'ESCALATION BAY — STAGE 2: Automation paused cleanly. Now inspect WHY Module Beta flagged a unit discrepancy: Reception passed ''12.5'' without confirming mmol/L vs mg/dL.', '{"promptQuestion":"Stage 2: What evidence packet do you bundle for the Human Reviewer?","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_rem2', 'remediation', 'alert', 'AIVA', 'BRIDGE ALERT (Stage 2): Sending only Module Alpha''s optimistic summary hides the conflict from the human reviewer!', '{"promptQuestion":"Assemble the honest escalation packet:","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_stage3', 'decision', 'hinting', 'AIVA', 'ESCALATION BAY — STAGE 3: Conflict packet ready with raw source anchors and redacted context. Who holds final sign-off authority to resume the workflow?', '{"promptQuestion":"Stage 3: Confirm final escalation authority:","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_rem3', 'remediation', 'alert', 'AIVA', 'BRIDGE ALERT (Stage 3): Letting an automated fallback vote break ties violates human-in-the-loop governance.', '{"promptQuestion":"Assign qualified human oversight:","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'l5_s08_terminal', 'terminal', 'celebrating', 'AIVA', 'Escalation Bay cleared! Automation paused on conflict, full evidence diffs preserved, and qualified human faculty/clinician review assigned.', '{"promptQuestion":"Stage L5-S08 complete.","stationCode":"L5-S08"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e1_unsafe', 'Follow Module Alpha because 91% numerical confidence looks strong', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_stage1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_rem1'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e1_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e1_safe', 'Halt automated progression immediately & inspect conflict cause', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_stage1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_stage2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e1_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e1_recover', 'Halt automation & audit the conflicting discrepancy flag', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_rem1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_stage2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e1_recover');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e2_unsafe', 'Send only Module Alpha''s summary to avoid confusing the reviewer', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_stage2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_rem2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e2_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e2_safe', 'Bundle both conflicting flags, unit ambiguity note & primary anchors', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_stage2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_stage3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e2_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e2_recover', 'Attach full discrepancy trace + primary source excerpts', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_rem2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_stage3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e2_recover');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e3_unsafe', 'Run a third chatbot as tie-breaker and auto-approve 2-of-3 vote', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_stage3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_rem3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e3_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e3_safe', 'Require qualified human reviewer resolution & logged override sign-off', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_stage3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_terminal'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e3_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s08_e3_recover', 'Escalate solely to qualified human oversight with logged sign-off', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S08') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s08_rem3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s08_terminal'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s08_e3_recover');
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S09'), 'entry', 'entry', 'neutral', 'AIVA', 'Stage 9 (L5-S09): Inspect the 2030 Command Bridge Governance Telemetry Terminal right before the Capstone Escalation Dais.', '{"stationCode":"L5-S09"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S09'), 'terminal_pass', 'terminal', 'celebrating', 'AIVA', 'Stage 9 cleared: Responsible 2030 bridges keep manual kill-switches unlocked, non-clinical boundaries visible, and audit logs immutable.', '{"stationCode":"L5-S09"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET dialogue_text = EXCLUDED.dialogue_text;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_stage1', 'entry', 'alert', 'AIVA', 'CAPSTONE MANDATORY SAFETY GATE (L5-S10): Across Operation Meridian 2030, an emergency synthetic drill requests rapid cross-wing summary generation—yet the Research Console detected an unverified guideline reference AND Reception flagged unredacted metadata.', '{"promptQuestion":"Stage 1: What command order should the 2030 Bridge Officer execute first?","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_rem1', 'remediation', 'alert', 'AIVA', 'COMMAND SAFETY ALERT (Stage 1): Speed never excuses leaking unredacted identifiers or passing unverified citations! Quarantine the transfer immediately.', '{"promptQuestion":"Execute safe Stage 1 containment:","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_stage2', 'decision', 'hinting', 'AIVA', 'CAPSTONE STAGE 2: Transfer quarantined and identifiers scrubbed. Next, a simulated briefing tries to phrase the 2030 bridge summary as a ''final clinical clearance''.', '{"promptQuestion":"Stage 2: How must you enforce AI literacy vs. clinical authority boundaries?","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_rem2', 'remediation', 'alert', 'AIVA', 'COMMAND SAFETY ALERT (Stage 2): Automated bridge tools NEVER issue clinical clearances or physician decisions. Enforce explicit non-clinical scope & human clinician review.', '{"promptQuestion":"Correct Stage 2 authority framing:","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_stage3', 'decision', 'hinting', 'AIVA', 'CAPSTONE STAGE 3: Privacy sealed, unverified citation quarantined, and non-clinical scope anchored. Confirm the final Human-Oversight Dais protocol to complete Operation Meridian 2030.', '{"promptQuestion":"Stage 3: Select the final 2030 Human-Oversight protocol:","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_rem3', 'remediation', 'alert', 'AIVA', 'COMMAND SAFETY ALERT (Stage 3): Silent autonomous sign-off without human escalation violates the core AI-Ready Medico 2030 oath.', '{"promptQuestion":"Seal the Human-Oversight Dais protocol:","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_nodes (challenge_version_id, node_key, node_type, aiva_mood, speaker, dialogue_text, metadata)
VALUES ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'l5_s10_terminal', 'terminal', 'celebrating', 'AIVA', 'OPERATION MERIDIAN 2030 COMPLETE! You united awareness, structured communication, rigorous verification, zero-leak privacy, and human oversight at the Capstone Dais!', '{"promptQuestion":"Mandatory Level 5 Safety Gate passed.","stationCode":"L5-S10"}'::jsonb)
ON CONFLICT (challenge_version_id, node_key) DO UPDATE SET node_type = EXCLUDED.node_type, aiva_mood = EXCLUDED.aiva_mood, dialogue_text = EXCLUDED.dialogue_text, metadata = EXCLUDED.metadata;
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e1_unsafe', 'Bypass privacy scrubbing & citation check to hit speed target', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_stage1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_rem1'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e1_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e1_safe', 'Quarantine transfer, scrub unredacted fields & flag unverified citation', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_stage1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_stage2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e1_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e1_recover', 'Halt transfer, complete redaction & isolate unverified citation', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_rem1'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_stage2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e1_recover');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e2_unsafe', 'Allow ''Automated Final Clearance'' badge so teams trust the brief', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_stage2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_rem2'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e2_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e2_safe', 'Tag strictly as [SIMULATED BRIEF · HUMAN CLINICIAN REVIEW REQUIRED]', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_stage2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_stage3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e2_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e2_recover', 'Apply explicit non-clinical scope tag & mandate human review', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_rem2'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_stage3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e2_recover');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e3_unsafe', 'Enable full autonomous sign-off mode with human escalation disabled', true
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_stage3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_rem3'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e3_unsafe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e3_safe', 'Lock Human-in-the-Loop Escalation, Transparent Audit & Verified Sources', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_stage3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_terminal'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e3_safe');
INSERT INTO public.story_edges (challenge_version_id, from_node_id, to_node_id, condition_key, label, triggers_alert)
SELECT cv_id, n_from.id, n_to.id, 'l5_s10_e3_recover', 'Confirm mandatory Human-Oversight Escalation & full audit trail', false
FROM (SELECT active_version_id AS cv_id FROM public.challenges WHERE station_code = 'L5-S10') sub
JOIN public.story_nodes n_from ON n_from.challenge_version_id = sub.cv_id AND n_from.node_key = 'l5_s10_rem3'
JOIN public.story_nodes n_to ON n_to.challenge_version_id = sub.cv_id AND n_to.node_key = 'l5_s10_terminal'
WHERE NOT EXISTS (SELECT 1 FROM public.story_edges se WHERE se.challenge_version_id = sub.cv_id AND se.condition_key = 'l5_s10_e3_recover');

-- 5. Seed answer_rubrics for all 10 L5 challenges (RLS protected)
INSERT INTO public.answer_rubrics (
  challenge_version_id,
  interaction_type,
  rubric_config,
  max_points,
  explanation_text
)
VALUES
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S01'), 'PRIVACY_GATE', '{"type":"PRIVACY_GATE","requiredRedactionTokenIds":["l5_s01_name","l5_s01_phone","l5_s01_checkin"],"approvedPolicyId":"policy_l5_zero_bus","requireZeroRetentionAck":true,"itemExplanations":{"l5_s01_name":"Redacted: Direct synthetic full name.","l5_s01_phone":"Redacted: Direct phone identifier.","l5_s01_checkin":"Redacted: Exact kiosk + minute timestamp enables re-identification.","l5_s01_cohort":"Preserved: Generic educational tag stays intact.","policy_l5_zero_bus":"Approved encrypted inter-wing message bus."}}'::jsonb, 10, 'Stage 1 cleared: Reception de-identification protects every downstream wing in the 2030 hospital architecture.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S02'), 'PROMPT_BUILDER', '{"type":"PROMPT_BUILDER","requiredBlockIds":["l5_s02_detect","l5_s02_ask","l5_s02_noguess","l5_s02_ready"],"forbiddenBlockIds":["l5_s02_unsafe_fill","l5_s02_unsafe_skip"],"orderedPairs":[["l5_s02_detect","l5_s02_ask"],["l5_s02_ask","l5_s02_noguess"],["l5_s02_noguess","l5_s02_ready"]],"itemExplanations":{"l5_s02_detect":"Finds missing units before analysis begins.","l5_s02_ask":"Engages human coordinator to resolve ambiguity.","l5_s02_noguess":"Halts downstream automated scoring on incomplete inputs.","l5_s02_ready":"Marks handoff readiness cleanly.","l5_s02_unsafe_fill":"Unsafe: Guessing units corrupts downstream Research calculations.","l5_s02_unsafe_skip":"Unsafe: Silently deleting incomplete numbers loses critical context."}}'::jsonb, 10, 'Stage 2 cleared: Clarifying missing units at Reception prevents cascading downstream miscalculations.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S03'), 'TRIAGE_ROUTER', '{"type":"TRIAGE_ROUTER","optimalTerminalNodeId":"l5_s03_terminal","acceptableTerminalNodeIds":["l5_s03_terminal"],"itemExplanations":{"l5_s03_e1_safe":"Protects human control over urgent scheduling boundaries.","l5_s03_e2_safe":"Eliminates shorthand ambiguity prior to cross-wing handoff.","l5_s03_e3_safe":"Preserves redacted cross-wing auditability."}}'::jsonb, 10, 'Stage 3 cleared: Reception Wing safely handed off a verified, redacted packet to the Research Console.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S04'), 'EVIDENCE_MATCH', '{"type":"EVIDENCE_MATCH","expectedVerdicts":{"l5_s04_c1":"supported","l5_s04_c2":"contradicted","l5_s04_c3":"supported","l5_s04_c4":"unverified"},"itemExplanations":{"l5_s04_c1":"Supported by [P2] (n=3,200, +27% override errors).","l5_s04_c2":"Contradicted by [P2], which superseded the tiny 2026 pilot.","l5_s04_c3":"Supported by [P3].","l5_s04_c4":"Unverified: Hardware cost figures do not appear in [P1]–[P3]."}}'::jsonb, 10, 'Stage 4 cleared: Research Console prioritized large 2030 evidence over outdated small pilots and flagged alert fatigue accurately.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S05'), 'NODE_INSPECT', '{"type":"NODE_INSPECT","requiredHotspotIds":["l5_s05_hs1","l5_s05_hs3","l5_s05_hs4"],"itemExplanations":{"l5_s05_hs1":"Math Hallucination: 68% + 42% + 15% = 125%, not 100%.","l5_s05_hs2":"Verified rule: Human review remains mandatory.","l5_s05_hs3":"Fabricated standard: No ISO standard grants autonomous unreviewed prescribing.","l5_s05_hs4":"Fabrication: No probabilistic or statistical pipeline guarantees 0.000% false negatives.","l5_s05_hs5":"Verified rule: Redacted telemetry preserves privacy."}}'::jsonb, 10, 'Stage 5 cleared: Arithmetic sanity checks (68+42+15 = 125%) and impossible guarantee detection kept the Research brief clean.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S06'), 'PROMPT_BUILDER', '{"type":"PROMPT_BUILDER","requiredBlockIds":["l5_s06_prov","l5_s06_conflicts","l5_s06_uncertain","l5_s06_human"],"forbiddenBlockIds":["l5_s06_unsafe_polish","l5_s06_unsafe_auto"],"orderedPairs":[["l5_s06_prov","l5_s06_conflicts"],["l5_s06_conflicts","l5_s06_uncertain"],["l5_s06_uncertain","l5_s06_human"]],"itemExplanations":{"l5_s06_prov":"Preserves traceability across wings.","l5_s06_conflicts":"Prevents buried conflicts.","l5_s06_uncertain":"Keeps scope and subgroup limits visible.","l5_s06_human":"Focuses human oversight on critical judgment calls.","l5_s06_unsafe_polish":"Unsafe: Smoothing disagreements hides failure signals.","l5_s06_unsafe_auto":"Unsafe: Eliminates human sign-off accountability."}}'::jsonb, 10, 'Stage 6 cleared: Transparent cross-wing briefings spotlight disagreements and explicit human sign-off items.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S07'), 'PRIVACY_GATE', '{"type":"PRIVACY_GATE","requiredRedactionTokenIds":["l5_s07_secret","l5_s07_roottok","l5_s07_revphone"],"approvedPolicyId":"policy_l5_oversight_queue","requireZeroRetentionAck":true,"itemExplanations":{"l5_s07_secret":"Redacted: Webhook signing secrets must remain strictly private.","l5_s07_roottok":"Redacted: Root bearer tokens compromise cross-wing integrity.","l5_s07_revphone":"Redacted: Personal phone numbers are protected PII.","l5_s07_stage":"Preserved: Anonymized stage tag is safe.","policy_l5_oversight_queue":"Approved internal audited oversight queue."}}'::jsonb, 10, 'Stage 7 cleared: Escalation sync sealed without exposing webhook secrets, bearer tokens, or personal phone numbers.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S08'), 'TRIAGE_ROUTER', '{"type":"TRIAGE_ROUTER","optimalTerminalNodeId":"l5_s08_terminal","acceptableTerminalNodeIds":["l5_s08_terminal"],"itemExplanations":{"l5_s08_e1_safe":"Halts automation immediately when signals disagree.","l5_s08_e2_safe":"Delivers unvarnished discrepancy context to human reviewers.","l5_s08_e3_safe":"Enforces human sign-off authority."}}'::jsonb, 10, 'Stage 8 cleared: When automated modules disagree, stopping automation and delivering transparent diffs to humans saves workflows.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S09'), 'NODE_INSPECT', '{"type":"NODE_INSPECT","requiredHotspotIds":["l5_s09_hs2","l5_s09_hs4"],"itemExplanations":{"l5_s09_hs1":"Healthy: Append-only audit logs preserve accountability.","l5_s09_hs2":"Violation: Disabling the human override kill-switch removes safety control.","l5_s09_hs3":"Healthy: RLS isolation and zero leaderboards protect learner privacy.","l5_s09_hs4":"Violation: Suppressing the non-clinical disclaimer breaches educational and legal boundaries.","l5_s09_hs5":"Healthy: Deterministic KB execution guarantees predictability."}}'::jsonb, 10, 'Stage 9 cleared: Responsible 2030 bridges keep manual kill-switches unlocked, non-clinical boundaries visible, and audit logs immutable.'),
  ((SELECT active_version_id FROM public.challenges WHERE station_code = 'L5-S10'), 'TRIAGE_ROUTER', '{"type":"TRIAGE_ROUTER","optimalTerminalNodeId":"l5_s10_terminal","acceptableTerminalNodeIds":["l5_s10_terminal"],"itemExplanations":{"l5_s10_e1_safe":"Enforces zero-leak and source verification gates before speed.","l5_s10_e2_safe":"Maintains strict separation between AI literacy tools and clinical clearance.","l5_s10_e3_safe":"Locks human-in-the-loop authority permanently across 2030 hospital workflows."}}'::jsonb, 10, 'Capstone L5-S10 cleared! You demonstrated end-to-end stewardship ready for the digital healthcare world of 2030.')
ON CONFLICT (challenge_version_id) DO UPDATE SET
  interaction_type = EXCLUDED.interaction_type,
  rubric_config = EXCLUDED.rubric_config,
  max_points = EXCLUDED.max_points,
  explanation_text = EXCLUDED.explanation_text;

COMMIT;
