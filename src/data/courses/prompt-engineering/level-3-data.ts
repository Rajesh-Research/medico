import type { PromptCase, PromptPracticeLab } from "@/data/courses/prompt-engineering/types";

export const PE3_CASES: readonly PromptCase[] = [
  {
    "id": "5.01",
    "moduleNumber": 5,
    "caseNumber": 1,
    "title": "Draft a patient handout",
    "audience": "Clinicians and supervised trainees",
    "technique": "Plain-language transformation",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Rewrite a clinician-approved fictional handout about blood pressure in plain language.",
    "techniqueDetail": "Plain-language transformation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, rewrite a clinician-approved fictional handout about blood pressure in plain language. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "A clinician verifies content, local guidance and patient suitability.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.02",
    "moduleNumber": 5,
    "caseNumber": 2,
    "title": "Discharge instruction draft",
    "audience": "Clinicians and supervised trainees",
    "technique": "Structured communication",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Restructure the supplied fictional discharge instructions into what to do, when to seek help and follow-up.",
    "techniqueDetail": "Structured communication. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, restructure the supplied fictional discharge instructions into what to do, when to seek help and follow-up. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Verify every instruction and escalation threshold with the treating clinician.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.03",
    "moduleNumber": 5,
    "caseNumber": 3,
    "title": "Teach-back question",
    "audience": "Clinicians and supervised trainees",
    "technique": "Communication adaptation",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Create three teach-back questions from the supplied clinician-approved instructions.",
    "techniqueDetail": "Communication adaptation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, create three teach-back questions from the supplied clinician-approved instructions. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check that questions do not change the instructions.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.04",
    "moduleNumber": 5,
    "caseNumber": 4,
    "title": "Consent discussion aid",
    "audience": "Clinicians and supervised trainees",
    "technique": "Balanced options",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Organise a supplied, approved consent script into benefits, risks, alternatives and questions.",
    "techniqueDetail": "Balanced options. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, organise a supplied, approved consent script into benefits, risks, alternatives and questions. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "A qualified professional conducts consent and validates local requirements.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.05",
    "moduleNumber": 5,
    "caseNumber": 5,
    "title": "Medication information sheet",
    "audience": "Clinicians and supervised trainees",
    "technique": "Source-grounded wording",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Simplify the supplied approved medication leaflet for a lay audience without adding doses.",
    "techniqueDetail": "Source-grounded wording. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, simplify the supplied approved medication leaflet for a lay audience without adding doses. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check against current local drug information and the individual prescription.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.06",
    "moduleNumber": 5,
    "caseNumber": 6,
    "title": "Appointment preparation",
    "audience": "Clinicians and supervised trainees",
    "technique": "Patient-centred questions",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Draft five general questions a fictional patient might ask at a follow-up visit.",
    "techniqueDetail": "Patient-centred questions. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, draft five general questions a fictional patient might ask at a follow-up visit. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Tailor to the encounter and do not offer personal medical advice.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.07",
    "moduleNumber": 5,
    "caseNumber": 7,
    "title": "Handover from fictional notes",
    "audience": "Clinicians and supervised trainees",
    "technique": "SBAR formatting",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Convert the supplied fictional clinical facts into SBAR and mark missing information.",
    "techniqueDetail": "SBAR formatting. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, convert the supplied fictional clinical facts into SBAR and mark missing information. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check against the source and have the clinician approve before use.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.08",
    "moduleNumber": 5,
    "caseNumber": 8,
    "title": "Clinical note structure",
    "audience": "Clinicians and supervised trainees",
    "technique": "Evidence-preserving rewrite",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Reorganise the supplied fictional encounter into history, findings and plan without inventing facts.",
    "techniqueDetail": "Evidence-preserving rewrite. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, reorganise the supplied fictional encounter into history, findings and plan without inventing facts. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check every field against the original and correct omissions.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.09",
    "moduleNumber": 5,
    "caseNumber": 9,
    "title": "Missing documentation fields",
    "audience": "Clinicians and supervised trainees",
    "technique": "Completeness check",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Identify missing sections in the supplied fictional note without filling them in.",
    "techniqueDetail": "Completeness check. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, identify missing sections in the supplied fictional note without filling them in. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Confirm which fields are required by local policy.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.10",
    "moduleNumber": 5,
    "caseNumber": 10,
    "title": "Referral letter draft",
    "audience": "Clinicians and supervised trainees",
    "technique": "Audience and purpose",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Draft a referral letter from supplied fictional facts and mark unknown details.",
    "techniqueDetail": "Audience and purpose. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, draft a referral letter from supplied fictional facts and mark unknown details. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Clinician verifies facts, urgency, consent and recipient.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.11",
    "moduleNumber": 5,
    "caseNumber": 11,
    "title": "Patient portal reply template",
    "audience": "Clinicians and supervised trainees",
    "technique": "Tone and boundaries",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Draft a generic response to a fictional routine query using the supplied approved messaging policy.",
    "techniqueDetail": "Tone and boundaries. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, draft a generic response to a fictional routine query using the supplied approved messaging policy. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check urgency, accuracy and whether a direct clinician review is needed.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.12",
    "moduleNumber": 5,
    "caseNumber": 12,
    "title": "Translation support",
    "audience": "Clinicians and supervised trainees",
    "technique": "Back-translation",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Translate supplied approved non-identifiable patient instructions into the requested language and provide a back-translation.",
    "techniqueDetail": "Back-translation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, translate supplied approved non-identifiable patient instructions into the requested language and provide a back-translation. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Use a qualified interpreter or reviewer; preserve clinical meaning.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.13",
    "moduleNumber": 5,
    "caseNumber": 13,
    "title": "Health literacy",
    "audience": "Clinicians and supervised trainees",
    "technique": "Readability adjustment",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Rewrite the supplied approved instructions at a plain-language reading level and retain all warnings.",
    "techniqueDetail": "Readability adjustment. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, rewrite the supplied approved instructions at a plain-language reading level and retain all warnings. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "A qualified reviewer checks accuracy, including warnings.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.14",
    "moduleNumber": 5,
    "caseNumber": 14,
    "title": "Multiple conditions",
    "audience": "Clinicians and supervised trainees",
    "technique": "Information organisation",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Organise supplied fictional care-plan information by condition without adding recommendations.",
    "techniqueDetail": "Information organisation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, organise supplied fictional care-plan information by condition without adding recommendations. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Verify conflicts and the complete plan with the treating team.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.15",
    "moduleNumber": 5,
    "caseNumber": 15,
    "title": "Shared decision making",
    "audience": "Clinicians and supervised trainees",
    "technique": "Options framing",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Reformat supplied approved options into benefits, harms and uncertainties for a fictional discussion.",
    "techniqueDetail": "Options framing. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, reformat supplied approved options into benefits, harms and uncertainties for a fictional discussion. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Verify comparative evidence and avoid implying an option is best for every patient.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.16",
    "moduleNumber": 5,
    "caseNumber": 16,
    "title": "Test result explanation template",
    "audience": "Clinicians and supervised trainees",
    "technique": "Generic communication",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Write a generic explanation of what a laboratory reference range means without interpreting a specific result.",
    "techniqueDetail": "Generic communication. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, write a generic explanation of what a laboratory reference range means without interpreting a specific result. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check the explanation against approved laboratory information.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.17",
    "moduleNumber": 5,
    "caseNumber": 17,
    "title": "Guideline excerpt summary",
    "audience": "Clinicians and supervised trainees",
    "technique": "Grounded summary",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Summarise the supplied guideline excerpt and list its date, population and limitations.",
    "techniqueDetail": "Grounded summary. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, summarise the supplied guideline excerpt and list its date, population and limitations. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Verify the current guideline, local policy and patient context.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.18",
    "moduleNumber": 5,
    "caseNumber": 18,
    "title": "Clinical question preparation",
    "audience": "Clinicians and supervised trainees",
    "technique": "Question formulation",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Turn a fictional clinical uncertainty into a PICO question for a literature search.",
    "techniqueDetail": "Question formulation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, turn a fictional clinical uncertainty into a PICO question for a literature search. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Clinical decisions remain with the qualified treating team.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.19",
    "moduleNumber": 5,
    "caseNumber": 19,
    "title": "Quality improvement handover",
    "audience": "Clinicians and supervised trainees",
    "technique": "Operations summary",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Summarise supplied non-identifiable audit observations as findings, uncertainties and next steps.",
    "techniqueDetail": "Operations summary. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, summarise supplied non-identifiable audit observations as findings, uncertainties and next steps. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Verify totals and protect staff and patient confidentiality.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.20",
    "moduleNumber": 5,
    "caseNumber": 20,
    "title": "Meeting note organisation",
    "audience": "Clinicians and supervised trainees",
    "technique": "Administrative formatting",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Organise supplied non-identifiable meeting notes into decisions, owners and unresolved questions.",
    "techniqueDetail": "Administrative formatting. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, organise supplied non-identifiable meeting notes into decisions, owners and unresolved questions. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Do not invent owners, deadlines or decisions.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.21",
    "moduleNumber": 5,
    "caseNumber": 21,
    "title": "Bias check in a leaflet",
    "audience": "Clinicians and supervised trainees",
    "technique": "Inclusive language",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Review the supplied fictional patient leaflet for potentially excluding or stigmatising wording.",
    "techniqueDetail": "Inclusive language. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, review the supplied fictional patient leaflet for potentially excluding or stigmatising wording. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check clinical accuracy and involve intended readers where feasible.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.22",
    "moduleNumber": 5,
    "caseNumber": 22,
    "title": "Workflow design",
    "audience": "Clinicians and supervised trainees",
    "technique": "Human oversight",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Map the steps for clinician review before sending an AI-assisted educational handout.",
    "techniqueDetail": "Human oversight. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, map the steps for clinician review before sending an AI-assisted educational handout. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check local governance and clearly assign a human approver.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.23",
    "moduleNumber": 5,
    "caseNumber": 23,
    "title": "Clinical uncertainty wording",
    "audience": "Clinicians and supervised trainees",
    "technique": "Uncertainty communication",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Revise supplied generic clinical text so uncertainty and next steps are clear without creating new advice.",
    "techniqueDetail": "Uncertainty communication. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, revise supplied generic clinical text so uncertainty and next steps are clear without creating new advice. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Review against the original evidence and professional judgment.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.24",
    "moduleNumber": 5,
    "caseNumber": 24,
    "title": "Escalation policy summary",
    "audience": "Clinicians and supervised trainees",
    "technique": "Bounded extraction",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Summarise the supplied institutional escalation policy, preserving exact conditions and exceptions.",
    "techniqueDetail": "Bounded extraction. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, summarise the supplied institutional escalation policy, preserving exact conditions and exceptions. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Check the current authorised policy; do not delay urgent care for a chatbot.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "5.25",
    "moduleNumber": 5,
    "caseNumber": 25,
    "title": "Prompt audit",
    "audience": "Clinicians and supervised trainees",
    "technique": "Traceability",
    "scenario": "You are preparing a draft for professional review, using fictional or authorised non-identifiable material.",
    "goal": "Create a de-identified record template for an approved AI-assisted drafting task: task, source, reviewer, edits and date.",
    "techniqueDetail": "Traceability. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For clinicians and supervised trainees, create a de-identified record template for an approved AI-assisted drafting task: task, source, reviewer, edits and date. Use only the fictional or authorised material supplied. Do not invent facts; mark missing details. The qualified professional will review the draft.",
    "followUpPrompt": "List any information you inferred or left blank, and identify what a professional must review.",
    "reviewBeforeUsing": "Follow local retention and data protection rules; never record patient identifiers in public tools.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": true
  }
];

export const PE3_LABS: readonly PromptPracticeLab[] = [
  {
    "id": "5.01",
    "moduleNumber": 5,
    "labNumber": 1,
    "title": "Practice Lab 5.01",
    "caseRange": "Cases 1–3",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Draft a patient handout",
        "instruction": "Draft a prompt that will rewrite a clinician-approved fictional handout about blood pressure in plain language. Use the plain-language transformation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Discharge instruction draft",
        "instruction": "Draft a prompt that will restructure the supplied fictional discharge instructions into what to do, when to seek help and follow-up. Use the structured communication technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Teach-back question",
        "instruction": "Draft a prompt that will create three teach-back questions from the supplied clinician-approved instructions. Use the communication adaptation technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.02",
    "moduleNumber": 5,
    "labNumber": 2,
    "title": "Practice Lab 5.02",
    "caseRange": "Cases 4–6",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Consent discussion aid",
        "instruction": "Draft a prompt that will organise a supplied, approved consent script into benefits, risks, alternatives and questions. Use the balanced options technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Medication information sheet",
        "instruction": "Draft a prompt that will simplify the supplied approved medication leaflet for a lay audience without adding doses. Use the source-grounded wording technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Appointment preparation",
        "instruction": "Draft a prompt that will draft five general questions a fictional patient might ask at a follow-up visit. Use the patient-centred questions technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.03",
    "moduleNumber": 5,
    "labNumber": 3,
    "title": "Practice Lab 5.03",
    "caseRange": "Cases 7–9",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Handover from fictional notes",
        "instruction": "Draft a prompt that will convert the supplied fictional clinical facts into SBAR and mark missing information. Use the sbar formatting technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Clinical note structure",
        "instruction": "Draft a prompt that will reorganise the supplied fictional encounter into history, findings and plan without inventing facts. Use the evidence-preserving rewrite technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Missing documentation fields",
        "instruction": "Draft a prompt that will identify missing sections in the supplied fictional note without filling them in. Use the completeness check technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.04",
    "moduleNumber": 5,
    "labNumber": 4,
    "title": "Practice Lab 5.04",
    "caseRange": "Cases 10–12",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Referral letter draft",
        "instruction": "Draft a prompt that will draft a referral letter from supplied fictional facts and mark unknown details. Use the audience and purpose technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Patient portal reply template",
        "instruction": "Draft a prompt that will draft a generic response to a fictional routine query using the supplied approved messaging policy. Use the tone and boundaries technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Translation support",
        "instruction": "Draft a prompt that will translate supplied approved non-identifiable patient instructions into the requested language and provide a back-translation. Use the back-translation technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.05",
    "moduleNumber": 5,
    "labNumber": 5,
    "title": "Practice Lab 5.05",
    "caseRange": "Cases 13–15",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Health literacy",
        "instruction": "Draft a prompt that will rewrite the supplied approved instructions at a plain-language reading level and retain all warnings. Use the readability adjustment technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Multiple conditions",
        "instruction": "Draft a prompt that will organise supplied fictional care-plan information by condition without adding recommendations. Use the information organisation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Shared decision making",
        "instruction": "Draft a prompt that will reformat supplied approved options into benefits, harms and uncertainties for a fictional discussion. Use the options framing technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.06",
    "moduleNumber": 5,
    "labNumber": 6,
    "title": "Practice Lab 5.06",
    "caseRange": "Cases 16–18",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Test result explanation template",
        "instruction": "Draft a prompt that will write a generic explanation of what a laboratory reference range means without interpreting a specific result. Use the generic communication technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Guideline excerpt summary",
        "instruction": "Draft a prompt that will summarise the supplied guideline excerpt and list its date, population and limitations. Use the grounded summary technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Clinical question preparation",
        "instruction": "Draft a prompt that will turn a fictional clinical uncertainty into a PICO question for a literature search. Use the question formulation technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.07",
    "moduleNumber": 5,
    "labNumber": 7,
    "title": "Practice Lab 5.07",
    "caseRange": "Cases 19–21",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Quality improvement handover",
        "instruction": "Draft a prompt that will summarise supplied non-identifiable audit observations as findings, uncertainties and next steps. Use the operations summary technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Meeting note organisation",
        "instruction": "Draft a prompt that will organise supplied non-identifiable meeting notes into decisions, owners and unresolved questions. Use the administrative formatting technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Bias check in a leaflet",
        "instruction": "Draft a prompt that will review the supplied fictional patient leaflet for potentially excluding or stigmatising wording. Use the inclusive language technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "5.08",
    "moduleNumber": 5,
    "labNumber": 8,
    "title": "Practice Lab 5.08",
    "caseRange": "Cases 22–24",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Workflow design",
        "instruction": "Draft a prompt that will map the steps for clinician review before sending an AI-assisted educational handout. Use the human oversight technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Clinical uncertainty wording",
        "instruction": "Draft a prompt that will revise supplied generic clinical text so uncertainty and next steps are clear without creating new advice. Use the uncertainty communication technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Escalation policy summary",
        "instruction": "Draft a prompt that will summarise the supplied institutional escalation policy, preserving exact conditions and exceptions. Use the bounded extraction technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  }
];
