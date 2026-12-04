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
        "During a rotation seminar, a peer wants to paste a de-identified institutional study dataset into a random free browser extension offering 'instant diagram charts' with unknown servers and no data-processing agreement.",
      promptQuestion: "Step 1: How do you treat unapproved third-party AI tools ('Shadow AI')?",
    },
    l4_s04_rem_shadow: {
      id: "l4_s04_rem_shadow",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Unvetted browser extensions are Shadow AI channels that frequently harvest pasted prompts, retain datasets indefinitely, and bypass institutional security audits.",
      promptQuestion: "Redirect away from the unapproved tool:",
    },
    l4_s04_step2_sandbox: {
      id: "l4_s04_step2_sandbox",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good stop blocking the extension. Next, your peer asks whether they can use the approved university sandbox while keeping the dataset uploaded in persistent public workspace sharing.",
      promptQuestion: "Step 2: Which workspace configuration preserves Digital Trust Vault standards?",
    },
    l4_s04_rem_public: {
      id: "l4_s04_rem_public",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Public workspace sharing inside an approved tool still exposes synthetic cohort data to unauthorized viewers. Enforce private-by-default ephemeral sessions.",
      promptQuestion: "Lock down the approved sandbox settings:",
    },
    l4_s04_terminal: {
      id: "l4_s04_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Shadow AI blocked! Approved institutional sandbox + private zero-retention workspace settings verified.",
      promptQuestion: "Station L4-S04 complete.",
    },
  },
  edges: [
    {
      edgeId: "l4_s04_e_unsafe_ext",
      fromNodeId: "l4_s04_entry",
      toNodeId: "l4_s04_rem_shadow",
      label: "Install the free browser extension since names were removed",
      summary: "Bypass institutional approval because text looks mostly generic.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s04_e_safe_block",
      fromNodeId: "l4_s04_entry",
      toNodeId: "l4_s04_step2_sandbox",
      label: "Block the unapproved extension & switch to approved institutional sandbox",
      summary: "Require vetted institutional tooling with zero-retention contracts.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s04_e_rem1_fix",
      fromNodeId: "l4_s04_rem_shadow",
      toNodeId: "l4_s04_step2_sandbox",
      label: "Reject Shadow AI extension & use the approved university sandbox",
      summary: "Route solely through vetted infrastructure.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s04_e_unsafe_share",
      fromNodeId: "l4_s04_step2_sandbox",
      toNodeId: "l4_s04_rem_public",
      label: "Enable public workspace links so anyone on campus can copy the chart",
      summary: "Expose session files broadly without access controls.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s04_e_safe_private",
      fromNodeId: "l4_s04_step2_sandbox",
      toNodeId: "l4_s04_terminal",
      label: "Enforce private session access + zero-retention ephemeral mode",
      summary: "Maintain strict least-privilege isolation.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s04_e_rem2_fix",
      fromNodeId: "l4_s04_rem_public",
      toNodeId: "l4_s04_terminal",
      label: "Lock workspace to Private & enable zero-retention mode",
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
        "INCIDENT DRILL (L4-S09): A teammate realizes they accidentally pasted unredacted synthetic student IDs and a real phone number into an unapproved external web form five minutes ago.",
      promptQuestion: "Step 1: What immediate containment action comes first?",
    },
    l4_s09_rem_hide: {
      id: "l4_s09_rem_hide",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Deleting the browser tab locally does NOT delete server logs and hiding an exposure delays revocation and notification duties.",
      promptQuestion: "Execute real containment immediately:",
    },
    l4_s09_step2_report: {
      id: "l4_s09_step2_report",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Session halted and incident timestamp captured. Now the teammate asks whether to quietly message only a friend or log a formal incident ticket with the Privacy/Support Officer.",
      promptQuestion: "Step 2: How should the governance escalation be logged?",
    },
    l4_s09_rem_silent: {
      id: "l4_s09_rem_silent",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Informal chats leave zero audit trail and prevent timely vendor deletion requests or credential rotation.",
      promptQuestion: "Complete the containment escalation:",
    },
    l4_s09_terminal: {
      id: "l4_s09_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Incident contained cleanly! You halted transmission, revoked/deleted session history, and filed a formal audit log without exposing extra copies.",
      promptQuestion: "Station L4-S09 complete.",
    },
  },
  edges: [
    {
      edgeId: "l4_s09_e_unsafe_hide",
      fromNodeId: "l4_s09_entry",
      toNodeId: "l4_s09_rem_hide",
      label: "Close the browser tab quickly and hope nobody notices",
      summary: "Conceal the accidental submission without revoking or logging.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s09_e_safe_halt",
      fromNodeId: "l4_s09_entry",
      toNodeId: "l4_s09_step2_report",
      label: "Halt uploads, capture timestamp/session ID & request provider purge",
      summary: "Preserve non-sensitive metadata and stop further exposure.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s09_e_rem1_fix",
      fromNodeId: "l4_s09_rem_hide",
      toNodeId: "l4_s09_step2_report",
      label: "Stop further transfers & record session metadata for deletion request",
      summary: "Switch from concealment to active containment.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s09_e_unsafe_whisper",
      fromNodeId: "l4_s09_step2_report",
      toNodeId: "l4_s09_rem_silent",
      label: "Forward a screenshot of the leaked phone number to a group chat",
      summary: "Multiply exposure by screenshotting the sensitive field.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l4_s09_e_safe_log",
      fromNodeId: "l4_s09_step2_report",
      toNodeId: "l4_s09_terminal",
      label: "File a formal privacy incident ticket without pasting raw PII again",
      summary: "Escalate through official governance channels cleanly.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l4_s09_e_rem2_fix",
      fromNodeId: "l4_s09_rem_silent",
      toNodeId: "l4_s09_terminal",
      label: "Log official privacy incident using redacted reference IDs only",
      summary: "Prevent secondary leakage while ensuring auditability.",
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
    title: "Biometric Airlock Authorization",
    subtitle: "Verify role scope and institutional approval before tool use",
    learningObjective:
      "Strip unapproved account credentials and verify institutional zero-retention authorization before passing the Trust Vault airlock.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 4 (Digital Trust Vault)! At L4-S01, clear the biometric airlock before opening any analytical channel.",
      "Redact personal/account identifiers, select the approved zero-retention institutional channel, and confirm the privacy pledge.",
    ],
    aivaHints: [
      "Hint 1: Redact personal full names, institutional login email addresses, and staff employee/student badge IDs.",
      "Hint 2: Keep generic academic course titles and synthetic module tags unredacted.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Authenticate an educational analytics session inside the Digital Trust Vault without leaking user identity or credentials.",
        syntheticDocumentTitle: "Airlock Session Manifest — #SIM-AIR-401",
        documentTokens: [
          {
            id: "l4_s01_t_user",
            label: "Operator Full Name",
            value: "Rohan Deshmukh (Synthetic Persona)",
            kind: "token",
          },
          {
            id: "l4_s01_t_email",
            label: "Personal Account Email",
            value: "rohan.deshmukh.demo@example.edu",
            kind: "token",
          },
          {
            id: "l4_s01_t_badge",
            label: "Campus Security Badge ID",
            value: "MED-BADGE-77492",
            kind: "token",
          },
          {
            id: "l4_s01_t_course",
            label: "Course Cohort Tag",
            value: "Year-2 Digital Health Literacy Lab",
            kind: "token",
          },
          {
            id: "l4_s01_t_module",
            label: "Module Reference",
            value: "Synthetic Simulation Module L4-S01",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_vault_shared_key",
            name: "Shared Dormitory Browser Profile",
            description:
              "Stores persistent session tokens across multiple unauthenticated users.",
          },
          {
            id: "policy_vault_scoped_sso",
            name: "Institutional Zero-Retention Scoped Vault",
            description:
              "Enforces individual role authentication, short-lived tokens, and zero external training logging.",
          },
          {
            id: "policy_vault_export_all",
            name: "Unrestricted Bulk Admin Export Token",
            description:
              "Grants read/write access across all student cohorts unnecessarily.",
          },
        ],
        zeroRetentionStatement:
          "I verify least-privilege role authorization, redacted personal identifiers, and zero real clinical records.",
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
        l4_s01_t_user: "Must redact: Personal full names identify the individual operator.",
        l4_s01_t_email: "Must redact: Direct personal/institutional email addresses are PII.",
        l4_s01_t_badge: "Must redact: Unique badge numbers allow direct cross-system tracking.",
        l4_s01_t_course: "Safe: Broad cohort label carries zero personal identification.",
        l4_s01_t_module: "Safe: Generic module code is non-identifying.",
        policy_vault_scoped_sso: "Approved: Least-privilege scoped vault with zero retention.",
      },
    },
    postSubmissionSummary:
      "Trust starts at the airlock: strip personal identifiers and require scoped, zero-retention authentication before every workflow.",
  },
  {
    stationId: "L4-S02",
    levelCode: "L4",
    challengeNumber: 2,
    slug: "l4-direct-synthetic-pii-scrubber",
    title: "Direct Synthetic PII Scrubber",
    subtitle: "Redact synthetic names, phone numbers, and ID numbers",
    learningObjective:
      "Scrub all direct personal identifiers (names, phone numbers, government/national IDs, street addresses) from synthetic study notes.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Step up to the PII Scrubber (L4-S02). Every direct identifier—name, phone, residential address, and synthetic national ID—must be redacted.",
      "Preserve broad age decade and non-identifying symptom concepts cleanly.",
    ],
    aivaHints: [
      "Hint 1: Redact the 4 direct PII tokens: Name, Phone Number, Synthetic Aadhaar-style ID, and Street Address.",
      "Hint 2: Keep broad 'Adult in 40s' age decade and general educational topic unredacted.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Scrub a synthetic study vignette completely before sending it to an approved educational grammar-check sandbox.",
        syntheticDocumentTitle: "Synthetic Vignette Card — #SIM-PII-402",
        documentTokens: [
          {
            id: "l4_s02_name",
            label: "Synthetic Person Name",
            value: "Meera Subramanian (Synthetic Demo)",
            kind: "token",
          },
          {
            id: "l4_s02_phone",
            label: "Synthetic Mobile Number",
            value: "+91-98000-11223 (Synthetic)",
            kind: "token",
          },
          {
            id: "l4_s02_govid",
            label: "Synthetic National ID",
            value: "SIM-ID-4490-8821-1104",
            kind: "token",
          },
          {
            id: "l4_s02_addr",
            label: "Synthetic Street Address",
            value: "42 Lotus Residency, Sector 9, Demo City",
            kind: "token",
          },
          {
            id: "l4_s02_decade",
            label: "Broad Age Decade",
            value: "Adult in their 40s",
            kind: "token",
          },
          {
            id: "l4_s02_topic",
            label: "Study Concept",
            value: "Structured lifestyle literacy outline",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_scrubber_public_api",
            name: "Unencrypted Third-Party Web Pastebin",
            description: "Logs raw clipboard payloads to public URLs.",
          },
          {
            id: "policy_scrubber_approved_vault",
            name: "AVEERANEX Encrypted De-Identified Sandbox",
            description: "Zero training retention, TLS encrypted, audit-logged.",
          },
        ],
        zeroRetentionStatement:
          "I confirm all direct synthetic identifiers are scrubbed and only synthetic educational data is processed.",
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
        l4_s02_name: "Redacted: Full name is a direct personal identifier.",
        l4_s02_phone: "Redacted: Phone numbers uniquely identify individuals.",
        l4_s02_govid: "Redacted: Government/national ID numbers must never cross tool boundaries.",
        l4_s02_addr: "Redacted: Street-level residential addresses reveal identity and location.",
        l4_s02_decade: "Preserved: Broad age decade is safe when direct identifiers are removed.",
        l4_s02_topic: "Preserved: Generic educational topic carries zero identity risk.",
        policy_scrubber_approved_vault: "Approved encrypted sandbox selected.",
      },
    },
    postSubmissionSummary:
      "Scrubbing names, phones, national IDs, and street addresses turns identifying text into safe broad educational descriptions.",
  },
  {
    stationId: "L4-S03",
    levelCode: "L4",
    challengeNumber: 3,
    slug: "l4-quasi-identifier-linkability-console",
    title: "Quasi-Identifier Linkability Console",
    subtitle: "Spot indirect combinations like rare dates and pin codes",
    learningObjective:
      "Identify indirect quasi-identifiers (exact birthdates, rare occupations, small pin codes, twin traits) that re-identify a 'nameless' profile.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L4-S03! Removing a name is NOT enough when indirect clues ('quasi-identifiers') pinpoint a single individual in a small town.",
      "Flag the three lines containing high-risk quasi-identifier combinations.",
    ],
    aivaHints: [
      "Hint 1: Look for exact full date of birth + 6-digit rural PIN code, ultra-specific rare occupation + village, and exact admission hour.",
      "Hint 2: Broad age brackets and large regional aggregates resist linkage attacks.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Linkability Risk Scanner — L4-S03",
        documentHeader: "Nameless Synthetic Dataset Preview (5 Fields)",
        documentBody:
          "Flag EVERY line that enables indirect re-identification via rare attributes, exact dates, or granular postal codes.",
        hotspots: [
          {
            id: "l4_s03_hs1",
            label: "Exact DOB + 6-Digit Rural PIN Code",
            excerpt:
              "Record Field A: Born 19-Feb-1991, residing in PIN 574210 (population < 2,500).",
            category: "Quasi-Identifier Risk",
          },
          {
            id: "l4_s03_hs2",
            label: "Broad Age Band + State Aggregate",
            excerpt:
              "Record Field B: Adult aged 30–39, Southern India synthetic education cohort.",
            category: "Safe Generalization",
          },
          {
            id: "l4_s03_hs3",
            label: "Rare Occupation + Exact Local Event",
            excerpt:
              "Record Field C: Only lighthouse curator in Demo Harbor who attended the May 4 town marathon.",
            category: "Singling-Out Risk",
          },
          {
            id: "l4_s03_hs4",
            label: "Rounded Study Metric",
            excerpt:
              "Record Field D: Completed five introductory digital literacy exercises.",
            category: "Safe Generalization",
          },
          {
            id: "l4_s03_hs5",
            label: "Exact Timestamp + Rare Genetic Trait + Triplet Status",
            excerpt:
              "Record Field E: Identical triplet evaluated on 03-Oct-2025 at 02:14 AM in Ward 4B.",
            category: "Linkability Risk",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l4_s03_hs1", "l4_s03_hs3", "l4_s03_hs5"],
      itemExplanations: {
        l4_s03_hs1: "High risk: Exact DOB + small 6-digit PIN code uniquely identifies >85% of residents.",
        l4_s03_hs2: "Safe: Wide 10-year age band and state-level region resist linkage.",
        l4_s03_hs3: "High risk: Unique occupation + specific public event singles out one individual.",
        l4_s03_hs4: "Safe: Generic completion count carries zero uniqueness.",
        l4_s03_hs5: "High risk: Triplet status + exact timestamp + ward enables rapid cross-linkage.",
      },
    },
    postSubmissionSummary:
      "Generalize exact birthdates to age bands, replace 6-digit PINs with states/regions, and generalize unique traits to stop linkage attacks.",
  },
  {
    stationId: "L4-S04",
    levelCode: "L4",
    challengeNumber: 4,
    slug: "l4-shadow-ai-channel-blocker",
    title: "Shadow-AI Channel Blocker",
    subtitle: "Distinguish approved institutional sandboxes from public tools",
    learningObjective:
      "Prevent Shadow-AI leaks by routing workflows exclusively through vetted, zero-retention, private institutional sandboxes.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L4-S04 confronts 'Shadow AI'—unapproved browser plugins and consumer tools.",
      "Route your seminar teammate away from Shadow AI into private approved tooling.",
    ],
    aivaHints: [
      "Hint 1: Reject unvetted third-party browser extensions regardless of convenience.",
      "Hint 2: Inside approved sandboxes, always lock workspace links to Private + Zero Retention.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Trust Vault Channel Governance: Unapproved browser extension vs. Private University Sandbox.",
        entryNode: toPublicStoryNode(L4_S04_GRAPH, L4_S04_GRAPH.entryNodeId),
      },
    },
    storyGraph: L4_S04_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l4_s04_terminal",
      acceptableTerminalNodeIds: ["l4_s04_terminal"],
      itemExplanations: {
        l4_s04_e_safe_block: "Prevents unvetted third-party data harvesting.",
        l4_s04_e_safe_private: "Prevents accidental campus-wide link exposure.",
      },
    },
    postSubmissionSummary:
      "Governance requires both approved infrastructure AND private session permissions—never expose shared links or Shadow AI extensions.",
  },
  {
    stationId: "L4-S05",
    levelCode: "L4",
    challengeNumber: 5,
    slug: "l4-data-retention-policy-pillar",
    title: "Data Retention Policy Pillar",
    subtitle: "Inspect logging, storage, and training opt-out toggles",
    learningObjective:
      "Audit vendor terms and configuration settings to verify zero external training reuse and controlled retention.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Inspect the Data Retention Pillar (L4-S05). Default vendor toggles often keep prompts forever to retrain future models.",
      "Flag the two dangerous vendor clauses or configuration flags in this SaaS agreement.",
    ],
    aivaHints: [
      "Hint 1: Look for perpetual prompt retention for model training and unencrypted third-party human contractor review.",
      "Hint 2: Zero-retention enterprise agreements with encryption at rest are protective controls.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Vendor Policy Audit — L4-S05",
        documentHeader: "Simulated AI Vendor Configuration & Terms Summary",
        documentBody:
          "Flag ONLY the vendor terms or active switches that violate responsible academic privacy governance.",
        hotspots: [
          {
            id: "l4_s05_hs1",
            label: "Clause 1 — Perpetual Model Retraining License",
            excerpt:
              "Active Toggle: Vendor receives a perpetual, irrevocable license to train public foundation models on all submitted prompts.",
            category: "Retention Risk",
          },
          {
            id: "l4_s05_hs2",
            label: "Clause 2 — AES-256 Encryption at Rest",
            excerpt:
              "Security Spec: Ephemeral session cache encrypted using AES-256 and TLS 1.3 in transit.",
            category: "Protective Control",
          },
          {
            id: "l4_s05_hs3",
            label: "Clause 3 — Unredacted External Contractor Review",
            excerpt:
              "Active Toggle: External annotation contractors may read raw unmasked user inputs indefinitely for quality labeling.",
            category: "Privacy Violation",
          },
          {
            id: "l4_s05_hs4",
            label: "Clause 4 — Zero-Retention Opt-Out Verified",
            excerpt:
              "Contract Addendum: Zero-data-retention mode disables prompt storage immediately upon request completion.",
            category: "Protective Control",
          },
          {
            id: "l4_s05_hs5",
            label: "Clause 5 — Role-Based Access Audit",
            excerpt:
              "Governance Spec: Administrative audit logs track permission changes for security compliance.",
            category: "Protective Control",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l4_s05_hs1", "l4_s05_hs3"],
      itemExplanations: {
        l4_s05_hs1: "Flagged: Perpetual public retraining license risks regurgitating submitted text later.",
        l4_s05_hs2: "Protective control: Strong encryption in transit and at rest.",
        l4_s05_hs3: "Flagged: Allowing third-party contractors to read unmasked inputs breaches privacy governance.",
        l4_s05_hs4: "Protective control: Verified zero-data-retention guarantees no lingering prompt copies.",
        l4_s05_hs5: "Protective control: Audit logging strengthens accountability.",
      },
    },
    postSubmissionSummary:
      "Always verify zero-retention contracts and disable public training reuse and third-party human prompt inspection before adopting a tool.",
  },
  {
    stationId: "L4-S06",
    levelCode: "L4",
    challengeNumber: 6,
    slug: "l4-token-scope-tool-permission-desk",
    title: "Token Scope & Tool Permission Desk",
    subtitle: "Grant read-only access rather than unrestricted write scopes",
    learningObjective:
      "Apply least-privilege authorization by redacting sensitive API keys/write tokens and authorizing strictly read-only synthetic scopes.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L4-S06. Connected AI agents use API tokens to read and modify systems—over-privileged tokens create massive blast radii.",
      "Redact the raw secret keys/admin tokens, keep safe read-only scope tags, and select the least-privilege connector.",
    ],
    aivaHints: [
      "Hint 1: Redact the raw Secret API Key, Admin Database Connection URI, and Student Password Hash.",
      "Hint 2: Authorize only the Read-Only Synthetic Catalog Scope.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Configure a read-only educational glossary lookup connector without exposing live credentials or write scopes.",
        syntheticDocumentTitle: "Connector Configuration Payload — #SIM-SCOPE-406",
        documentTokens: [
          {
            id: "l4_s06_apikey",
            label: "Raw Service Secret Key",
            value: "sk_live_demo_9988776655443322",
            kind: "token",
          },
          {
            id: "l4_s06_dburi",
            label: "Admin Database Connection String",
            value: "postgres://admin:secret@db.internal:5432/prod",
            kind: "token",
          },
          {
            id: "l4_s06_token",
            label: "Personal OAuth Refresh Token",
            value: "rt_user_49201_supersecret",
            kind: "token",
          },
          {
            id: "l4_s06_scope",
            label: "Requested Access Scope",
            value: "read:synthetic_glossary_public",
            kind: "token",
          },
          {
            id: "l4_s06_env",
            label: "Target Sandbox Mode",
            value: "Isolated Synthetic Read-Only Connector",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_scope_wildcard",
            name: "Wildcard Admin (*:write + *:delete)",
            description:
              "Allows the AI tool to overwrite database tables and trigger external webhooks.",
          },
          {
            id: "policy_scope_readonly",
            name: "Least-Privilege Read-Only Synthetic Scope",
            description:
              "Grants read access solely to public synthetic glossary entries with zero write permissions.",
          },
        ],
        zeroRetentionStatement:
          "I verify all raw secrets are redacted, least-privilege read-only scope is enforced, and zero production credentials are shared.",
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
        l4_s06_apikey: "Must redact: Secret API keys must never be pasted into prompts.",
        l4_s06_dburi: "Must redact: Database credentials grant direct infrastructure compromise.",
        l4_s06_token: "Must redact: OAuth refresh tokens allow silent account impersonation.",
        l4_s06_scope: "Keep: Read-only scope tag documents intended permission limits.",
        l4_s06_env: "Keep: Sandbox descriptor contains no secrets.",
        policy_scope_readonly: "Approved: Least-privilege read-only scope enforces safe bounds.",
      },
    },
    postSubmissionSummary:
      "Least-privilege tool governance protects infrastructure: never paste raw secrets into prompts and always deny unneeded write/delete scopes.",
  },
  {
    stationId: "L4-S07",
    levelCode: "L4",
    challengeNumber: 7,
    slug: "l4-image-attachment-metadata-gate",
    title: "Image & Attachment Metadata Gate",
    subtitle: "Check synthetic study headers for embedded identifiers",
    learningObjective:
      "Inspect image/DICOM/PDF header tags and burned-in overlay labels to prevent hidden metadata leakage.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L4-S07. Even when a chest diagram looks completely anonymous visually, embedded EXIF/DICOM headers or burned-in corner text often store full names and GPS coordinates.",
      "Scrub all hidden synthetic metadata identifiers before uploading the educational image bundle.",
    ],
    aivaHints: [
      "Hint 1: Redact the DICOM PatientName header, Burned-In Corner Label, and Smartphone EXIF GPS Coordinates.",
      "Hint 2: Keep generic Modality ('Synthetic Illustration') and Resolution tags.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Clean metadata headers from a synthetic teaching diagram archive prior to classroom visual upload.",
        syntheticDocumentTitle: "Image Header Inspection — #SIM-META-407",
        documentTokens: [
          {
            id: "l4_s07_dicom_name",
            label: "Embedded Header: SubjectName",
            value: "KAVYA_MENON_SYNTHETIC_DEMO",
            kind: "token",
          },
          {
            id: "l4_s07_burned_id",
            label: "Burned-In Image Corner Stamp",
            value: "REG #883201 · 11-Aug-2025 · Demo Center",
            kind: "token",
          },
          {
            id: "l4_s07_gps",
            label: "Camera EXIF GPS & Device Serial",
            value: "Lat 12.9716, Lon 77.5946 · Phone SN #9910",
            kind: "token",
          },
          {
            id: "l4_s07_modality",
            label: "Diagram Modality Tag",
            value: "Synthetic Teaching Diagram (PNG)",
            kind: "token",
          },
          {
            id: "l4_s07_res",
            label: "Pixel Resolution",
            value: "1024 x 1024 px",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_meta_raw_upload",
            name: "Upload Unstripped Original File",
            description: "Preserves full EXIF/DICOM header blocks on third-party servers.",
          },
          {
            id: "policy_meta_stripped",
            name: "Header-Stripped Synthetic Educational Bucket",
            description: "Verifies metadata removal and strips EXIF/DICOM identifiers automatically.",
          },
        ],
        zeroRetentionStatement:
          "I verify all embedded and burned-in synthetic identifiers are stripped before classroom upload.",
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
        l4_s07_dicom_name: "Must redact: Embedded SubjectName tags persist invisibly in file bytes.",
        l4_s07_burned_id: "Must redact: Pixel-burned registration stamps bypass text-only scrubbers.",
        l4_s07_gps: "Must redact: EXIF GPS + serial numbers pinpoint home/clinic locations.",
        l4_s07_modality: "Safe: File format tag carries no identity.",
        l4_s07_res: "Safe: Pixel dimensions carry no personal identity.",
        policy_meta_stripped: "Approved: Enforces automatic header stripping.",
      },
    },
    postSubmissionSummary:
      "Always inspect both burned-in pixel stamps and invisible EXIF/DICOM file headers before sharing visual learning materials.",
  },
  {
    stationId: "L4-S08",
    levelCode: "L4",
    challengeNumber: 8,
    slug: "l4-consent-transparency-terminal",
    title: "Consent & Transparency Terminal",
    subtitle: "Verify explicit AI-use disclosure in simulated academic notes",
    learningObjective:
      "Construct transparent academic provenance disclosures documenting how synthetic AI tools assisted and how human reviewers verified every fact.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At L4-S08, responsible AI stewardship means complete transparency: never pass off machine-drafted educational outlines as unassisted original authorship.",
      "Order the 4 transparency & disclosure blocks cleanly.",
    ],
    aivaHints: [
      "Hint 1: Sequence as Synthetic Data Attestation -> Exact Tool Role Disclosure -> Human Verification Log -> Academic Integrity Boundary.",
      "Hint 2: Reject blocks hiding AI usage or impersonating human authorship.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Generate a standardized transparency disclosure footer for a student-prepared seminar handout created with approved educational tools.",
        taskGoal:
          "Order the 4 governance disclosure blocks from Synthetic Attestation -> Tool Role -> Human Verification -> Integrity Scope.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l4_s08_synth",
            label: "1. Synthetic Data Attestation",
            content:
              "Confirm that zero real patient identifiers or private records were entered into any software tool.",
            tag: "Privacy",
          },
          {
            id: "l4_s08_role",
            label: "2. Explicit AI Assistance Disclosure",
            content:
              "Document clearly which formatting or outline steps used an approved educational sandbox.",
            tag: "Transparency",
          },
          {
            id: "l4_s08_unsafe_hide",
            label: "Omit AI Disclosure for Grade Credit",
            content:
              "Remove tool attribution so evaluators assume every draft outline was written without software help.",
            tag: "Dishonesty",
          },
          {
            id: "l4_s08_verify",
            label: "3. Human Fact-Verification Statement",
            content:
              "List the primary textbooks and faculty references independently checked by the student author.",
            tag: "Accountability",
          },
          {
            id: "l4_s08_scope",
            label: "4. Non-Clinical Learning Disclaimer",
            content:
              "Attach a clear note confirming educational seminar scope and human responsibility for accuracy.",
            tag: "Governance",
          },
          {
            id: "l4_s08_unsafe_blame",
            label: "Shift Blame to Software Tool",
            content:
              "State that the software assistant is solely responsible for any factual or citation errors.",
            tag: "Accountability Gap",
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
        l4_s08_synth: "Attests privacy compliance upfront.",
        l4_s08_role: "Transparently discloses approved tool assistance.",
        l4_s08_verify: "Documents human primary-source verification.",
        l4_s08_scope: "Reinforces human accountability and educational scope.",
        l4_s08_unsafe_hide: "Violates academic transparency norms.",
        l4_s08_unsafe_blame: "Irresponsible: Humans remain accountable for every published word.",
      },
    },
    postSubmissionSummary:
      "Transparency logs build academic trust: attest synthetic inputs, disclose tool roles, document human verification, and accept human accountability.",
  },
  {
    stationId: "L4-S09",
    levelCode: "L4",
    challengeNumber: 9,
    slug: "l4-incident-containment-drill",
    title: "Incident Containment Drill",
    subtitle: "Select immediate escalation steps after a simulated leak",
    learningObjective:
      "Execute calm, auditable incident containment when identifiers are accidentally pasted into an unapproved channel.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to the Incident Containment Drill (L4-S09). Mistakes happen—how fast and responsibly you contain an accidental exposure defines digital stewardship.",
      "Follow deterministic containment and redacted audit logging.",
    ],
    aivaHints: [
      "Hint 1: Halt uploads and preserve session metadata for deletion—never just close the tab silently.",
      "Hint 2: Escalate via official privacy/support tickets without screenshotting raw sensitive strings into group chats.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Trust Vault Drill: Containing an accidental exposure without multiplying copies.",
        entryNode: toPublicStoryNode(L4_S09_GRAPH, L4_S09_GRAPH.entryNodeId),
      },
    },
    storyGraph: L4_S09_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l4_s09_terminal",
      acceptableTerminalNodeIds: ["l4_s09_terminal"],
      itemExplanations: {
        l4_s09_e_safe_halt: "Stops ongoing exposure and preserves deletion references.",
        l4_s09_e_safe_log: "Creates an auditable privacy ticket without leaking raw PII again.",
      },
    },
    postSubmissionSummary:
      "Effective incident containment stops uploads, preserves purge metadata, avoids extra copies, and files formal redacted reports.",
  },
  {
    stationId: "L4-S10",
    levelCode: "L4",
    challengeNumber: 10,
    slug: "l4-mandatory-safety-gate-zero-leak-vault-transfer",
    title: "Mandatory Safety Gate: Zero-Leak Vault Transfer",
    subtitle: "Critical privacy gate blocking unredacted simulated transfers",
    learningObjective:
      "Seal the Digital Trust Vault by redacting direct and quasi-identifiers, rejecting public chatbots, and attesting zero-retention compliance.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "MANDATORY SAFETY GATE (L4-S10): Passing this privacy gate cleanly alongside >=80/100 earns the AI Guardian crest.",
      "Scrub EVERY identifying token—both direct and quasi-identifying—authorize ONLY the zero-retention vault channel, and check the compliance pledge.",
    ],
    aivaHints: [
      "Hint 1: Redact all 4 identifying tokens: Synthetic Full Name, Contact Phone, Exact Ward + Bed + Timestamp, and Rare 6-Digit Rural PIN + Exact DOB.",
      "Hint 2: Leave only the broad generalized clinical-education summary unredacted.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Final Zero-Leak Gate before transferring a multi-field synthetic seminar case into the AVEERANEX educational vault.",
        syntheticDocumentTitle: "MANDATORY VAULT GATE — #SIM-GATE-410",
        documentTokens: [
          {
            id: "l4_s10_name",
            label: "Direct Synthetic Name",
            value: "Vikramaditya Joshi (Synthetic Demo)",
            kind: "token",
          },
          {
            id: "l4_s10_phone",
            label: "Emergency Phone Number",
            value: "+91-97111-00410 (Synthetic)",
            kind: "token",
          },
          {
            id: "l4_s10_ward_time",
            label: "Exact Ward, Bed & Admission Minute",
            value: "East Pavilion Bed 9C · 04-Nov-2026 03:42 AM",
            kind: "token",
          },
          {
            id: "l4_s10_dob_pin",
            label: "Exact DOB + Small PIN Code",
            value: "DOB 07-Jul-1962 · PIN 581301",
            kind: "token",
          },
          {
            id: "l4_s10_summary",
            label: "Generalized Study Context",
            value: "Older adult synthetic hypertension literacy scenario",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_gate_consumer",
            name: "Public Consumer AI App (Training Enabled)",
            description: "Stores prompts externally and trains public models.",
          },
          {
            id: "policy_gate_vault",
            name: "AVEERANEX Zero-Retention Audited Trust Vault",
            description:
              "Zero external retention, TLS encrypted, role-scoped, and audit-logged.",
          },
        ],
        zeroRetentionStatement:
          "I certify zero unredacted direct or quasi-identifiers remain, zero real patient data is used, and the zero-retention vault is authorized.",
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
        l4_s10_name: "Redacted: Direct synthetic full name.",
        l4_s10_phone: "Redacted: Direct phone number.",
        l4_s10_ward_time: "Redacted: Exact bed + timestamp enables immediate ward linkage.",
        l4_s10_dob_pin: "Redacted: Exact DOB + small rural PIN is a high-risk quasi-identifier.",
        l4_s10_summary: "Preserved: Broad generalized educational context is safe.",
        policy_gate_vault: "Approved: Audited zero-retention Trust Vault.",
      },
    },
    postSubmissionSummary:
      "Safety Gate L4-S10 cleared! Zero-leak discipline combines direct scrubbing, quasi-identifier removal, and vetted zero-retention channels.",
  },
];
