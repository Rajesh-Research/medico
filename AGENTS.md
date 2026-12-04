# AGENTS.md — AVEERANEX DIGITAL WHITE COAT
Company: AVEERANEX (OPC) PRIVATE LIMITED
Product: AVEERANEX DIGITAL WHITE COAT
Taglines:
- Campaign: "WHY SHOULD TECHIES HAVE ALL THE FUN?"
- Primary: "Unlock Your Digital White Coat."
- Supporting: "Five Levels. Five AI Skills Badges. One Digital Learning Journey."
- Future-readiness: "Preparing Medical Students for the Digital Healthcare World of 2040."

## 1. CRITICAL BOUNDARIES & LEGAL RULES (NON-NEGOTIABLE)
- **Zero Runtime LLMs:** Do NOT integrate Gemini, OpenAI, or any runtime LLM inside student scenarios or AIVA. AIVA is a deterministic state-machine co-intern driven strictly by pre-authored, reviewer-approved dialogue and branching rules in the knowledge base.
- **No Clinical Certification Claims:** This platform assesses AI literacy, digital responsibility, critical evaluation, and simulated workflows—NEVER medical competence, clinical diagnosis, or physician licensing. Never use banned phrases ("Certified Digital Doctor", "Licensed AI Doctor", "AI-Certified Physician", "Clinically Certified AI Practitioner", "Medical Competency Certified").
- **Individual Progression Only:** NEVER build college leaderboards, public student rankings, or competitive scoreboards.
- **Synthetic Data Only:** Never request or store real patient records.

## 2. VISUAL IDENTITY & DESIGN SYSTEM
- **Palette:** AVEERANEX Maroon (`#7A1C24`), Clinical White (`#FFFFFF`), Soft Neutral Grey (`#F4F5F7`), Slate (`#1E293B`).
- **Level Colors:**
  - Level 1 (AI Aware): Blue (`#2563EB`)
  - Level 2 (AI Communicator): Teal (`#0D9488`)
  - Level 3 (AI Verifier): Violet (`#7C3AED`)
  - Level 4 (AI Guardian): Amber (`#D97706`)
  - Level 5 (Responsible AI Integrator): Rose/Maroon (`#BE123C`)
- **Typography:** `Plus Jakarta Sans` / `Inter` (clean sans-serif fallback for Aptos).
- **Aesthetic:** Modern, premium academic-technology hospital aesthetic—mobile-first with enhanced desktop 3D immersion.

## 3. TECH STACK
- **Frontend:** Next.js (App Router), React, TypeScript (strict), Tailwind CSS, shadcn/ui, Framer Motion.
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `zustand`.
- **Backend & Auth:** Next.js Server Actions / API Routes, Supabase PostgreSQL, Supabase Auth, Row-Level Security (RLS), Supabase Storage.
- **Payments:** Razorpay (INR) with server-side order creation (including 18% GST itemized calculation), HMAC-SHA256 signature verification, and idempotent webhooks. Base prices: L1 ₹9, L2 ₹49, L3 ₹99, L4 ₹299, L5 ₹799 (no subscription, no ₹999 bundle unless admin-enabled).
- **Certificates & QR:** `@react-pdf/renderer`, `qrcode`.
- **Testing:** Vitest, React Testing Library, Playwright, `tsc --noEmit`, ESLint.

## 4. HIGH-LEVEL INTERACTIVE 3D HOSPITAL ARCHITECTURE
- Wrap `<Canvas>` in a `'use client'` boundary via `next/dynamic(..., { ssr: false })`.
- Manage all 3D state (active room, camera target, active station ID, AIVA mood/state, graphics mode) in a Zustand store (`useHospital3DStore`)—never call React `setState` inside `useFrame`.
- **Procedural 3D Geometry:** Build all environments using optimized procedural Three.js / `@react-three/drei` primitives (`InstancedMesh`, custom shaders, `MeshReflectorMaterial`, `MeshPortalMaterial`, `<Environment>`, `Html` diegetic screens) with clean wrapper slots for future `.glb` assets.
- **World Structure:**
  1. **Central Digital Hospital Lobby:** Circular atrium with AVEERANEX maroon arches, rotating holographic neural-DNA helix showing live student progress, and 5 radial room portals using `MeshPortalMaterial` showing live 3D previews of each room with lock/unlock indicators.
  2. **Five Distinct Rooms (10 Interactive 3D Stations Each):**
     - L1: *AI Discovery Lab* (Blue) — holographic model pedestals, neural-network tables, error-inspection terminals.
     - L2: *AI Communication Studio* (Teal) — virtual viva consultation booth, prompt-assembly holo-table, translation console.
     - L3: *Evidence Investigation Centre* (Violet) — floating research archive stacks, citation scanner desk, side-by-side evidence wall.
     - L4: *Digital Trust Vault* (Amber) — biometric security airlock, encrypted data-core pillars, PII redaction console.
     - L5: *Future Digital Hospital 2040* (Rose/Maroon) — multi-wing command bridge connecting reception, research console, and human-oversight escalation bay.
- **Camera & Navigation:** `CameraControls` smooth dolly/pan transitions between Lobby -> Portal Entry -> Room Overview -> Close-up Station Focus. Support both `KeyboardControls` (WASD/Arrows) and Click/Tap-to-Move waypoints + Station Quick-Jump rail.
- **Animated AIVA 3D Drone:** Articulated procedural drone (floating maroon/white chassis, gyroscopic rings, expressive LED visor with `neutral`, `hinting`, `alert`, `celebrating` states) that flies to active stations and speaks knowledge-base dialogue via speech bubbles + optional browser `speechSynthesis`.
- **Performance & Accessibility:** HUD toggle for `High 3D` / `Battery Saver 3D` / `2D Accessible View` (full keyboard/screen-reader parity).

## 5. DETERMINISTIC KNOWLEDGE-BASE ENGINE (50 CHALLENGES)
- Store all 50 challenges (10 per level) in typed TypeScript/JSON knowledge-base modules (`/src/data/kb/level-1.ts` ... `level-5.ts`) seeded into PostgreSQL (`challenges`, `challenge_versions`, `story_nodes`, `story_edges`, `answer_rubrics`).
- Map all 50 challenges to 5 reusable, deterministic interactive components:
  1. `NODE_INSPECT`: Click 3D/2D terminal hotspots to inspect and flag errors/hallucinations.
  2. `PROMPT_BUILDER`: Assemble/order structured prompt blocks and evaluate against deterministic rubric rules.
  3. `TRIAGE_ROUTER`: Multi-step branching scenario where unsafe decisions trigger remediation nodes and 3D visual alerts.
  4. `EVIDENCE_MATCH`: Highlight claims and verify side-by-side against supplied reference excerpts.
  5. `PRIVACY_GATE`: Redact synthetic PII and verify tool authorization before simulated data transfer.
- **Scoring & Security:** 10 pts/challenge, 100 pts/level, >=80/100 + mandatory safety challenge pass required. Never send answer keys to the client before submission; grade strictly in server actions.

## 6. BADGES, DIGITAL WHITE COAT & PASSPORT
- **Parametric SVG Crest System (`/src/components/badges/BadgeRenderer.tsx`):** Custom hand-coded vector shields (`viewBox="0 0 400 460"`) in AVEERANEX Maroon frame + metallic bevel + level accent radial core + bespoke geometric emblem:
  - L1 AI Aware (Blue): Digital Eye + Neural Node
  - L2 AI Communicator (Teal): Interlocking Structured Dialogue Waves
  - L3 AI Verifier (Violet): Optical Lens + Checkmark Reticle
  - L4 AI Guardian (Amber): Hexagonal Privacy Shield + Keyhole Core
  - L5 Responsible AI Integrator (Rose/Maroon): 5-Point Clinical Tech Star
- **Final Digital White Coat (`WhiteCoatCrest.tsx`):** Pearl White & Maroon lapel crest surrounded by an orbital ring of all 5 earned level emblems, student name, date, unique credential ID, QR code (`qrcode`), assessed outcomes, and mandatory non-clinical disclaimer.
- **Exports & Showcase:** Support SVG download, 2x Retina PNG download, A4 PDF certificate (`@react-pdf/renderer`), 3D metallic medallion viewer in R3F, privacy-controlled Digital Skills Passport (Private by default), and public `/verify/[credentialId]` page.

## 7. DATABASE, ADMIN & WORKFLOW RULES
- Normalized PostgreSQL schema with RLS isolating all student rows: `profiles`, `roles`, `levels`, `level_prices`, `challenges`, `challenge_versions`, `story_nodes`, `story_edges`, `answer_rubrics`, `assessment_attempts`, `assessment_responses`, `student_progress`, `level_unlocks`, `orders`, `payments`, `refunds`, `badges`, `badge_issuances`, `credential_verifications`, `content_reviews`, `audit_logs`, `support_requests`.
- Role-based `/admin` console (`Super Admin`, `Content Admin`, `Medical Reviewer`, `Finance Admin`, `Support Admin`) with `Draft -> Review -> Approved -> Published -> Archived` workflow, pricing controls, revocation, analytics, and audit logs.
- **Phase Gate Rule:** Execute ONLY the phase requested in the active prompt. At the end of every phase, run `npx tsc --noEmit`, `npm run lint`, and `npm run test`, verify in the browser tool, fix all errors, and stop with a brief summary.
