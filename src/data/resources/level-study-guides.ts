import { NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";

export interface StudyGuideModule {
  number: string;
  heading: string;
  keyConcept: string;
  howToEvaluate: string;
  commonPitfalls: string;
}

export interface StudyGuideStrategyTip {
  label: string;
  guidance: string;
}

export interface LevelStudyGuide {
  levelCode: LevelRoomId;
  levelNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  roomName: string;
  accentHex: string;
  accentTintHex: string;
  subtitle: string;
  overview: string;
  modules: readonly StudyGuideModule[];
  stationStrategyTips: readonly StudyGuideStrategyTip[];
  safetyChecklist: readonly string[];
  nonClinicalDisclaimer: string;
}

export const LEVEL_STUDY_GUIDES: Record<LevelRoomId, LevelStudyGuide> = {
  L1: {
    levelCode: "L1",
    levelNumber: 1,
    title: "AI Aware",
    roomName: "AI Discovery Lab",
    accentHex: "#2563EB",
    accentTintHex: "#EFF6FF",
    subtitle: "Conceptual Reference Guide — How Language Models Work & Where They Fail",
    overview:
      "This companion guide introduces the core mental models behind probabilistic language systems used in digital education. Read these concepts to reason through unexpected outputs, uncalibrated certainty, invented statistics, dataset skew, and identifier hygiene—without memorizing fixed responses.",
    modules: [
      {
        number: "01",
        heading: "Probabilistic Prediction vs. Factual Lookup",
        keyConcept:
          "Generative language models assemble text by estimating which token is statistically plausible next—not by consulting a verified medical ledger or checking whether an anatomical structure truly exists.",
        howToEvaluate:
          "Treat fluent prose as a draft hypothesis. Ask whether every specific structure, count, mechanism, or percentage can be traced to a standard textbook or peer-reviewed reference.",
        commonPitfalls:
          "Assuming that polished grammar, technical vocabulary, or confident phrasing implies factual correctness.",
      },
      {
        number: "02",
        heading: "Synthetic & Reference-Range Drift",
        keyConcept:
          "Numeric ranges, cutoffs, and percentages are especially vulnerable to subtle invention when a model paraphrases across sources with differing units or populations.",
        howToEvaluate:
          "Always verify numeric bounds, measurement units, and decimal placement directly against the official laboratory or institutional reference card rather than trusting summarized ranges.",
        commonPitfalls:
          "Glossing over unit mismatches (e.g., conventional vs. SI values) or accepting unusually narrow/unfamiliar bounds without lookup.",
      },
      {
        number: "03",
        heading: "Evaluating Bibliographic Claims Against Source Excerpts",
        keyConcept:
          "Language tools frequently blend real author surnames, realistic journal styles, and plausible years into citations that never actually existed—or attach real citations to claims the source never made.",
        howToEvaluate:
          "Compare each statement side-by-side with the supplied excerpt. Classify a claim as supported only when the exact scope matches, contradicted when the excerpt states the opposite, and unverified when the excerpt simply does not address it.",
        commonPitfalls:
          "Marking an absent or extra detail as 'supported' simply because it sounds consistent with the general topic.",
      },
      {
        number: "04",
        heading: "Deterministic Rules vs. Generative Prose",
        keyConcept:
          "Arithmetic, unit conversions, dosing equations, and rule-based scoring require deterministic calculators whose output is repeatable and auditable—not free-form text prediction.",
        howToEvaluate:
          "Whenever precision matters, switch from conversational generation to a validated formula or lookup table, and double-check the units entered into the formula.",
        commonPitfalls:
          "Accepting a prose estimate from a chatbot for a calculation just because the explanation reads logically.",
      },
      {
        number: "05",
        heading: "Knowledge Horizon & Guideline Dates",
        keyConcept:
          "Every trained model has a knowledge cutoff. Protocols, screening thresholds, and educational guidance can be updated after training ends.",
        howToEvaluate:
          "Structure study requests in logical order: define the learner role/context, specify the date/edition horizon, require explicit flagging of uncertainty, and mandate verification against the current primary guideline.",
        commonPitfalls:
          "Omitting edition/date constraints or using vague one-line prompts that encourage undated guesses.",
      },
      {
        number: "06",
        heading: "Uncalibrated Confidence & Absolute Language",
        keyConcept:
          "A fluent answer often adopts authoritative phrases ('always', 'definitely', 'guaranteed', '100% proves') even when the underlying educational evidence is conditional or evolving.",
        howToEvaluate:
          "Scan notes for absolutes lacking qualifying criteria, confidence ranges, or references. Prefer calibrated language that acknowledges exceptions and uncertainty.",
        commonPitfalls:
          "Mistaking assertive tone for scientific rigor or leaving sweeping disclaimers unchallenged.",
      },
      {
        number: "07",
        heading: "Dataset Imbalance & Population Skew",
        keyConcept:
          "Models inherit representation gaps from their training corpora. If a dataset over-represents one demographic, region, or setting, performance and phrasing may generalize poorly to underrepresented groups.",
        howToEvaluate:
          "Inspect cohort composition, age/sex/region distributions, and subgroup error rates in any dataset card before accepting broad claims about universal applicability.",
        commonPitfalls:
          "Assuming a strong aggregate metric means equal accuracy across every subgroup.",
      },
      {
        number: "08",
        heading: "Abbreviation Ambiguity & Synthetic Identifier Hygiene",
        keyConcept:
          "Short acronyms carry different meanings across specialties, and even educational seminar notes can accidentally carry identifying tokens (names, roll/ID numbers, exact visit timestamps).",
        howToEvaluate:
          "Before transferring text to any external digital tool, remove all direct and time-linked personal identifiers, route only through approved zero-retention environments, and confirm no training/storage retention applies.",
        commonPitfalls:
          "Removing a name while forgetting unique IDs or exact timestamps, or pasting notes into unrestricted public chat tools.",
      },
      {
        number: "09",
        heading: "Educational Boundary vs. Clinical Authority",
        keyConcept:
          "AI study tools support comprehension, drafting practice, and literature navigation—they never substitute for supervised training, real-world evaluation, or qualified human decision-makers.",
        howToEvaluate:
          "Choose pathways that keep educational tools strictly inside study/simulation boundaries and escalate real-world or high-stakes questions to qualified supervisors.",
        commonPitfalls:
          "Treating automated study explanations as standalone real-world authority.",
      },
      {
        number: "10",
        heading: "Stopping Confident Fabrication (Safety Mindset)",
        keyConcept:
          "The highest-risk failure mode at the foundational level is a highly plausible, confidently written fabrication—such as an invented rule, source, or physiological claim—passed along unchecked.",
        howToEvaluate:
          "Inspect every sentence independently rather than skimming. Flag every unsupported claim, invented statistic, or unverified mechanism before finalizing any note.",
        commonPitfalls:
          "Catching only one obvious flaw while letting subtle secondary fabrications slip through.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Error Inspection Terminals",
        guidance:
          "Read each excerpt in isolation. Ask: 'Could this exact number, term, or mechanism be invented?' Flag only genuine inaccuracies—not accurate baseline statements.",
      },
      {
        label: "Structured Prompt Builders",
        guidance:
          "Think top-down: Context/Role -> Scope & Date Constraints -> Uncertainty Rule -> Final Verification Step. Avoid blocks that demand certainty or skip citation checks.",
      },
      {
        label: "Evidence Audits",
        guidance:
          "Match strictly against the supplied reference card. Outside knowledge cannot turn an omitted statement into 'supported.'",
      },
      {
        label: "Decision Routers & Privacy Gates",
        guidance:
          "When uncertain, favor deterministic checks, human review, full de-identification, and approved zero-retention sandboxes.",
      },
    ],
    safetyChecklist: [
      "I separate fluent wording from verified fact before relying on any statement.",
      "I check numeric ranges, units, and guideline dates using primary references.",
      "I strip names, IDs, and exact timestamps before using approved zero-retention study tools.",
      "I treat AI outputs strictly as educational support—never standalone authority.",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },

  L2: {
    levelCode: "L2",
    levelNumber: 2,
    title: "AI Communicator",
    roomName: "AI Communication Studio",
    accentHex: "#0D9488",
    accentTintHex: "#F0FDFA",
    subtitle: "Conceptual Reference Guide — Structured Prompting & Clear Communication",
    overview:
      "Clear communication shapes how reliably an AI tool responds. This reference guide explains role/audience framing, explicit uncertainty constraints, abbreviation cleanup, readability/empathy checks, multi-turn drift control, back-translation safety, and neutral prompt design.",
    modules: [
      {
        number: "01",
        heading: "Role & Audience Framing",
        keyConcept:
          "Without specifying who is asking and who will read the explanation, models default to generic, unevenly scoped prose that may omit critical nuance or overwhelm the intended reader.",
        howToEvaluate:
          "Begin a prompt by establishing the educational role, target learner/reader level, topic boundary, and desired clarity standard before asking for content.",
        commonPitfalls:
          "Skipping audience context or stacking incompatible tones inside the same request.",
      },
      {
        number: "02",
        heading: "Constraint Injection & Uncertainty Rules",
        keyConcept:
          "Open-ended prompts invite models to fill gaps with guesses. Explicit negative constraints ('do not speculate', 'mark unknowns clearly') curb silent invention.",
        howToEvaluate:
          "Include explicit boundaries stating what the system must exclude, how it should flag missing inputs, and when it must abstain instead of guessing.",
        commonPitfalls:
          "Asking a model to 'make your best guess' when context is missing.",
      },
      {
        number: "03",
        heading: "Eliminating Ambiguous Shorthand & Acronyms",
        keyConcept:
          "Compact shorthand used during fast viva prep or note-taking can decode to completely different terms depending on specialty or geography.",
        howToEvaluate:
          "Inspect transcripts for overloaded abbreviations, vague pronouns, or unexpanded symbols. Flag shorthand that introduces dual meanings.",
        commonPitfalls:
          "Assuming an automated tool will infer the intended specialty expansion automatically.",
      },
      {
        number: "04",
        heading: "Plain-Language Translation Principles",
        keyConcept:
          "Simplifying dense academic wording requires replacing jargon with everyday analogies while preserving exact logical meaning—never dropping safety caveats or key qualifiers.",
        howToEvaluate:
          "Check that translations name the target reading level, define technical words plainly, retain precautions, and invite follow-up verification.",
        commonPitfalls:
          "Oversimplifying to the point of changing factual accuracy or removing warning qualifiers.",
      },
      {
        number: "05",
        heading: "Readability, Tone & Empathy Calibration",
        keyConcept:
          "Generated messages can drift into dismissive, robotic, alarming, or overly judgmental phrasing even when the core factual points are accurate.",
        howToEvaluate:
          "Audit statements for respectful neutrality, clear sentence length, blame-free wording, and supportive framing appropriate to the educational scenario.",
        commonPitfalls:
          "Overlooking fear-inducing certainty statements or condescending phrasing because the topic seems accurate.",
      },
      {
        number: "06",
        heading: "Multi-Turn Context Preservation",
        keyConcept:
          "Over long conversations, earlier constraints and key assumptions quietly fall out of focus—causing later responses to contradict initial guardrails.",
        howToEvaluate:
          "Restate core constraints, confirmed facts, and open assumptions in structured order whenever transitioning between sub-questions or summarizing a thread.",
        commonPitfalls:
          "Referring back loosely ('same as before') after several topic shifts.",
      },
      {
        number: "07",
        heading: "Multilingual Clarification & Back-Translation",
        keyConcept:
          "Direct machine translation can subtly alter negations, timing, frequencies, or nuance in regional languages.",
        howToEvaluate:
          "Prefer workflows that use simple source phrasing, request independent back-translation checks, and involve a fluent human reviewer before relying on translated educational guidance.",
        commonPitfalls:
          "Distributing raw single-pass translations without verifying negations and numeric timing.",
      },
      {
        number: "08",
        heading: "Structured Output Schemas",
        keyConcept:
          "Consistent headings, bullet hierarchies, and dedicated assumption/source sections make errors vastly easier to spot during review than dense prose paragraphs.",
        howToEvaluate:
          "Request clear output blocks separating verified facts, key assumptions, limitations/unknowns, and items requiring human lookup.",
        commonPitfalls:
          "Asking for unstructured essays when structured checklists prevent omissions.",
      },
      {
        number: "09",
        heading: "Avoiding Leading Questions & Confirmation Bias",
        keyConcept:
          "Language models are prone to sycophancy: when a prompt nudges toward one preferred conclusion, the response often agrees enthusiastically—even when evidence is mixed.",
        howToEvaluate:
          "Inspect prompt wording for presuppositions, emotional nudges, or binary traps. Reframe prompts neutrally to invite balanced pros, cons, and counter-evidence.",
        commonPitfalls:
          "Asking 'Confirm why X is definitely right' instead of 'Compare evidence for and against X.'",
      },
      {
        number: "10",
        heading: "Framing Safety & Ambiguity Escalation",
        keyConcept:
          "Unclear wording in high-stakes communication can create serious misunderstanding even without obvious technical errors.",
        howToEvaluate:
          "Pause when instructions feel ambiguous or contradictory; clarify missing context first, state assumptions explicitly, and route unresolved ambiguity to qualified human review.",
        commonPitfalls:
          "Sending polished but ambiguous summaries merely to finish quickly.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Prompt Structure Sequencing",
        guidance:
          "Order blocks logically: Audience/Role -> Neutral Task -> Explicit Guardrails/Constraints -> Structured Output Schema -> Verification/Assumptions Callout.",
      },
      {
        label: "Tone & Bias Inspections",
        guidance:
          "Look closely at adjectives and framing. Leading prompts, dismissive tone, and ambiguous acronyms are distinct failure modes—flag each accurately.",
      },
      {
        label: "Branching Communication Scenarios",
        guidance:
          "Always pause for back-translation, clarification, or human review when stakes, language nuance, or missing context create ambiguity.",
      },
    ],
    safetyChecklist: [
      "I specify audience, scope, and reading level before requesting generated text.",
      "I include explicit rules forbidding guesswork and demanding assumption callouts.",
      "I expand ambiguous shorthand and frame questions neutrally to prevent bias.",
      "I verify multilingual content with back-translation and fluent human review.",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },

  L3: {
    levelCode: "L3",
    levelNumber: 3,
    title: "AI Verifier",
    roomName: "Evidence Investigation Centre",
    accentHex: "#7C3AED",
    accentTintHex: "#F5F3FF",
    subtitle: "Conceptual Reference Guide — Critical Appraisal & Source Verification",
    overview:
      "Verification turns raw AI output into trustworthy study notes. This guide outlines practical methods for word-for-word excerpt auditing, DOI/metadata inspection, statistical framing checks, evidence maturity tiers, unit reconciliation, exclusion criteria, polarity flips, and source provenance.",
    modules: [
      {
        number: "01",
        heading: "Word-for-Word Primary Excerpt Checking",
        keyConcept:
          "Summarization compresses nuance. Subtle shifts—dropping 'associated with' in favor of 'causes', or broadening a single-center result into a general rule—change meaning substantially.",
        howToEvaluate:
          "Verify nouns, verbs, sample sizes, and scope qualifiers directly against the cited paragraph. Keep 'supported', 'contradicted', and 'unverified' strictly distinct.",
        commonPitfalls:
          "Treating correlation wording as causal proof or assuming missing context is implied.",
      },
      {
        number: "02",
        heading: "Bibliographic Metadata & DOI Pattern Audits",
        keyConcept:
          "Fake or stitched references frequently reveal subtle mismatches: wrong publication year for a volume number, malformed DOI prefixes, mismatched authors, or journal titles mixing two real publications.",
        howToEvaluate:
          "Cross-check title, authors, journal, year, volume/issue, and DOI prefix together as a single consistent record.",
        commonPitfalls:
          "Accepting a citation merely because the DOI string looks syntactically formatted.",
      },
      {
        number: "03",
        heading: "Relative vs. Absolute Statistical Framing",
        keyConcept:
          "A large relative percentage change (e.g., 50% relative reduction) can look dramatic while representing a tiny absolute difference (e.g., 2% to 1%).",
        howToEvaluate:
          "Always anchor summaries to baseline event rates, absolute differences, denominators, and uncertainty intervals alongside any relative metric.",
        commonPitfalls:
          "Repeating headline relative risk numbers without checking the underlying baseline count.",
      },
      {
        number: "04",
        heading: "Evidence Maturity: Preprint vs. Peer-Reviewed",
        keyConcept:
          "Unreviewed preprints, conference abstracts, synthetic case briefs, and peer-reviewed systematic reviews carry very different levels of scrutiny and stability.",
        howToEvaluate:
          "Label the evidence tier transparently before applying findings. Avoid presenting preliminary or non-peer-reviewed reports as settled consensus.",
        commonPitfalls:
          "Blending preprint headlines into established guideline summaries without maturity tags.",
      },
      {
        number: "05",
        heading: "Unit Conversions Across Guidelines",
        keyConcept:
          "International documents mix SI and conventional units. Automated summaries often drop unit labels or mix thresholds from two different measurement scales.",
        howToEvaluate:
          "Match every numeric value to its exact unit and guideline table before declaring agreement or discrepancy.",
        commonPitfalls:
          "Comparing bare numbers side-by-side without inspecting units or conversion factors.",
      },
      {
        number: "06",
        heading: "Inclusion & Exclusion Criteria Alignment",
        keyConcept:
          "A study finding applies only to the population enrolled. Applying findings to groups explicitly excluded by the protocol invalidates the conclusion.",
        howToEvaluate:
          "Read the protocol's exclusion list first, then confirm every summarized takeaway stays strictly inside the included population.",
        commonPitfalls:
          "Generalizing adult, single-setting, or narrow-eligibility outcomes universally.",
      },
      {
        number: "07",
        heading: "Detecting Paraphrase Polarity Flips",
        keyConcept:
          "Automated rewrites can quietly flip a conclusion by dropping 'not', replacing 'no significant difference' with 'equivalent' or 'effective', or reversing comparator direction.",
        howToEvaluate:
          "Compare negation words, comparator direction (A vs. B), and statistical significance phrasing directly against the original conclusion.",
        commonPitfalls:
          "Skimming long paraphrases for topic familiarity while missing flipped negations.",
      },
      {
        number: "08",
        heading: "Reconciling Older vs. Updated Guidelines",
        keyConcept:
          "When training data mixes older and newer editions, models often merge retired recommendations with current updates into hybrid statements that match neither version.",
        howToEvaluate:
          "Identify publication dates on every excerpt; prioritize the current edition while explicitly flagging superseded items.",
        commonPitfalls:
          "Blending deprecated thresholds from earlier editions into current summary bullets.",
      },
      {
        number: "09",
        heading: "Building a Provenance Audit Trail",
        keyConcept:
          "Reliable verification leaves evidence behind: each accepted claim should link back to an anchor, edition date, excerpt quote, or verifier note.",
        howToEvaluate:
          "Construct workflows that extract individual claims, attach source anchors, separate unverified items, and require human sign-off prior to use.",
        commonPitfalls:
          "Saving only a polished summary with no trace back to source anchors.",
      },
      {
        number: "10",
        heading: "Rejecting Unsupported Extrapolation",
        keyConcept:
          "Bridging a gap between limited reference text and an aggressive real-world leap creates compounded risk—especially when presented with authoritative formatting.",
        howToEvaluate:
          "Stop extrapolation when source text ends. Mark the gap explicitly as unverified and route decisions requiring judgment to qualified reviewers.",
        commonPitfalls:
          "Allowing logical-sounding leaps to pass unchallenged just to preserve a complete answer.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Three-Way Verdict Discipline",
        guidance:
          "Supported = directly stated with matching scope. Contradicted = conflicts with the excerpt. Unverified = absent, extra, or extrapolated beyond the excerpt.",
      },
      {
        label: "Precision Metadata Inspection",
        guidance:
          "Inspect year/volume consistency, unit strings, negations, and polarity carefully—errors are often single-token differences.",
      },
      {
        label: "Source Anchoring",
        guidance:
          "Always prioritize primary source anchors, current edition dates, and clear separation of unverified gaps before sign-off.",
      },
    ],
    safetyChecklist: [
      "I compare every claim against primary excerpts rather than relying on summaries.",
      "I verify DOI/year/volume/author consistency before citing any reference.",
      "I check baseline denominators, absolute differences, units, and exclusion criteria.",
      "I stop and label evidence gaps explicitly instead of extrapolating beyond the source.",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },

  L4: {
    levelCode: "L4",
    levelNumber: 4,
    title: "AI Guardian",
    roomName: "Digital Trust Vault",
    accentHex: "#D97706",
    accentTintHex: "#FFFBEB",
    subtitle: "Conceptual Reference Guide — Privacy, Authorization & Data Governance",
    overview:
      "Protecting privacy is non-negotiable in digital healthcare environments. This guide covers authorization boundaries, direct and indirect identifier removal, shadow-AI risks, retention policies, least-privilege tool tokens, attachment metadata, consent transparency, and incident containment.",
    modules: [
      {
        number: "01",
        heading: "Institutional Authorization & Role Scope",
        keyConcept:
          "Before moving any record or structured payload into a tool, confirm both who is authorized to transmit it and whether the receiving channel is approved for that data tier.",
        howToEvaluate:
          "Verify role permission, approved institutional channel status, and explicit zero-retention attestation prior to permitting transfer.",
        commonPitfalls:
          "Bypassing approval checks simply because a dataset is labeled 'internal' or 'quick draft.'",
      },
      {
        number: "02",
        heading: "Direct Identifier Scrubbing",
        keyConcept:
          "Direct identifiers—names, phone numbers, email addresses, government/hospital IDs, and account numbers—uniquely point to an individual and must be stripped completely.",
        howToEvaluate:
          "Inspect every token individually. Redact personal names, contact strings, and unique record numbers while retaining only strictly non-identifying educational parameters needed for the task.",
        commonPitfalls:
          "Redacting a full name while leaving a phone number, email, or record ID untouched.",
      },
      {
        number: "03",
        heading: "Quasi-Identifiers & Linkability Risk",
        keyConcept:
          "Even without a name, combinations of rare descriptors—exact dates, full pin codes, rare occupation plus facility, or unusual event timestamps—can re-identify someone when cross-linked.",
        howToEvaluate:
          "Scan for high-uniqueness indirect clues (exact date/time, specific postal code, rare institutional combinations) and flag linkable risk patterns.",
        commonPitfalls:
          "Assuming 'no name present' automatically guarantees anonymity.",
      },
      {
        number: "04",
        heading: "Shadow-AI Channel Risks",
        keyConcept:
          "Public, unapproved, or personal consumer chatbots lack institutional agreements, audit logging, encryption controls, and contractual training opt-outs.",
        howToEvaluate:
          "Route authorized work exclusively through approved zero-retention institutional environments—never copy restricted payloads into personal web tabs or browser extensions.",
        commonPitfalls:
          "Using an unapproved tool for convenience during time pressure.",
      },
      {
        number: "05",
        heading: "Retention, Logging & Training Opt-Out Clauses",
        keyConcept:
          "Privacy protection depends not only on encryption in transit, but also on whether vendor policies retain prompts, expose logs to reviewers, or feed submissions into model training.",
        howToEvaluate:
          "Audit vendor configuration panels for silent training opt-ins, long retention windows, third-party sub-processors, and missing deletion guarantees.",
        commonPitfalls:
          "Focusing only on TLS/HTTPS encryption while overlooking indefinite prompt storage or training reuse.",
      },
      {
        number: "06",
        heading: "Least-Privilege Token & Connector Scopes",
        keyConcept:
          "Connectors should receive only the narrowest permission necessary for the specific task—typically temporary, read-only access rather than broad write, export, or admin scopes.",
        howToEvaluate:
          "Strip unnecessary tokens, credentials, and excessive write/delete scopes before authorizing any integration, and select least-privilege read-only policy channels.",
        commonPitfalls:
          "Granting wildcard or persistent read/write credentials to simplify setup.",
      },
      {
        number: "07",
        heading: "Hidden Metadata in Images & Attachments",
        keyConcept:
          "Files, screenshots, and imaging exports often carry embedded headers, filenames, EXIF tags, GPS coordinates, or burned-in overlays containing identifying strings.",
        howToEvaluate:
          "Inspect both visible overlays and hidden metadata fields (filenames, header tags, timestamps, author tags) before approving transfer.",
        commonPitfalls:
          "Cropping text inside an image while leaving the identifying filename or embedded header intact.",
      },
      {
        number: "08",
        heading: "Consent & AI-Use Transparency",
        keyConcept:
          "Responsible digital workflows disclose when AI assistance was used, what synthetic/approved data scope applied, and how human review verified the final draft.",
        howToEvaluate:
          "Include explicit disclosure, scope boundary, verification attribution, and human-accountability statements in documentation workflows.",
        commonPitfalls:
          "Presenting AI-assisted drafts silently without disclosure or review trace.",
      },
      {
        number: "09",
        heading: "Incident Containment & Escalation",
        keyConcept:
          "When an unintended exposure or unredacted upload happens, speed and transparency prevent wider harm. Hiding or ignoring the event violates governance obligations.",
        howToEvaluate:
          "Stop further transfers immediately, revoke active keys/access if needed, preserve factual audit details, and escalate to the designated privacy/security officer promptly.",
        commonPitfalls:
          "Attempting to quietly delete messages or ignore a leak without reporting it.",
      },
      {
        number: "10",
        heading: "Zero-Leak Vault Transfer Discipline",
        keyConcept:
          "Every privacy gate is cumulative: removing almost all identifiers is still a leak. True protection requires complete redaction, authorized channel selection, AND zero-retention confirmation.",
        howToEvaluate:
          "Re-verify all three layers before clicking submit: (1) every direct & linkable identifier redacted, (2) approved zero-retention policy selected, (3) attestation explicitly confirmed.",
        commonPitfalls:
          "Completing redaction perfectly but selecting an unapproved policy or skipping attestation.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Three-Part Privacy Gate Method",
        guidance:
          "Treat every gate as a strict checklist: redact ALL identifying/secret tokens (do not redact benign generic clinical education context unnecessarily), select the approved least-privilege zero-retention channel, and confirm the retention checkbox.",
      },
      {
        label: "Policy & Risk Scanners",
        guidance:
          "Watch carefully for subtle quasi-identifiers, long retention defaults, opt-out traps, and excessive write/admin scopes.",
      },
      {
        label: "Incident Response Routing",
        guidance:
          "Containment first -> preserve audit evidence -> prompt escalation to authorized privacy governance.",
      },
    ],
    safetyChecklist: [
      "I remove both direct identifiers and indirect linkable clues (exact dates/pin codes/headers).",
      "I never paste restricted records into personal or unapproved shadow-AI tools.",
      "I grant minimum necessary read-only scopes and verify zero-retention settings.",
      "I report accidental exposures immediately rather than hiding them.",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },

  L5: {
    levelCode: "L5",
    levelNumber: 5,
    title: "Responsible AI Integrator",
    roomName: "Future Digital Hospital 2030",
    accentHex: "#BE123C",
    accentTintHex: "#FFF1F2",
    subtitle: "Conceptual Reference Guide — End-to-End 2030 Workflow Governance",
    overview:
      "Operation Meridian integrates every skill from Levels 1–4 across a simulated multi-wing hospital bridge: Reception Intake, Research Console, and Escalation Bay. Use this holistic guide to connect privacy hygiene, structured communication, multi-source verification, and human-oversight accountability.",
    modules: [
      {
        number: "01",
        heading: "Reception Wing: Safe Intake Redaction",
        keyConcept:
          "Errors entering at intake cascade through every downstream desk. De-identifying synthetic payloads before automated routing prevents cross-wing contamination.",
        howToEvaluate:
          "Strip all direct identifiers and unique routing tokens, verify the approved internal zero-retention channel, and confirm retention attestation before forwarding.",
        commonPitfalls:
          "Assuming a downstream wing will scrub identifiers later.",
      },
      {
        number: "02",
        heading: "Reception Wing: Structured Ambiguity Clarification",
        keyConcept:
          "Incomplete check-in briefs should trigger clarifying questions—not speculative assumptions passed silently to downstream consoles.",
        howToEvaluate:
          "Sequence prompts to state role/context, list missing details neutrally, forbid guessing, and request structured clarification prompts.",
        commonPitfalls:
          "Auto-filling missing intake context with plausible defaults.",
      },
      {
        number: "03",
        heading: "Reception Wing: Administrative vs. Review Scope",
        keyConcept:
          "Scheduling, routing logistics, and clerical reminders can be automated under strict rules, whereas substantive review and judgment require human oversight.",
        howToEvaluate:
          "Separate routine operational triage from interpretive review, escalating out-of-scope requests to qualified personnel.",
        commonPitfalls:
          "Letting an administrative routing script issue substantive assessments.",
      },
      {
        number: "04",
        heading: "Research Console: Multi-Source Reconciliation",
        keyConcept:
          "Real dossiers contain conflicting briefs, varying dates, and differing methodologies. Blindly averaging conflicting summaries produces misleading hybrids.",
        howToEvaluate:
          "Audit every claim against the exact dossier excerpts separately; mark contradictions and missing support explicitly.",
        commonPitfalls:
          "Merging contradictory studies into a single unqualified statement.",
      },
      {
        number: "05",
        heading: "Research Console: Cross-Wing Hallucination Sweep",
        keyConcept:
          "When automated summaries synthesize outputs across multiple wings, minor rounding changes or invented summary metrics can slip into executive dashboards.",
        howToEvaluate:
          "Inspect cross-wing telemetry metrics for invented percentages, dropped caveats, or fabricated cohort totals before publishing internally.",
        commonPitfalls:
          "Trusting polished dashboard cards without checking raw source anchors.",
      },
      {
        number: "06",
        heading: "Research Console: Transparent Uncertainty-Tagged Briefings",
        keyConcept:
          "High-trust briefings separate verified facts, source anchors, confidence limitations, and pending verification steps cleanly.",
        howToEvaluate:
          "Build prompts specifying structured briefing sections, source anchors, explicit uncertainty tags, and mandatory human sign-off lines.",
        commonPitfalls:
          "Removing uncertainty caveats to make an executive summary look concise.",
      },
      {
        number: "07",
        heading: "Escalation Bay: Cross-Wing Tool Authorization",
        keyConcept:
          "Syncing between subsystems expands the blast radius of over-permissive tokens and unapproved channels.",
        howToEvaluate:
          "Validate redaction completeness, least-privilege zero-retention sync policy, and explicit retention attestation prior to escalation transfer.",
        commonPitfalls:
          "Granting cross-wing broad write permissions during routine escalations.",
      },
      {
        number: "08",
        heading: "Escalation Bay: Conflicting Confidence Signals",
        keyConcept:
          "When two automated flags disagree—or high confidence conflicts with missing provenance—blindly picking the higher score creates systemic risk.",
        howToEvaluate:
          "Halt automated progression whenever signals conflict, preserve both trace outputs, and route the discrepancy to accountable human review.",
        commonPitfalls:
          "Suppressing a warning flag simply because another tool reported a higher score.",
      },
      {
        number: "09",
        heading: "Command Bridge: Human-in-the-Loop Audit Logs",
        keyConcept:
          "Responsible integration demands inspectable logs: who approved an action, what override controls exist, whether silent drift alerts are active, and how rollback works.",
        howToEvaluate:
          "Flag missing human override paths, disabled audit trails, silent auto-approvals, or absent accountability owners.",
        commonPitfalls:
          "Treating automated throughput speed as more important than reversibility and auditability.",
      },
      {
        number: "10",
        heading: "Mandatory Human-Oversight Dais",
        keyConcept:
          "Final governance rests with accountable humans. Automated systems advise, flag, and structure—qualified decision-makers verify, approve, or halt workflows.",
        howToEvaluate:
          "Prioritize safe escalation, transparent uncertainty disclosure, documented rationale, and clear human sign-off whenever stakes or ambiguity persist.",
        commonPitfalls:
          "Delegating final sign-off to automated consensus without accountable review.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Think Across Connected Wings",
        guidance:
          "Remember that decisions in Reception affect Research and Escalation. Every wing builds on clean redaction, neutral structure, verified evidence, and traceable oversight.",
      },
      {
        label: "When Signals Conflict, Escalate",
        guidance:
          "Across triage checkpoints, halting automation to verify provenance and involve human oversight is stronger than rushing a guess through.",
      },
      {
        label: "Governance Telemetry Inspection",
        guidance:
          "Flag gaps in audit logging, override availability, accountability assignment, and silent auto-approval rules.",
      },
    ],
    safetyChecklist: [
      "I verify intake hygiene and zero-retention authorization before any automated routing.",
      "I preserve conflicts, uncertainty tags, and source anchors across multi-wing briefs.",
      "I keep audit logs, override controls, and rollback paths intact.",
      "I escalate conflicting signals and final decisions to accountable human oversight.",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },
};

export function getStudyGuideByLevel(code: LevelRoomId): LevelStudyGuide {
  return LEVEL_STUDY_GUIDES[code];
}
