-- AVEERANEX DIGITAL WHITE COAT
-- Migration 003: Add full learner contact & address fields to profiles and update signup trigger

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS address text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS pin_code text NOT NULL DEFAULT '';

-- Keep auth signup trigger synced with extended registration metadata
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
  v_phone text;
  v_address text;
  v_city text;
  v_state text;
  v_country text;
  v_pin_code text;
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
    v_student_role_id,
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
