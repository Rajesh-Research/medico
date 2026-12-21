-- AVEERANEX AI-READY MEDICO 2030
-- Migration 007: Super Admin Security Gate Config & Strict Email Allowlist Role Trigger
-- Initial password hash corresponds to the owner-configured initial Super Admin passcode stored via salted scrypt.

CREATE TABLE IF NOT EXISTS public.admin_security_config (
  id text PRIMARY KEY,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  password_version integer NOT NULL DEFAULT 1 CHECK (password_version >= 1),
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.admin_security_config ENABLE ROW LEVEL SECURITY;

-- Restrict direct table access exclusively to service_role (zero anon/authenticated policies)
GRANT SELECT, INSERT, UPDATE ON public.admin_security_config TO service_role;

CREATE TRIGGER trg_admin_security_config_updated_at
  BEFORE UPDATE ON public.admin_security_config
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.admin_security_config (
  id,
  password_hash,
  password_salt,
  password_version
)
VALUES (
  'superadmin_gate',
  '9c57dfbc534c624633ff25cb604272679f51ab71cdf86ea4ac83a121c51d78919d38bf1bf01d4bbc36ea5f7280586b9d5e1da2b59a5a8cc8f930f992d6d57618',
  'aveeranex_superadmin_seed_v1_2026',
  1
)
ON CONFLICT (id) DO NOTHING;

-- Assign super_admin ONLY to the 3 allowlisted emails; everyone else registers as standard user ('student')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_assigned_role_id uuid;
  v_target_slug text;
  v_email_normalized text;
  v_full_name text;
  v_institution text;
  v_study_year text;
  v_phone text;
  v_address text;
  v_city text;
  v_state text;
  v_country text;
  v_pin_code text;
  v_slug text;
BEGIN
  v_email_normalized := lower(btrim(COALESCE(NEW.email, '')));

  IF v_email_normalized IN (
    'kvrkkumar@gmail.com',
    'info@aveeranex.com',
    'aveeranex@gmail.com'
  ) THEN
    v_target_slug := 'super_admin';
  ELSE
    v_target_slug := 'student';
  END IF;

  SELECT id INTO v_assigned_role_id
  FROM public.roles
  WHERE slug = v_target_slug
  LIMIT 1;

  IF v_assigned_role_id IS NULL THEN
    SELECT id INTO v_assigned_role_id
    FROM public.roles
    WHERE slug = 'student'
    LIMIT 1;
  END IF;

  v_full_name := COALESCE(NEW.raw_user_meta_data ->> 'full_name', '');
  v_institution := COALESCE(NEW.raw_user_meta_data ->> 'institution_name', '');
  v_study_year := COALESCE(NEW.raw_user_meta_data ->> 'study_year', '');
  v_phone := COALESCE(NEW.raw_user_meta_data ->> 'phone', '');
  v_address := COALESCE(NEW.raw_user_meta_data ->> 'address', '');
  v_city := COALESCE(NEW.raw_user_meta_data ->> 'city', '');
  v_state := COALESCE(NEW.raw_user_meta_data ->> 'state', '');
  v_country := COALESCE(NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'country'), ''), 'India');
  v_pin_code := COALESCE(NEW.raw_user_meta_data ->> 'pin_code', '');
  v_slug := 'dwc-' || replace(substring(NEW.id::text, 1, 8), '-', '');

  INSERT INTO public.profiles (
    id,
    role_id,
    email,
    full_name,
    institution_name,
    study_year,
    phone,
    address,
    city,
    state,
    country,
    pin_code,
    passport_visibility,
    passport_slug,
    onboarding_completed
  )
  VALUES (
    NEW.id,
    v_assigned_role_id,
    COALESCE(NEW.email, ''),
    v_full_name,
    v_institution,
    v_study_year,
    v_phone,
    v_address,
    v_city,
    v_state,
    v_country,
    v_pin_code,
    'private',
    v_slug,
    (v_full_name <> '' AND v_institution <> '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Sync existing accounts: ensure the 3 allowlisted emails hold super_admin and no other email does
UPDATE public.profiles p
SET role_id = r_super.id
FROM public.roles r_super
WHERE r_super.slug = 'super_admin'
  AND lower(btrim(p.email)) IN (
    'kvrkkumar@gmail.com',
    'info@aveeranex.com',
    'aveeranex@gmail.com'
  )
  AND p.role_id IS DISTINCT FROM r_super.id;

UPDATE public.profiles p
SET role_id = r_student.id
FROM public.roles r_super, public.roles r_student
WHERE r_super.slug = 'super_admin'
  AND r_student.slug = 'student'
  AND p.role_id = r_super.id
  AND lower(btrim(p.email)) NOT IN (
    'kvrkkumar@gmail.com',
    'info@aveeranex.com',
    'aveeranex@gmail.com'
  );
