# AVEERANEX DIGITAL WHITE COAT — Final Deployment & Security Checklists

**Company:** AVEERANEX (OPC) PRIVATE LIMITED  
**Product:** AVEERANEX DIGITAL WHITE COAT  
**Scope:** Non-Clinical AI Literacy, Verification, Privacy & Digital Healthcare Workflow Education Program Only  

---

## 1. Environment Configuration Checklist

Configure the following environment variables in your production deployment host (e.g., Vercel / Node container) before switching out of deterministic sandbox mode:

| Variable | Exposure | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | Yes | Production Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Yes | Supabase anonymous public key for SSR/CSR sessions |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-Only | Yes | Used strictly in server actions & route handlers for grading, webhooks, badge issuance, and `/admin` governance (never exposed to browser bundles) |
| `NEXT_PUBLIC_APP_URL` | Client & Server | Yes | Canonical HTTPS origin (`https://your-domain.com`) used in auth callbacks and QR verification links |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Client & Server | Yes | Live Razorpay key ID (`rzp_live_...`) |
| `RAZORPAY_KEY_SECRET` | Server-Only | Yes | Used for Razorpay Orders REST Basic Auth and checkout HMAC-SHA256 verification |
| `RAZORPAY_WEBHOOK_SECRET` | Server-Only | Yes | Used for `x-razorpay-signature` HMAC-SHA256 verification on `/api/payments/webhook` |
| `NEXT_PUBLIC_AVEERANEX_GSTIN` | Client & Server | Recommended | Supplier Indian GSTIN displayed on checkout summaries and downloadable GST tax receipts (SAC `999293`) |

---

## 2. Database Migrations, Seeds & Admin Role Bootstrap

Execute SQL scripts against Supabase PostgreSQL **in this exact order**:

1. `supabase/migrations/20260101000001_initial_schema.sql` — Creates all 22 normalized tables (`roles`, `profiles`, `levels`, `level_prices`, `challenges`, `challenge_versions`, `story_nodes`, `story_edges`, `answer_rubrics`, `assessment_attempts`, `assessment_responses`, `student_progress`, `orders`, `level_unlocks`, `payments`, `refunds`, `badges`, `badge_issuances`, `credential_verifications`, `content_reviews`, `audit_logs`, `support_requests`).
2. `supabase/migrations/20260101000002_rls_policies.sql` — Enables Row-Level Security (RLS) across all 22 tables, student row isolation, strict admin-only `answer_rubrics` access, and `verify_credential(p_credential_id)` SECURITY DEFINER RPC.
3. `supabase/seed.sql` — Seeds the 6 RBAC roles, 5 levels, pay-per-level INR + 18% GST SKUs (`₹9`, `₹49`, `₹99`, `₹299`, `₹799`; optional `BUNDLE_ALL_5` disabled by default), and 6 badge catalog definitions.
4. `supabase/seeds/level_1_kb.sql` through `supabase/seeds/level_5_kb.sql` — Seeds all 50 deterministic stations (`L1-S01`..`L5-S10`), published `challenge_versions`, branching `story_nodes` / `story_edges`, and server-only `answer_rubrics`.
5. **Bootstrap Super Admin account** via SQL Editor after registering your admin email via Supabase Auth:
   ```sql
   UPDATE public.profiles
   SET role_id = (SELECT id FROM public.roles WHERE slug = 'super_admin' LIMIT 1)
   WHERE email = 'founder@aveeranex.com';
   ```

---

## 3. Razorpay Production Webhook & GST Checklist

- Register webhook URL: `https://<your-domain>/api/payments/webhook` in the Razorpay Dashboard.
- Subscribe to events: `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`.
- Confirm raw request body text (`await request.text()`) is verified via `crypto.timingSafeEqual` against `x-razorpay-signature` before any JSON parsing or database write.
- Confirm deduplication via `payments.webhook_event_id` and `audit_logs` (`entity_type = 'razorpay_webhook'`) prevents duplicate unlocks or state regressions on replay.
- Confirm `refund.processed` automatically revokes active `level_unlocks` for the refunded `order_id` and blocks subsequent assessment server actions (`LEVEL_LOCKED`).
- Confirm all 5 per-level SKUs preserve `total_amount_paise = base_amount_paise + gst_amount_paise` (`18%` GST, SAC `999293`) without recurring subscriptions.

---

## 4. Security & Regulatory Compliance Sign-Off Checklist

- [x] **Zero Runtime LLMs:** Zero OpenAI/Gemini/external generative SDKs or runtime LLM calls exist anywhere in student scenarios, AIVA dialogue, or grading paths. All 50 stations run deterministically from pre-authored TypeScript/PostgreSQL knowledge-base graphs.
- [x] **Non-Clinical Educational Scope:** Mandatory disclaimers appear on public pages, checkout/GST receipts, badges, A4 PDF certificates, Skills Passports, and `/verify/[credentialId]`. Automated compliance tests reject all banned clinical certification phrases across source, seeds, and `/admin` draft edits.
- [x] **Zero Rankings or Leaderboards:** Student dashboard progression is strictly individual; `/admin` Analytics enforces aggregated level metrics (`leaderboardsDisabled: true`) with zero student scoreboards or inter-college rankings.
- [x] **Synthetic Data Only:** All 50 stations, demo profiles, receipts, and credentials contain synthetic educational scenarios only.
- [x] **Server-Side Assessment & Secret Isolation:** `answer_rubrics`, `storyGraph` internals, `postSubmissionSummary`, Razorpay secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`), `SUPABASE_SERVICE_ROLE_KEY`, `@react-pdf/renderer`, and admin repositories remain strictly on the server (verified via automated `'use client'` bundle import checks).
- [x] **Strict Level Unlock Gating:** Locked wing challenge payloads are stripped server-side before `/hospital` renders, and `submitChallengeResponseAction` / `advanceTriageStepAction` enforce active unlock status via `assertLevelUnlockedForCurrentUser`.
- [x] **Private-by-Default Digital Skills Passport:** Newly created accounts and sandbox profiles default to `passport_visibility = 'private'`. Unlisted/public passport views omit learner email addresses and financial records.
- [x] **Admin RBAC & Audit Logs:** All `/admin` API handlers verify session permissions across `super_admin`, `content_admin`, `medical_reviewer`, `finance_admin`, and `support_admin`, enforce `Draft -> Review -> Approved -> Published -> Archived`, disable sandbox role switching (`403`) whenever live Supabase is configured, and record append-only audit logs on every state change.
