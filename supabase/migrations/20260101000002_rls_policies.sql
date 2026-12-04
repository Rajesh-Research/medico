-- AVEERANEX DIGITAL WHITE COAT
-- Migration 002: Row-Level Security (RLS) Policies & Credential Verification RPC

-- Enable RLS on ALL 22 tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.level_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_rubrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.level_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badge_issuances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credential_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;

-- Role lookup helpers (SECURITY DEFINER avoids recursive RLS reads)
CREATE OR REPLACE FUNCTION public.current_user_role_slug()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.slug
  FROM public.profiles p
  JOIN public.roles r ON r.id = p.role_id
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(allowed_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role_slug() = ANY(allowed_roles), false);
$$;

-- 1. roles
CREATE POLICY "Public can read roles catalog"
  ON public.roles FOR SELECT
  USING (true);

CREATE POLICY "Super admins can manage roles"
  ON public.roles FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']));

-- 2. profiles
CREATE POLICY "Students can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin', 'finance_admin']));

CREATE POLICY "Students can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND role_id = (SELECT id FROM public.roles WHERE slug = 'student' LIMIT 1)
  );

CREATE POLICY "Students can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Super admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']));

-- 3. levels
CREATE POLICY "Anyone can view published levels"
  ON public.levels FOR SELECT
  USING (
    is_published = true
    OR public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer'])
  );

CREATE POLICY "Content and super admins can manage levels"
  ON public.levels FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin']));

-- 4. level_prices
CREATE POLICY "Anyone can view active level prices"
  ON public.level_prices FOR SELECT
  USING (
    is_active = true
    OR public.has_any_role(ARRAY['super_admin', 'finance_admin'])
  );

CREATE POLICY "Finance and super admins can manage level prices"
  ON public.level_prices FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'finance_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'finance_admin']));

-- 5. challenges
CREATE POLICY "Authenticated users can read published challenges"
  ON public.challenges FOR SELECT
  TO authenticated
  USING (
    active_version_id IS NOT NULL
    OR public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer'])
  );

CREATE POLICY "Content and super admins can manage challenges"
  ON public.challenges FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin']));

-- 6. challenge_versions
CREATE POLICY "Authenticated users can read published challenge versions"
  ON public.challenge_versions FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer'])
  );

CREATE POLICY "Content team can manage challenge versions"
  ON public.challenge_versions FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']));

-- 7. story_nodes
CREATE POLICY "Authenticated users can read published story nodes"
  ON public.story_nodes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.challenge_versions cv
      WHERE cv.id = challenge_version_id
        AND cv.status = 'published'
    )
    OR public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer'])
  );

CREATE POLICY "Content team can manage story nodes"
  ON public.story_nodes FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']));

-- 8. story_edges
CREATE POLICY "Authenticated users can read published story edges"
  ON public.story_edges FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.challenge_versions cv
      WHERE cv.id = challenge_version_id
        AND cv.status = 'published'
    )
    OR public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer'])
  );

CREATE POLICY "Content team can manage story edges"
  ON public.story_edges FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']));

-- 9. answer_rubrics (NEVER exposed to anon or students — server service role grades submissions)
CREATE POLICY "Only content reviewers and super admins can read answer rubrics"
  ON public.answer_rubrics FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']));

CREATE POLICY "Only content admins and super admins can modify answer rubrics"
  ON public.answer_rubrics FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin']));

-- 10. assessment_attempts
CREATE POLICY "Students can view own assessment attempts"
  ON public.assessment_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view assessment attempts"
  ON public.assessment_attempts FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin', 'medical_reviewer']));

-- 11. assessment_responses
CREATE POLICY "Students can view own assessment responses"
  ON public.assessment_responses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view assessment responses"
  ON public.assessment_responses FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin', 'medical_reviewer']));

-- 12. student_progress
CREATE POLICY "Students can view own progress"
  ON public.student_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view student progress"
  ON public.student_progress FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin']));

-- 13. orders
CREATE POLICY "Students can view own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Finance and super admins can manage orders"
  ON public.orders FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'finance_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'finance_admin']));

-- 14. level_unlocks
CREATE POLICY "Students can view own level unlocks"
  ON public.level_unlocks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage level unlocks"
  ON public.level_unlocks FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'finance_admin', 'support_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'finance_admin', 'support_admin']));

-- 15. payments
CREATE POLICY "Students can view own payments"
  ON public.payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Finance and super admins can view payments"
  ON public.payments FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'finance_admin', 'support_admin']));

-- 16. refunds
CREATE POLICY "Students can view own refunds"
  ON public.refunds FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students can request refunds for own orders"
  ON public.refunds FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'requested');

CREATE POLICY "Finance and super admins can manage refunds"
  ON public.refunds FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'finance_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'finance_admin']));

-- 17. badges
CREATE POLICY "Anyone can view badges catalog"
  ON public.badges FOR SELECT
  USING (true);

CREATE POLICY "Content and super admins can manage badges"
  ON public.badges FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin']));

-- 18. badge_issuances
CREATE POLICY "Students can view own badge issuances"
  ON public.badge_issuances FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage badge issuances"
  ON public.badge_issuances FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'support_admin']));

-- 19. credential_verifications
CREATE POLICY "Admins can view credential verification logs"
  ON public.credential_verifications FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin']));

-- Safe public RPC for /verify/[credentialId] without leaking private PII
CREATE OR REPLACE FUNCTION public.verify_credential(p_credential_id text)
RETURNS TABLE (
  credential_id text,
  status text,
  recipient_name text,
  institution_name text,
  badge_code text,
  badge_title text,
  badge_type text,
  accent_hex text,
  issued_at timestamptz,
  revoked_at timestamptz,
  non_clinical_disclaimer text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_issuance public.badge_issuances%ROWTYPE;
BEGIN
  SELECT * INTO v_issuance
  FROM public.badge_issuances bi
  WHERE bi.credential_id = p_credential_id
  LIMIT 1;

  IF NOT FOUND THEN
    INSERT INTO public.credential_verifications (
      badge_issuance_id,
      credential_id_queried,
      verification_result
    )
    VALUES (NULL, p_credential_id, 'not_found');
    RETURN;
  END IF;

  INSERT INTO public.credential_verifications (
    badge_issuance_id,
    credential_id_queried,
    verification_result
  )
  VALUES (
    v_issuance.id,
    p_credential_id,
    CASE WHEN v_issuance.status = 'active' THEN 'valid' ELSE 'revoked' END
  );

  RETURN QUERY
  SELECT
    v_issuance.credential_id,
    v_issuance.status,
    v_issuance.recipient_name_snapshot,
    v_issuance.institution_snapshot,
    b.code,
    b.title,
    b.badge_type,
    b.accent_hex,
    v_issuance.issued_at,
    v_issuance.revoked_at,
    b.non_clinical_disclaimer
  FROM public.badges b
  WHERE b.id = v_issuance.badge_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_credential(text) TO anon, authenticated;

-- 20. content_reviews
CREATE POLICY "Reviewers and content admins can read content reviews"
  ON public.content_reviews FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer']));

CREATE POLICY "Reviewers and content admins can create content reviews"
  ON public.content_reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reviewer_id
    AND public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer'])
  );

-- 21. audit_logs (append-only for admins; readable by super/finance/support admins)
CREATE POLICY "Authorized admins can read audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'finance_admin', 'support_admin']));

CREATE POLICY "Admins can insert audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'content_admin', 'medical_reviewer', 'finance_admin', 'support_admin']));

-- 22. support_requests
CREATE POLICY "Anyone can submit a support request"
  ON public.support_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

CREATE POLICY "Authenticated users can view own support requests"
  ON public.support_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Support and super admins can manage support requests"
  ON public.support_requests FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'support_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'support_admin']));
