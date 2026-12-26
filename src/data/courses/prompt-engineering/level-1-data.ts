import type { PromptCase, PromptPracticeLab } from "@/data/courses/prompt-engineering/types";

export const PE1_CASES: readonly PromptCase[] = [
  {
    "id": "1.01",
    "moduleNumber": 1,
    "caseNumber": 1,
    "title": "Define tachycardia",
    "audience": "First-year learners to early clinical students",
    "technique": "Specific scope",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Define tachycardia and give one clinical context in two sentences.",
    "techniqueDetail": "Specific scope. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, define tachycardia and give one clinical context in two sentences. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the definition against an approved textbook; do not treat an example as a diagnosis.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.02",
    "moduleNumber": 1,
    "caseNumber": 2,
    "title": "Cardiac output basics",
    "audience": "First-year learners to early clinical students",
    "technique": "Audience and level",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain cardiac output to a first-year student in four simple sentences.",
    "techniqueDetail": "Audience and level. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain cardiac output to a first-year student in four simple sentences. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Confirm how heart rate and stroke volume relate to cardiac output.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.03",
    "moduleNumber": 1,
    "caseNumber": 3,
    "title": "Nephron functions",
    "audience": "First-year learners to early clinical students",
    "technique": "Structured bullets",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Summarise the major functions of the nephron in five concise points.",
    "techniqueDetail": "Structured bullets. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, summarise the major functions of the nephron in five concise points. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check that functions are associated with the correct nephron segments.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.04",
    "moduleNumber": 1,
    "caseNumber": 4,
    "title": "Action potential sequence",
    "audience": "First-year learners to early clinical students",
    "technique": "Ordered steps",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain the stages of a neuronal action potential in sequence using five steps.",
    "techniqueDetail": "Ordered steps. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain the stages of a neuronal action potential in sequence using five steps. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the sequence and ion movements against course materials.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.05",
    "moduleNumber": 1,
    "caseNumber": 5,
    "title": "Liver functions",
    "audience": "First-year learners to early clinical students",
    "technique": "Output length",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Give six key functions of the liver, one sentence each.",
    "techniqueDetail": "Output length. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, give six key functions of the liver, one sentence each. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check that the points describe functions rather than symptoms.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.06",
    "moduleNumber": 1,
    "caseNumber": 6,
    "title": "Signs and symptoms",
    "audience": "First-year learners to early clinical students",
    "technique": "Contrast prompting",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Compare a sign with a symptom and give one example of each.",
    "techniqueDetail": "Contrast prompting. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, compare a sign with a symptom and give one example of each. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Verify that the examples fit the definitions.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.07",
    "moduleNumber": 1,
    "caseNumber": 7,
    "title": "Inflammation overview",
    "audience": "First-year learners to early clinical students",
    "technique": "Progressive explanation",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain acute inflammation simply, then add three essential mechanisms.",
    "techniqueDetail": "Progressive explanation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain acute inflammation simply, then add three essential mechanisms. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the sequence and distinguish general mechanisms from specific diagnoses.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.08",
    "moduleNumber": 1,
    "caseNumber": 8,
    "title": "Medical word roots",
    "audience": "First-year learners to early clinical students",
    "technique": "Term decomposition",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Break down the term hepatomegaly and define the complete term.",
    "techniqueDetail": "Term decomposition. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, break down the term hepatomegaly and define the complete term. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Confirm each word component with a medical dictionary.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.09",
    "moduleNumber": 1,
    "caseNumber": 9,
    "title": "Anaemia revision",
    "audience": "First-year learners to early clinical students",
    "technique": "Exam targeting",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Give a short definition of anaemia and three general categories of causes.",
    "techniqueDetail": "Exam targeting. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, give a short definition of anaemia and three general categories of causes. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the framing against a standard haematology source.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.10",
    "moduleNumber": 1,
    "caseNumber": 10,
    "title": "Osmosis analogy",
    "audience": "First-year learners to early clinical students",
    "technique": "Analogy with limitation",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain osmosis using an everyday analogy and state where that analogy fails.",
    "techniqueDetail": "Analogy with limitation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain osmosis using an everyday analogy and state where that analogy fails. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check that the explanation distinguishes water movement from solute movement.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.11",
    "moduleNumber": 1,
    "caseNumber": 11,
    "title": "Acid and base",
    "audience": "First-year learners to early clinical students",
    "technique": "Simplification",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain the meaning of pH and its relationship to acidity in under 80 words.",
    "techniqueDetail": "Simplification. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain the meaning of pH and its relationship to acidity in under 80 words. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Confirm the direction of the pH scale.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.12",
    "moduleNumber": 1,
    "caseNumber": 12,
    "title": "Cell cycle",
    "audience": "First-year learners to early clinical students",
    "technique": "Sequencing",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Outline the cell-cycle phases and one major event in each.",
    "techniqueDetail": "Sequencing. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, outline the cell-cycle phases and one major event in each. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the order and avoid conflating mitosis with the whole cycle.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.13",
    "moduleNumber": 1,
    "caseNumber": 13,
    "title": "Immune system",
    "audience": "First-year learners to early clinical students",
    "technique": "Comparison table",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Compare innate and adaptive immunity in a three-row table.",
    "techniqueDetail": "Comparison table. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, compare innate and adaptive immunity in a three-row table. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Verify the distinctions and avoid absolute claims about speed or memory.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.14",
    "moduleNumber": 1,
    "caseNumber": 14,
    "title": "Oxygen transport",
    "audience": "First-year learners to early clinical students",
    "technique": "Concept connections",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain how haemoglobin transports oxygen and why saturation matters.",
    "techniqueDetail": "Concept connections. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain how haemoglobin transports oxygen and why saturation matters. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the explanation against physiology teaching materials.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.15",
    "moduleNumber": 1,
    "caseNumber": 15,
    "title": "Diabetes overview",
    "audience": "First-year learners to early clinical students",
    "technique": "Scope boundaries",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Compare type 1 and type 2 diabetes by mechanism, while noting that onset varies.",
    "techniqueDetail": "Scope boundaries. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, compare type 1 and type 2 diabetes by mechanism, while noting that onset varies. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Avoid using age alone as a diagnostic rule.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.16",
    "moduleNumber": 1,
    "caseNumber": 16,
    "title": "Bone cells",
    "audience": "First-year learners to early clinical students",
    "technique": "Focused recall",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Contrast osteoblasts and osteoclasts in two sentences.",
    "techniqueDetail": "Focused recall. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, contrast osteoblasts and osteoclasts in two sentences. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the cell functions against an anatomy source.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.17",
    "moduleNumber": 1,
    "caseNumber": 17,
    "title": "Microbial classification",
    "audience": "First-year learners to early clinical students",
    "technique": "Classification",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Group bacteria, viruses and fungi by one defining feature each.",
    "techniqueDetail": "Classification. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, group bacteria, viruses and fungi by one defining feature each. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Avoid implying all microbes are harmful.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.18",
    "moduleNumber": 1,
    "caseNumber": 18,
    "title": "Feedback loops",
    "audience": "First-year learners to early clinical students",
    "technique": "Concrete example",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain negative feedback using a physiological example and identify the stimulus and response.",
    "techniqueDetail": "Concrete example. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain negative feedback using a physiological example and identify the stimulus and response. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check that the example shows a response opposing the initial change.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.19",
    "moduleNumber": 1,
    "caseNumber": 19,
    "title": "Drug half-life",
    "audience": "First-year learners to early clinical students",
    "technique": "Define then apply",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Define drug half-life and explain why repeated dosing needs individual context.",
    "techniqueDetail": "Define then apply. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, define drug half-life and explain why repeated dosing needs individual context. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Do not infer an actual dosing schedule from this overview.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.20",
    "moduleNumber": 1,
    "caseNumber": 20,
    "title": "Hypertension communication",
    "audience": "First-year learners to early clinical students",
    "technique": "Audience adaptation",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Explain blood pressure to a patient in everyday language and suggest one question to check understanding.",
    "techniqueDetail": "Audience adaptation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, explain blood pressure to a patient in everyday language and suggest one question to check understanding. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Verify the explanation and tailor any clinical advice to the clinician's assessment.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.21",
    "moduleNumber": 1,
    "caseNumber": 21,
    "title": "Concise answer repair",
    "audience": "First-year learners to early clinical students",
    "technique": "Iterative refinement",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Compress a supplied explanation of inflammation into three accurate points without adding claims.",
    "techniqueDetail": "Iterative refinement. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, compress a supplied explanation of inflammation into three accurate points without adding claims. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Compare every point to the supplied explanation.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.22",
    "moduleNumber": 1,
    "caseNumber": 22,
    "title": "Definitions versus mechanisms",
    "audience": "First-year learners to early clinical students",
    "technique": "Output specification",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Define oedema in one sentence and describe one general mechanism in a second sentence.",
    "techniqueDetail": "Output specification. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, define oedema in one sentence and describe one general mechanism in a second sentence. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the definition and avoid inferring the cause in a real person.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.23",
    "moduleNumber": 1,
    "caseNumber": 23,
    "title": "Mnemonic critique",
    "audience": "First-year learners to early clinical students",
    "technique": "Memory aid with validation",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Create a clearly labelled mnemonic for the stages of wound healing and list its limitations.",
    "techniqueDetail": "Memory aid with validation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, create a clearly labelled mnemonic for the stages of wound healing and list its limitations. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check the mnemonic and stage order against the source.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.24",
    "moduleNumber": 1,
    "caseNumber": 24,
    "title": "Learning objective check",
    "audience": "First-year learners to early clinical students",
    "technique": "Question generation",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Create three short-answer questions to test the uploaded notes on renal physiology.",
    "techniqueDetail": "Question generation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, create three short-answer questions to test the uploaded notes on renal physiology. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Check answers against the supplied notes before memorising.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "1.25",
    "moduleNumber": 1,
    "caseNumber": 25,
    "title": "Revision plan",
    "audience": "First-year learners to early clinical students",
    "technique": "Time constraint",
    "scenario": "You have limited revision time and need a focused explanation for your own study.",
    "goal": "Create a 20-minute revision plan for an uploaded page on endocrine physiology.",
    "techniqueDetail": "Time constraint. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For first-year learners to early clinical students, create a 20-minute revision plan for an uploaded page on endocrine physiology. Use concise language. If relevant information is uncertain, say so.",
    "followUpPrompt": "Make this shorter without removing essential meaning. What should I check in my course source?",
    "reviewBeforeUsing": "Confirm the plan matches the actual content and available time.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": true
  },
  {
    "id": "2.01",
    "moduleNumber": 2,
    "caseNumber": 1,
    "title": "Read a textbook passage",
    "audience": "Students studying with supplied material",
    "technique": "Source grounding",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Explain the supplied paragraph about cardiac output in plain language using only that passage.",
    "techniqueDetail": "Source grounding. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, explain the supplied paragraph about cardiac output in plain language using only that passage. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check whether the answer is supported by the uploaded paragraph.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.02",
    "moduleNumber": 2,
    "caseNumber": 2,
    "title": "Unreadable textbook scan",
    "audience": "Students studying with supplied material",
    "technique": "Uncertainty handling",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Identify readable headings on the uploaded page and mark unclear text instead of guessing.",
    "techniqueDetail": "Uncertainty handling. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, identify readable headings on the uploaded page and mark unclear text instead of guessing. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Compare the transcription with the original scan.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.03",
    "moduleNumber": 2,
    "caseNumber": 3,
    "title": "Single paragraph explanation",
    "audience": "Students studying with supplied material",
    "technique": "Precise selection",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Explain the second paragraph under the visible heading on inflammation.",
    "techniqueDetail": "Precise selection. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, explain the second paragraph under the visible heading on inflammation. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Confirm the heading and paragraph are correctly identified.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.04",
    "moduleNumber": 2,
    "caseNumber": 4,
    "title": "Page summary",
    "audience": "Students studying with supplied material",
    "technique": "Bounded summary",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Summarise the supplied page on renal physiology in five points without adding facts.",
    "techniqueDetail": "Bounded summary. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, summarise the supplied page on renal physiology in five points without adding facts. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Match each point to the source.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.05",
    "moduleNumber": 2,
    "caseNumber": 5,
    "title": "Diagram of the heart",
    "audience": "Students studying with supplied material",
    "technique": "Image description",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Describe the visible labels and flow shown in an educational heart diagram.",
    "techniqueDetail": "Image description. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, describe the visible labels and flow shown in an educational heart diagram. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Verify each label and arrow in a trusted atlas.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.06",
    "moduleNumber": 2,
    "caseNumber": 6,
    "title": "Nephron diagram",
    "audience": "Students studying with supplied material",
    "technique": "Region focus",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Explain only the function of the labelled loop of Henle in the educational diagram.",
    "techniqueDetail": "Region focus. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, explain only the function of the labelled loop of Henle in the educational diagram. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Verify that the highlighted region is correctly identified.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.07",
    "moduleNumber": 2,
    "caseNumber": 7,
    "title": "A blurred label",
    "audience": "Students studying with supplied material",
    "technique": "Abstention prompt",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Transcribe only legible labels on the uploaded diagram and mark unclear labels as unreadable.",
    "techniqueDetail": "Abstention prompt. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, transcribe only legible labels on the uploaded diagram and mark unclear labels as unreadable. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Do not infer a label from appearance alone.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.08",
    "moduleNumber": 2,
    "caseNumber": 8,
    "title": "Inflammation flowchart",
    "audience": "Students studying with supplied material",
    "technique": "Visual sequence",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Explain the steps and arrows visible in the uploaded educational flowchart.",
    "techniqueDetail": "Visual sequence. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, explain the steps and arrows visible in the uploaded educational flowchart. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check the order and meaning of each arrow.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.09",
    "moduleNumber": 2,
    "caseNumber": 9,
    "title": "Two-page comparison",
    "audience": "Students studying with supplied material",
    "technique": "Evidence boundaries",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Compare the stated definitions on two uploaded textbook pages and cite page identifiers.",
    "techniqueDetail": "Evidence boundaries. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, compare the stated definitions on two uploaded textbook pages and cite page identifiers. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check both pages and distinguish quoted claims from inferences.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.10",
    "moduleNumber": 2,
    "caseNumber": 10,
    "title": "Lecture slide to notes",
    "audience": "Students studying with supplied material",
    "technique": "Transformation",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Turn the uploaded lecture slide into concise notes using only visible content.",
    "techniqueDetail": "Transformation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, turn the uploaded lecture slide into concise notes using only visible content. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check that slide text and any chart labels were read correctly.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.11",
    "moduleNumber": 2,
    "caseNumber": 11,
    "title": "Table interpretation",
    "audience": "Students studying with supplied material",
    "technique": "Table extraction",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Extract the headings and entries from the supplied educational comparison table.",
    "techniqueDetail": "Table extraction. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, extract the headings and entries from the supplied educational comparison table. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Cross-check every value and unit against the image.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.12",
    "moduleNumber": 2,
    "caseNumber": 12,
    "title": "Lecture graph",
    "audience": "Students studying with supplied material",
    "technique": "Graph literacy",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Describe the axes, units and overall trend in an uploaded educational graph.",
    "techniqueDetail": "Graph literacy. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, describe the axes, units and overall trend in an uploaded educational graph. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check axes, scale, units and whether the source permits the inference.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.13",
    "moduleNumber": 2,
    "caseNumber": 13,
    "title": "Caption and figure",
    "audience": "Students studying with supplied material",
    "technique": "Cross-checking",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Explain how the caption relates to the uploaded educational figure.",
    "techniqueDetail": "Cross-checking. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, explain how the caption relates to the uploaded educational figure. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Verify that the caption and figure belong together.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.14",
    "moduleNumber": 2,
    "caseNumber": 14,
    "title": "Microscopy teaching illustration",
    "audience": "Students studying with supplied material",
    "technique": "Supervised educational discussion",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Describe the labelled features of a supplied teaching illustration without diagnosing a real specimen.",
    "techniqueDetail": "Supervised educational discussion. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, describe the labelled features of a supplied teaching illustration without diagnosing a real specimen. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Confirm labels against the teaching key and faculty.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.15",
    "moduleNumber": 2,
    "caseNumber": 15,
    "title": "Histology illustration with key",
    "audience": "Students studying with supplied material",
    "technique": "Evidence anchored description",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Use the supplied answer key to explain the labelled structures in an educational histology illustration.",
    "techniqueDetail": "Evidence anchored description. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, use the supplied answer key to explain the labelled structures in an educational histology illustration. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Make sure the answer key matches the image and check with faculty.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.16",
    "moduleNumber": 2,
    "caseNumber": 16,
    "title": "Text and illustration",
    "audience": "Students studying with supplied material",
    "technique": "Multimodal grounding",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Connect the uploaded textbook paragraph to the labels in its accompanying educational diagram.",
    "techniqueDetail": "Multimodal grounding. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, connect the uploaded textbook paragraph to the labels in its accompanying educational diagram. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check that each claimed connection is visible or stated.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.17",
    "moduleNumber": 2,
    "caseNumber": 17,
    "title": "Terminology extraction",
    "audience": "Students studying with supplied material",
    "technique": "Vocabulary building",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Identify five unfamiliar terms from a supplied paragraph and define them briefly.",
    "techniqueDetail": "Vocabulary building. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, identify five unfamiliar terms from a supplied paragraph and define them briefly. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Verify definitions against the text and a medical dictionary.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.18",
    "moduleNumber": 2,
    "caseNumber": 18,
    "title": "Convert passage to questions",
    "audience": "Students studying with supplied material",
    "technique": "Retrieval practice",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Write four short-answer questions based only on the uploaded passage.",
    "techniqueDetail": "Retrieval practice. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, write four short-answer questions based only on the uploaded passage. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check that each question is answerable from the passage.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.19",
    "moduleNumber": 2,
    "caseNumber": 19,
    "title": "Convert passage to flashcards",
    "audience": "Students studying with supplied material",
    "technique": "Structured transformation",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Create five question-and-answer flashcards using only the uploaded notes.",
    "techniqueDetail": "Structured transformation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, create five question-and-answer flashcards using only the uploaded notes. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check each answer against the notes.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.20",
    "moduleNumber": 2,
    "caseNumber": 20,
    "title": "Handwritten lecture note",
    "audience": "Students studying with supplied material",
    "technique": "Transcription caution",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Transcribe legible words in the uploaded handwritten note and mark uncertain words.",
    "techniqueDetail": "Transcription caution. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, transcribe legible words in the uploaded handwritten note and mark uncertain words. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Proofread transcription against the original handwriting.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.21",
    "moduleNumber": 2,
    "caseNumber": 21,
    "title": "Conflicting sources",
    "audience": "Students studying with supplied material",
    "technique": "Conflict detection",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "List differences between two supplied excerpts and identify their dates if visible.",
    "techniqueDetail": "Conflict detection. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, list differences between two supplied excerpts and identify their dates if visible. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Do not assume the newer source is correct without checking the evidence.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.22",
    "moduleNumber": 2,
    "caseNumber": 22,
    "title": "A textbook figure caption",
    "audience": "Students studying with supplied material",
    "technique": "Caption-based explanation",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Explain the figure caption in simple language and identify any labels not shown.",
    "techniqueDetail": "Caption-based explanation. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, explain the figure caption in simple language and identify any labels not shown. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Verify that the caption describes the uploaded figure.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.23",
    "moduleNumber": 2,
    "caseNumber": 23,
    "title": "Exam question image",
    "audience": "Students studying with supplied material",
    "technique": "Question extraction",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Transcribe a legible educational MCQ and explain how to approach it without assuming blurred options.",
    "techniqueDetail": "Question extraction. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, transcribe a legible educational MCQ and explain how to approach it without assuming blurred options. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Check the transcription and official answer key.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.24",
    "moduleNumber": 2,
    "caseNumber": 24,
    "title": "Large PDF navigation",
    "audience": "Students studying with supplied material",
    "technique": "Document location",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Locate the section on endocrine feedback in the supplied searchable PDF and list its page numbers.",
    "techniqueDetail": "Document location. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, locate the section on endocrine feedback in the supplied searchable PDF and list its page numbers. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Open the stated pages and check the location; scanned PDFs may not be readable.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": false
  },
  {
    "id": "2.25",
    "moduleNumber": 2,
    "caseNumber": 25,
    "title": "A named chapter without access",
    "audience": "Students studying with supplied material",
    "technique": "Access awareness",
    "scenario": "You are working with approved educational material and want the response tied to the source.",
    "goal": "Ask for an explanation of a specified textbook topic and state that the textbook was not uploaded.",
    "techniqueDetail": "Access awareness. Specify the task and its boundary before asking for detail. Name the source, the audience and the desired form so that the response is easier to review.",
    "engineeredPrompt": "For students studying with supplied material, ask for an explanation of a specified textbook topic and state that the textbook was not uploaded. Use only the supplied material where available. Identify the relevant visible heading or page; mark unreadable or missing content instead of guessing.",
    "followUpPrompt": "Which statements come directly from the material, and which parts could not be read?",
    "reviewBeforeUsing": "Do not claim the model saw a book or page it cannot access.",
    "applyIt": "Replace the example topic or supplied material with your own authorised learning material. Save the prompt, check the result against the source, and note one improvement you would make.",
    "isIndependentCapstone": true
  }
];

export const PE1_LABS: readonly PromptPracticeLab[] = [
  {
    "id": "1.01",
    "moduleNumber": 1,
    "labNumber": 1,
    "title": "Practice Lab 1.01",
    "caseRange": "Cases 1–3",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Define tachycardia",
        "instruction": "Draft a prompt that will define tachycardia and give one clinical context in two sentences. Use the specific scope technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Cardiac output basics",
        "instruction": "Draft a prompt that will explain cardiac output to a first-year student in four simple sentences. Use the audience and level technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Nephron functions",
        "instruction": "Draft a prompt that will summarise the major functions of the nephron in five concise points. Use the structured bullets technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.02",
    "moduleNumber": 1,
    "labNumber": 2,
    "title": "Practice Lab 1.02",
    "caseRange": "Cases 4–6",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Action potential sequence",
        "instruction": "Draft a prompt that will explain the stages of a neuronal action potential in sequence using five steps. Use the ordered steps technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Liver functions",
        "instruction": "Draft a prompt that will give six key functions of the liver, one sentence each. Use the output length technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Signs and symptoms",
        "instruction": "Draft a prompt that will compare a sign with a symptom and give one example of each. Use the contrast prompting technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.03",
    "moduleNumber": 1,
    "labNumber": 3,
    "title": "Practice Lab 1.03",
    "caseRange": "Cases 7–9",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Inflammation overview",
        "instruction": "Draft a prompt that will explain acute inflammation simply, then add three essential mechanisms. Use the progressive explanation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Medical word roots",
        "instruction": "Draft a prompt that will break down the term hepatomegaly and define the complete term. Use the term decomposition technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Anaemia revision",
        "instruction": "Draft a prompt that will give a short definition of anaemia and three general categories of causes. Use the exam targeting technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.04",
    "moduleNumber": 1,
    "labNumber": 4,
    "title": "Practice Lab 1.04",
    "caseRange": "Cases 10–12",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Osmosis analogy",
        "instruction": "Draft a prompt that will explain osmosis using an everyday analogy and state where that analogy fails. Use the analogy with limitation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Acid and base",
        "instruction": "Draft a prompt that will explain the meaning of pH and its relationship to acidity in under 80 words. Use the simplification technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Cell cycle",
        "instruction": "Draft a prompt that will outline the cell-cycle phases and one major event in each. Use the sequencing technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.05",
    "moduleNumber": 1,
    "labNumber": 5,
    "title": "Practice Lab 1.05",
    "caseRange": "Cases 13–15",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Immune system",
        "instruction": "Draft a prompt that will compare innate and adaptive immunity in a three-row table. Use the comparison table technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Oxygen transport",
        "instruction": "Draft a prompt that will explain how haemoglobin transports oxygen and why saturation matters. Use the concept connections technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Diabetes overview",
        "instruction": "Draft a prompt that will compare type 1 and type 2 diabetes by mechanism, while noting that onset varies. Use the scope boundaries technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.06",
    "moduleNumber": 1,
    "labNumber": 6,
    "title": "Practice Lab 1.06",
    "caseRange": "Cases 16–18",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Bone cells",
        "instruction": "Draft a prompt that will contrast osteoblasts and osteoclasts in two sentences. Use the focused recall technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Microbial classification",
        "instruction": "Draft a prompt that will group bacteria, viruses and fungi by one defining feature each. Use the classification technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Feedback loops",
        "instruction": "Draft a prompt that will explain negative feedback using a physiological example and identify the stimulus and response. Use the concrete example technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.07",
    "moduleNumber": 1,
    "labNumber": 7,
    "title": "Practice Lab 1.07",
    "caseRange": "Cases 19–21",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Drug half-life",
        "instruction": "Draft a prompt that will define drug half-life and explain why repeated dosing needs individual context. Use the define then apply technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Hypertension communication",
        "instruction": "Draft a prompt that will explain blood pressure to a patient in everyday language and suggest one question to check understanding. Use the audience adaptation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Concise answer repair",
        "instruction": "Draft a prompt that will compress a supplied explanation of inflammation into three accurate points without adding claims. Use the iterative refinement technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "1.08",
    "moduleNumber": 1,
    "labNumber": 8,
    "title": "Practice Lab 1.08",
    "caseRange": "Cases 22–24",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Definitions versus mechanisms",
        "instruction": "Draft a prompt that will define oedema in one sentence and describe one general mechanism in a second sentence. Use the output specification technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Mnemonic critique",
        "instruction": "Draft a prompt that will create a clearly labelled mnemonic for the stages of wound healing and list its limitations. Use the memory aid with validation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Learning objective check",
        "instruction": "Draft a prompt that will create three short-answer questions to test the uploaded notes on renal physiology. Use the question generation technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.01",
    "moduleNumber": 2,
    "labNumber": 1,
    "title": "Practice Lab 2.01",
    "caseRange": "Cases 1–3",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Read a textbook passage",
        "instruction": "Draft a prompt that will explain the supplied paragraph about cardiac output in plain language using only that passage. Use the source grounding technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Unreadable textbook scan",
        "instruction": "Draft a prompt that will identify readable headings on the uploaded page and mark unclear text instead of guessing. Use the uncertainty handling technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Single paragraph explanation",
        "instruction": "Draft a prompt that will explain the second paragraph under the visible heading on inflammation. Use the precise selection technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.02",
    "moduleNumber": 2,
    "labNumber": 2,
    "title": "Practice Lab 2.02",
    "caseRange": "Cases 4–6",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Page summary",
        "instruction": "Draft a prompt that will summarise the supplied page on renal physiology in five points without adding facts. Use the bounded summary technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Diagram of the heart",
        "instruction": "Draft a prompt that will describe the visible labels and flow shown in an educational heart diagram. Use the image description technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Nephron diagram",
        "instruction": "Draft a prompt that will explain only the function of the labelled loop of Henle in the educational diagram. Use the region focus technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.03",
    "moduleNumber": 2,
    "labNumber": 3,
    "title": "Practice Lab 2.03",
    "caseRange": "Cases 7–9",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "A blurred label",
        "instruction": "Draft a prompt that will transcribe only legible labels on the uploaded diagram and mark unclear labels as unreadable. Use the abstention prompt technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Inflammation flowchart",
        "instruction": "Draft a prompt that will explain the steps and arrows visible in the uploaded educational flowchart. Use the visual sequence technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Two-page comparison",
        "instruction": "Draft a prompt that will compare the stated definitions on two uploaded textbook pages and cite page identifiers. Use the evidence boundaries technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.04",
    "moduleNumber": 2,
    "labNumber": 4,
    "title": "Practice Lab 2.04",
    "caseRange": "Cases 10–12",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Lecture slide to notes",
        "instruction": "Draft a prompt that will turn the uploaded lecture slide into concise notes using only visible content. Use the transformation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Table interpretation",
        "instruction": "Draft a prompt that will extract the headings and entries from the supplied educational comparison table. Use the table extraction technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Lecture graph",
        "instruction": "Draft a prompt that will describe the axes, units and overall trend in an uploaded educational graph. Use the graph literacy technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.05",
    "moduleNumber": 2,
    "labNumber": 5,
    "title": "Practice Lab 2.05",
    "caseRange": "Cases 13–15",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Caption and figure",
        "instruction": "Draft a prompt that will explain how the caption relates to the uploaded educational figure. Use the cross-checking technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Microscopy teaching illustration",
        "instruction": "Draft a prompt that will describe the labelled features of a supplied teaching illustration without diagnosing a real specimen. Use the supervised educational discussion technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Histology illustration with key",
        "instruction": "Draft a prompt that will use the supplied answer key to explain the labelled structures in an educational histology illustration. Use the evidence anchored description technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.06",
    "moduleNumber": 2,
    "labNumber": 6,
    "title": "Practice Lab 2.06",
    "caseRange": "Cases 16–18",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Text and illustration",
        "instruction": "Draft a prompt that will connect the uploaded textbook paragraph to the labels in its accompanying educational diagram. Use the multimodal grounding technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Terminology extraction",
        "instruction": "Draft a prompt that will identify five unfamiliar terms from a supplied paragraph and define them briefly. Use the vocabulary building technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Convert passage to questions",
        "instruction": "Draft a prompt that will write four short-answer questions based only on the uploaded passage. Use the retrieval practice technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.07",
    "moduleNumber": 2,
    "labNumber": 7,
    "title": "Practice Lab 2.07",
    "caseRange": "Cases 19–21",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "Convert passage to flashcards",
        "instruction": "Draft a prompt that will create five question-and-answer flashcards using only the uploaded notes. Use the structured transformation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Handwritten lecture note",
        "instruction": "Draft a prompt that will transcribe legible words in the uploaded handwritten note and mark uncertain words. Use the transcription caution technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Conflicting sources",
        "instruction": "Draft a prompt that will list differences between two supplied excerpts and identify their dates if visible. Use the conflict detection technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  },
  {
    "id": "2.08",
    "moduleNumber": 2,
    "labNumber": 8,
    "title": "Practice Lab 2.08",
    "caseRange": "Cases 22–24",
    "purpose": "apply the three techniques together and compare the quality of your prompts and the responses.",
    "exercises": [
      {
        "number": 1,
        "title": "A textbook figure caption",
        "instruction": "Draft a prompt that will explain the figure caption in simple language and identify any labels not shown. Use the caption-based explanation technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 2,
        "title": "Exam question image",
        "instruction": "Draft a prompt that will transcribe a legible educational MCQ and explain how to approach it without assuming blurred options. Use the question extraction technique. Add one check that would reveal an unsupported or incomplete response."
      },
      {
        "number": 3,
        "title": "Large PDF navigation",
        "instruction": "Draft a prompt that will locate the section on endocrine feedback in the supplied searchable PDF and list its page numbers. Use the document location technique. Add one check that would reveal an unsupported or incomplete response."
      }
    ],
    "reflection": "Which prompt was easiest to follow? What did you change after seeing the response? Identify one source, faculty member or approved policy you would use to check the result."
  }
];
