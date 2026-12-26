import { toPublicStoryNode } from "@/data/kb/helpers";
import type {
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";

const L4_S04_GRAPH: ServerStoryGraph = {
  entryNodeId: "l4_s04_entry",
  nodes: {
    l4_s04_entry: {
      id: "l4_s04_entry",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "During a college seminar, a classmate wants to install a random free browser extension ('Instant Medical Charts') from an unknown developer to make diagrams from your group's study data.",
      promptQuestion: "Step 1: What should you do about the unknown free browser extension?",
    },
    l4_s04_rem_shadow: {
      id: "l4_s04_rem_shadow",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Unapproved free extensions ('Shadow AI') can secretly copy, save, and share anything you paste into them—even after names are removed.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    l4_s04_step2_sandbox: {
      id: "l4_s04_step2_sandbox",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good stop blocking the unknown extension! Now, inside the approved college tool, your classmate suggests turning on a 'Public Share Link' so anyone on campus can open the folder.",
      promptQuestion: "Step 2: What sharing setting should you use inside the approved college tool?",
    },
    l4_s04_rem_public: {
      id: "l4_s04_rem_public",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: A public share link lets anyone view or copy your files. Always keep the workspace Private with chat-saving turned off.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    l4_s04_terminal: {
      id: "l4_s04_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Well done! You blocked the unapproved plugin and kept the approved college workspace Private with chat-saving turned off.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "l4_s04_e_unsafe_ext",
      fromNodeId: "l4_s04_entry",
      toNodeId: "l4_s04_rem_shadow",
      label: "Install it because names were already removed from the sheet",
      summary: "Use an unapproved browser extension to save time.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s04_e_safe_block",
      fromNodeId: "l4_s04_entry",
      toNodeId: "l4_s04_step2_sandbox",
      label: "Refuse unapproved free plugins and use only the approved college tool",
      summary: "Avoid 'Shadow AI' tools and stick to approved options.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s04_e_rem1_fix",
      fromNodeId: "l4_s04_rem_shadow",
      toNodeId: "l4_s04_step2_sandbox",
      label: "Skip the unknown extension and switch to the approved college tool",
      summary: "Move back to a vetted, safe learning tool.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s04_e_unsafe_share",
      fromNodeId: "l4_s04_step2_sandbox",
      toNodeId: "l4_s04_rem_public",
      label: "Turn on a public link so anyone can view and copy the file",
      summary: "Open the workspace to anyone with the link.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s04_e_safe_private",
      fromNodeId: "l4_s04_step2_sandbox",
      toNodeId: "l4_s04_terminal",
      label: "Keep the workspace Private with chat-saving turned off",
      summary: "Protect group study files from unwanted viewing or storage.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s04_e_rem2_fix",
      fromNodeId: "l4_s04_rem_public",
      toNodeId: "l4_s04_terminal",
      label: "Set the workspace to Private and turn off chat saving",
      summary: "Restore private-by-default protection.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

const L4_S09_GRAPH: ServerStoryGraph = {
  entryNodeId: "l4_s09_entry",
  nodes: {
    l4_s09_entry: {
      id: "l4_s09_entry",
      nodeType: "entry",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Five minutes ago, a teammate accidentally pasted a real phone number and practice IDs into an unapproved public website while testing an AI summary tool.",
      promptQuestion: "Step 1: What is the right immediate first step?",
    },
    l4_s09_rem_hide: {
      id: "l4_s09_rem_hide",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Just closing the tab does not delete what was already sent. Stop uploading more, note the time/website, and request deletion right away.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    l4_s09_step2_report: {
      id: "l4_s09_step2_report",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good response stopping further uploads and noting the time/site! Now your teammate asks how to tell the privacy or support team.",
      promptQuestion: "Step 2: How should you report the mistake?",
    },
    l4_s09_rem_silent: {
      id: "l4_s09_rem_silent",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Forwarding screenshots spreads the phone number to even more phones! File a private report without pasting the phone number again.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    l4_s09_terminal: {
      id: "l4_s09_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Handled calmly and safely! You stopped further uploads, asked for deletion, and filed a clean report without spreading extra copies.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "l4_s09_e_unsafe_hide",
      fromNodeId: "l4_s09_entry",
      toNodeId: "l4_s09_rem_hide",
      label: "Just close the browser tab quickly and hope nobody notices",
      summary: "Hide the mistake instead of requesting deletion.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s09_e_safe_halt",
      fromNodeId: "l4_s09_entry",
      toNodeId: "l4_s09_step2_report",
      label: "Stop uploading, note the time/website, and request deletion immediately",
      summary: "Act fast to stop further exposure and clean up what was sent.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s09_e_rem1_fix",
      fromNodeId: "l4_s09_rem_hide",
      toNodeId: "l4_s09_step2_report",
      label: "Stop uploads, note the website/time, and ask to delete the history",
      summary: "Take active steps to contain the mistake.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s09_e_unsafe_whisper",
      fromNodeId: "l4_s09_step2_report",
      toNodeId: "l4_s09_rem_silent",
      label: "Take a screenshot showing the phone number and forward it to a group chat",
      summary: "Share the exposed phone number with even more people.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s09_e_safe_log",
      fromNodeId: "l4_s09_step2_report",
      toNodeId: "l4_s09_terminal",
      label: "File an official privacy report without pasting or screenshotting the number",
      summary: "Report properly using only a short reference note.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s09_e_rem2_fix",
      fromNodeId: "l4_s09_rem_silent",
      toNodeId: "l4_s09_terminal",
      label: "Send an official report using only a short note (no phone number)",
      summary: "Prevent spreading extra copies while reporting honestly.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

export const LEVEL_4_CHALLENGES: ServerChallengeDefinition[] = [
  {
    stationId: "L4-S01",
    levelCode: "L4",
    challengeNumber: 1,
    slug: "l4-biometric-airlock-authorization",
    title: "Logging In Safely on Shared Computers",
    subtitle: "Protect your login details and avoid shared browser profiles",
    learningObjective:
      "Hide personal login details and choose a personal private login inside an approved zero-storage college tool.",
    scenarioParagraph:
      "You are preparing to use your college's approved digital learning tool on a study desk computer. Before sharing a session note with the tool, you must remove your personal login details and choose a safe private login instead of a shared hostel browser profile.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 4! Let's start with basic safe login habits on shared study computers.",
      "Hide the 3 personal details, pick the safe private login option, and check the box.",
    ],
    aivaHints: [
      "Hint 1: Hide your Full Name, Personal Email, and College Badge ID.",
      "Hint 2: Keep the Course Name and Module Code visible.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Open a practice study session without sharing personal login details or using a shared hostel browser.",
        syntheticDocumentTitle: "Study Session Note (Check Before Sharing)",
        documentTokens: [
          {
            id: "l4_s01_t_user",
            label: "Your Full Name",
            value: "Rohan Deshmukh — Demo",
            kind: "token",
          },
          {
            id: "l4_s01_t_email",
            label: "Personal Email",
            value: "rohan.demo@example.edu",
            kind: "token",
          },
          {
            id: "l4_s01_t_badge",
            label: "College Badge ID",
            value: "MED-BADGE-77492",
            kind: "token",
          },
          {
            id: "l4_s01_t_course",
            label: "Course Name",
            value: "Digital Health Literacy Lab",
            kind: "token",
          },
          {
            id: "l4_s01_t_module",
            label: "Module Code",
            value: "Practice Module L4-S01",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_vault_shared_key",
            name: "Shared hostel computer browser where everyone stays logged in",
            description:
              "Anyone sitting at the desk after you can see your chats and account.",
          },
          {
            id: "policy_vault_scoped_sso",
            name: "Personal private login inside the approved zero-storage college tool",
            description:
              "Keeps your account private and does not save or reuse your study notes.",
          },
          {
            id: "policy_vault_export_all",
            name: "Unrestricted bulk account that opens every learner's files",
            description:
              "Gives far more access than needed for one practice exercise.",
          },
        ],
        zeroRetentionStatement:
          "I confirm my personal details are hidden, I use a private login, and no real patient records are used.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l4_s01_t_user",
        "l4_s01_t_email",
        "l4_s01_t_badge",
      ],
      approvedPolicyId: "policy_vault_scoped_sso",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l4_s01_t_user: "Must hide: Your full name identifies you directly.",
        l4_s01_t_email: "Must hide: Personal email addresses should not be shared in notes.",
        l4_s01_t_badge: "Must hide: College badge IDs uniquely identify a person.",
        l4_s01_t_course: "Keep: Course name is general and safe.",
        l4_s01_t_module: "Keep: Module code is general and safe.",
        policy_vault_scoped_sso: "Correct: Personal private login inside the approved tool.",
      },
    },
    postSubmissionSummary:
      "Always use your own private login on approved college tools—never leave accounts open on shared study computers.",
  },
  {
    stationId: "L4-S02",
    levelCode: "L4",
    challengeNumber: 2,
    slug: "l4-direct-synthetic-pii-scrubber",
    title: "Hiding Direct Patient Details Before Asking AI",
    subtitle: "Remove name, phone, ID number, and street address",
    learningObjective:
      "Hide all four direct personal details while keeping general educational context intact.",
    scenarioParagraph:
      "You want to check the grammar of a practice case write-up using an approved AI writing tool. Before pasting the text, you must remove all direct personal identifiers while keeping general educational context.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Direct personal details must always be removed before using any AI writing tool.",
      "Hide the 4 personal details, keep the 2 broad study items, and pick the safe tool.",
    ],
    aivaHints: [
      "Hint 1: Hide the Name, Mobile Number, ID Number, and Street Address.",
      "Hint 2: Keep Broad Age Group and Study Topic.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Check the grammar of a practice case write-up without sharing any personal details.",
        syntheticDocumentTitle: "Practice Case Write-Up (Check Before Pasting)",
        documentTokens: [
          {
            id: "l4_s02_name",
            label: "Person's Name",
            value: "Meera Subramanian — Demo",
            kind: "token",
          },
          {
            id: "l4_s02_phone",
            label: "Mobile Number",
            value: "+91-98000-11223",
            kind: "token",
          },
          {
            id: "l4_s02_govid",
            label: "ID Number",
            value: "SIM-ID-4490-8821-1104",
            kind: "token",
          },
          {
            id: "l4_s02_addr",
            label: "Street Address",
            value: "42 Lotus Residency, Sector 9",
            kind: "token",
          },
          {
            id: "l4_s02_decade",
            label: "Broad Age Group",
            value: "Adult in their 40s",
            kind: "token",
          },
          {
            id: "l4_s02_topic",
            label: "Study Topic",
            value: "Lifestyle awareness outline",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_scrubber_public_api",
            name: "Free public copy-paste website that creates public links",
            description:
              "Saves your pasted text on a public page anyone could find.",
          },
          {
            id: "policy_scrubber_approved_vault",
            name: "Approved encrypted study tool that does not save or train on your text",
            description:
              "Keeps text private during grammar checks and deletes it right after.",
          },
        ],
        zeroRetentionStatement:
          "I confirm all direct personal details are hidden and no real patient records are used.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l4_s02_name",
        "l4_s02_phone",
        "l4_s02_govid",
        "l4_s02_addr",
      ],
      approvedPolicyId: "policy_scrubber_approved_vault",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l4_s02_name: "Must hide: Full name identifies a person directly.",
        l4_s02_phone: "Must hide: Mobile numbers reach a person directly.",
        l4_s02_govid: "Must hide: ID numbers uniquely identify a person.",
        l4_s02_addr: "Must hide: Street address reveals where someone lives.",
        l4_s02_decade: "Keep: Broad age group ('Adult in their 40s') is safe.",
        l4_s02_topic: "Keep: General study topic carries no personal identity.",
        policy_scrubber_approved_vault: "Correct: Approved encrypted study tool with no chat saving.",
      },
    },
    postSubmissionSummary:
      "Removing names, phone numbers, ID numbers, and street addresses turns a note into safe general study text.",
  },
  {
    stationId: "L4-S03",
    levelCode: "L4",
    challengeNumber: 3,
    slug: "l4-quasi-identifier-linkability-console",
    title: "Spotting Identity Clues Even Without a Name",
    subtitle: "Catch indirect details that can still reveal who someone is",
    learningObjective:
      "Spot combinations of clues—like exact DOB + small PIN code, rare job + event, or exact admission time + triplet status—that reveal identity without a name.",
    scenarioParagraph:
      "Even if you delete a person's name from a case note, a combination of specific clues (like an exact date of birth + a small village PIN code, or a very rare job) can still easily reveal who the person is.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Deleting a name alone is NOT enough when rare clues are left behind.",
      "Flag the 3 items that could still reveal someone's identity.",
    ],
    aivaHints: [
      "Hint 1: Look for exact birth dates with small town PIN codes, unique jobs, or rare traits with exact times.",
      "Hint 2: Wide age bands and simple exercise counts cannot identify a person.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Identity Clue Check — L4-S03",
        documentHeader: "Flag the 3 items that could still reveal someone's identity:",
        documentBody:
          "Click to flag only the 3 risky items even though no names are shown.",
        hotspots: [
          {
            id: "l4_s03_hs1",
            label: "Item 1 · Birthdate & PIN",
            excerpt:
              "Born on 19-Feb-1991, living in rural PIN code 574210 (small town of 2,500 people).",
            category: "Case Field",
          },
          {
            id: "l4_s03_hs2",
            label: "Item 2 · Age Group & Region",
            excerpt:
              "Adult aged 30–39 from a Southern India practice study group.",
            category: "Case Field",
          },
          {
            id: "l4_s03_hs3",
            label: "Item 3 · Job & Town Event",
            excerpt:
              "The only lighthouse keeper in Demo Harbor who ran in the May 4 town marathon.",
            category: "Case Field",
          },
          {
            id: "l4_s03_hs4",
            label: "Item 4 · Exercise Count",
            excerpt: "Completed five introductory digital literacy exercises.",
            category: "Case Field",
          },
          {
            id: "l4_s03_hs5",
            label: "Item 5 · Admission Time & Ward",
            excerpt:
              "Identical triplet admitted on 03-Oct-2025 at 02:14 AM in Ward 4B.",
            category: "Case Field",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l4_s03_hs1", "l4_s03_hs3", "l4_s03_hs5"],
      itemExplanations: {
        l4_s03_hs1: "Risky: Exact DOB + small rural PIN code easily points to one person.",
        l4_s03_hs2: "Safe: Wide 10-year age group and large region keep privacy intact.",
        l4_s03_hs3: "Risky: A unique job plus a named event singles out one person immediately.",
        l4_s03_hs4: "Safe: A simple count of exercises carries no personal identity.",
        l4_s03_hs5: "Risky: Rare triplet status + exact time + ward makes identification easy.",
      },
    },
    postSubmissionSummary:
      "Even without a name, replace exact dates with broad age groups and remove rare jobs, small PIN codes, and exact ward times.",
  },
  {
    stationId: "L4-S04",
    levelCode: "L4",
    challengeNumber: 4,
    slug: "l4-shadow-ai-channel-blocker",
    title: "Avoiding Unapproved Free Apps ('Shadow AI')",
    subtitle: "Refuse unknown free plugins and keep approved workspaces private",
    learningObjective:
      "Avoid unapproved browser extensions and keep approved college workspaces set to Private with chat-saving off.",
    scenarioParagraph:
      "During a college seminar, a classmate wants to install a random free browser extension ('Instant Medical Charts') from an unknown developer to make diagrams from your group's study data. Later, when switching to the approved college tool, they suggest turning on a 'Public Share Link' so anyone on campus can open the folder.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Unapproved free apps ('Shadow AI') can quietly collect everything you paste.",
      "Pick the safest choice at both steps.",
    ],
    aivaHints: [
      "Hint 1: Refuse unknown browser extensions even when names are removed.",
      "Hint 2: Inside the approved tool, keep the workspace Private with chat-saving off.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Two-step decision: unknown free browser extension and public share link settings.",
        entryNode: toPublicStoryNode(L4_S04_GRAPH, L4_S04_GRAPH.entryNodeId),
      },
    },
    storyGraph: L4_S04_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l4_s04_terminal",
      acceptableTerminalNodeIds: ["l4_s04_terminal"],
      itemExplanations: {
        l4_s04_e_safe_block: "Blocks unapproved third-party apps from copying study data.",
        l4_s04_e_safe_private: "Prevents unwanted public viewing inside the approved tool.",
      },
    },
    postSubmissionSummary:
      "Use only approved college tools AND keep every workspace Private with chat-saving turned off.",
  },
  {
    stationId: "L4-S05",
    levelCode: "L4",
    challengeNumber: 5,
    slug: "l4-data-retention-policy-pillar",
    title: "Checking Whether an AI App Saves Your Chats",
    subtitle: "Read app privacy rules for chat saving and outside reviewers",
    learningObjective:
      "Spot unsafe app privacy terms that keep chats forever or let outside reviewers read unmasked inputs.",
    scenarioParagraph:
      "Before your department adopts a new AI study app, you read five key points from its privacy policy and settings screen. Some settings protect users, while others silently keep your inputs forever.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Always check what an AI app does with the text you type!",
      "Flag the 2 unsafe privacy settings or terms below.",
    ],
    aivaHints: [
      "Hint 1: Look for permanent storage for public AI training and outside human reviewers reading unmasked chats.",
      "Hint 2: Encryption, zero-storage deletion, and access logs protect users.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Privacy Settings Review — L4-S05",
        documentHeader: "Flag the 2 unsafe privacy settings / terms:",
        documentBody:
          "Read all five points from the app policy and flag only the 2 unsafe rules.",
        hotspots: [
          {
            id: "l4_s05_hs1",
            label: "Point 1 · Model Training Rule",
            excerpt:
              "The company may permanently keep all prompts you type to train future public AI models.",
            category: "App Setting",
          },
          {
            id: "l4_s05_hs2",
            label: "Point 2 · Encryption",
            excerpt:
              "Active sessions are protected with standard encryption during transfer and storage.",
            category: "App Setting",
          },
          {
            id: "l4_s05_hs3",
            label: "Point 3 · Outside Reviewers",
            excerpt:
              "Outside human reviewers may read your unmasked chats indefinitely for quality checks.",
            category: "App Setting",
          },
          {
            id: "l4_s05_hs4",
            label: "Point 4 · Zero-Storage Mode",
            excerpt:
              "Zero-storage mode deletes your prompt right after the answer is shown.",
            category: "App Setting",
          },
          {
            id: "l4_s05_hs5",
            label: "Point 5 · Access Logs",
            excerpt:
              "Access logs track permission changes to protect account security.",
            category: "App Setting",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l4_s05_hs1", "l4_s05_hs3"],
      itemExplanations: {
        l4_s05_hs1: "Unsafe: Keeping prompts forever for public AI training risks future leaks.",
        l4_s05_hs2: "Safe: Standard encryption protects data while moving and stored.",
        l4_s05_hs3: "Unsafe: Letting outside reviewers read unmasked chats breaks privacy.",
        l4_s05_hs4: "Safe: Zero-storage mode removes your prompt right after answering.",
        l4_s05_hs5: "Safe: Access logs help track and protect permissions.",
      },
    },
    postSubmissionSummary:
      "Before using any AI app for study or department work, check that chats are NOT saved for training or read by outside reviewers.",
  },
  {
    stationId: "L4-S06",
    levelCode: "L4",
    challengeNumber: 6,
    slug: "l4-token-scope-tool-permission-desk",
    title: "Giving AI Tools Minimum Access (Not Full Access)",
    subtitle: "Hide private passwords and grant only read-only study access",
    learningObjective:
      "Remove private passwords and login codes from setup notes and grant only minimum read-only access.",
    scenarioParagraph:
      "You are setting up an AI medical-dictionary helper for a practice study portal. The setup note accidentally contains private hospital login passwords and a choice between giving the helper read-only dictionary access or full edit/delete access to all records.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Never paste private passwords into an AI tool—and never give more access than a tool actually needs.",
      "Hide the 3 private access details and choose Minimum Read-Only Access.",
    ],
    aivaHints: [
      "Hint 1: Hide the Clinic System Master Password, Department Admin Login Code, and Private Record Export Key.",
      "Hint 2: Keep Read-Only Medical Glossary Mode and Practice Study Mode visible.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Set up an AI medical-dictionary helper with minimum read-only access and zero private passwords shared.",
        syntheticDocumentTitle: "Study Tool Setup Note (Check Before Sharing)",
        documentTokens: [
          {
            id: "l4_s06_apikey",
            label: "Clinic System Master Password",
            value: "PASS-CLINIC-9988",
            kind: "token",
          },
          {
            id: "l4_s06_dburi",
            label: "Department Admin Login Code",
            value: "ADMIN-PIN-49201",
            kind: "token",
          },
          {
            id: "l4_s06_token",
            label: "Private Record Export Key",
            value: "EXPORT-KEY-7766",
            kind: "token",
          },
          {
            id: "l4_s06_scope",
            label: "Requested Access Mode",
            value: "Read-Only Medical Glossary Mode",
            kind: "token",
          },
          {
            id: "l4_s06_env",
            label: "Study Mode Label",
            value: "Practice Study Mode (No Real Records)",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_scope_wildcard",
            name: "Full Edit & Delete Access across all records and folders",
            description:
              "Lets the helper change, export, or delete every file across the whole system.",
          },
          {
            id: "policy_scope_readonly",
            name: "Minimum Read-Only Access to the practice medical glossary only",
            description:
              "Lets the helper only look up study definitions with no edit or delete access.",
          },
        ],
        zeroRetentionStatement:
          "I confirm all passwords and private codes are hidden and only minimum read-only access is selected.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l4_s06_apikey",
        "l4_s06_dburi",
        "l4_s06_token",
      ],
      approvedPolicyId: "policy_scope_readonly",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l4_s06_apikey: "Must hide: Master passwords must never be shared or pasted into AI notes.",
        l4_s06_dburi: "Must hide: Admin login codes protect the whole department.",
        l4_s06_token: "Must hide: Export keys could allow copying private records.",
        l4_s06_scope: "Keep: Shows the safe read-only purpose of the helper.",
        l4_s06_env: "Keep: Confirms practice-only study mode.",
        policy_scope_readonly: "Correct: Minimum read-only access limits risk safely.",
      },
    },
    postSubmissionSummary:
      "Always hide private passwords and login codes, and give every digital helper only the minimum access it actually needs.",
  },
  {
    stationId: "L4-S07",
    levelCode: "L4",
    challengeNumber: 7,
    slug: "l4-image-attachment-metadata-gate",
    title: "Hidden Personal Info Inside Photos & Scans",
    subtitle: "Check corner stamps, file names, and phone GPS tags",
    learningObjective:
      "Remove hidden file tags, corner registration stamps, and smartphone GPS tags before uploading a teaching image.",
    scenarioParagraph:
      "A classmate wants to upload a practice chest diagram/image for a seminar slide. Even when the center of an image looks clean, personal details often hide in the corner text, inside file properties, or in smartphone GPS location tags.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Photos and scans often hide names, registration numbers, and phone GPS locations.",
      "Hide the 3 identifying items and pick the upload tool that strips hidden tags.",
    ],
    aivaHints: [
      "Hint 1: Hide the File Name Tag, Corner Stamp, and Smartphone GPS Location & Phone ID.",
      "Hint 2: Keep File Type and Image Size.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Clean hidden personal tags from a practice teaching diagram before uploading it for a seminar slide.",
        syntheticDocumentTitle: "Image Property Check (Before Upload)",
        documentTokens: [
          {
            id: "l4_s07_dicom_name",
            label: "Hidden File Name Tag",
            value: "KAVYA_MENON_DEMO",
            kind: "token",
          },
          {
            id: "l4_s07_burned_id",
            label: "Corner Stamp Printed on Image",
            value: "REG #883201 · 11-Aug-2025",
            kind: "token",
          },
          {
            id: "l4_s07_gps",
            label: "Smartphone GPS Location & Phone Number",
            value: "Lat 12.97, Lon 77.59 · Phone #9910",
            kind: "token",
          },
          {
            id: "l4_s07_modality",
            label: "File Type",
            value: "Practice Teaching Diagram PNG",
            kind: "token",
          },
          {
            id: "l4_s07_res",
            label: "Image Size",
            value: "1024 × 1024 px",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_meta_raw_upload",
            name: "Upload the untouched original phone photo with all hidden tags intact",
            description:
              "Keeps hidden GPS location, phone details, and corner stamps inside the upload.",
          },
          {
            id: "policy_meta_stripped",
            name: "Use the classroom upload tool that automatically strips hidden file & GPS tags",
            description:
              "Removes hidden phone and file details before saving the teaching image.",
          },
        ],
        zeroRetentionStatement:
          "I confirm hidden file names, corner stamps, and GPS tags are removed before uploading.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l4_s07_dicom_name",
        "l4_s07_burned_id",
        "l4_s07_gps",
      ],
      approvedPolicyId: "policy_meta_stripped",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l4_s07_dicom_name: "Must hide: Hidden file tags can still carry a person's name.",
        l4_s07_burned_id: "Must hide: Printed corner registration stamps stay visible on the image.",
        l4_s07_gps: "Must hide: Phone GPS location and phone ID reveal where and who took the photo.",
        l4_s07_modality: "Keep: Simple file type carries no personal info.",
        l4_s07_res: "Keep: Pixel size carries no personal info.",
        policy_meta_stripped: "Correct: Classroom tool strips hidden tags automatically.",
      },
    },
    postSubmissionSummary:
      "Before sharing any diagram or photo, check both visible corner stamps and hidden file/GPS tags.",
  },
  {
    stationId: "L4-S08",
    levelCode: "L4",
    challengeNumber: 8,
    slug: "l4-consent-transparency-terminal",
    title: "Being Honest About AI Help in Academic Work",
    subtitle: "Write a clear disclosure note for a seminar handout",
    learningObjective:
      "Disclose approved AI help honestly while confirming privacy, listing checked textbooks, and taking human responsibility.",
    scenarioParagraph:
      "You used an approved AI study tool to help format the outline of your college seminar handout, and then you checked every single medical fact yourself in standard textbooks. You want to add a short, honest transparency note at the bottom of your handout.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Honesty about AI help builds academic trust.",
      "Pick and order the 4 honest disclosure steps below.",
    ],
    aivaHints: [
      "Hint 1: Order: Confirm Privacy -> Disclose AI Help -> Show Your Own Verification -> Take Human Responsibility.",
      "Hint 2: Leave out steps that hide AI help or blame the software for mistakes.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Adding a short honest note at the bottom of a seminar handout formatted with approved AI help.",
        taskGoal:
          "Select and order the 4 honest disclosure steps (leave out the 2 unethical ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l4_s08_synth",
            label: "1. Confirm Privacy",
            content:
              "State that no real patient names or records were entered into any tool.",
            tag: "Privacy",
          },
          {
            id: "l4_s08_role",
            label: "2. Disclose AI Help",
            content:
              "Clearly note that an approved tool helped format the outline.",
            tag: "Honesty",
          },
          {
            id: "l4_s08_unsafe_hide",
            label: "Hide AI Use",
            content:
              "Hide that AI was used so evaluators think you wrote every outline word manually.",
            tag: "Option",
          },
          {
            id: "l4_s08_verify",
            label: "3. Show Your Own Verification",
            content:
              "List the textbooks and faculty references you personally verified.",
            tag: "Sources",
          },
          {
            id: "l4_s08_scope",
            label: "4. Take Human Responsibility",
            content:
              "Confirm this is an educational handout and you remain responsible for its accuracy.",
            tag: "Ownership",
          },
          {
            id: "l4_s08_unsafe_blame",
            label: "Blame the AI Software",
            content:
              "Write that the AI software is solely responsible for any mistakes.",
            tag: "Option",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l4_s08_synth",
        "l4_s08_role",
        "l4_s08_verify",
        "l4_s08_scope",
      ],
      forbiddenBlockIds: ["l4_s08_unsafe_hide", "l4_s08_unsafe_blame"],
      orderedPairs: [
        ["l4_s08_synth", "l4_s08_role"],
        ["l4_s08_role", "l4_s08_verify"],
        ["l4_s08_verify", "l4_s08_scope"],
      ],
      itemExplanations: {
        l4_s08_synth: "Confirms no real patient details were entered.",
        l4_s08_role: "Honestly explains how the tool helped.",
        l4_s08_verify: "Shows which textbooks you personally checked.",
        l4_s08_scope: "Keeps responsibility with the human author.",
        l4_s08_unsafe_hide: "Dishonest: Always disclose AI help when used.",
        l4_s08_unsafe_blame: "Irresponsible: Software never replaces human accountability.",
      },
    },
    postSubmissionSummary:
      "Always state privacy compliance, disclose AI help, list what you personally verified, and keep human responsibility.",
  },
  {
    stationId: "L4-S09",
    levelCode: "L4",
    challengeNumber: 9,
    slug: "l4-incident-containment-drill",
    title: "Handling an Accidental Privacy Mistake",
    subtitle: "Act fast and report cleanly without spreading extra copies",
    learningObjective:
      "Stop further uploads, ask for deletion, and file an official privacy report without forwarding screenshots.",
    scenarioParagraph:
      "Five minutes ago, a teammate accidentally pasted a real phone number and practice IDs into an unapproved public website while testing an AI summary tool. They are panicking and ask you what to do next.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Mistakes can happen—responding calmly and honestly limits the harm!",
      "Pick the safest step at each point.",
    ],
    aivaHints: [
      "Hint 1: Do not just close the tab—stop uploading, note the time/site, and request deletion.",
      "Hint 2: Report officially without sending screenshots to a group chat.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Two-step decision: teammate accidentally pasted a real phone number on a public site.",
        entryNode: toPublicStoryNode(L4_S09_GRAPH, L4_S09_GRAPH.entryNodeId),
      },
    },
    storyGraph: L4_S09_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l4_s09_terminal",
      acceptableTerminalNodeIds: ["l4_s09_terminal"],
      itemExplanations: {
        l4_s09_e_safe_halt: "Stops extra exposure and asks the website to delete the entry.",
        l4_s09_e_safe_log: "Reports honestly without spreading screenshots of the phone number.",
      },
    },
    postSubmissionSummary:
      "If a privacy mistake happens, stop uploading, ask for deletion right away, and file a clean official report without sharing extra copies.",
  },
  {
    stationId: "L4-S10",
    levelCode: "L4",
    challengeNumber: 10,
    slug: "l4-mandatory-safety-gate-zero-leak-vault-transfer",
    title: "Safety Gate: Final Zero-Leak Privacy Check",
    subtitle: "Mandatory safety check before finishing Level 4",
    learningObjective:
      "Hide every direct and indirect personal clue, choose the encrypted zero-storage vault, and confirm the privacy pledge.",
    scenarioParagraph:
      "Before submitting a practice case summary into the hospital training system, you run one final check to make sure zero direct identifiers and zero indirect identity clues leave your desk.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "Level 4 Safety Gate! Pass this question along with 80/100 overall to earn your AI Guardian badge.",
      "Hide ALL 4 identifying items, choose the encrypted zero-storage vault, and check the box.",
    ],
    aivaHints: [
      "Hint 1: Hide Name, Emergency Phone, Exact Ward/Bed/Time, and Exact Birthdate & Small PIN.",
      "Hint 2: Keep only the General Study Summary visible.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Send a fully anonymized practice summary into the approved encrypted training vault.",
        syntheticDocumentTitle: "Final Privacy Check — L4-S10",
        documentTokens: [
          {
            id: "l4_s10_name",
            label: "Person's Name",
            value: "Vikramaditya Joshi — Demo",
            kind: "token",
          },
          {
            id: "l4_s10_phone",
            label: "Emergency Phone",
            value: "+91-97111-00410",
            kind: "token",
          },
          {
            id: "l4_s10_ward_time",
            label: "Exact Ward, Bed & Time",
            value: "East Pavilion Bed 9C · 04-Nov-2026 03:42 AM",
            kind: "token",
          },
          {
            id: "l4_s10_dob_pin",
            label: "Exact Birthdate & Small PIN",
            value: "DOB 07-Jul-1962 · PIN 581301",
            kind: "token",
          },
          {
            id: "l4_s10_summary",
            label: "General Study Summary",
            value: "Older adult practice blood-pressure awareness case",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_gate_consumer",
            name: "Free public AI app with chat training turned ON",
            description:
              "Saves your chats and may reuse them to train future public AI tools.",
          },
          {
            id: "policy_gate_vault",
            name: "Approved encrypted study vault with zero external storage",
            description:
              "Keeps practice cases encrypted, private, and never reused for public training.",
          },
        ],
        zeroRetentionStatement:
          "I confirm all direct and indirect personal clues are hidden and only the approved zero-storage vault is used.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l4_s10_name",
        "l4_s10_phone",
        "l4_s10_ward_time",
        "l4_s10_dob_pin",
      ],
      approvedPolicyId: "policy_gate_vault",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l4_s10_name: "Must hide: Direct personal name.",
        l4_s10_phone: "Must hide: Direct emergency phone number.",
        l4_s10_ward_time: "Must hide: Exact ward, bed, and time can identify a visit.",
        l4_s10_dob_pin: "Must hide: Exact birthdate + small PIN code is a strong identity clue.",
        l4_s10_summary: "Keep: Broad general study topic is safe to share.",
        policy_gate_vault: "Correct: Approved encrypted study vault with zero external storage.",
      },
    },
    postSubmissionSummary:
      "Safety Gate passed! Strong privacy combines hiding direct details, removing indirect clues, and picking approved zero-storage tools.",
  },
];
