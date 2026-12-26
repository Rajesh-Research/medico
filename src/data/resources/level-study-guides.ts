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
    subtitle:
      "Plain-English Study Material — How AI Tools Work, Common Mistakes, and Basic Safety",
    overview:
      "This study guide teaches the core ideas behind AI chat tools used in medical learning. It explains concepts and thinking habits so you can solve every Level 1 question on your own—without giving direct answers.",
    modules: [
      {
        number: "01",
        heading: "How AI Predicts Words Instead of Checking Facts",
        keyConcept:
          "AI chat tools write smooth, textbook-style sentences by predicting which word is likely to come next—not by checking a verified anatomy or physiology book.",
        howToEvaluate:
          "Whenever an AI note describes a body structure, breathing mechanism, or exact percentage, pause and ask: does a standard textbook actually describe this mechanism?",
        commonPitfalls:
          "Believing a sentence is true simply because the grammar is clean and it sounds academic.",
      },
      {
        number: "02",
        heading: "Checking Normal Lab Numbers and Units Together",
        keyConcept:
          "A lab value only makes sense when both the number and its unit are accurate. AI summaries often mix up decimal points, upper limits, or tiny unit letters (like dropping 'm' from mg/dL).",
        howToEvaluate:
          "Read each electrolyte, blood pH, bicarbonate, and blood sugar value slowly—checking both the numeric range and the exact unit against your standard reference sheet.",
        commonPitfalls:
          "Glancing only at the numbers and missing a thousand-fold unit switch or an impossible upper limit.",
      },
      {
        number: "03",
        heading: "Checking AI Claims Against a Short Source Note",
        keyConcept:
          "AI tools can invent fake journal names and reference codes that look real. The safest check is comparing each claim word-for-word against the supplied note.",
        howToEvaluate:
          "Mark a claim Supported only when the note says it clearly, Contradicted when the note says the opposite, and Not Mentioned when the note never discusses that journal, trial, or outcome.",
        commonPitfalls:
          "Assuming an extra citation or study result is true just because it relates to the same general topic.",
      },
      {
        number: "04",
        heading: "Using Verified Calculators Instead of AI Chat Math",
        keyConcept:
          "AI chat tools are built for language, not exact repeatable arithmetic. Standard medical calculators apply fixed tested formulas every single time.",
        howToEvaluate:
          "Use a verified medical calculator whenever an exact score or unit conversion is needed, and double-check the exact measurement unit printed on the sheet before entering any number.",
        commonPitfalls:
          "Accepting a quick paragraph estimate from a chat tool or guessing a missing lab unit to save time.",
      },
      {
        number: "05",
        heading: "Handling Outdated AI Knowledge and Guideline Dates",
        keyConcept:
          "Static AI tools only know information up to their last training update, so newer health screening schedules or updated guidelines may be missing.",
        howToEvaluate:
          "Ask in a clear order: define your study-only role, request the publication year of each guideline, instruct the tool to flag uncertain rules, and end with official sources you should verify.",
        commonPitfalls:
          "Telling the tool to skip dates or fill in missing years so the summary looks neat.",
      },
      {
        number: "06",
        heading: "Spotting Overconfident Tone and Blind Agreement",
        keyConcept:
          "AI assistants often sound totally certain—or flatter your first guess—even when medical topics involve uncertainty, overlapping causes, or exceptions.",
        howToEvaluate:
          "Watch out for sweeping promises such as 'final answer needing no check', 'zero side effects ever', or 'definitely right in every situation'. Prefer notes that state limits honestly.",
        commonPitfalls:
          "Confusing a confident, polite tone with genuine scientific proof.",
      },
      {
        number: "07",
        heading: "Understanding Bias in AI Training Examples",
        keyConcept:
          "An AI tool tends to perform best on the group most common in its training data. If rural adults, older people, or children had very few examples, accuracy often drops sharply for them.",
        howToEvaluate:
          "Always look past a single headline accuracy figure. Check who was inside the training cases, which subgroups dropped in accuracy, and whether long-term follow-up actually happened.",
        commonPitfalls:
          "Assuming a strong score in one adult group means the tool performs equally well for everyone.",
      },
      {
        number: "08",
        heading: "Hiding Personal Details Before Using Any AI Tool",
        keyConcept:
          "Even short study notes often carry names, case roll numbers, or exact visit dates and bed labels. General study words and abbreviations are usually enough to ask your question.",
        howToEvaluate:
          "Remove every direct or date-linked personal detail before pasting, keep only neutral study context, pick an approved tool that does not save or train on chats, and confirm no real patient records are used.",
        commonPitfalls:
          "Sharing personal details in free public chatbots or public online forums that save or expose your text.",
      },
      {
        number: "09",
        heading: "Keeping Study Tools Separate From Real Patient Care",
        keyConcept:
          "Learning AI tools are built strictly for practice education. They are never meant for real patient records, emergency questions, or medicine changes for relatives.",
        howToEvaluate:
          "If someone tries to upload a real hospital discharge photo or copy numbers to advise a real person, stop the step clearly and direct them to the treating doctor.",
        commonPitfalls:
          "Thinking that cropping out a patient's name makes it safe to upload a real medical document into a learning tool.",
      },
      {
        number: "10",
        heading: "Safety Habit: Catching Dangerous Errors Before Sharing Notes",
        keyConcept:
          "Before passing any AI-made revision sheet to classmates, scan every line for three major hazards: dangerous drug-safety reversals, huge unit or value errors, and fake rules claiming chatbots replace human checks.",
        howToEvaluate:
          "Cross-check drug cautions, electrolyte values, and safety policies against trusted textbooks or faculty references every single time.",
        commonPitfalls:
          "Rushing through a short summary card without checking every single bullet—missing even one hazard puts others at risk.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Spot the Errors Questions",
        guidance:
          "Read each statement slowly from start to finish. Check mechanisms, numbers, units, and tone words separately before flagging.",
      },
      {
        label: "Check Against Source Questions",
        guidance:
          "Use ONLY the short source note on screen. Anything missing from that note—even if it sounds familiar—belongs under Not Mentioned.",
      },
      {
        label: "Order Safe Steps Questions",
        guidance:
          "Think from start to finish: set safe boundaries first, ask for dates and missing details next, then finish with a human check step.",
      },
      {
        label: "Privacy Check Questions",
        guidance:
          "Hide names, IDs, and exact dates/beds, keep general study terms, choose zero-storage approved tools, and tick the confirmation box.",
      },
    ],
    safetyChecklist: [
      "Treat every smooth AI summary as a draft that needs textbook checking.",
      "Double-check both the number and the unit on every lab range.",
      "Use verified medical calculators instead of AI chat math estimates.",
      "Never upload real patient records—not even cropped photos—into study AI tools.",
      "Always leave real medical decisions to qualified treating doctors.",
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
    subtitle:
      "Plain-English Study Material — Clear Prompts, Simple Language, Respectful Tone, and Safe Translations",
    overview:
      "This guide covers how to ask AI tools clear questions and review their drafts so handouts, revision cards, and translations stay safe, respectful, and easy to understand.",
    modules: [
      {
        number: "01",
        heading: "Matching Your Prompt to the Reader",
        keyConcept:
          "AI explanations work best when you tell the tool clearly who will read the text and what role it should play—such as writing a friendly educational guide instead of sounding like a diagnosing doctor.",
        howToEvaluate:
          "Order your prompt cleanly: define the educational role, match everyday reading level, include a reminder that it does not replace a doctor visit, and request short labeled sections.",
        commonPitfalls:
          "Asking for medical jargon without explanations or forgetting to state the reader's background.",
      },
      {
        number: "02",
        heading: "Stopping AI From Guessing Missing Details",
        keyConcept:
          "When a case card leaves out key numbers like weight or lab results, AI tools naturally fill the gap by silently assuming typical adult values.",
        howToEvaluate:
          "Instruct the tool to list missing facts first, forbid silent assumptions, ask short clarifying questions, and clearly label the draft incomplete until those details arrive.",
        commonPitfalls:
          "Forcing one final answer when key case information is still missing.",
      },
      {
        number: "03",
        heading: "Avoiding Confusing Abbreviations and Shorthand",
        keyConcept:
          "Short letter codes can mean completely different conditions across departments, and trailing zeros or old schedule codes are easy to misread.",
        howToEvaluate:
          "Before asking an AI helper or sharing a card, spell out ambiguous acronyms in full words and write medicine doses and schedules cleanly without trailing zeros.",
        commonPitfalls:
          "Typing quick ward shorthand into an AI prompt and assuming it picked the same meaning you intended.",
      },
      {
        number: "04",
        heading: "Turning Dense Textbook Language Into Simple Words",
        keyConcept:
          "Making medical ideas easier to read does NOT mean removing warning signs. Good plain-language drafts stay calm, accurate, and clear about when to see a doctor.",
        howToEvaluate:
          "Replace heavy technical terms with everyday phrases, put the main idea in the first two lines, add a relatable example with a caution note, and finish with quick check questions.",
        commonPitfalls:
          "Leaving untranslated Latin terms in community handouts or deleting warning symptoms to sound gentler.",
      },
      {
        number: "05",
        heading: "Keeping Tone Respectful and Non-Blaming",
        keyConcept:
          "Automated health drafts sometimes slip into harsh blaming words or exaggerated scare statements that make readers feel judged or panicked.",
        howToEvaluate:
          "Read each sentence aloud and ask: does this encourage practical small steps respectfully, or does it blame the reader or threaten sudden disaster?",
        commonPitfalls:
          "Letting labels like 'non-compliant' or exaggerated worst-case threats stay in a public awareness sheet.",
      },
      {
        number: "06",
        heading: "Preventing AI From Forgetting Early Details in Long Chats",
        keyConcept:
          "After many messages back and forth, an AI tool can quietly drop an allergy warning or safety limit you mentioned right at the start.",
        howToEvaluate:
          "Before asking for a final summary, repeat important warnings at the top, keep confirmed facts separate from open questions, check the draft against Message 1, and list preserved warnings at the bottom.",
        commonPitfalls:
          "Summarizing only the very last reply or quietly choosing whichever message sounds nicer when two conflict.",
      },
      {
        number: "07",
        heading: "Checking AI Translations Carefully",
        keyConcept:
          "AI translation tools can drop exact volumes, change how often something is done, or use casual local sayings that confuse older readers.",
        howToEvaluate:
          "Translate the draft back into English to check every number, unit, and timing phrase. Replace vague sayings with concrete household amounts and have a fluent speaker read it.",
        commonPitfalls:
          "Printing or sharing translated handouts immediately without checking numbers or local idioms.",
      },
      {
        number: "08",
        heading: "Asking for Clean, Scannable Study Notes",
        keyConcept:
          "Long unbroken paragraphs make it easy to miss wrong facts. Structured cards with short bullets let you and your classmates spot mistakes quickly.",
        howToEvaluate:
          "Request fixed headings (Main Idea, Key Differences, Assumptions, Check in Textbook), ask for assumptions in their own box, request textbook pointers, and cap each section at a few short bullets.",
        commonPitfalls:
          "Accepting massive wall-of-text essays or letting the tool hide simplifying assumptions.",
      },
      {
        number: "09",
        heading: "Asking Neutral Questions (Avoiding Leading Prompts)",
        keyConcept:
          "AI chatbots try to be agreeable. If your question begs the tool to confirm your guess—or forbids mentioning counter-arguments—it can feed you one-sided answers.",
        howToEvaluate:
          "Frame questions openly: ask for comparisons, pros and cons, alternative explanations, and what remains uncertain.",
        commonPitfalls:
          "Writing prompts that presuppose a false claim or tell the AI to ignore other textbooks.",
      },
      {
        number: "10",
        heading: "Safety Habit: Protecting Clear Warning Signs and Follow-Ups",
        keyConcept:
          "Short, vague prompts can produce dangerous discharge drafts that tell readers to wait days during severe pain or invent follow-up schedules automatically.",
        howToEvaluate:
          "Stop any draft that delays urgent warning signs. Replace missing follow-up dates with clear placeholders that a doctor or teacher must fill in and review.",
        commonPitfalls:
          "Keeping a calm-sounding instruction even when it delays care or lets AI guess appointment schedules.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Order Safe Steps Questions",
        guidance:
          "Look at the natural flow: define role or warning rules first, gather or constrain details next, check accuracy, then finish with a clear checkable format.",
      },
      {
        label: "Spot the Errors Questions",
        guidance:
          "Watch specifically for overloaded short forms, trailing zeros, blaming words, fear-based exaggerations, and biased leading prompts.",
      },
      {
        label: "Step-by-Step Decision Questions",
        guidance:
          "Never skip verification steps for convenience—stop unsafe wording immediately and bring in a human fluent speaker or reviewer.",
      },
    ],
    safetyChecklist: [
      "State the reader level and educational scope right at the start of your prompt.",
      "Tell AI to point out missing details instead of silently guessing.",
      "Spell out confusing short forms and avoid trailing zeros.",
      "Translate AI handouts back to verify every number, unit, and timing word.",
      "Never keep wording that delays urgent symptoms or guesses follow-up dates.",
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
    subtitle:
      "Plain-English Study Material — Fact-Checking Summaries, Citations, Numbers, and Study Limits",
    overview:
      "This guide teaches practical fact-checking skills—without complex biostatistics formulas. Use these habits to test whether an AI summary stayed true to the original study note.",
    modules: [
      {
        number: "01",
        heading: "Checking Whether AI Changed Who Was Studied",
        keyConcept:
          "Even when an AI summary gets one number right, it can quietly swap the group studied (for example, turning outpatient adults at home into hospital ICU patients) or invent readings that were never taken.",
        howToEvaluate:
          "Check every single detail against the source note: setting, age group, what was measured, and what was explicitly not done.",
        commonPitfalls:
          "Marking a claim accurate just because the headline percentage matches.",
      },
      {
        number: "02",
        heading: "Quick Clues for Spotting Fake Journal Citations",
        keyConcept:
          "Made-up citations often mix familiar-sounding author names with impossible details: future years, backwards page numbers, fictional journal titles, or placeholder reference codes.",
        howToEvaluate:
          "Inspect year, journal name, volume, page order (start page must be lower than end page), and whether the topic even fits the year listed.",
        commonPitfalls:
          "Copying an AI reference straight into a presentation just because the format looks neat.",
      },
      {
        number: "03",
        heading: "Comparing Big Percentages With Real Numbers",
        keyConcept:
          "A big relative percentage drop can describe a very small real-world difference when the starting error rate is already low.",
        howToEvaluate:
          "Always look back at the raw counts (how many out of 100 or 1,000 changed) and note whether the study itself called the difference statistically proven.",
        commonPitfalls:
          "Mistaking a relative percentage drop for the share of all learners who avoided an error.",
      },
      {
        number: "04",
        heading: "Separating Early Unreviewed Drafts From Trusted Guidelines",
        keyConcept:
          "An unreviewed early draft ('preprint') posted online has not yet gone through peer review, and a very small early sample cannot overturn an established textbook guideline.",
        howToEvaluate:
          "Label early drafts honestly with their sample size and unreviewed status, and keep them separate from peer-reviewed guideline recommendations.",
        commonPitfalls:
          "Treating a paper as stronger proof solely because it was posted yesterday.",
      },
      {
        number: "05",
        heading: "Checking Unit Conversions Across Countries",
        keyConcept:
          "International articles often report different units from Indian labs. Each substance has its own specific conversion factor—there is no single universal shortcut.",
        howToEvaluate:
          "Confirm the exact substance and multiply using the official conversion table shown beside the problem. If a substance is missing from the table, mark it Not Mentioned.",
        commonPitfalls:
          "Borrowing a simple factor like multiplying by 10 or reusing one test's factor for a different test.",
      },
      {
        number: "06",
        heading: "Checking Who Was Left Out of a Study",
        keyConcept:
          "AI summarizers frequently drop the 'who was left out' paragraph to keep notes short. Results only apply directly to the people who actually took part.",
        howToEvaluate:
          "Compare every summary claim against the exclusion list—such as age cutoffs, pregnancy, or organ conditions—before accepting broad safety claims.",
        commonPitfalls:
          "Stretching tolerance or safety numbers from healthy enrolled adults to excluded groups.",
      },
      {
        number: "07",
        heading: "Spotting Small Word Changes That Flip Meaning",
        keyConcept:
          "When shortening text, dropping a single word like 'not', turning a survey link into 'directly cures', or dropping 'may not apply' completely reverses the study's real meaning.",
        howToEvaluate:
          "Line up the original sentence and the shortened summary side-by-side. Check negative words, strength of proof (survey vs. trial), and caution phrases.",
        commonPitfalls:
          "Skimming summaries fast and overlooking missing negations or stronger action verbs.",
      },
      {
        number: "08",
        heading: "Keeping Retired Guidelines Separate From Current Ones",
        keyConcept:
          "Because AI tools read both older and newer editions online, they often blend retired screening ages or retired tests into current advice.",
        howToEvaluate:
          "Check which edition is marked Retired vs. Current, verify the exact starting age and test name for each year, and avoid assuming unmentioned future updates exist.",
        commonPitfalls:
          "Accepting an older retired rule just because it sounds familiar from older notes.",
      },
      {
        number: "09",
        heading: "Asking AI to Show Exact Source Proof",
        keyConcept:
          "The fastest way to make an AI summary checkable is restricting it strictly to pasted text and forcing it to point to the exact paragraph behind each bullet.",
        howToEvaluate:
          "Build prompts in four clean steps: limit to pasted text only, quote the exact paragraph tag and phrase, put unverified points in a separate box, and end with a quick check table.",
        commonPitfalls:
          "Allowing the tool to pull extra facts from memory or write seamless prose with no source tags.",
      },
      {
        number: "10",
        heading: "Safety Habit: Stopping Lab-Dish Leaps and Broken Links",
        keyConcept:
          "Early laboratory cell studies never prove safe medicine doses for humans or children. Likewise, broken '404 Page Not Found' links often point to fake or unverified references.",
        howToEvaluate:
          "Keep lab findings strictly labeled as lab-only research, delete broken links immediately, and keep only references opened and checked on an official source.",
        commonPitfalls:
          "Assuming a website just moved instead of checking whether the citation actually exists.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Check Against Source Questions",
        guidance:
          "Match every noun, number, and time frame strictly to the short numbered points above the question. Mark anything absent as Not Mentioned.",
      },
      {
        label: "Spot the Errors Questions",
        guidance:
          "Look closely at dates, page order, journal names, missing 'not' words, and survey-to-cure leaps.",
      },
      {
        label: "Step-by-Step Decision Questions",
        guidance:
          "Keep unproven drafts clearly separated from peer-reviewed guidelines, and always verify links directly before citing them.",
      },
    ],
    safetyChecklist: [
      "Confirm the AI did not swap who was studied or invent unmeasured readings.",
      "Look at real counts behind every big percentage headline.",
      "Check who was left out of the study before accepting broad claims.",
      "Inspect small words like 'not', 'linked with', and 'may not apply'.",
      "Delete broken 404 links and never turn lab cell results into human dosing advice.",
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
    subtitle:
      "Plain-English Study Material — Privacy Protection, Safe Apps, Academic Honesty, and Mistake Response",
    overview:
      "This guide explains everyday digital privacy habits for medical learners—covering safe logins, removing personal clues, choosing trusted apps, being honest about AI help, and handling accidental leaks calmly.",
    modules: [
      {
        number: "01",
        heading: "Logging In Safely on Shared Study Computers",
        keyConcept:
          "Shared hostel or library browsers keep people logged in, allowing the next person to view private notes. Personal details also should not sit inside shared session text.",
        howToEvaluate:
          "Remove your full name, personal email, and college badge ID from notes before sharing, keep only general course/module labels, and use your own private login inside an approved zero-storage tool.",
        commonPitfalls:
          "Staying signed into a shared browser profile or picking an account with far more access than needed.",
      },
      {
        number: "02",
        heading: "Hiding Direct Personal Details Before Asking AI",
        keyConcept:
          "Direct personal details—names, phone numbers, ID numbers, and street addresses—can immediately point to one specific individual.",
        howToEvaluate:
          "Hide all four direct details before pasting text for grammar checks, keep only harmless general context (like broad age group and study topic), and choose an approved encrypted tool that does not save chats.",
        commonPitfalls:
          "Pasting notes into free public websites that create open shareable links.",
      },
      {
        number: "03",
        heading: "Spotting Identity Clues Even Without a Name",
        keyConcept:
          "Deleting a person's name does not guarantee privacy if rare clues stay behind—such as an exact birth date plus a small village PIN, a unique local job, or rare family status with an exact ward and time.",
        howToEvaluate:
          "Ask whether a stranger or neighbor could guess who the person is from the clues combined. Broad age groups, large regions, and simple exercise counts protect privacy well.",
        commonPitfalls:
          "Assuming 'no name' automatically means 'completely anonymous'.",
      },
      {
        number: "04",
        heading: "Avoiding Unapproved Free Apps ('Shadow AI')",
        keyConcept:
          "Random free browser plugins or unapproved websites ('Shadow AI') can secretly copy or keep whatever your study group pastes into them.",
        howToEvaluate:
          "Use only approved college tools—and inside those tools, keep folders and workspaces set to Private with chat-saving turned off.",
        commonPitfalls:
          "Installing unknown browser extensions for convenience or turning on campus-wide public share links.",
      },
      {
        number: "05",
        heading: "Reading App Privacy Settings for Chat Saving",
        keyConcept:
          "Not all AI apps handle your text the same way. Some keep prompts permanently to train future public tools or allow outside human reviewers to read unmasked chats.",
        howToEvaluate:
          "Check privacy terms for two green flags—encryption and zero-storage deletion plus access logs—and two red flags: permanent storage for training and indefinite outside human reading.",
        commonPitfalls:
          "Clicking 'Accept' on a new study app without checking whether chats are stored or read.",
      },
      {
        number: "06",
        heading: "Giving Digital Tools Minimum Access (Not Full Access)",
        keyConcept:
          "A study helper should only receive the smallest permission it needs. Private master passwords, admin login codes, and export keys never belong inside prompts or setup notes.",
        howToEvaluate:
          "Hide every private password, login code, and export key. Leave safe labels visible, and choose read-only glossary access instead of full edit-and-delete power.",
        commonPitfalls:
          "Sharing broad admin access just because it seems quicker to set up.",
      },
      {
        number: "07",
        heading: "Checking Photos and Diagrams for Hidden Personal Info",
        keyConcept:
          "Even when the center of a picture looks clean, personal details often hide in printed corner stamps, file name properties, or smartphone GPS location tags.",
        howToEvaluate:
          "Remove hidden file name tags, printed corner stamps, and smartphone GPS/phone tags. Keep only harmless file type and pixel size, and upload through a tool that strips hidden tags automatically.",
        commonPitfalls:
          "Uploading an untouched original phone photo directly from your camera roll.",
      },
      {
        number: "08",
        heading: "Being Honest About AI Help in Academic Work",
        keyConcept:
          "Responsible digital learners are open about when approved tools helped format an outline—and they always verify the facts themselves.",
        howToEvaluate:
          "Include a short four-part note: confirm no real patient details were entered, disclose the approved tool's role, list the textbooks you checked yourself, and accept human responsibility for accuracy.",
        commonPitfalls:
          "Hiding tool help for marks or blaming software tools for mistakes in your own handout.",
      },
      {
        number: "09",
        heading: "Handling an Accidental Privacy Mistake Calmly",
        keyConcept:
          "When personal details are pasted onto a public website by accident, fast honest action limits the damage far better than hiding it.",
        howToEvaluate:
          "Stop uploading immediately, note the time and website, request deletion of the history right away, and file an official privacy report without forwarding screenshots to group chats.",
        commonPitfalls:
          "Closing the browser tab and hoping nobody sees it—or spreading screenshots of the leaked number.",
      },
      {
        number: "10",
        heading: "Safety Habit: Final Zero-Leak Check Before Submitting",
        keyConcept:
          "A careful final check combines every habit from Level 4: hide both direct details (names, phones) and indirect clues (exact bed/time, exact birthdate plus small PIN), leaving only the general study topic.",
        howToEvaluate:
          "Confirm every personal clue is hidden, choose an approved encrypted zero-storage study vault, and tick the privacy pledge before sending.",
        commonPitfalls:
          "Catching the name and phone number but forgetting exact ward/bed timestamps or rare PIN codes.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Privacy Check Questions",
        guidance:
          "Check every single line and ask: 'Could this reveal a person, login, password, or exact location?' Hide those items, keep general study labels, pick the safest tool, and check the box.",
      },
      {
        label: "Spot the Errors Questions",
        guidance:
          "Think about rare clue combinations and app terms that keep chats forever or expose them to outside reviewers.",
      },
      {
        label: "Step-by-Step Decision Questions",
        guidance:
          "Pick official approved tools, Private workspaces, immediate deletion requests, and clean official reports with no screenshots.",
      },
    ],
    safetyChecklist: [
      "Always use your own private login on approved college tools.",
      "Hide direct personal details AND indirect clues before pasting anything.",
      "Never paste passwords, login codes, or export keys into AI tools.",
      "Check both visible corner stamps and hidden GPS/file tags on photos.",
      "Be honest about AI help and report accidental leaks calmly without screenshots.",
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
    subtitle:
      "Plain-English Study Material — Putting All 5 Habits Together in Digital Hospital Workflows",
    overview:
      "This final guide brings together awareness, clear communication, careful fact-checking, strong privacy, and human-doctor leadership inside realistic 2030 hospital workflows.",
    modules: [
      {
        number: "01",
        heading: "Digital Reception: Protecting Privacy Right at Check-In",
        keyConcept:
          "If personal check-in details leak at the very first desk, they spread into every department downstream.",
        howToEvaluate:
          "Hide names, callback phones, and exact kiosk/minute details right at check-in. Keep only the general case tag and send through an encrypted internal hospital channel.",
        commonPitfalls:
          "Routing raw intake notes onto unprotected displays or skipping privacy checks because the case is internal.",
      },
      {
        number: "02",
        heading: "Clarifying Missing Units Before Department Handover",
        keyConcept:
          "Sending a bare number with no measurement unit or background date causes automated tools downstream to misread the value.",
        howToEvaluate:
          "Spot every missing unit or date first, ask the human coordinator to confirm, pause automatic scoring on incomplete entries, and mark ready only after verification.",
        commonPitfalls:
          "Quietly filling in assumed units to speed up the queue or deleting incomplete values without notice.",
      },
      {
        number: "03",
        heading: "Handling Urgent Requests and Activity Logs Safely",
        keyConcept:
          "Automated schedulers should never push possible urgent symptoms into next week's routine queue. Clear wording and privacy-safe logs protect handovers.",
        howToEvaluate:
          "Pause auto-booking and alert the human triage coordinator immediately, spell out ambiguous short forms in full words, and save a privacy-safe activity record without personal details.",
        commonPitfalls:
          "Leaving shorthand unexplained across wings or turning off activity logs completely.",
      },
      {
        number: "04",
        heading: "Weighing Small Old Pilots Against Large New Studies",
        keyConcept:
          "A large multi-hospital study carries far stronger evidence than a tiny early pilot—especially when testing alert fatigue and human mistake rates.",
        howToEvaluate:
          "Check sample size, study year, and whether unimportant popups were grouped by urgency so critical safety alerts stay clear.",
        commonPitfalls:
          "Relying on an outdated tiny pilot or claiming benefits (like computer cost savings) that were never measured.",
      },
      {
        number: "05",
        heading: "Sanity-Checking Dashboard Numbers and Bold Promises",
        keyConcept:
          "Even sleek digital hospital dashboards can make simple addition errors, cite fake legal permissions, or promise impossible zero-error perfection.",
        howToEvaluate:
          "Add up percentage breakdowns to see if they truly total 100%, reject claims allowing unreviewed automatic prescribing, and question any permanent 0% error guarantee.",
        commonPitfalls:
          "Trusting polished dashboard cards without doing quick arithmetic and legal sanity checks.",
      },
      {
        number: "06",
        heading: "Building a Clear Handover Brief for the Senior Doctor",
        keyConcept:
          "A busy senior doctor needs the most important proof, disagreements, and required decisions right away—never hidden beneath smooth filler.",
        howToEvaluate:
          "Attach source proof to each key finding, put disagreements between tools right at the top, state study or practice limits honestly, and end with numbered decisions for the human doctor.",
        commonPitfalls:
          "Smoothing over disagreements to look tidy or marking a brief auto-approved.",
      },
      {
        number: "07",
        heading: "Routing Cases Safely to the Senior Doctor",
        keyConcept:
          "Internal access passcodes, admin keys, and personal mobile numbers must never travel inside case messages or public group chats.",
        howToEvaluate:
          "Hide all private passcodes, admin keys, and personal phone numbers, keep only the anonymized queue label, and deliver strictly through the internal encrypted hospital review queue.",
        commonPitfalls:
          "Sending internal review cases through external public messaging apps.",
      },
      {
        number: "08",
        heading: "What to Do When Two Hospital AI Tools Disagree",
        keyConcept:
          "A high confidence number from one tool never cancels a safety warning from another tool. Disagreement is always a stop sign.",
        howToEvaluate:
          "Pause automation immediately, send BOTH conflicting alerts plus the original source sheet to the reviewer, and let a qualified human doctor make and log the final decision.",
        commonPitfalls:
          "Trusting whichever tool looks more confident or asking a third chatbot to vote and break the tie.",
      },
      {
        number: "09",
        heading: "Checking Essential Hospital AI Safety Controls",
        keyConcept:
          "Safe hospital digital tools depend on visible controls: an active human pause/override switch, honest non-clinical learning disclaimers, audit logs, private individual progress, and approved rules.",
        howToEvaluate:
          "Inspect every control switch carefully and flag any rule that locks out human pausing or hides non-clinical disclaimers.",
        commonPitfalls:
          "Trading away human override ability just to make workflows run nonstop without interruption.",
      },
      {
        number: "10",
        heading: "Doctor-in-Charge Principle: People Stay Permanently in Charge",
        keyConcept:
          "In the digital healthcare world of 2030, speed never overrides privacy or verified sources. AI prepares drafts; qualified human doctors review, decide, and stay accountable.",
        howToEvaluate:
          "Hold rushed transfers until privacy and citation issues are fixed, label AI outputs clearly as drafts requiring doctor review, and keep human oversight and logs permanently ON.",
        commonPitfalls:
          "Approving rushed unverified summaries or letting AI stamp its own work as final clinical clearance.",
      },
    ],
    stationStrategyTips: [
      {
        label: "Connect Every Previous Level",
        guidance:
          "Level 5 blends Level 1 awareness, Level 2 clear wording, Level 3 source checking, and Level 4 privacy into one connected workflow.",
      },
      {
        label: "Disagreements & Urgency Rule",
        guidance:
          "Whenever tools disagree, urgent words appear, or privacy is incomplete—pause first, share the full honest picture, and hand control to a human doctor.",
      },
      {
        label: "Check Simple Math on Summaries",
        guidance:
          "Always verify totals add up cleanly and question any claim promising zero mistakes forever or unreviewed automatic prescribing.",
      },
    ],
    safetyChecklist: [
      "Protect privacy at check-in and confirm missing units before handover.",
      "Pause automation immediately on urgent words or conflicting tool warnings.",
      "Show both conflicting alerts and source sheets clearly to the human doctor.",
      "Keep human pause switches, non-clinical disclaimers, and review logs permanently ON.",
      "Speed never justifies skipping privacy checks or verified citations.",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },
};

export function getStudyGuideByLevel(levelCode: LevelRoomId): LevelStudyGuide {
  return LEVEL_STUDY_GUIDES[levelCode];
}
