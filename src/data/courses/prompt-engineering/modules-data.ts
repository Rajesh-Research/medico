import type { PromptModuleMeta } from "@/data/courses/prompt-engineering/types";

export const PROMPT_MODULES: readonly PromptModuleMeta[] = [
  {
    "moduleNumber": 1,
    "levelCode": "PE1",
    "title": "Foundations: Clear Prompts And Quick Learning",
    "shortTitle": "Foundations & Quick Learning",
    "audience": "First-year learners to early clinical students.",
    "outcome": "Write clear prompts, tailor output length and adapt explanations to the learner.",
    "workflowSteps": [
      "Task",
      "Context",
      "Format",
      "Check"
    ],
    "caseCount": 25,
    "labCount": 8,
    "accentHex": "#2563EB",
    "workedScenario": {
      "situation": "A first-year student is revising cardiac output before a class.",
      "prompt": "Explain cardiac output to a first-year MBBS student in two sentences. Include the relationship between heart rate and stroke volume, and use simple language.",
      "whatToLookFor": "A useful answer defines the volume pumped by the heart per unit of time and relates cardiac output to heart rate and stroke volume. Check the relationship and units in your physiology textbook."
    }
  },
  {
    "moduleNumber": 2,
    "levelCode": "PE1",
    "title": "Learning From Textbooks, Documents And Educational Images",
    "shortTitle": "Textbooks, Docs & Images",
    "audience": "Students studying with supplied material.",
    "outcome": "Ask grounded questions about supplied textbook text, diagrams and learning materials while recognising image limitations.",
    "workflowSteps": [
      "Source",
      "Locate",
      "Explain",
      "Verify"
    ],
    "caseCount": 25,
    "labCount": 8,
    "accentHex": "#1D4ED8",
    "workedScenario": {
      "situation": "A student uploads an educational diagram of a nephron and wants to understand a labelled part.",
      "prompt": "In this teaching diagram, locate the label loop of Henle and explain its role in three points. Say if the label is not legible; do not guess. Use the accompanying textbook caption.",
      "whatToLookFor": "A useful answer identifies the relevant label, limits itself to the requested structure and flags any uncertainty. Compare its description with the diagram and caption; the image itself is not reproduced here."
    }
  },
  {
    "moduleNumber": 3,
    "levelCode": "PE2",
    "title": "Active Learning And Assessment",
    "shortTitle": "Active Learning & Assessment",
    "audience": "Clinical students, trainees and educators.",
    "outcome": "Use dialogue, case simulation, MCQs and feedback to practise retrieval and clinical reasoning.",
    "workflowSteps": [
      "Attempt",
      "Feedback",
      "Recheck",
      "Repeat"
    ],
    "caseCount": 25,
    "labCount": 8,
    "accentHex": "#0D9488",
    "workedScenario": {
      "situation": "A student is practising history taking for a fictional patient with fatigue. The tutor has not yet supplied examination findings.",
      "prompt": "Act as a fictional adult with fatigue for two weeks. Answer one history question at a time using a consistent fictional story. Do not reveal a diagnosis. After ten questions, give feedback and identify missing information.",
      "whatToLookFor": "A useful response stays in the simulated role and waits for questions. The tutor must check the feedback and discuss alternative causes; the fictional dialogue does not establish a clinical diagnosis."
    }
  },
  {
    "moduleNumber": 4,
    "levelCode": "PE4",
    "title": "Advanced Prompting And Evidence Appraisal",
    "shortTitle": "Advanced Prompting & Evidence",
    "audience": "Senior students, residents and researchers.",
    "outcome": "Frame searchable questions, appraise evidence and trace claims to reliable sources.",
    "workflowSteps": [
      "Question",
      "Evidence",
      "Appraise",
      "Apply"
    ],
    "caseCount": 25,
    "labCount": 8,
    "accentHex": "#D97706",
    "workedScenario": {
      "situation": "A learner reads a fictional study summary: 20 of 100 participants in group A and 10 of 100 in group B experienced an outcome. No confidence intervals or design details are supplied.",
      "prompt": "Using only these fictional counts, calculate each event proportion and the absolute difference in percentage points. Show the arithmetic and state what cannot be concluded from the limited information.",
      "whatToLookFor": "The observed proportions are 20% and 10%, a 10 percentage-point difference. This alone does not establish causation, precision or statistical significance. Check the counts, denominators and study design."
    }
  },
  {
    "moduleNumber": 5,
    "levelCode": "PE3",
    "title": "Clinician Workflows, Communication And Safe Oversight",
    "shortTitle": "Clinician Workflows & Oversight",
    "audience": "Clinicians and supervised trainees.",
    "outcome": "Draft communication and administrative materials with qualified human review and privacy safeguards.",
    "workflowSteps": [
      "Draft",
      "Human Review",
      "Correct",
      "Approve"
    ],
    "caseCount": 25,
    "labCount": 8,
    "accentHex": "#7C3AED",
    "workedScenario": {
      "situation": "A clinician is preparing an educational message from a pre-approved fictional instruction: Take the medicine as prescribed and ask the clinic if you have questions.",
      "prompt": "Rewrite the following approved instruction in plain language for a patient. Do not add a dose, a medicine name or new advice: Take the medicine as prescribed and ask the clinic if you have questions.",
      "whatToLookFor": "A useful response keeps both actions and adds no specific drug, dose or treatment claim. The clinician checks wording and suitability before sending; no real patient data are needed."
    }
  },
  {
    "moduleNumber": 6,
    "levelCode": "PE4",
    "title": "Thesis Writing: Outline, Evidence And Content Framing",
    "shortTitle": "Thesis Outline, Evidence & Framing",
    "audience": "Postgraduates, clinician researchers and supervisors.",
    "outcome": "Plan and frame a thesis from authentic evidence, verified sources and real research results.",
    "workflowSteps": [
      "Outline",
      "Evidence",
      "Write",
      "Audit"
    ],
    "caseCount": 25,
    "labCount": 8,
    "accentHex": "#B45309",
    "workedScenario": {
      "situation": "A researcher has an approved study question and a real university thesis template but has not collected results.",
      "prompt": "Using my uploaded university template and approved protocol, outline the thesis chapters. For each subsection list information I must provide. Mark results and discussion as pending; do not create participants, data, ethics approval or references.",
      "whatToLookFor": "A useful outline follows the actual template, distinguishes planned from completed work, and clearly labels missing evidence. The supervisor checks the outline and local rules before writing proceeds."
    },
    "thesisRule": "Prompts support outlining, evidence organisation and wording. The researcher designs and conducts the study, verifies all sources and reports actual methods and results. Follow supervisor, ethics committee, university and target-journal policies."
  }
] as const;
