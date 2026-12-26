import type { PromptCase, PromptPracticeLab } from "@/data/courses/prompt-engineering/types";

export const PE2_CASES: readonly PromptCase[] = [
  {
    "id": "3.01",
    "moduleNumber": 3,
    "caseNumber": 1,
    "title": "Interactive anatomy quiz",
    "audience": "Clinical students, trainees and educators",
    "technique": "One question at a time",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Quiz me on the cardiac chambers, one question at a time, and explain the answer after I respond.",
    "techniqueDetail": "One question at a time. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, quiz me on the cardiac chambers, one question at a time, and explain the answer after I respond. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check the answer key against a standard anatomy text.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.02",
    "moduleNumber": 3,
    "caseNumber": 2,
    "title": "Respiratory MCQs",
    "audience": "Clinical students, trainees and educators",
    "technique": "Single-best-answer format",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Create three single-best-answer questions on respiratory physiology with explanations for each option.",
    "techniqueDetail": "Single-best-answer format. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, create three single-best-answer questions on respiratory physiology with explanations for each option. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check all options and rationales with faculty or a trusted source.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.03",
    "moduleNumber": 3,
    "caseNumber": 3,
    "title": "Renal flashcards",
    "audience": "Clinical students, trainees and educators",
    "technique": "Spaced retrieval",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Create six concise flashcards from supplied renal notes and ask them in mixed order.",
    "techniqueDetail": "Spaced retrieval. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, create six concise flashcards from supplied renal notes and ask them in mixed order. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check the cards against the original notes.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.04",
    "moduleNumber": 3,
    "caseNumber": 4,
    "title": "Blood count interpretation",
    "audience": "Clinical students, trainees and educators",
    "technique": "Educational data framing",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "For the fictional values provided by the instructor, ask what additional context is needed before interpretation.",
    "techniqueDetail": "Educational data framing. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, for the fictional values provided by the instructor, ask what additional context is needed before interpretation. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check units, reference ranges and educational answer key.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.05",
    "moduleNumber": 3,
    "caseNumber": 5,
    "title": "History-taking simulation",
    "audience": "Clinical students, trainees and educators",
    "technique": "Role play",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Play a fictional patient with abdominal pain and answer only the history question I ask.",
    "techniqueDetail": "Role play. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, play a fictional patient with abdominal pain and answer only the history question I ask. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Review missed history questions with faculty; do not use for real triage.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.06",
    "moduleNumber": 3,
    "caseNumber": 6,
    "title": "Focused examination checklist",
    "audience": "Clinical students, trainees and educators",
    "technique": "Checklist",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Create a study checklist for a cardiovascular examination based on my supplied curriculum.",
    "techniqueDetail": "Checklist. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, create a study checklist for a cardiovascular examination based on my supplied curriculum. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Compare with the local clinical skills checklist.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.07",
    "moduleNumber": 3,
    "caseNumber": 7,
    "title": "Differential diagnosis learning",
    "audience": "Clinical students, trainees and educators",
    "technique": "Hypothesis comparison",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "For a fictional case of fatigue, list educational differential categories and findings that distinguish them.",
    "techniqueDetail": "Hypothesis comparison. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, for a fictional case of fatigue, list educational differential categories and findings that distinguish them. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check with faculty and avoid assuming a real diagnosis.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.08",
    "moduleNumber": 3,
    "caseNumber": 8,
    "title": "Red flags in headache",
    "audience": "Clinical students, trainees and educators",
    "technique": "Safety-first classification",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "For a fictional teaching case, identify headache features that warrant urgent clinical assessment and explain why.",
    "techniqueDetail": "Safety-first classification. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, for a fictional teaching case, identify headache features that warrant urgent clinical assessment and explain why. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Verify urgency and action against current local teaching and protocols.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.09",
    "moduleNumber": 3,
    "caseNumber": 9,
    "title": "Reasoning with missing data",
    "audience": "Clinical students, trainees and educators",
    "technique": "Ask before deciding",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Review a fictional fever case and list missing history, examination and context needed before interpretation.",
    "techniqueDetail": "Ask before deciding. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, review a fictional fever case and list missing history, examination and context needed before interpretation. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Ensure the response avoids declaring a diagnosis from limited facts.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.10",
    "moduleNumber": 3,
    "caseNumber": 10,
    "title": "Bayesian thinking",
    "audience": "Clinical students, trainees and educators",
    "technique": "Conceptual reasoning",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Explain how a test result can change probability using a purely illustrative example with clearly labelled assumptions.",
    "techniqueDetail": "Conceptual reasoning. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, explain how a test result can change probability using a purely illustrative example with clearly labelled assumptions. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check the arithmetic and avoid applying illustrative probabilities to patients.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.11",
    "moduleNumber": 3,
    "caseNumber": 11,
    "title": "Sensitivity versus specificity",
    "audience": "Clinical students, trainees and educators",
    "technique": "Concept comparison",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Compare sensitivity and specificity and illustrate each with labelled hypothetical numbers.",
    "techniqueDetail": "Concept comparison. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, compare sensitivity and specificity and illustrate each with labelled hypothetical numbers. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Recalculate both measures and verify denominator choice.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.12",
    "moduleNumber": 3,
    "caseNumber": 12,
    "title": "Viva on anaemia",
    "audience": "Clinical students, trainees and educators",
    "technique": "Socratic dialogue",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Ask one viva question at a time about anaemia and give feedback after each answer.",
    "techniqueDetail": "Socratic dialogue. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, ask one viva question at a time about anaemia and give feedback after each answer. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check feedback with standard teaching resources.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.13",
    "moduleNumber": 3,
    "caseNumber": 13,
    "title": "OSCE communication",
    "audience": "Clinical students, trainees and educators",
    "technique": "Role play and feedback",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Simulate a patient asking about a new medicine and assess my clarity and teach-back technique.",
    "techniqueDetail": "Role play and feedback. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, simulate a patient asking about a new medicine and assess my clarity and teach-back technique. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Have a clinician check clinical content and local standards.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.14",
    "moduleNumber": 3,
    "caseNumber": 14,
    "title": "Clinical handover practice",
    "audience": "Clinical students, trainees and educators",
    "technique": "Structured handover",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Use a fictional case I provide to draft an SBAR handover and flag missing information.",
    "techniqueDetail": "Structured handover. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, use a fictional case I provide to draft an SBAR handover and flag missing information. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check that no unsupported observation was added.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.15",
    "moduleNumber": 3,
    "caseNumber": 15,
    "title": "Examination finding critique",
    "audience": "Clinical students, trainees and educators",
    "technique": "Evidence separation",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Separate observations from interpretations in a fictional examination note.",
    "techniqueDetail": "Evidence separation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, separate observations from interpretations in a fictional examination note. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Ensure each claimed observation appears in the note.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.16",
    "moduleNumber": 3,
    "caseNumber": 16,
    "title": "Differential comparison grid",
    "audience": "Clinical students, trainees and educators",
    "technique": "Structured reasoning",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Create a comparison grid for three possible causes in a fictional teaching case, including discriminating features and unknowns.",
    "techniqueDetail": "Structured reasoning. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, create a comparison grid for three possible causes in a fictional teaching case, including discriminating features and unknowns. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Have faculty verify the content and avoid a definitive diagnosis.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.17",
    "moduleNumber": 3,
    "caseNumber": 17,
    "title": "Bias awareness",
    "audience": "Clinical students, trainees and educators",
    "technique": "Counterargument",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Identify possible anchoring and confirmation bias in the fictional case and suggest questions that challenge assumptions.",
    "techniqueDetail": "Counterargument. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, identify possible anchoring and confirmation bias in the fictional case and suggest questions that challenge assumptions. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check whether each concern is supported by the case.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.18",
    "moduleNumber": 3,
    "caseNumber": 18,
    "title": "Test-selection discussion",
    "audience": "Clinical students, trainees and educators",
    "technique": "Options and trade-offs",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Discuss general considerations for selecting tests in a fictional case without giving a patient-specific order.",
    "techniqueDetail": "Options and trade-offs. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, discuss general considerations for selecting tests in a fictional case without giving a patient-specific order. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Verify indications and local availability with a supervisor.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.19",
    "moduleNumber": 3,
    "caseNumber": 19,
    "title": "Interpreting uncertainty",
    "audience": "Clinical students, trainees and educators",
    "technique": "Confidence limits",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Explain what can and cannot be concluded from the limited findings in a fictional vignette.",
    "techniqueDetail": "Confidence limits. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, explain what can and cannot be concluded from the limited findings in a fictional vignette. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check for claims unsupported by the vignette.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.20",
    "moduleNumber": 3,
    "caseNumber": 20,
    "title": "Practice marking rubric",
    "audience": "Clinical students, trainees and educators",
    "technique": "Rubric prompting",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Create a rubric for a short-answer question using the supplied learning outcomes.",
    "techniqueDetail": "Rubric prompting. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, create a rubric for a short-answer question using the supplied learning outcomes. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Ask faculty to approve the rubric and marking criteria.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.21",
    "moduleNumber": 3,
    "caseNumber": 21,
    "title": "Explain an incorrect option",
    "audience": "Clinical students, trainees and educators",
    "technique": "Feedback targeting",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Explain why my selected MCQ option is incorrect using the supplied answer key.",
    "techniqueDetail": "Feedback targeting. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, explain why my selected MCQ option is incorrect using the supplied answer key. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Confirm the rationale does not exceed the evidence in the key.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.22",
    "moduleNumber": 3,
    "caseNumber": 22,
    "title": "Patient-friendly teach-back",
    "audience": "Clinical students, trainees and educators",
    "technique": "Communication",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Draft a fictional teach-back conversation about a prescribed medicine without specifying dose.",
    "techniqueDetail": "Communication. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, draft a fictional teach-back conversation about a prescribed medicine without specifying dose. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Review accuracy and appropriateness before use.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.23",
    "moduleNumber": 3,
    "caseNumber": 23,
    "title": "Paediatric communication",
    "audience": "Clinical students, trainees and educators",
    "technique": "Audience adaptation",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Write a fictional age-appropriate explanation of a blood test for a child and caregiver.",
    "techniqueDetail": "Audience adaptation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, write a fictional age-appropriate explanation of a blood test for a child and caregiver. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Review language, consent context and age appropriateness with faculty.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.24",
    "moduleNumber": 3,
    "caseNumber": 24,
    "title": "Cultural sensitivity",
    "audience": "Clinical students, trainees and educators",
    "technique": "Perspective taking",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Revise the supplied fictional counselling script to use respectful, non-stereotyping language.",
    "techniqueDetail": "Perspective taking. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, revise the supplied fictional counselling script to use respectful, non-stereotyping language. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check that the revision preserves the clinical meaning.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "3.25",
    "moduleNumber": 3,
    "caseNumber": 25,
    "title": "Exam study schedule",
    "audience": "Clinical students, trainees and educators",
    "technique": "Planning under constraint",
    "scenario": "You want to test understanding actively instead of only rereading notes.",
    "goal": "Create a five-day revision schedule from my uploaded topics and available study hours.",
    "techniqueDetail": "Planning under constraint. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinical students, trainees and educators, create a five-day revision schedule from my uploaded topics and available study hours. This is a fictional educational exercise. Ask for missing information when needed and do not give real-patient treatment instructions.",
    "followUpPrompt": "What did I miss, and which parts of the answer require faculty or source verification?",
    "reviewBeforeUsing": "Check priorities against the syllabus and adapt to weak areas.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": true
  }
];

export const PE2_LABS: readonly PromptPracticeLab[] = [
  {
    "id": "3.01",
    "moduleNumber": 3,
    "labNumber": 1,
    "title": "Practice Lab 3.01",
    "caseRange": "Cases 1–3",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Interactive anatomy quiz",
        "instruction": "Draft a prompt that will quiz me on the cardiac chambers, one question at a time, and explain the answer after I respond. Use the one question at a time technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Respiratory MCQs",
        "instruction": "Draft a prompt that will create three single-best-answer questions on respiratory physiology with explanations for each option. Use the single-best-answer format technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Renal flashcards",
        "instruction": "Draft a prompt that will create six concise flashcards from supplied renal notes and ask them in mixed order. Use the spaced retrieval technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.02",
    "moduleNumber": 3,
    "labNumber": 2,
    "title": "Practice Lab 3.02",
    "caseRange": "Cases 4–6",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Blood count interpretation",
        "instruction": "Draft a prompt that will for the fictional values provided by the instructor, ask what additional context is needed before interpretation. Use the educational data framing technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "History-taking simulation",
        "instruction": "Draft a prompt that will play a fictional patient with abdominal pain and answer only the history question I ask. Use the role play technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Focused examination checklist",
        "instruction": "Draft a prompt that will create a study checklist for a cardiovascular examination based on my supplied curriculum. Use the checklist technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.03",
    "moduleNumber": 3,
    "labNumber": 3,
    "title": "Practice Lab 3.03",
    "caseRange": "Cases 7–9",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Differential diagnosis learning",
        "instruction": "Draft a prompt that will for a fictional case of fatigue, list educational differential categories and findings that distinguish them. Use the hypothesis comparison technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Red flags in headache",
        "instruction": "Draft a prompt that will for a fictional teaching case, identify headache features that warrant urgent clinical assessment and explain why. Use the safety-first classification technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Reasoning with missing data",
        "instruction": "Draft a prompt that will review a fictional fever case and list missing history, examination and context needed before interpretation. Use the ask before deciding technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.04",
    "moduleNumber": 3,
    "labNumber": 4,
    "title": "Practice Lab 3.04",
    "caseRange": "Cases 10–12",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Bayesian thinking",
        "instruction": "Draft a prompt that will explain how a test result can change probability using a purely illustrative example with clearly labelled assumptions. Use the conceptual reasoning technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Sensitivity versus specificity",
        "instruction": "Draft a prompt that will compare sensitivity and specificity and illustrate each with labelled hypothetical numbers. Use the concept comparison technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Viva on anaemia",
        "instruction": "Draft a prompt that will ask one viva question at a time about anaemia and give feedback after each answer. Use the socratic dialogue technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.05",
    "moduleNumber": 3,
    "labNumber": 5,
    "title": "Practice Lab 3.05",
    "caseRange": "Cases 13–15",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "OSCE communication",
        "instruction": "Draft a prompt that will simulate a patient asking about a new medicine and assess my clarity and teach-back technique. Use the role play and feedback technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Clinical handover practice",
        "instruction": "Draft a prompt that will use a fictional case I provide to draft an SBAR handover and flag missing information. Use the structured handover technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Examination finding critique",
        "instruction": "Draft a prompt that will separate observations from interpretations in a fictional examination note. Use the evidence separation technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.06",
    "moduleNumber": 3,
    "labNumber": 6,
    "title": "Practice Lab 3.06",
    "caseRange": "Cases 16–18",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Differential comparison grid",
        "instruction": "Draft a prompt that will create a comparison grid for three possible causes in a fictional teaching case, including discriminating features and unknowns. Use the structured reasoning technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Bias awareness",
        "instruction": "Draft a prompt that will identify possible anchoring and confirmation bias in the fictional case and suggest questions that challenge assumptions. Use the counterargument technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Test-selection discussion",
        "instruction": "Draft a prompt that will discuss general considerations for selecting tests in a fictional case without giving a patient-specific order. Use the options and trade-offs technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.07",
    "moduleNumber": 3,
    "labNumber": 7,
    "title": "Practice Lab 3.07",
    "caseRange": "Cases 19–21",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Interpreting uncertainty",
        "instruction": "Draft a prompt that will explain what can and cannot be concluded from the limited findings in a fictional vignette. Use the confidence limits technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Practice marking rubric",
        "instruction": "Draft a prompt that will create a rubric for a short-answer question using the supplied learning outcomes. Use the rubric prompting technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Explain an incorrect option",
        "instruction": "Draft a prompt that will explain why my selected MCQ option is incorrect using the supplied answer key. Use the feedback targeting technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "3.08",
    "moduleNumber": 3,
    "labNumber": 8,
    "title": "Practice Lab 3.08",
    "caseRange": "Cases 22–24",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Patient-friendly teach-back",
        "instruction": "Draft a prompt that will draft a fictional teach-back conversation about a prescribed medicine without specifying dose. Use the communication technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Paediatric communication",
        "instruction": "Draft a prompt that will write a fictional age-appropriate explanation of a blood test for a child and caregiver. Use the audience adaptation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Cultural sensitivity",
        "instruction": "Draft a prompt that will revise the supplied fictional counselling script to use respectful, non-stereotyping language. Use the perspective taking technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  }
];
