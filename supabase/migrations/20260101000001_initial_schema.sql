-- AVEERANEX DIGITAL WHITE COAT
-- Migration 001: Complete Normalized PostgreSQL Schema (22 Tables)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. roles
CREATE TABLE public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (
    slug IN (
      'student',
      'super_admin',
      'content_admin',
      'medical_reviewer',
      'finance_admin',
      'support_admin'
    )
  ),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 2. profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.roles(id),
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  institution_name text NOT NULL DEFAULT '',
  study_year text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  avatar_url text,
  passport_visibility text NOT NULL DEFAULT 'private' CHECK (
    passport_visibility IN ('private', 'unlisted', 'public')
  ),
  passport_slug text UNIQUE,
  onboarding_completed boolean NOT NULL DEFAULT false,
  graphics_preference text NOT NULL DEFAULT 'high_3d' CHECK (
    graphics_preference IN ('high_3d', 'battery_saver_3d', 'accessible_2d')
  ),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_profiles_role_id ON public.profiles(role_id);
CREATE INDEX idx_profiles_email ON public.profiles(email);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create student profile when auth.users record is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student_role_id uuid;
  v_full_name text;
  v_institution text;
  v_study_year text;
  v_slug text;
BEGIN
  SELECT id INTO v_student_role_id
  FROM public.roles
  WHERE slug = 'student'
  LIMIT 1;

  IF v_student_role_id IS NULL THEN
    INSERT INTO public.roles (slug, name, description)
    VALUES ('student', 'Student', 'Individual medical student learner account')
    ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO v_student_role_id;
  END IF;

  v_full_name := COALESCE(NEW.raw_user_meta_data ->> 'full_name', '');
  v_institution := COALESCE(NEW.raw_user_meta_data ->> 'institution_name', '');
  v_study_year := COALESCE(NEW.raw_user_meta_data ->> 'study_year', '');
  v_slug := 'dwc-' || replace(substring(NEW.id::text, 1, 8), '-', '');

  INSERT INTO public.profiles (
    id,
    role_id,
    email,
    full_name,
    institution_name,
    study_year,
    passport_visibility,
    passport_slug,
    onboarding_completed
  )
  VALUES (
    NEW.id,
    v_student_role_id,
    COALESCE(NEW.email, ''),
    v_full_name,
    v_institution,
    v_study_year,
    'private',
    v_slug,
    (v_full_name <> '' AND v_institution <> '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Prevent non-super_admin users from escalating their own role_id
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_role text;
BEGIN
  IF NEW.role_id IS DISTINCT FROM OLD.role_id THEN
    IF auth.uid() IS NULL THEN
      -- Service role / database admin migration context
      RETURN NEW;
    END IF;

    SELECT r.slug INTO v_actor_role
    FROM public.profiles p
    JOIN public.roles r ON r.id = p.role_id
    WHERE p.id = auth.uid();

    IF COALESCE(v_actor_role, '') <> 'super_admin' THEN
      RAISE EXCEPTION 'Only Super Admin may modify role assignments';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- 3. levels
CREATE TABLE public.levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_number smallint NOT NULL UNIQUE CHECK (level_number BETWEEN 1 AND 5),
  slug text NOT NULL UNIQUE,
  code text NOT NULL UNIQUE CHECK (code IN ('L1', 'L2', 'L3', 'L4', 'L5')),
  title text NOT NULL,
  badge_name text NOT NULL,
  room_name text NOT NULL,
  accent_hex text NOT NULL,
  summary text NOT NULL,
  learning_outcomes jsonb NOT NULL DEFAULT '[]'::jsonb,
  pass_threshold_score integer NOT NULL DEFAULT 80 CHECK (pass_threshold_score BETWEEN 1 AND 100),
  max_score integer NOT NULL DEFAULT 100 CHECK (max_score = 100),
  requires_safety_pass boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_levels_updated_at
  BEFORE UPDATE ON public.levels
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. level_prices
CREATE TABLE public.level_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id uuid REFERENCES public.levels(id) ON DELETE CASCADE,
  sku text NOT NULL UNIQUE,
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  base_amount_paise integer NOT NULL CHECK (base_amount_paise > 0),
  gst_rate_bps integer NOT NULL DEFAULT 1800 CHECK (gst_rate_bps >= 0),
  gst_amount_paise integer NOT NULL CHECK (gst_amount_paise >= 0),
  total_amount_paise integer NOT NULL CHECK (total_amount_paise = base_amount_paise + gst_amount_paise),
  is_bundle boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  effective_from timestamptz NOT NULL DEFAULT timezone('utc', now()),
  effective_until timestamptz,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CHECK ((is_bundle = true AND level_id IS NULL) OR (is_bundle = false AND level_id IS NOT NULL))
);

CREATE INDEX idx_level_prices_level_id ON public.level_prices(level_id);

CREATE TRIGGER trg_level_prices_updated_at
  BEFORE UPDATE ON public.level_prices
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. challenges
CREATE TABLE public.challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id uuid NOT NULL REFERENCES public.levels(id) ON DELETE CASCADE,
  challenge_number smallint NOT NULL CHECK (challenge_number BETWEEN 1 AND 10),
  slug text NOT NULL UNIQUE,
  station_code text NOT NULL UNIQUE,
  interaction_type text NOT NULL CHECK (
    interaction_type IN (
      'NODE_INSPECT',
      'PROMPT_BUILDER',
      'TRIAGE_ROUTER',
      'EVIDENCE_MATCH',
      'PRIVACY_GATE'
    )
  ),
  is_mandatory_safety boolean NOT NULL DEFAULT false,
  points integer NOT NULL DEFAULT 10 CHECK (points = 10),
  active_version_id uuid,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (level_id, challenge_number)
);

CREATE INDEX idx_challenges_level_id ON public.challenges(level_id);

CREATE TRIGGER trg_challenges_updated_at
  BEFORE UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. challenge_versions
CREATE TABLE public.challenge_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  version_number integer NOT NULL CHECK (version_number >= 1),
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'review', 'approved', 'published', 'archived')
  ),
  title text NOT NULL,
  scenario_brief text NOT NULL,
  aiva_intro_dialogue jsonb NOT NULL DEFAULT '[]'::jsonb,
  station_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  learning_objective text NOT NULL DEFAULT '',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (challenge_id, version_number)
);

CREATE INDEX idx_challenge_versions_challenge_status
  ON public.challenge_versions(challenge_id, status);

ALTER TABLE public.challenges
  ADD CONSTRAINT challenges_active_version_fk
  FOREIGN KEY (active_version_id) REFERENCES public.challenge_versions(id) ON DELETE SET NULL;

CREATE TRIGGER trg_challenge_versions_updated_at
  BEFORE UPDATE ON public.challenge_versions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. story_nodes
CREATE TABLE public.story_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_version_id uuid NOT NULL REFERENCES public.challenge_versions(id) ON DELETE CASCADE,
  node_key text NOT NULL,
  node_type text NOT NULL CHECK (
    node_type IN ('entry', 'prompt', 'decision', 'remediation', 'feedback', 'terminal')
  ),
  aiva_mood text NOT NULL DEFAULT 'neutral' CHECK (
    aiva_mood IN ('neutral', 'hinting', 'alert', 'celebrating')
  ),
  speaker text NOT NULL DEFAULT 'AIVA',
  dialogue_text text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (challenge_version_id, node_key)
);

CREATE INDEX idx_story_nodes_version_id ON public.story_nodes(challenge_version_id);

-- 8. story_edges
CREATE TABLE public.story_edges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_version_id uuid NOT NULL REFERENCES public.challenge_versions(id) ON DELETE CASCADE,
  from_node_id uuid NOT NULL REFERENCES public.story_nodes(id) ON DELETE CASCADE,
  to_node_id uuid NOT NULL REFERENCES public.story_nodes(id) ON DELETE CASCADE,
  condition_key text NOT NULL,
  label text NOT NULL,
  triggers_alert boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_story_edges_version_id ON public.story_edges(challenge_version_id);
CREATE INDEX idx_story_edges_from_node ON public.story_edges(from_node_id);

-- 9. answer_rubrics (Strictly isolated from student/anon reads)
CREATE TABLE public.answer_rubrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_version_id uuid NOT NULL UNIQUE REFERENCES public.challenge_versions(id) ON DELETE CASCADE,
  interaction_type text NOT NULL CHECK (
    interaction_type IN (
      'NODE_INSPECT',
      'PROMPT_BUILDER',
      'TRIAGE_ROUTER',
      'EVIDENCE_MATCH',
      'PRIVACY_GATE'
    )
  ),
  rubric_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  max_points integer NOT NULL DEFAULT 10 CHECK (max_points = 10),
  explanation_text text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_answer_rubrics_updated_at
  BEFORE UPDATE ON public.answer_rubrics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. assessment_attempts
CREATE TABLE public.assessment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_id uuid NOT NULL REFERENCES public.levels(id) ON DELETE CASCADE,
  attempt_number integer NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
  status text NOT NULL DEFAULT 'in_progress' CHECK (
    status IN ('in_progress', 'submitted', 'passed', 'failed')
  ),
  total_score integer NOT NULL DEFAULT 0 CHECK (total_score BETWEEN 0 AND 100),
  safety_passed boolean NOT NULL DEFAULT false,
  started_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_assessment_attempts_user_level
  ON public.assessment_attempts(user_id, level_id);

CREATE TRIGGER trg_assessment_attempts_updated_at
  BEFORE UPDATE ON public.assessment_attempts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. assessment_responses
CREATE TABLE public.assessment_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid NOT NULL REFERENCES public.assessment_attempts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  challenge_version_id uuid NOT NULL REFERENCES public.challenge_versions(id) ON DELETE RESTRICT,
  submitted_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  score_awarded integer NOT NULL DEFAULT 0 CHECK (score_awarded BETWEEN 0 AND 10),
  is_correct boolean NOT NULL DEFAULT false,
  feedback_summary text NOT NULL DEFAULT '',
  graded_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (attempt_id, challenge_id)
);

CREATE INDEX idx_assessment_responses_user_id ON public.assessment_responses(user_id);

-- 12. student_progress
CREATE TABLE public.student_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_id uuid NOT NULL REFERENCES public.levels(id) ON DELETE CASCADE,
  completed_challenges_count integer NOT NULL DEFAULT 0 CHECK (completed_challenges_count BETWEEN 0 AND 10),
  best_score integer NOT NULL DEFAULT 0 CHECK (best_score BETWEEN 0 AND 100),
  safety_challenge_passed boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'locked' CHECK (
    status IN ('locked', 'unlocked', 'in_progress', 'completed')
  ),
  last_station_code text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, level_id)
);

CREATE INDEX idx_student_progress_user_id ON public.student_progress(user_id);

CREATE TRIGGER trg_student_progress_updated_at
  BEFORE UPDATE ON public.student_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. orders
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_price_id uuid NOT NULL REFERENCES public.level_prices(id) ON DELETE RESTRICT,
  level_id uuid REFERENCES public.levels(id) ON DELETE SET NULL,
  razorpay_order_id text NOT NULL UNIQUE,
  receipt_number text NOT NULL UNIQUE,
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  base_amount_paise integer NOT NULL CHECK (base_amount_paise > 0),
  gst_amount_paise integer NOT NULL CHECK (gst_amount_paise >= 0),
  total_amount_paise integer NOT NULL CHECK (total_amount_paise = base_amount_paise + gst_amount_paise),
  status text NOT NULL DEFAULT 'created' CHECK (
    status IN ('created', 'pending', 'paid', 'failed', 'refunded', 'cancelled')
  ),
  notes jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(status);

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. level_unlocks
CREATE TABLE public.level_unlocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_id uuid NOT NULL REFERENCES public.levels(id) ON DELETE CASCADE,
  unlock_source text NOT NULL CHECK (
    unlock_source IN ('payment', 'admin_grant', 'scholarship')
  ),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  unlocked_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  unlocked_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  revoked_at timestamptz,
  UNIQUE (user_id, level_id)
);

CREATE INDEX idx_level_unlocks_user_id ON public.level_unlocks(user_id);

-- 15. payments
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  razorpay_payment_id text NOT NULL UNIQUE,
  razorpay_signature text,
  signature_verified boolean NOT NULL DEFAULT false,
  webhook_event_id text UNIQUE,
  method text,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status text NOT NULL DEFAULT 'initiated' CHECK (
    status IN ('initiated', 'authorized', 'captured', 'failed', 'refunded')
  ),
  raw_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  captured_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_payments_order_id ON public.payments(order_id);
CREATE INDEX idx_payments_user_id ON public.payments(user_id);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 16. refunds
CREATE TABLE public.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  razorpay_refund_id text UNIQUE,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'requested' CHECK (
    status IN ('requested', 'processing', 'processed', 'rejected', 'failed')
  ),
  processed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_refunds_user_id ON public.refunds(user_id);
CREATE INDEX idx_refunds_order_id ON public.refunds(order_id);

CREATE TRIGGER trg_refunds_updated_at
  BEFORE UPDATE ON public.refunds
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 17. badges
CREATE TABLE public.badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id uuid UNIQUE REFERENCES public.levels(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL,
  badge_type text NOT NULL CHECK (badge_type IN ('level_badge', 'digital_white_coat')),
  accent_hex text NOT NULL,
  emblem_key text NOT NULL,
  assessed_outcomes jsonb NOT NULL DEFAULT '[]'::jsonb,
  non_clinical_disclaimer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_badges_updated_at
  BEFORE UPDATE ON public.badges
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 18. badge_issuances
CREATE TABLE public.badge_issuances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id uuid NOT NULL REFERENCES public.badges(id) ON DELETE RESTRICT,
  credential_id text NOT NULL UNIQUE,
  recipient_name_snapshot text NOT NULL,
  institution_snapshot text NOT NULL DEFAULT '',
  score_snapshot integer CHECK (score_snapshot IS NULL OR (score_snapshot BETWEEN 0 AND 100)),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  issued_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  revoked_at timestamptz,
  revoked_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  revocation_reason text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (user_id, badge_id)
);

CREATE INDEX idx_badge_issuances_user_id ON public.badge_issuances(user_id);
CREATE INDEX idx_badge_issuances_credential_id ON public.badge_issuances(credential_id);

-- 19. credential_verifications
CREATE TABLE public.credential_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_issuance_id uuid REFERENCES public.badge_issuances(id) ON DELETE SET NULL,
  credential_id_queried text NOT NULL,
  verification_result text NOT NULL CHECK (
    verification_result IN ('valid', 'revoked', 'not_found')
  ),
  verifier_context jsonb NOT NULL DEFAULT '{}'::jsonb,
  verified_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_credential_verifications_queried
  ON public.credential_verifications(credential_id_queried);

-- 20. content_reviews
CREATE TABLE public.content_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_version_id uuid NOT NULL REFERENCES public.challenge_versions(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  from_status text NOT NULL,
  to_status text NOT NULL,
  decision text NOT NULL CHECK (
    decision IN ('submitted', 'approved', 'changes_requested', 'published', 'archived')
  ),
  review_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_content_reviews_version_id ON public.content_reviews(challenge_version_id);

-- 21. audit_logs
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role text NOT NULL DEFAULT 'system',
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  before_state jsonb,
  after_state jsonb,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- 22. support_requests
CREATE TABLE public.support_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  institution_name text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (
    category IN ('general', 'technical', 'billing', 'refund', 'institutional', 'privacy')
  ),
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'in_progress', 'resolved', 'closed')
  ),
  assigned_to uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  resolution_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_support_requests_status ON public.support_requests(status);
CREATE INDEX idx_support_requests_user_id ON public.support_requests(user_id);

CREATE TRIGGER trg_support_requests_updated_at
  BEFORE UPDATE ON public.support_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
