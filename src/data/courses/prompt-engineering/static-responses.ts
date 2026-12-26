import type {
  PromptCase,
  PromptStaticSimulation,
} from "@/data/courses/prompt-engineering/types";

export const FEATURED_STATIC_SIMULATIONS: Record<
  string,
  PromptStaticSimulation
> = {
  // === LEVEL 1: PE1 BASICS (Module 1 & Module 2) ===
  "1.01": {
    caseId: "1.01",
    isFeatured: true,
    weakPrompt: "Tell me about tachycardia.",
    weakResponse:
      "Tachycardia is a fast heart rate. There are many types including sinus tachycardia, atrial fibrillation, atrial flutter, SVT, and ventricular tachycardia. Causes range from fever, dehydration, anxiety, anemia, and hyperthyroidism to cardiac ischemia. Treatment can include beta blockers, calcium channel blockers, cardioversion, or catheter ablation depending on stability... [Continues for 5 more paragraphs with drug doses and acute ECG algorithms not requested for basic revision.]",
    weakTokens: 420,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Tachycardia refers to a resting heart rate faster than the typical adult upper limit (commonly defined as >100 beats/min in adults). One common clinical context is sinus tachycardia during fever, where increased metabolic demand accelerates the heart's natural pacemaker. [Uncertainty note: adult resting thresholds differ for children and athletes — verify age-specific cut-offs in your approved physiology textbook.]",
    engineeredTokens: 82,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Resting adult rate above 100 bpm; fever is one common physiological trigger. Check in your textbook: adult vs. paediatric reference ranges and the distinction between physiological sinus tachycardia and arrhythmia.",
    whyItSavesTokens:
      "Setting a two-sentence cap plus one clinical context stops the model from dumping ECG subtypes and treatment doses.",
    recipeBreakdown: {
      audience: "For first-year learners to early clinical students",
      task: "define tachycardia and give one clinical context",
      length: "in two sentences",
      format: "concise language",
      uncertainty: "If relevant information is uncertain, say so.",
    },
    verificationChecks: [
      "Confirm adult resting heart-rate threshold in your approved physiology textbook.",
      "Verify that age-specific paediatric thresholds differ from adult values.",
      "Remember: a single example context is never a diagnostic rule.",
    ],
  },
  "1.02": {
    caseId: "1.02",
    isFeatured: true,
    weakPrompt: "Explain cardiac output in detail.",
    weakResponse:
      "Cardiac output (CO) is influenced by preload, afterload, contractility, Lusitropy, Frank-Starling law, Laplace law, and the Fick equation CO = VO2 / (CaO2 - CvO2). It is also measured via thermodilution Swan-Ganz catheters and transthoracic echocardiography VTI... [Too advanced and dense for first-year revision; wastes tokens on ICU monitoring methods.]",
    weakTokens: 445,
    weakMinutes: 5.5,
    weakPasses: 3,
    engineeredResponse:
      "1. Cardiac output is the volume of blood each ventricle pumps in one minute.\n2. It equals heart rate (beats per minute) multiplied by stroke volume (blood ejected per beat).\n3. Increasing either heart rate or stroke volume raises cardiac output when the other factor stays steady.\n4. Typical units are litres per minute (L/min); verify exact resting values in your course physiology text.",
    engineeredTokens: 88,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "CO = HR × SV (blood pumped per ventricle per minute). Check in your textbook: normal adult resting range and the physiological units (mL/beat × beats/min → L/min).",
    whyItSavesTokens:
      "Naming the exact audience (first-year student) and capping at four simple sentences skips ICU catheterisation detail.",
    recipeBreakdown: {
      audience: "explain cardiac output to a first-year student",
      task: "explain cardiac output",
      length: "in four simple sentences",
      format: "Use concise language",
      uncertainty: "If relevant information is uncertain, say so.",
    },
    verificationChecks: [
      "Verify the equation CO = HR × SV and units (mL/beat vs L/min).",
      "Confirm the explanation matches your faculty's resting value range.",
      "Ensure stroke volume is not confused with total blood volume.",
    ],
  },
  "1.03": {
    caseId: "1.03",
    isFeatured: true,
    weakPrompt: "Nephron notes please.",
    weakResponse:
      "The nephron is the functional unit of the kidney. There are about 1 million nephrons per kidney, split into cortical and juxtamedullary nephrons... [Long wall of prose covering embryology, renin-angiotensin-aldosterone signalling, diuretics, and diabetic nephropathy — hard to revise quickly.]",
    weakTokens: 390,
    weakMinutes: 4.5,
    weakPasses: 2,
    engineeredResponse:
      "• Glomerular filtration: forms initial protein-poor filtrate from plasma inside the renal corpuscle.\n• Tubular reabsorption: returns water, glucose, amino acids, and essential ions to blood (mainly proximal tubule).\n• Tubular secretion: actively transfers selected wastes and excess ions into tubular fluid.\n• Concentration and dilution: builds and uses the medullary osmotic gradient (loop of Henle & collecting duct).\n• Fluid and acid–base regulation: fine-tunes water, sodium, potassium, and pH before final urine leaves the collecting duct.",
    engineeredTokens: 102,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Core nephron functions: filter plasma, reclaim essentials, secrete wastes, adjust urine concentration, and balance fluids/pH. Verify which segment performs each process in your textbook diagram.",
    whyItSavesTokens:
      "Structured bullets (exact count: 5) replace long narrative paragraphs with immediately scannable exam notes.",
    recipeBreakdown: {
      audience: "For first-year learners to early clinical students",
      task: "summarise the major functions of the nephron",
      format: "concise bullet points",
      length: "in five concise points",
      uncertainty: "If relevant information is uncertain, say so.",
    },
    verificationChecks: [
      "Check each function maps to the correct nephron segment.",
      "Confirm tubular reabsorption vs secretion direction (lumen to blood vs blood to lumen).",
      "Verify that healthy glomerular filtrate excludes large plasma proteins.",
    ],
  },
  "1.04": {
    caseId: "1.04",
    isFeatured: true,
    weakPrompt: "How do neurons fire?",
    weakResponse:
      "Neurons communicate electrically and chemically using resting membrane potentials maintained by Na+/K+ ATPase pumps, leak channels, ligand-gated channels, graded potentials, EPSPs, IPSPs, myelin sheaths, nodes of Ranvier, neurotransmitters, and synaptic clefts... [Unordered overview buries the exact five stages.]",
    weakTokens: 380,
    weakMinutes: 4.5,
    weakPasses: 3,
    engineeredResponse:
      "1. Resting state: inside of the axon stays negative relative to outside, maintained by leak channels and the Na+/K+ pump.\n2. Threshold & depolarisation: a stimulus opens voltage-gated Na+ channels, driving Na+ inward so membrane potential becomes positive.\n3. Repolarisation: voltage-gated Na+ channels inactivate while voltage-gated K+ channels open, allowing K+ efflux.\n4. Hyperpolarisation (undershoot): slow K+ channel closure briefly makes the membrane more negative than rest.\n5. Recovery & refractory period: ion channels reset so the membrane returns toward resting potential before firing again.",
    engineeredTokens: 112,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Sequence: Rest → Na+ influx (depolarisation) → K+ efflux (repolarisation) → brief undershoot → recovery. Verify exact mV thresholds in your course physiology textbook.",
    whyItSavesTokens:
      "Requesting ordered sequential steps forces the exact physiological timeline without detouring into synaptic pharmacology.",
    recipeBreakdown: {
      audience: "For first-year learners to early clinical students",
      task: "explain the stages of a neuronal action potential in sequence",
      format: "ordered sequential steps",
      length: "using five steps",
      uncertainty: "If relevant information is uncertain, say so.",
    },
    verificationChecks: [
      "Verify ion movement direction (Na+ inward, K+ outward).",
      "Check voltage-gated channel opening vs inactivation timing.",
      "Confirm resting and threshold membrane values against your textbook.",
    ],
  },
  "2.01": {
    caseId: "2.01",
    isFeatured: true,
    weakPrompt: "Summarise my physiology chapter.",
    weakResponse:
      "Here is a general overview from my training memory covering renal physiology, GFR autoregulation, tubuloglomerular feedback, and RAAS... [RISK: Blends outside textbook details with your chapter, so you cannot tell what came from the supplied page!]",
    weakTokens: 430,
    weakMinutes: 6,
    weakPasses: 3,
    engineeredResponse:
      "Source-grounded summary (from supplied excerpt only):\n• Key point 1: Glomerular filtration depends on capillary hydrostatic pressure opposing oncotic and Bowman's capsule pressures.\n• Key point 2: Only small solutes pass freely across the filtration barrier.\n• Key point 3: [NOT STATED IN SUPPLIED EXCERPT] Specific numerical GFR reference values and hormone modulators are absent from this passage — consult the adjacent textbook table before revising.",
    engineeredTokens: 92,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Check the sentence mentioning capillary hydrostatic vs. oncotic pressure in the supplied paragraph. No hormone values appeared in the uploaded text.",
    whyItSavesTokens:
      "Restricting to the supplied passage stops outside memory blending and explicitly separates facts from gaps.",
    recipeBreakdown: {
      source: "Use only the supplied textbook passage",
      task: "summarise key physiological points",
      scope: "do not add outside textbook details",
      format: "short grounded bullet list",
      uncertainty: "Mark missing information as not stated in supplied excerpt.",
    },
    verificationChecks: [
      "Re-read the original textbook paragraph beside every bullet.",
      "Confirm no outside numeric values slipped into the summary.",
      "Cross-check missing details in the full chapter or lecture slides.",
    ],
  },
  "2.02": {
    caseId: "2.02",
    isFeatured: true,
    weakPrompt: "Read this blurry textbook page and give me the exact notes.",
    weakResponse:
      "The table shows a normal serum threshold of 4.5 to 5.2 mmol/L and lists medication dose X = 250 mg twice daily... [CRITICAL ERROR: Guesses numbers from a blurry scan with high confidence!]",
    weakTokens: 320,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Legibility check:\n• Clear text: Heading 'Potassium Regulation — Renal Excretion' is readable.\n• Illegible regions: Column 2 numerical cut-offs and the lower footnote label are blurred and cannot be read reliably.\n• Safe action: I will not guess the blurred numbers. Please upload a sharper photo, zoom into that single table row, or confirm the values from the printed textbook page.",
    engineeredTokens: 84,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Unreadable fields flagged: Column 2 numeric range and bottom footnote. Do not transcribe guessed digits into exam notes.",
    whyItSavesTokens:
      "Explicit permission to refuse illegible text prevents confidently fabricated numbers that waste verification time.",
    recipeBreakdown: {
      source: "uploaded textbook scan",
      task: "identify readable content and flag blurred regions",
      uncertainty: "Say clearly if text is not legible; do not guess.",
    },
    verificationChecks: [
      "Inspect the original printed page for any blurred numerals.",
      "Never memorize guessed units or table cut-offs from OCR/AI output.",
      "Re-photograph with flat lighting if you retry an educational scan.",
    ],
  },
  "2.06": {
    caseId: "2.06",
    isFeatured: true,
    weakPrompt: "Explain this nephron image.",
    weakResponse:
      "The kidney diagram depicts cortical nephrons, juxtaglomerular apparatus, macula densa, vasa recta, ureter, and renal pelvis, and describes chronic kidney disease staging... [Invents structures that may not even be labelled in the image.]",
    weakTokens: 365,
    weakMinutes: 4.5,
    weakPasses: 2,
    engineeredResponse:
      "Focus region — Loop of Henle (teaching diagram + supplied caption):\n• Descending limb: permeable to water; filtrate becomes more concentrated as water moves out.\n• Ascending limb: relatively impermeable to water; actively transports Na+ and Cl− out to build the medullary gradient.\n• Role summary: supports urine concentration alongside the collecting duct.\n• Image caution: Confirm arrow labels and left/right orientation against the faculty-reviewed teaching key.",
    engineeredTokens: 98,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Verify: arrow directions (into vs out of lumen) and whether thin vs thick segments are labelled separately in your diagram.",
    whyItSavesTokens:
      "Focusing on one named label cuts whole-diagram rambling and lowers image misreading risk.",
    recipeBreakdown: {
      source: "teaching diagram and accompanying textbook caption",
      task: "locate the label loop of Henle and explain its role",
      length: "in three points",
      uncertainty: "Say if the label is not legible; do not guess.",
    },
    verificationChecks: [
      "Check labels and limb permeability against your approved textbook key.",
      "Do not rely on general-purpose chatbots for specialised medical scans (e.g., CT) [Ref 1].",
      "Confirm caption text matches the visual arrows.",
    ],
  },
  "2.21": {
    caseId: "2.21",
    isFeatured: true,
    weakPrompt: "Merge these two notes into one summary.",
    weakResponse:
      "Both notes agree that the recommended target is around 130/80 mmHg and suggest starting lifestyle measures for 3–6 months... [ERROR: Silently smooths over a direct contradiction between two source excerpts!]",
    weakTokens: 310,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Conflict comparison (supplied excerpts only):\n• Source A states: 'Initial target threshold cited as <140/90 mmHg (Edition 2018 excerpt).'\n• Source B states: 'Updated target cited as <130/80 mmHg for selected groups (Teaching handout excerpt).'\n• Discrepancy flagged: The two sources differ by 10 mmHg systolic and diastolic and may reflect different publication years or patient subgroups.\n• Action: Do not average or pick one silently — check current national guideline and faculty teaching note.",
    engineeredTokens: 108,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Verify publication date, target population, and exact local exam syllabus guideline before resolving the discrepancy.",
    whyItSavesTokens:
      "Asking specifically for conflicts stops blended hallucinations and surfaces exam-critical updates immediately.",
    recipeBreakdown: {
      source: "two supplied excerpts",
      task: "identify agreements and direct conflicts separately",
      scope: "do not silently merge or pick one side",
      uncertainty: "Flag date/population context that is missing.",
    },
    verificationChecks: [
      "Check publication year and edition of both source documents.",
      "Confirm which local guideline your department teaches for exams.",
      "Verify whether different subgroups explain the apparent difference.",
    ],
  },

  // === LEVEL 2: PE2 FOR MEDICAL DOCTORS (Module 3) ===
  "3.01": {
    caseId: "3.01",
    isFeatured: true,
    weakPrompt: "Give me an anatomy quiz with answers.",
    weakResponse:
      "Q1: What supplies the heart? A1: Coronary arteries. Q2: What passes through the carpal tunnel? A2: Median nerve... [Gives answers immediately underneath — kills active retrieval learning!]",
    weakTokens: 420,
    weakMinutes: 5,
    weakPasses: 2,
    engineeredResponse:
      "Interactive Anatomy Quiz — Question 1 of 5 (Upper Limb)\n\nWhich nerve runs directly posterior to the medial epicondyle of the humerus and is most vulnerable to compression at the elbow?\n\nReply with your single answer first. I will wait for your attempt before revealing the correct answer and short explanation.",
    engineeredTokens: 66,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "After learner answers 'Ulnar nerve': Correct. The ulnar nerve travels in the cubital tunnel behind the medial epicondyle. Quick check: verify which intrinsic hand muscles and sensory area it supplies in your anatomy atlas.",
    whyItSavesTokens:
      "One-question-at-a-time gating prevents generating 10 spoiled answers upfront and forces true retrieval practice.",
    recipeBreakdown: {
      audience: "clinical learners revising anatomy",
      task: "run an interactive quiz",
      format: "one question at a time; wait for attempt",
      scope: "do not reveal answer until user replies",
    },
    verificationChecks: [
      "Verify the anatomical course and nerve supply in your atlas.",
      "Do not rely on AI alone for exam-key disputes.",
      "Note missed items for spaced repetition.",
    ],
  },
  "3.02": {
    caseId: "3.02",
    isFeatured: true,
    weakPrompt: "Make respiratory MCQs.",
    weakResponse:
      "1. Which is true about asthma? A) Wheeze B) Reversible airflow obstruction C) All of the above D) None... [Poor distractor quality, vague stems, 'all of the above' options.]",
    weakTokens: 450,
    weakMinutes: 6,
    weakPasses: 3,
    engineeredResponse:
      "SBA MCQ (Fictional Teaching Vignette)\nA 22-year-old student presents with episodic dry cough and wheeze worse at night, with normal spirometry between episodes. Post-bronchodilator FEV1 increases by 14% and 240 mL during testing.\n\nWhich feature best supports reversible airflow limitation?\nA. Elevated diffusing capacity (DLCO)\nB. Post-bronchodilator FEV1 rise ≥12% and ≥200 mL\nC. Fixed inspiratory flow-loop flattening\nD. Normal resting pulse oximetry\n\n(Attempt your choice before requesting the answer key and distractor rationale.)",
    engineeredTokens: 118,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Answer key: B. Distractors A (restrictive/other patterns), C (extrathoracic upper airway obstruction), and D (does not quantify reversibility) do not define bronchodilator reversibility. Check exact criteria in your local respiratory guideline.",
    whyItSavesTokens:
      "Specifying single-best-answer format with plausible distractors avoids throwing away badly written 'all of the above' drafts.",
    recipeBreakdown: {
      task: "create single-best-answer respiratory MCQs",
      format: "stem + 4 plausible options, hide answer key until requested",
      audience: "clinical students and trainees",
      uncertainty: "Flag local guideline thresholds to verify.",
    },
    verificationChecks: [
      "Confirm spirometry reversibility thresholds in current respiratory guidelines.",
      "Check each distractor is clearly incorrect and unambiguous.",
      "Have faculty review before using in formal assessments.",
    ],
  },
  "3.04": {
    caseId: "3.04",
    isFeatured: true,
    weakPrompt: "Interpret this CBC: Hb 9.8, MCV 72, WBC 7.0, Plt 410.",
    weakResponse:
      "The patient has iron deficiency anemia. Start oral ferrous sulfate 325 mg three times daily and order a colonoscopy right away... [HAZARD: Diagnoses and prescribes without age, sex, clinical history, bleeding screen, or lab reference ranges!]",
    weakTokens: 340,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Educational Pattern Framing (Fictional CBC Only — Not a Patient Diagnosis)\n• Supplied values: Hb 9.8 g/dL, MCV 72 fL, WBC 7.0 ×10⁹/L, Platelets 410 ×10⁹/L.\n• Morphological pattern to discuss: Low MCV suggests a microcytic pattern (compare against lab-specific age/sex reference ranges).\n• Broad educational differentials to study: iron deficiency, thalassaemia trait, selected chronic inflammation patterns.\n• Missing critical context: age, sex, symptoms/bleeding history, diet, ferritin/iron studies, peripheral smear, pregnancy status.",
    engineeredTokens: 112,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Key pitfall: treating microcytosis automatically as iron deficiency without iron studies or considering haemoglobinopathy/bleeding evaluation. Verify lab reference ranges locally.",
    whyItSavesTokens:
      "Framing as educational pattern analysis eliminates unsafe premature prescribing and surfaces exact missing clinical context.",
    recipeBreakdown: {
      source: "fictional blood count values only",
      task: "frame pattern and broad differentials for learning",
      scope: "do not prescribe or state a definitive diagnosis",
      uncertainty: "List missing history and confirmatory tests.",
    },
    verificationChecks: [
      "Confirm lab-specific normal reference intervals for age and sex.",
      "Ensure peripheral smear and iron studies are considered before concluding aetiology.",
      "Never input real patient CBC reports into public tools.",
    ],
  },
  "3.05": {
    caseId: "3.05",
    isFeatured: true,
    weakPrompt: "Let's practice a fatigue case.",
    weakResponse:
      "Patient: Hi Doctor, I have been tired for 2 weeks because of hypothyroidism and anemia. You should ask about TSH, CBC, sleep, and depression... [Spoils the whole exercise immediately!]",
    weakTokens: 360,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Simulated Patient (Fictional Adult — Fatigue Case)\n\"Hello Doctor, thanks for seeing me. I've felt unusually tired for about two weeks and it's making it harder to get through my workday.\"\n\n[Rule active: I will answer only ONE question at a time, stay in character, and hold feedback until you ask 10 questions or type 'END INTERVIEW'.]",
    engineeredTokens: 78,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Sample feedback rubric after 10 questions: Open-ended opening (✓), Duration & onset (✓), Red-flag review (partial — ask about weight loss, fever, bleeding), Medications/sleep/mood (check next). Discuss alternative causes with tutor.",
    whyItSavesTokens:
      "Role-lock rules ('answer one question at a time, do not reveal diagnosis') create a crisp, zero-spoiler OSCE drill.",
    recipeBreakdown: {
      task: "act as a fictional adult with fatigue for two weeks",
      format: "one history question at a time",
      scope: "do not reveal a diagnosis; consistent fictional story",
      uncertainty: "After 10 questions give feedback + missing info.",
    },
    verificationChecks: [
      "Check feedback includes red-flag screening and psychosocial history.",
      "Review alternative differential causes with a clinical tutor.",
      "Use fictional details only — no real ward patients.",
    ],
  },
  "3.10": {
    caseId: "3.10",
    isFeatured: true,
    weakPrompt: "Explain Bayes theorem for diagnosis.",
    weakResponse:
      "P(A|B) = [P(B|A) × P(A)] / P(B). In clinical epidemiology, likelihood ratios modify pre-test odds into post-test odds using a Fagan nomogram... [Dense notation scares learners without intuitive clinical anchoring.]",
    weakTokens: 375,
    weakMinutes: 5,
    weakPasses: 2,
    engineeredResponse:
      "Bayesian Thinking — 3-Step Intuition (Fictional Example)\n1. Pre-test probability: before running a test, your starting likelihood depends on setting/history (e.g., low in screening, higher with classic symptoms).\n2. Test update: even a good test rarely rules everything in alone when baseline prevalence is very low (false positives can outnumber true positives).\n3. Post-test probability: combine starting likelihood with the test result — always interpret in clinical context rather than reading a positive badge in isolation.",
    engineeredTokens: 106,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Quick teaching check: Compare the same 95%-specific test in a 1% prevalence clinic vs a 50% prevalence specialty clinic using a 2×2 table of 1,000 fictional cases.",
    whyItSavesTokens:
      "Plain conceptual steps give immediate intuition before equations, reducing clarification follow-ups.",
    recipeBreakdown: {
      audience: "clinical trainees",
      task: "explain Bayesian reasoning conceptually",
      length: "3 structured steps",
      uncertainty: "Label illustrative numbers as fictional.",
    },
    verificationChecks: [
      "Verify arithmetic independently using a 2×2 contingency table.",
      "Confirm prevalence affects predictive values, not intrinsic sensitivity/specificity.",
      "Discuss clinical pretest assessment with faculty.",
    ],
  },
  "3.11": {
    caseId: "3.11",
    isFeatured: true,
    weakPrompt: "Sensitivity vs specificity?",
    weakResponse:
      "Sensitivity and specificity are important diagnostic test metrics... [Long meandering explanation often mixes up rows vs columns in a 2×2 table and leaves no comparison snapshot.]",
    weakTokens: 350,
    weakMinutes: 4.5,
    weakPasses: 2,
    engineeredResponse:
      "| Metric | Core Question | Formula (2×2) | High Value Helps |\n|---|---|---|---|\n| Sensitivity | Of those WITH condition, % testing positive? | TP / (TP + FN) | Ruling OUT when negative (SnNout — verify prevalence!) |\n| Specificity | Of those WITHOUT condition, % testing negative? | TN / (TN + FP) | Ruling IN when positive (SpPin — verify prevalence!) |\n\nNote: Both depend on the reference standard used in the study; verify disease prevalence before bedside interpretation.",
    engineeredTokens: 105,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "One-line mnemonic caveat: SnNout and SpPin are heuristics — extreme pretest probabilities still change post-test certainty.",
    whyItSavesTokens:
      "A compact 4-column comparison table replaces 4 paragraphs of prose with instant side-by-side accuracy.",
    recipeBreakdown: {
      task: "compare sensitivity versus specificity",
      format: "compact comparison table with 2×2 formulas",
      uncertainty: "Note dependence on reference standard and prevalence.",
    },
    verificationChecks: [
      "Check denominators: Sensitivity uses diseased (TP+FN); Specificity uses non-diseased (TN+FP).",
      "Confirm mnemonic limitations with your biostatistics text.",
      "Distinguish sensitivity/specificity from PPV/NPV.",
    ],
  },
  "3.13": {
    caseId: "3.13",
    isFeatured: true,
    weakPrompt: "Give me OSCE tips for explaining blood tests.",
    weakResponse:
      "Be empathetic, maintain eye contact, wash your hands, introduce yourself, ask if they have questions, summarize the plan... [Generic checklist with no role-play or tailored feedback.]",
    weakTokens: 340,
    weakMinutes: 4,
    weakPasses: 2,
    engineeredResponse:
      "OSCE Practice — Breaking Ambiguous Test News (Fictional Station)\nScenario: Adult learner asks, 'My screening test came back borderline — does that mean I definitely have the illness?'\n\nPlease write your 2–3 sentence spoken reply first. Once you send it, I will score it on:\n1. Clear jargon-free language (0–2)\n2. Direct honest answer about uncertainty (0–2)\n3. Empathetic check-in & next-step plan (0–2)\n[No script spoiler yet — waiting for your draft.]",
    engineeredTokens: 96,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Example coaching tip after reply: Acknowledge worry first, clearly explain 'borderline is not a definite diagnosis', avoid false reassurance, and confirm next review step + invite questions.",
    whyItSavesTokens:
      "Explicit rubric + wait-for-draft turns passive reading into measurable spoken-communication practice.",
    recipeBreakdown: {
      task: "run OSCE communication role play and rubric feedback",
      format: "short fictional cue + 3-domain scoring rubric",
      scope: "wait for learner draft before giving model script",
    },
    verificationChecks: [
      "Align communication rubric with your institution's OSCE marking sheet.",
      "Practise aloud with a peer or supervisor for tone and pacing.",
      "Verify clinical follow-up steps follow local protocols.",
    ],
  },
  "3.14": {
    caseId: "3.14",
    isFeatured: true,
    weakPrompt: "Clean up this shift handover note: guy in bed 4 dizzy, check labs later.",
    weakResponse:
      "Patient is stable and recovering well from dizziness. Probably benign vertigo. Plan: discharge tomorrow if feeling okay... [HAZARD: Invents stability, invents probable diagnosis, and invents a discharge plan!]",
    weakTokens: 295,
    weakMinutes: 4.5,
    weakPasses: 3,
    engineeredResponse:
      "SBAR Handover Practice Draft (Fictional — Using ONLY Supplied Text)\n• S (Situation): Adult in Bed 4 (fictional) reported dizziness — [missing: severity, onset, current status].\n• B (Background): [NOT PROVIDED — confirm age, diagnosis, medications, allergies].\n• A (Assessment): [NOT PROVIDED — confirm current vitals & neurological check].\n• R (Recommendation): Pending lab review noted ('check labs later') — [specify which labs, due time, and escalation trigger].\n\nReminder: Do not fill blank fields with assumptions; complete from verified bedside record.",
    engineeredTokens: 112,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Highest-priority missing handover item: current vital signs, exact pending test names, and who owns actioning the result.",
    whyItSavesTokens:
      "Mapping strictly into S-B-A-R with [NOT PROVIDED] tags exposes dangerous handover omissions in seconds.",
    recipeBreakdown: {
      task: "structure fictional handover notes into SBAR format",
      source: "use only supplied fictional notes",
      scope: "do not invent vitals, diagnosis, or plans",
      uncertainty: "Mark missing fields explicitly.",
    },
    verificationChecks: [
      "Follow your hospital's approved handover standard (e.g., SBAR / I-PASS).",
      "Never include real patient names or bed numbers in public AI tools.",
      "Confirm action owner and escalation timeframe verbally at handover.",
    ],
  },

  // === LEVEL 3: PE3 FOR CLINICIANS & PRACTITIONERS (Module 5) ===
  "5.01": {
    caseId: "5.01",
    isFeatured: true,
    weakPrompt: "Write a patient handout on hydration.",
    weakResponse:
      "Drink 8 to 10 glasses (3 litres) of water every single day, add electrolyte packets twice daily, and avoid all caffeine immediately... [ERROR: Gives blanket volume targets that could harm patients with heart failure or renal fluid restriction!]",
    weakTokens: 380,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Plain-Language Patient Handout Draft (Generic Template — Clinician Review Required)\nHeading: Staying Hydrated Safely\n• Sip fluids regularly across the day unless your doctor has given you a daily fluid limit.\n• Check urine colour as one simple everyday clue (pale straw usually suggests good hydration, though medicines can change colour).\n• Call your clinic if you feel dizzy, cannot keep fluids down, or notice much less urine than usual.\n[Note: No fixed litre target added — clinician must individualise for heart, kidney, or medicine-specific limits.]",
    engineeredTokens: 108,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Readability check: short active sentences, everyday words, clear red-flag action. Have a clinician confirm local language phrasing and individual fluid restrictions.",
    whyItSavesTokens:
      "Constraining to safe, non-prescriptive phrasing avoids editing out risky universal targets later.",
    recipeBreakdown: {
      audience: "adult patient using plain everyday language",
      task: "draft short patient handout from approved points only",
      scope: "no blanket fluid doses or added medical claims",
      uncertainty: "Add clinician review reminder.",
    },
    verificationChecks: [
      "Check suitability for patients with fluid-restriction conditions.",
      "Verify reading level matches patient literacy and preferred language.",
      "Obtain clinician approval before printing or sharing.",
    ],
  },
  "5.02": {
    caseId: "5.02",
    isFeatured: true,
    weakPrompt: "Make discharge instructions for my patient.",
    weakResponse:
      "You are ready to go home! Take ibuprofen 400 mg as needed, follow up in 2 weeks, drive safely tomorrow... [CRITICAL HAZARD: Invents analgesic drug, dose, follow-up interval, and driving clearance without source notes!]",
    weakTokens: 390,
    weakMinutes: 5.5,
    weakPasses: 3,
    engineeredResponse:
      "Discharge Instruction Draft (Based ONLY on Approved Fictional Placeholders)\n• Medicines: Take only the medicines listed on your signed discharge sheet — [Clinician to insert verified schedule].\n• Follow-up: Attend your follow-up visit as scheduled — [Clinician to insert date/clinic].\n• When to seek urgent help: [Clinician to insert condition-specific red flags and local emergency number].\n• Questions: Contact the clinic using the verified number printed on your discharge card.\n\n[Approval gate: Draft requires clinician verification against the signed chart before release.]",
    engineeredTokens: 106,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Missing items before approval: signed medication list, exact follow-up date, condition-specific warning signs, and local contact phone number.",
    whyItSavesTokens:
      "Placeholder gating guarantees zero invented doses, dates, or driving advice slip into patient-facing drafts.",
    recipeBreakdown: {
      task: "structure discharge instructions into clear sections",
      source: "approved fictional instruction points only",
      scope: "use [Clinician to insert] placeholders — do not invent drugs or dates",
      uncertainty: "Add mandatory clinician approval gate.",
    },
    verificationChecks: [
      "Reconcile every medicine, dose, and timing against the signed chart.",
      "Insert exact local urgent-care contact details and red flags.",
      "Confirm patient understands via teach-back before discharge.",
    ],
  },
  "5.03": {
    caseId: "5.03",
    isFeatured: true,
    weakPrompt: "How do I check if the patient understood?",
    weakResponse:
      "Just ask 'Do you have any questions?' and 'Do you understand everything we discussed?'... [Poor practice: yes/no questions routinely get polite 'yes' answers even when key steps are misunderstood.]",
    weakTokens: 250,
    weakMinutes: 3.5,
    weakPasses: 2,
    engineeredResponse:
      "Teach-Back Questions (Open, Non-Judgemental — Adapting Approved Instruction)\n1. \"To make sure I explained this clearly, how will you explain when to take this medicine to someone at home?\"\n2. \"If you notice questions about your medicine later this week, what will you do next?\"\n\nWhy this works: Places clarity responsibility on the clinician, avoids yes/no answers, and stays faithful to the approved instruction without adding new medical advice.",
    engineeredTokens: 92,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Follow-up phrasing if unsure: 'Let me say that in a clearer way and we can walk through it together.' Use a qualified medical interpreter when needed.",
    whyItSavesTokens:
      "Asking for 2 non-leading teach-back prompts yields directly usable consultation phrasing in one step.",
    recipeBreakdown: {
      task: "create open-ended teach-back questions",
      audience: "clinician speaking with patient in plain language",
      length: "2 concise prompts",
      scope: "avoid yes/no phrasing and do not add new advice",
    },
    verificationChecks: [
      "Confirm tone is respectful and never sounds like testing the patient.",
      "Involve a qualified interpreter if language differs — do not rely on AI translation alone.",
      "Document misunderstandings and re-teach clearly.",
    ],
  },
  "5.04": {
    caseId: "5.04",
    isFeatured: true,
    weakPrompt: "Write a consent form telling the patient to choose option A.",
    weakResponse:
      "Option A is clearly the best choice with minimal risk and fast recovery, so please sign below to proceed today... [ETHICAL VIOLATION: Steering language compromises informed consent and omits balanced alternatives and uncertainties!]",
    weakTokens: 320,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Balanced Consent Discussion Aid (Draft — Clinician & Policy Review Required)\n• Purpose of proposed option: [Insert approved explanation].\n• Potential benefits: [Insert verified clinician-sourced benefits].\n• Potential risks & uncertainties: [Insert verified common & serious risks].\n• Reasonable alternatives (including declining or watchful waiting): [Insert options].\n• Patient values & questions prompt: 'What matters most to you before deciding?'\n\n[Not a legal consent form. Use only institutional approved forms with qualified clinician discussion.]",
    engineeredTokens: 102,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Check balance: are risks and the option to decline given equal neutral space alongside benefits? Confirm legal consent requirements locally.",
    whyItSavesTokens:
      "Structured neutral slots prevent persuasive bias and keep drafting strictly subordinate to institutional consent policy.",
    recipeBreakdown: {
      task: "draft a balanced consent discussion aid outline",
      scope: "neutral phrasing; include risks, alternatives, and declining",
      uncertainty: "Mark placeholders and state not a legal form.",
    },
    verificationChecks: [
      "Ensure institutional legal consent templates are used for signatures.",
      "Verify benefits/risks numerically from validated patient-facing data.",
      "Confirm patient capacity, voluntariness, and questions answered.",
    ],
  },
  "5.06": {
    caseId: "5.06",
    isFeatured: true,
    weakPrompt: "List questions patients should ask doctors.",
    weakResponse:
      "Ask about every possible rare genetic test, latest experimental biologic drugs, and second opinions at foreign centres... [Overwhelming and irrelevant for a short routine outpatient visit.]",
    weakTokens: 360,
    weakMinutes: 4.5,
    weakPasses: 2,
    engineeredResponse:
      "Patient Appointment Prep Card (3 Focused Questions — Plain Language)\n1. \"What is the main purpose of today's visit or suggested test?\"\n2. \"What are my choices, including waiting or no change, and what should I watch for?\"\n3. \"What is the next step, and how do I reach the clinic if I have questions?\"\n\nTip: Bring a written list of current medicines and any allergies (do not upload personal records to public AI apps).",
    engineeredTokens: 92,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Shorter pocket version: (1) What is the main issue? (2) What should I do next? (3) When should I call back?",
    whyItSavesTokens:
      "A 3-question cap fits a single clinic visit and empowers patients without inflating anxiety.",
    recipeBreakdown: {
      audience: "patient preparing for a brief clinic visit",
      task: "draft appointment preparation questions",
      length: "3 plain-language questions",
      scope: "general visit framing only; no disease claims",
    },
    verificationChecks: [
      "Confirm wording feels supportive for diverse literacy levels.",
      "Remind patients not to enter identifying health details into public apps.",
      "Review with clinic nurse or educator before distribution.",
    ],
  },
  "5.08": {
    caseId: "5.08",
    isFeatured: true,
    weakPrompt: "Make my rough note look like a full SOAP note.",
    weakResponse:
      "S: Denies chest pain or SOB. O: BP 120/80, HR 72, chest clear bilaterally. A: Likely viral URI. P: Symptomatic care... [CRITICAL ERROR: Fabricates negative symptoms and normal vital signs that were never measured!]",
    weakTokens: 340,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "SOAP Structure (Preserving ONLY Supplied Fictional Facts)\n• S (Subjective): Mild dry cough for 3 days (fictional note). [Unreported: fever, dyspnoea, chest pain, red flags.]\n• O (Objective): [NOT SUPPLIED — vitals and physical exam not recorded.]\n• A (Assessment): [NOT SUPPLIED — clinician must enter clinical impression.]\n• P (Plan): [NOT SUPPLIED — clinician must enter approved management & follow-up.]\n\nRule: No normal vitals or pertinent negatives were invented.",
    engineeredTokens: 94,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Verify every empty section against bedside records before signing. Never sign an auto-filled note containing unmeasured findings.",
    whyItSavesTokens:
      "Explicit evidence preservation stops fabricated normal exams — the single most dangerous AI documentation bug.",
    recipeBreakdown: {
      source: "rough fictional clinical note only",
      task: "reformat into SOAP headings",
      scope: "preserve exact facts; do not invent normal exams or negatives",
      uncertainty: "Insert [NOT SUPPLIED] for every missing section.",
    },
    verificationChecks: [
      "Audit every single positive and negative statement against actual bedside observations.",
      "Never paste real patient notes into unapproved public AI platforms.",
      "Clinician takes full medico-legal responsibility for signed notes.",
    ],
  },
  "5.10": {
    caseId: "5.10",
    isFeatured: true,
    weakPrompt: "Draft a referral letter for a fictional patient.",
    weakResponse:
      "Dear Colleague, please urgently admit this patient for suspected severe coronary disease and repeat angiogram... [Invents urgency, diagnosis, and requested invasive procedure!]",
    weakTokens: 315,
    weakMinutes: 4.5,
    weakPasses: 3,
    engineeredResponse:
      "Structured Referral Letter Skeleton (Fictional Template — No Real Identifiers)\nTo: [Specialty / Clinician Name]\nReason for referral: [Insert verified clinical question]\nRelevant history supplied: [Insert verified facts only]\nInvestigations attached: [List actual reports & dates — do not summarise unread scans]\nUrgency classification: [Clinician to confirm routine vs urgent per local pathway]\nPending items & sender contact: [Insert clinic contact]\n\n[Human review required before sending via approved hospital channel.]",
    engineeredTokens: 96,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Checklist before sending: verify attachments match patient ID inside the secure EHR, confirm urgency tier, and state one crisp referral question.",
    whyItSavesTokens:
      "A reusable skeleton ensures clean colleague-to-colleague communication without invented clinical urgency.",
    recipeBreakdown: {
      audience: "receiving specialist colleague",
      task: "draft referral letter structure",
      scope: "placeholders only; do not invent urgency or diagnoses",
      uncertainty: "Include human verification & secure channel notice.",
    },
    verificationChecks: [
      "Send referrals exclusively through approved encrypted hospital channels.",
      "Confirm urgency matches local referral criteria.",
      "Double-check investigation dates and exact clinical question.",
    ],
  },
  "5.15": {
    caseId: "5.15",
    isFeatured: true,
    weakPrompt: "Convince the patient to pick Option 1 over Option 2.",
    weakResponse:
      "Option 1 is clearly superior for everyone. Patients who pick Option 2 often regret waiting... [Biased framing undermines shared decision making and patient autonomy.]",
    weakTokens: 280,
    weakMinutes: 4,
    weakPasses: 2,
    engineeredResponse:
      "Shared Decision-Making Options Grid (Neutral Framing — Fictional Placeholders)\n| Dimension | Option A | Option B | Watchful Waiting |\n|---|---|---|---|\n| Goal / What it involves | [Verified fact] | [Verified fact] | [Verified fact] |\n| Expected benefit | [Source figure] | [Source figure] | [Source figure] |\n| Possible burden / risk | [Source figure] | [Source figure] | [Source figure] |\n| What matters to patient | [Discuss] | [Discuss] | [Discuss] |\n\nNote: Use validated absolute risk numbers when comparing options; verify locally.",
    engineeredTokens: 108,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Check symmetry: Are benefits, harms, and lifestyle trade-offs written in balanced plain language across all columns?",
    whyItSavesTokens:
      "A neutral side-by-side matrix makes trade-offs transparent and protects autonomy in one pass.",
    recipeBreakdown: {
      task: "compare options neutrally for shared decision making",
      format: "balanced side-by-side options table",
      scope: "no persuasive steering; include watchful waiting",
      uncertainty: "Mark placeholders for verified absolute risk figures.",
    },
    verificationChecks: [
      "Populate risk/benefit cells only from validated patient decision aids.",
      "Use natural frequencies / absolute risks rather than relative hype.",
      "Invite patient values and preferred level of involvement.",
    ],
  },

  // === LEVEL 4: PE4 FOR PROFESSIONALS & RESEARCHERS (Module 4 & Module 6) ===
  "4.01": {
    caseId: "4.01",
    isFeatured: true,
    weakPrompt: "Give me a research topic on diabetes.",
    weakResponse:
      "You could study whether new AI diabetes cures improve outcomes everywhere, or test diet vs drugs in 5,000 patients... [Unsearchable, vague, lacks population, comparator, timeframe, and primary outcome!]",
    weakTokens: 390,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Draft PICO Framework (Educational Example — Confirm Scope with Supervisor)\n• P (Population): Adults with type 2 diabetes attending outpatient primary care.\n• I (Intervention): Structured SMS medication reminder programme.\n• C (Comparator): Usual clinic care without automated reminders.\n• O (Outcome): Change in HbA1c at 6 months (and adherence metric — define measurement tool).\n• Draft question: 'In adults with type 2 diabetes in primary care, do structured SMS reminders compared with usual care change HbA1c over 6 months?'\n• Gaps to confirm: clinic setting, exact HbA1c threshold, feasible sample size, ethics scope.",
    engineeredTokens: 124,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Missing details to refine before searching: age band, baseline HbA1c criteria, minimum follow-up window, and study design filter (RCT vs cohort).",
    whyItSavesTokens:
      "Breaking straight into P-I-C-O yields a database-ready question instead of broad unusable topic brainstorming.",
    recipeBreakdown: {
      task: "construct a searchable PICO framework",
      format: "P / I / C / O bullets + one research question",
      uncertainty: "List unconfirmed inclusion criteria and feasibility gaps.",
    },
    verificationChecks: [
      "Check novelty and existing reviews in PubMed / Cochrane before committing.",
      "Confirm outcomes are measurable, predefined, and clinically meaningful.",
      "Review scope and ethics feasibility with your research supervisor.",
    ],
  },
  "4.02": {
    caseId: "4.02",
    isFeatured: true,
    weakPrompt: "What words should I search for SMS reminders in diabetes?",
    weakResponse:
      "Just search 'diabetes SMS reminder HbA1c study' on Google Scholar... [Misses synonyms, controlled vocabulary MeSH terms, and structured AND/OR concept blocks.]",
    weakTokens: 290,
    weakMinutes: 4,
    weakPasses: 2,
    engineeredResponse:
      "Search Concept Map (Verify Every MeSH Term in NLM MeSH Browser)\n• Concept 1 — Population: \"Diabetes Mellitus, Type 2\" [verify MeSH] | type 2 diabetes | T2DM | adult onset diabetes\n• Concept 2 — Intervention: \"Text Messaging\" [verify MeSH] | SMS | mobile reminder | mHealth message\n• Concept 3 — Outcome: \"Glycated Hemoglobin\" [verify MeSH] | HbA1c | A1c | glycaemic control\n\nCombine blocks with OR within concepts, AND between concepts. Verify exact current MeSH headings directly on PubMed before running.",
    engineeredTokens: 108,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Do not add Concept 3 (outcome) prematurely if your initial scoping search returns too few hits — test Concepts 1 AND 2 first.",
    whyItSavesTokens:
      "Grouping synonyms into explicit concept blocks prevents missed papers and redundant trial-and-error searches.",
    recipeBreakdown: {
      task: "map search concepts and synonyms for database querying",
      format: "grouped concept blocks (AND/OR ready)",
      uncertainty: "Mark every MeSH term for direct NLM verification.",
    },
    verificationChecks: [
      "Verify every proposed MeSH heading exists exactly in the NLM MeSH Browser.",
      "Confirm British and American spelling variants (e.g., glycaemic / glycemic).",
      "Consult a medical librarian for systematic reviews (PRISMA-S).",
    ],
  },
  "4.03": {
    caseId: "4.03",
    isFeatured: true,
    weakPrompt: "Write a final PubMed query for me and say how many papers it gets.",
    weakResponse:
      "Here is the query: (diabetes AND SMS) OR HbA1c AND RCT. This retrieves 1,428 peer-reviewed papers with 92% recall... [CRITICAL ERRORS: Broken Boolean parentheses AND completely fabricated PubMed hit count!]",
    weakTokens: 320,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Draft PubMed Boolean String (Test Live & Verify MeSH Directly in PubMed)\n(\n  \"Diabetes Mellitus, Type 2\"[Mesh] OR \"type 2 diabetes\"[tiab] OR \"T2DM\"[tiab]\n)\nAND\n(\n  \"Text Messaging\"[Mesh] OR \"SMS\"[tiab] OR \"text message*\"[tiab]\n)\n\nNote: I cannot execute live PubMed searches or report hit counts. Test this draft in PubMed, inspect 'Search Details' for translation errors, and confirm key known sentinel papers are captured.",
    engineeredTokens: 102,
    engineeredMinutes: 1,
    engineeredPasses: 1,
    followUpResponse:
      "Common pitfall check: notice parentheses wrap each OR group separately so AND joins concepts cleanly (avoiding operator-precedence bugs).",
    whyItSavesTokens:
      "Explicit parentheses and refusal to invent hit counts prevent broken systematic-review searches and fabricated PRISMA numbers.",
    recipeBreakdown: {
      task: "draft PubMed Boolean search string with proper parentheses",
      format: "clean block-indented query",
      uncertainty: "Never invent hit counts; require live PubMed testing.",
    },
    verificationChecks: [
      "Verify parentheses and OR/AND grouping inside PubMed 'Search Details'.",
      "Confirm hit counts directly from PubMed — record exact date searched.",
      "Test recall against 2–3 known relevant sentinel studies.",
    ],
  },
  "4.08": {
    caseId: "4.08",
    isFeatured: true,
    weakPrompt: "Group A had 20/100 events and Group B had 10/100. Prove A works twice as well.",
    weakResponse:
      "Yes! Group A doubles outcomes (100% relative increase), proving strong causal efficacy and recommending immediate guideline adoption... [ERROR: Confuses relative vs absolute difference and assumes causation without design/CI data!]",
    weakTokens: 310,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Arithmetic From Supplied Fictional Counts Only\n• Group A: 20 / 100 = 20% (0.20)\n• Group B: 10 / 100 = 10% (0.10)\n• Absolute risk difference (ARD): 20% − 10% = 10 percentage points\n• Relative ratio (A / B): 20% / 10% = 2.0 (100% relative increase)\n\nCannot conclude from counts alone: whether the outcome is beneficial or harmful, causation, randomisation/confounding control, confidence intervals, p-value, or clinical importance.",
    engineeredTokens: 112,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Always pair relative ratios (e.g., '2×') with absolute event rates ('10 vs 20 per 100') and baseline risk so readers do not overestimate effect size.",
    whyItSavesTokens:
      "Showing step-by-step arithmetic plus 'cannot conclude' boundaries prevents statistical spin.",
    recipeBreakdown: {
      source: "supplied fictional counts only",
      task: "compute proportions, absolute difference, and relative ratio",
      format: "transparent arithmetic steps",
      uncertainty: "State explicitly what cannot be concluded.",
    },
    verificationChecks: [
      "Re-compute every numerator, denominator, and percentage independently.",
      "Verify whether the event is desirable (benefit) or undesirable (harm).",
      "Request confidence intervals and study design details before interpreting.",
    ],
  },
  "4.20": {
    caseId: "4.20",
    isFeatured: true,
    weakPrompt: "Is this AI summary good? It sounds very confident.",
    weakResponse:
      "Yes, this paragraph reads professionally and covers the topic smoothly, so it is ready to include in your journal review... [CONFIRMATION BIAS: Confuses fluent tone with factual accuracy!]",
    weakTokens: 270,
    weakMinutes: 4,
    weakPasses: 3,
    engineeredResponse:
      "Adversarial Audit of Supplied AI Paragraph\n• Unsupported claims to verify: check every prevalence percentage, p-value, and causal verb ('proves', 'causes') against primary PDFs.\n• Reference check: verify author names, year, journal, volume, and DOI individually — LLMs can blend real authors into fabricated titles.\n• Missing counter-evidence: identify limitations, null trials, and heterogeneity omitted by the smooth summary.\n• Verdict: Fluency ≠ accuracy. Do not cite until every claim links to a retrieved primary source.",
    engineeredTokens: 108,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Flagged risk rank: (1) unverified citations/DOIs, (2) numerical swaps, (3) overstated causal verbs.",
    whyItSavesTokens:
      "Adversarial audit framing switches the model from polite agreement to concrete failure-mode hunting.",
    recipeBreakdown: {
      task: "critically audit a supplied AI-generated answer for flaws",
      scope: "ignore fluency; hunt unsupported claims, citation risk, omissions",
      uncertainty: "Require primary source retrieval for every claim.",
    },
    verificationChecks: [
      "Check every DOI/PMID directly on PubMed or Crossref.",
      "Confirm no fabricated or mismatched author-title pairs exist.",
      "Inspect primary study tables rather than relying on secondary summaries.",
    ],
  },
  "6.01": {
    caseId: "6.01",
    isFeatured: true,
    weakPrompt: "Give me a guaranteed novel MD thesis topic.",
    weakResponse:
      "Nobody has ever studied AI diagnostics in rural hospitals — this groundbreaking topic guarantees publication in a top journal... [ERROR: Cannot verify global novelty and ignores ethics, data access, and timeframe!]",
    weakTokens: 340,
    weakMinutes: 5,
    weakPasses: 3,
    engineeredResponse:
      "Focused Thesis Topic Options (Feasibility Prompts — Novelty NOT Claimed)\n1. Audit of discharge summary completeness using a standardised rubric (Retrospective chart audit).\n2. Cross-sectional survey of resident perceptions regarding AI tool verification policies.\n3. Pilot evaluation of structured SBAR handover checklists on documentation clarity.\n\nFeasibility checks before selecting: (a) accessible population in your timeframe, (b) available validated tool, (c) institutional ethics clearance, (d) supervisor expertise. Run a real PubMed search before claiming novelty.",
    engineeredTokens: 112,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Claims needing verification: conduct systematic literature search to confirm what already exists in your country and specialty.",
    whyItSavesTokens:
      "Focusing on feasible designs and explicit checks avoids chasing unpublishable 'guaranteed novelty' claims.",
    recipeBreakdown: {
      audience: "postgraduates, clinician researchers and supervisors",
      task: "propose focused thesis topics with feasibility questions",
      scope: "do not claim novelty or invent data",
      uncertainty: "Require actual literature search & supervisor review.",
    },
    verificationChecks: [
      "Verify novelty through real systematic database searches (PubMed/Embase).",
      "Discuss sample size, timeframe, and ethics approval with supervisor.",
      "Confirm alignment with university dissertation regulations.",
    ],
  },
  "6.08": {
    caseId: "6.08",
    isFeatured: true,
    weakPrompt: "Find 15 real papers for my thesis literature review.",
    weakResponse:
      "1. Smith J, et al. (2023) Lancet 401:112-120... 2. Patel R, et al. (2022) NEJM 387:44... [CRITICAL INTEGRITY RISK: General LLMs routinely fabricate plausible-sounding citations and page numbers!]",
    weakTokens: 480,
    weakMinutes: 8,
    weakPasses: 4,
    engineeredResponse:
      "Thesis Literature Search Plan (No Citations Generated)\n• Suggested databases: PubMed/MEDLINE, Embase or Scopus (per library access), Cochrane Library, plus institutional thesis repository.\n• Concept structure: [Population] AND [Exposure/Intervention] (+ optional validated study-design filter).\n• Screening log fields to track: Date searched, exact query string, database hit count, duplicates removed, inclusion/exclusion reason.\n\nIntegrity rule: I will not fabricate paper titles, authors, or DOIs. Retrieve and read every full text yourself before citing.",
    engineeredTokens: 110,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Save exact query strings and search dates in a spreadsheet immediately so your Methods chapter stays PRISMA-auditable.",
    whyItSavesTokens:
      "Refusing fabricated citations prevents hours wasted hunting ghost papers and safeguards thesis integrity [Ref 3].",
    recipeBreakdown: {
      task: "draft a reproducible literature search strategy & screening log",
      scope: "do not invent papers, authors, or DOIs",
      uncertainty: "Mark items requiring database access and librarian check.",
    },
    verificationChecks: [
      "Run searches directly in indexed academic databases.",
      "Verify every reference inside the actual downloaded PDF.",
      "Log screening counts transparently for supervisor & EQUATOR review.",
    ],
  },
  "6.25": {
    caseId: "6.25",
    isFeatured: true,
    weakPrompt: "Write a disclosure saying I barely used AI and skip the details.",
    weakResponse:
      "No AI tools were meaningfully used in preparing this manuscript, and all writing was entirely manual... [INTEGRITY VIOLATION: Conceals actual AI use and contradicts ICMJE & journal disclosure policies!]",
    weakTokens: 240,
    weakMinutes: 4,
    weakPasses: 3,
    engineeredResponse:
      "Factual AI-Use Disclosure Draft (Fill Brackets Strictly From Your Real Log)\n\"During preparation of this [thesis / manuscript], the author used [Tool name and version / date] solely for [specific tasks actually performed, e.g., chapter outline brainstorming and language clarity editing of author-drafted text]. All scientific design, data collection, statistical analysis, citation verification, and final wording were performed and verified by the author(s), who take full accountability for the work.\"\n\n[Verify against university thesis rules and target journal ICMJE policy before submission [Ref 3].]",
    engineeredTokens: 114,
    engineeredMinutes: 1.5,
    engineeredPasses: 1,
    followUpResponse:
      "Confirm whether your journal requires AI disclosure in Methods, Acknowledgements, cover letter, or a dedicated submission form.",
    whyItSavesTokens:
      "A clean bracketed template keyed to your real AI log produces transparent, policy-ready wording in one pass.",
    recipeBreakdown: {
      source: "actual AI-use log and institutional policy",
      task: "draft factual AI-use disclosure statement",
      scope: "list exact tool, use, and human verification; no hiding",
      uncertainty: "Leave bracketed items for author to complete truthfully.",
    },
    verificationChecks: [
      "Cross-check exact tool name, version, and tasks against your AI-use log.",
      "Confirm university thesis and journal ICMJE disclosure placement [Ref 3].",
      "Remember: AI cannot be listed as an author; humans remain accountable.",
    ],
  },
};

function countApproxTokens(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(24, Math.round(words * 1.35));
}

/**
 * Deterministic 100% static simulation resolver for ALL 150 workbook cases.
 * ZERO runtime LLM calls or external APIs are ever executed.
 */
export function getStaticSimulationForCase(
  promptCase: PromptCase
): PromptStaticSimulation {
  const featured = FEATURED_STATIC_SIMULATIONS[promptCase.id];
  if (featured) {
    return featured;
  }

  const weakPrompt = `Help me with ${promptCase.title.toLowerCase()}.`;
  const weakTokens = 320 + ((promptCase.caseNumber * 17 + promptCase.moduleNumber * 29) % 140);
  const weakMinutes = Number((4 + (promptCase.caseNumber % 3) * 0.5).toFixed(1));
  const engineeredTokens = Math.min(
    138,
    Math.max(76, countApproxTokens(promptCase.goal) + 64)
  );
  const engineeredMinutes = 1.5;

  const isSourceBounded =
    promptCase.moduleNumber === 2 ||
    promptCase.moduleNumber === 4 ||
    promptCase.moduleNumber === 5 ||
    promptCase.moduleNumber === 6;

  return {
    caseId: promptCase.id,
    isFeatured: false,
    weakPrompt,
    weakResponse:
      `Here is a broad, unstructured overview of "${promptCase.title}" mixing general background, tangential subtopics, and unverified details...\n\n` +
      `[Why this wastes time & tokens: No audience boundary, no source restriction, no format limit, and no uncertainty check. You would need 2–3 extra follow-up prompts just to trim and verify it.]`,
    weakTokens,
    weakMinutes,
    weakPasses: 3,
    engineeredResponse:
      `Structured Static Example — Case ${promptCase.id}: ${promptCase.title} (${promptCase.technique})\n\n` +
      `• Direct Goal Addressed: ${promptCase.goal}\n` +
      `• Audience Alignment: Tailored for ${promptCase.audience.toLowerCase()}.\n` +
      (isSourceBounded
        ? `• Source Boundary Applied: Restricts output to supplied/authorised fictional material only; marks missing items clearly as [NOT PROVIDED] rather than guessing.\n`
        : `• Concise Boundary Applied: Keeps detail strictly scoped to the learning objective without unrelated disease lists or drug doses.\n`) +
      `• Key Check Before Use: ${promptCase.reviewBeforeUsing}\n\n` +
      `[Static Standard LLM Output Pattern — zero live API invoked. Compare this disciplined structure with the broad weak draft.]`,
    engineeredTokens,
    engineeredMinutes,
    engineeredPasses: 1,
    followUpResponse:
      `Follow-Up Check (Static Example): Re-check every point generated for "${promptCase.title}" against your authorised source, trim extra filler, and verify: ${promptCase.reviewBeforeUsing}`,
    whyItSavesTokens: `Applying "${promptCase.technique}" sets clear task boundaries, audience level, and verification rules upfront so you get a usable draft in one pass.`,
    recipeBreakdown: {
      audience: promptCase.audience,
      task: promptCase.goal,
      format: promptCase.technique,
      source: isSourceBounded
        ? "Supplied / authorised material only"
        : "Approved course textbook / notes",
      uncertainty: "Flag missing or uncertain claims explicitly.",
    },
    verificationChecks: [
      promptCase.reviewBeforeUsing,
      "Confirm no real patient identifiers or confidential records are included.",
      "Verify factual claims, citations, and numerical values against the primary source.",
    ],
  };
}
