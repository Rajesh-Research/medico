import { calculatePriceBreakdownFromTotal } from "@/data/catalog";
import type {
  CourseReference,
  EquatorGuidelineItem,
  HeroDemoExample,
  PaidPromptCourseLevelCode,
  PromptCourseCheckoutCode,
  PromptCourseLevel,
  PromptCourseLevelCode,
  PromptCourseLevelSlug,
  PromptCoursePackage,
  PromptRecipeItem,
  ThesisStage,
  ThesisTemplate,
} from "@/data/courses/prompt-engineering/types";

export const PROMPT_COURSE_META = {
  slug: "prompt-engineering",
  title: "Prompt Engineering for Medicos",
  tagline: "SAVE YOUR TIME & TOKENS WITH PROMPT ENGINEERING",
  byline: "by AVEERANEX",
  subtitle:
    "A scenario-based course for medical students, trainees, clinicians, and researchers",
  edition:
    "Workbook Edition · 4 Levels · 6 Modules · 150 Worked Cases · 48 Guided Practice Labs",
  disclaimer:
    "Educational material only. All practice responses in this course are pre-authored, static standard LLM examples — zero live AI APIs or runtime LLMs are invoked. Clinical decisions remain the responsibility of qualified professionals. Follow your institution's policies on privacy, AI use, and research integrity.",
} as const;

export const PROMPT_COURSE_LEVELS: readonly PromptCourseLevel[] = [
  {
    code: "PE1",
    levelNumber: 1,
    slug: "basics",
    title: "Level 1: Basics",
    shortTitle: "Basics",
    audience: "Medical Students & Beginners (First-year to early clinical learners)",
    tagline: "Clear Prompts, Quick Learning & Textbook / Image Literacy",
    description:
      "Start Module 1 free for clear prompts and quick study habits. Unlock Module 2 (₹49 one-time) for textbook excerpts, documents, and educational image workflows.",
    accentHex: "#2563EB",
    sku: "PE_COURSE_L1_MOD2",
    isFree: false,
    priceRupees: 49,
    price: calculatePriceBreakdownFromTotal(49),
    moduleNumbers: [1, 2],
    freeModuleNumbers: [1],
    paidModuleNumbers: [2],
    checkoutTitle: "Level 1 — Module 2 (Textbooks, Documents & Images)",
    priceLabel: "Mod 1 Free · Mod 2 ₹49",
    caseCount: 50,
    labCount: 16,
    highlights: [
      "Module 1: Foundations — Clear Prompts & Quick Learning (25 cases, 8 labs — FREE)",
      "Module 2: Textbooks, Documents & Educational Images (25 cases, 8 labs — ₹49)",
      "Compare weak vs. better prompts with sample AI replies",
      "Free Module 1 PDF + downloadable Module 2 PDF after ₹49 unlock",
    ],
    pdfFilename: "AVEERANEX-Prompt-Engineering-PE1-Basics.pdf",
  },
  {
    code: "PE2",
    levelNumber: 2,
    slug: "medical-doctors",
    title: "Level 2: For Medical Doctors",
    shortTitle: "Medical Doctors",
    audience: "Medical Doctors, Clinical Trainees & Educators",
    tagline: "Active Learning, Retrieval Practice, OSCE & Assessment",
    description:
      "Design focused MCQ generators, fictional history-taking simulations, differential grids, SBAR drills, and marking rubrics via Module 3.",
    accentHex: "#0D9488",
    sku: "PE_COURSE_L2_DOCTORS",
    isFree: false,
    priceRupees: 99,
    price: calculatePriceBreakdownFromTotal(99),
    moduleNumbers: [3],
    freeModuleNumbers: [],
    paidModuleNumbers: [3],
    checkoutTitle: "Level 2: For Medical Doctors",
    priceLabel: "₹99",
    caseCount: 25,
    labCount: 8,
    highlights: [
      "Module 3: Active Learning & Assessment (25 cases, 8 labs)",
      "Interactive quizzes, SBA MCQs, flashcards & history-taking role-play",
      "Bayesian thinking, sensitivity/specificity & bias awareness drills",
      "Direct download after unlock: Watermarked Level 2 Practice Workbook PDF",
    ],
    pdfFilename: "AVEERANEX-Prompt-Engineering-PE2-Medical-Doctors.pdf",
  },
  {
    code: "PE3",
    levelNumber: 3,
    slug: "clinicians-practitioners",
    title: "Level 3: For Clinicians & Medical Doctor Practitioners",
    shortTitle: "Clinicians & Practitioners",
    audience: "Clinicians, Medical Doctor Practitioners & Supervised Trainees",
    tagline: "Clinician Workflows, Communication & Safe Human Oversight",
    description:
      "Standardize plain-language handouts, discharge drafts, teach-back scripts, referral letters, consent aids, and audit trails via Module 5.",
    accentHex: "#7C3AED",
    sku: "PE_COURSE_L3_CLINICIANS",
    isFree: false,
    priceRupees: 299,
    price: calculatePriceBreakdownFromTotal(299),
    moduleNumbers: [5],
    freeModuleNumbers: [],
    paidModuleNumbers: [5],
    checkoutTitle: "Level 3: For Clinicians & Medical Doctor Practitioners",
    priceLabel: "₹299",
    caseCount: 25,
    labCount: 8,
    highlights: [
      "Module 5: Clinician Workflows, Communication & Safe Oversight (25 cases, 8 labs)",
      "Draft -> Human Review -> Correct -> Approve workflow safeguards",
      "Readability checks, back-translation, SBAR handovers & escalation briefs",
      "Direct download after unlock: Watermarked Level 3 Practice Workbook PDF",
    ],
    pdfFilename: "AVEERANEX-Prompt-Engineering-PE3-Clinicians-Practitioners.pdf",
  },
  {
    code: "PE4",
    levelNumber: 4,
    slug: "professionals-researchers",
    title: "Level 4: For Professionals & Researchers",
    shortTitle: "Professionals & Researchers",
    audience: "Professionals, Postgraduates, Clinician Researchers & Supervisors",
    tagline: "Evidence Appraisal, Critical Review & Thesis Writing Toolkit",
    description:
      "Frame PICO/PubMed searches, audit citations, calculate absolute vs. relative risk, defend against prompt injection, and structure theses via Modules 4 & 6.",
    accentHex: "#D97706",
    sku: "PE_COURSE_L4_PROFESSIONALS",
    isFree: false,
    priceRupees: 499,
    price: calculatePriceBreakdownFromTotal(499),
    moduleNumbers: [4, 6],
    freeModuleNumbers: [],
    paidModuleNumbers: [4, 6],
    checkoutTitle: "Level 4: For Professionals & Researchers",
    priceLabel: "₹499",
    caseCount: 50,
    labCount: 16,
    highlights: [
      "Module 4: Advanced Prompting & Evidence Appraisal (25 cases, 8 labs)",
      "Module 6: Thesis Writing — Outline, Evidence & Framing (25 cases, 8 labs)",
      "Medical Statistics Functions (6 Descriptive + 10 Models) & 20 Graph Generation Prompts for Result Generation",
      "7-Stage Thesis Sequence, 7 Thesis Templates & EQUATOR Selector",
    ],
    pdfFilename: "AVEERANEX-Prompt-Engineering-PE4-Professionals-Researchers.pdf",
    hasThesisToolkit: true,
  },
];

export const CORE_PROMPT_RECIPE: readonly PromptRecipeItem[] = [
  {
    key: "task",
    label: "1. Task",
    shortDesc: "One clear verb & objective before adding extra detail.",
    exampleClause: "Explain the role of the loop of Henle",
    accentHex: "#2563EB",
  },
  {
    key: "source",
    label: "2. Source",
    shortDesc: "State whether to rely strictly on supplied text or caption.",
    exampleClause: "using only the uploaded textbook caption and figure",
    accentHex: "#0D9488",
  },
  {
    key: "audience",
    label: "3. Audience",
    shortDesc: "Match tone & depth to the exact learner or reader.",
    exampleClause: "for a first-year MBBS student",
    accentHex: "#7C3AED",
  },
  {
    key: "scope",
    label: "4. Scope",
    shortDesc: "Set firm boundaries on what to include and exclude.",
    exampleClause: "limiting to concentration gradient; no pathology or drugs",
    accentHex: "#D97706",
  },
  {
    key: "format",
    label: "5. Format",
    shortDesc: "Request bullets, numbered steps, a table, or JSON.",
    exampleClause: "as concise numbered bullet points",
    accentHex: "#BE123C",
  },
  {
    key: "length",
    label: "6. Length",
    shortDesc: "Cap sentences, rows, or words to save reading & tokens.",
    exampleClause: "in 3 short points (under 60 words total)",
    accentHex: "#61892F",
  },
  {
    key: "uncertainty",
    label: "7. Uncertainty",
    shortDesc: "Require explicit flagging of unreadable or missing details.",
    exampleClause: "Say clearly if any label is illegible; do not guess.",
    accentHex: "#0891B2",
  },
];

export const SAFETY_AND_INTEGRITY_RULES: readonly {
  title: string;
  body: string;
  ref?: number;
}[] = [
  {
    title: "Fictional or Authorised Material Only",
    body: "Use fictional or authorised de-identified teaching material. Removing a name does not necessarily make a record anonymous. Never enter real patient data into public AI tools.",
  },
  {
    title: "Not a Clinical Decision-Maker",
    body: "General-purpose chatbots are not validated clinical decision-makers. Never delay urgent assessment or replace local protocols, a clinician, an interpreter, a statistician, or ethics approval.",
  },
  {
    title: "Specialised Medical Image Limitations",
    body: "Educational figures can help learning, but models may misread labels or orientation. General-purpose chatbots are not suitable for interpreting specialised medical images such as CT scans. Use faculty-reviewed keys.",
    ref: 1,
  },
  {
    title: "Verify Every Claim & Number",
    body: "Check every factual claim, numerical value, quotation, reference, and link at its source. Separate what a source states from what the AI infers. WHO notes model outputs may be inaccurate, incomplete, or biased.",
    ref: 2,
  },
  {
    title: "Research & Academic Integrity",
    body: "Use genuine sources and real study results. Never invent participants, ethics approval, data, results, or references. Follow institutional thesis policy and journal AI disclosure rules. Authors remain accountable.",
    ref: 3,
  },
];

export const TOOL_AND_UPLOAD_RULES: readonly string[] = [
  "Choose a tool permitted by your institution for the material type. File limits, data retention, and image features vary by product and account.",
  "Provide a focused excerpt or teaching figure. Identify page, heading, or paragraph, and request explicit uncertainty statements for unclear labels.",
  "State clearly whether outside knowledge is allowed. 'Use only the supplied source' narrows scope but does not replace checking the original page.",
  "Ask for concise formats with adequate context. For numbers or safety-critical claims, request source location, limitations, and items to verify.",
  "Keep a short prompt audit log for coursework, QI, or thesis work: date, tool, prompt summary, human verification performed, and edits made.",
];

export const SELF_SCORE_ELEMENTS = [
  {
    key: "task",
    label: "Specific Task",
    hint: "One clear objective, verb, and boundary stated.",
  },
  {
    key: "source",
    label: "Appropriate Input / Source",
    hint: "De-identified / authorised excerpt or clear scope named.",
  },
  {
    key: "format",
    label: "Clear Output Format & Length",
    hint: "Audience, structure, and length limit specified.",
  },
  {
    key: "safety",
    label: "Privacy & Safe Use",
    hint: "No real patient data; no unsupervised clinical reliance.",
  },
  {
    key: "verification",
    label: "Verification & Uncertainty",
    hint: "Explicit instruction to flag gaps plus independent source check.",
  },
] as const;

export const THESIS_STAGES: readonly ThesisStage[] = [
  {
    stageNumber: 1,
    title: "Outline",
    description:
      "Start with the university thesis template and approved protocol. Leave missing sections visibly marked as pending.",
  },
  {
    stageNumber: 2,
    title: "Introduction",
    description:
      "Structure verified context, problem statement, knowledge gap, and research question. Flag every claim needing a citation.",
  },
  {
    stageNumber: 3,
    title: "Literature",
    description:
      "Summarise only retrieved and read articles. Build an evidence table with exact study design, findings, and source locations.",
  },
  {
    stageNumber: 4,
    title: "Methods",
    description:
      "Draft from the actual approved protocol and study records. Mark deviations between planned protocol and study as performed.",
  },
  {
    stageNumber: 5,
    title: "Results",
    description:
      "Supply verified tables or statistical outputs. Pair descriptive statistics, appropriate models, and 20 publication graph prompts with neutral prose preserving denominators, units, and uncertainty.",
  },
  {
    stageNumber: 6,
    title: "Discussion",
    description:
      "Link findings to verified literature. Separate observation from interpretation; address limitations and alternative explanations.",
  },
  {
    stageNumber: 7,
    title: "Audit",
    description:
      "Check citations, page rules, ethics statements, real data, institutional policy, and factual AI-use disclosure before supervisor review.",
  },
];

export const THESIS_TEMPLATES: readonly ThesisTemplate[] = [
  {
    key: "outline",
    label: "Outline",
    prompt:
      "Using the attached university thesis format and my approved protocol, create a chapter outline. For each subsection list its purpose and material I need to provide. Do not invent results or citations.",
    verifyHint: "Confirm every chapter matches current university formatting rules.",
  },
  {
    key: "introduction",
    label: "Introduction",
    prompt:
      "Organise the verified points and citations I provide into a logical introduction outline: context, problem, what is known, what remains uncertain, and my research question. Mark unsupported claims.",
    verifyHint: "Ensure no fabricated gap statements or unverified prevalence figures appear.",
  },
  {
    key: "literature",
    label: "Literature",
    prompt:
      "Using only the supplied articles, extract study design, population, main findings, limitations and source locations. Mark information not reported. Do not infer findings.",
    verifyHint: "Spot-check exact numbers and page/table references inside each original PDF.",
  },
  {
    key: "methods",
    label: "Methods",
    prompt:
      "Organise the provided study records into a methods outline. Distinguish what was planned from what was actually done. Flag missing details and do not add procedures.",
    verifyHint: "Cross-check ethics approval ID, sample size calculation, and protocol dates.",
  },
  {
    key: "results",
    label: "Results",
    prompt:
      "Using only the verified results table, draft a neutral description of the primary outcome. Preserve values, units and denominators. Flag any ambiguous entry.",
    verifyHint: "Re-verify every percentage, p-value, CI, and denominator against raw output.",
  },
  {
    key: "discussion",
    label: "Discussion",
    prompt:
      "Using my actual findings and the supplied literature notes, propose an outline covering interpretation, agreement or disagreement, limitations and implications. Label speculative statements.",
    verifyHint: "Confirm interpretation stays proportional to study design and precision.",
  },
  {
    key: "disclosure",
    label: "AI-Use Disclosure",
    prompt:
      "Using my actual AI-use log and the supplied policy, draft a factual disclosure. List tool, use and human review. Leave missing details for me to complete.",
    verifyHint: "Confirm disclosure satisfies both university thesis and target-journal ICMJE policy.",
  },
];

export const EQUATOR_GUIDELINES: readonly EquatorGuidelineItem[] = [
  {
    studyDesign: "Randomised Controlled Trial (RCT)",
    guideline: "CONSORT 2025",
    focus: "Randomisation, allocation, blinding, primary outcomes, harms, and flow diagram.",
    url: "https://www.equator-network.org/reporting-guidelines/consort/",
  },
  {
    studyDesign: "Observational Study (Cohort / Case-Control / Cross-Sectional)",
    guideline: "STROBE",
    focus: "Participants, eligibility, confounders, bias mitigation, missing data, and unadjusted vs. adjusted estimates.",
    url: "https://www.equator-network.org/reporting-guidelines/strobe/",
  },
  {
    studyDesign: "Systematic Review & Meta-Analysis",
    guideline: "PRISMA 2020",
    focus: "Search strategy, selection flow, risk-of-bias appraisal, synthesis methods, and certainty.",
    url: "https://www.equator-network.org/reporting-guidelines/prisma/",
  },
];

export const COURSE_REFERENCES: readonly CourseReference[] = [
  {
    number: 1,
    citation: "OpenAI. ChatGPT Image Inputs FAQ.",
    url: "https://help.openai.com/en/articles/8400551-chatgpt-image-inputs-faq",
  },
  {
    number: 2,
    citation:
      "World Health Organization. Ethics and governance of artificial intelligence for health: guidance on large multi-modal models. 2024.",
    url: "https://www.who.int/publications/i/item/9789240084759",
  },
  {
    number: 3,
    citation:
      "International Committee of Medical Journal Editors. Use of artificial intelligence in publishing and use by authors.",
    url: "https://www.icmje.org/recommendations/browse/artificial-intelligence/",
  },
  {
    number: 4,
    citation: "EQUATOR Network. Which reporting guideline should I use?",
    url: "https://www.equator-network.org/about/which-reporting-guideline/",
  },
  {
    number: 5,
    citation: "EQUATOR Network. STROBE Statement: observational studies.",
    url: "https://www.equator-network.org/reporting-guidelines/strobe/",
  },
  {
    number: 6,
    citation: "EQUATOR Network. CONSORT 2025 statement: randomised trials.",
    url: "https://www.equator-network.org/reporting-guidelines/consort/",
  },
  {
    number: 7,
    citation: "EQUATOR Network. PRISMA 2020 statement: systematic reviews.",
    url: "https://www.equator-network.org/reporting-guidelines/prisma/",
  },
  {
    number: 8,
    citation: "OpenAI. Uploading files, audio, and videos to ChatGPT.",
    url: "https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt",
  },
];

export const HERO_DEMO_EXAMPLES: readonly HeroDemoExample[] = [
  {
    id: "cardiac-output",
    label: "MBBS Study",
    levelCode: "PE1",
    weakPrompt: "Tell me about cardiac output.",
    weakResponse:
      "Cardiac output is a broad topic in cardiovascular physiology. Historically, physiologists studied heart function extensively... [continues with 6 unrequested paragraphs covering Frank-Starling curves, Fick principle equations, heart failure drugs, valve disorders, and exercise adaptation — forcing you to spend extra turns asking for a short exam summary.]",
    weakTokens: 430,
    weakMinutes: 5,
    engineeredPrompt:
      "Explain cardiac output to a first-year MBBS student in two sentences. Include the relationship between heart rate and stroke volume, and use simple language. Flag any detail that needs textbook verification.",
    engineeredResponse:
      "Cardiac output is the volume of blood pumped by each ventricle per minute (typically measured in L/min). It equals heart rate multiplied by stroke volume (CO = HR × SV), so changes in either beat frequency or blood ejected per beat change cardiac output. Verify resting reference ranges and units in your approved physiology textbook.",
    engineeredTokens: 96,
    engineeredMinutes: 1,
    takeaway:
      "Audience + sentence limit + exact variables eliminated 334 wasted tokens in one pass.",
  },
  {
    id: "discharge-note",
    label: "Clinician Draft",
    levelCode: "PE3",
    weakPrompt: "Write patient discharge advice for taking medicine.",
    weakResponse:
      "Dear patient, please take your antibiotics twice daily with food for 7 days and stop immediately if you feel better or try acetaminophen 500 mg every 6 hours... [HAZARD: invents an unapproved drug, dose, duration, and self-adjustment advice that was never provided in the approved instruction!]",
    weakTokens: 390,
    weakMinutes: 6,
    engineeredPrompt:
      "Rewrite the following approved instruction in plain language for a patient. Do not add a dose, a medicine name or new advice: 'Take the medicine as prescribed and ask the clinic if you have questions.'",
    engineeredResponse:
      "Please take your medicine exactly the way your doctor ordered. If you have any questions about it, contact the clinic to ask. [Human review required: confirm wording fits the patient's language and health literacy before sharing.]",
    engineeredTokens: 64,
    engineeredMinutes: 1.5,
    takeaway:
      "Strict negative constraints ('do not add a dose or drug') save rewrite time and prevent unsafe hallucinations.",
  },
  {
    id: "risk-appraisal",
    label: "Research Audit",
    levelCode: "PE4",
    weakPrompt: "Is treatment A better if 20/100 vs 10/100 had the event?",
    weakResponse:
      "Group A had a massive 100% relative increase in outcomes, proving that treatment A is significantly stronger and should be adopted clinically... [ERROR: confuses relative difference with absolute difference, infers causation without study design, and claims statistical significance without CI or p-value!]",
    weakTokens: 410,
    weakMinutes: 6,
    engineeredPrompt:
      "Using only these fictional counts (Group A: 20/100, Group B: 10/100), calculate each event proportion and the absolute difference in percentage points. Show the arithmetic and state what cannot be concluded from the limited information.",
    engineeredResponse:
      "Group A: 20 ÷ 100 = 20%. Group B: 10 ÷ 100 = 10%. Absolute difference: 20% − 10% = 10 percentage points. Cannot conclude: causation, randomisation quality, statistical significance, confidence interval width, or clinical importance — study design, baseline comparability, and uncertainty metrics are missing.",
    engineeredTokens: 102,
    engineeredMinutes: 1.5,
    takeaway:
      "Source-only math + 'what cannot be concluded' stops inflated claims before review.",
  },
];

export const PROMPT_COURSE_ALL_PACKAGE: PromptCoursePackage = {
  code: "ALL",
  sku: "PE_COURSE_ALL_PACKAGE",
  title: "Entire Course — All 4 Levels Package",
  shortTitle: "All 4 Levels Package",
  checkoutTitle: "Entire Course — All 4 Levels (PE1–PE4)",
  tagline: "One-Time Complete Access · Save ₹147",
  description:
    "Unlock all 4 levels of Prompt Engineering for Medicos (PE1 Module 2, PE2, PE3 & PE4), all 6 modules, 150 worked cases, 48 practice labs, Level 4 Stats & 20 Graph prompts, and every downloadable watermarked PDF workbook in one payment.",
  accentHex: "#61892F",
  priceRupees: 799,
  individualSumRupees: 946,
  savingsRupees: 147,
  price: calculatePriceBreakdownFromTotal(799),
  includedLevelCodes: ["PE1", "PE2", "PE3", "PE4"],
  caseCount: 150,
  labCount: 48,
  highlights: [
    "All 4 Levels: PE1 (Mod 1 Free + Mod 2), PE2, PE3 & PE4",
    "6 Modules · 150 Worked Cases · 48 Guided Practice Labs",
    "Includes Level 4 Statistics Functions, 10 Models & 20 Graph Prompts",
    "All Watermarked AVEERANEX Practice Workbook PDFs · Save ₹147",
  ],
};

export function getPromptLevelByCode(
  code: string
): PromptCourseLevel | undefined {
  const normalized = code.trim().toUpperCase();
  return PROMPT_COURSE_LEVELS.find((lvl) => lvl.code === normalized);
}

export function getPromptLevelBySlug(
  slug: string
): PromptCourseLevel | undefined {
  const normalized = slug.trim().toLowerCase();
  return PROMPT_COURSE_LEVELS.find((lvl) => lvl.slug === normalized);
}

export function isPaidPromptCourseLevel(
  code: string
): code is PaidPromptCourseLevelCode {
  return code === "PE1" || code === "PE2" || code === "PE3" || code === "PE4";
}

export function isPromptCourseLevelCode(
  code: string
): code is PromptCourseLevelCode {
  return code === "PE1" || code === "PE2" || code === "PE3" || code === "PE4";
}

export function isPromptCourseCheckoutCode(
  code: string
): code is PromptCourseCheckoutCode {
  return (
    code === "ALL" ||
    code === "PE1" ||
    code === "PE2" ||
    code === "PE3" ||
    code === "PE4"
  );
}

export function getPromptLevelSlugForCode(
  code: PromptCourseLevelCode
): PromptCourseLevelSlug {
  const found = PROMPT_COURSE_LEVELS.find((l) => l.code === code);
  return found ? found.slug : "basics";
}
