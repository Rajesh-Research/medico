-- AVEERANEX AI-READY MEDICO 2030
-- Migration 008: Prompt Engineering for Medicos (4-Level Static Course Tables & RLS)
-- Keeps existing L1-L5 AI-Ready Medico 2030 hospital schema untouched.

-- 1. course_orders
CREATE TABLE IF NOT EXISTS public.course_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_slug text NOT NULL DEFAULT 'prompt-engineering',
  level_code text NOT NULL CHECK (level_code IN ('PE1', 'PE2', 'PE3', 'PE4')),
  sku text NOT NULL,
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

CREATE INDEX IF NOT EXISTS idx_course_orders_user_id ON public.course_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_course_orders_status ON public.course_orders(status);

CREATE TRIGGER trg_course_orders_updated_at
  BEFORE UPDATE ON public.course_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. course_payments
CREATE TABLE IF NOT EXISTS public.course_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.course_orders(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_course_payments_order_id ON public.course_payments(order_id);
CREATE INDEX IF NOT EXISTS idx_course_payments_user_id ON public.course_payments(user_id);

CREATE TRIGGER trg_course_payments_updated_at
  BEFORE UPDATE ON public.course_payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. course_unlocks
CREATE TABLE IF NOT EXISTS public.course_unlocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_slug text NOT NULL DEFAULT 'prompt-engineering',
  level_code text NOT NULL CHECK (level_code IN ('PE1', 'PE2', 'PE3', 'PE4')),
  unlock_source text NOT NULL CHECK (
    unlock_source IN ('free', 'payment', 'admin_grant', 'scholarship')
  ),
  order_id uuid REFERENCES public.course_orders(id) ON DELETE SET NULL,
  unlocked_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  revoked_at timestamptz,
  UNIQUE (user_id, course_slug, level_code)
);

CREATE INDEX IF NOT EXISTS idx_course_unlocks_user_id ON public.course_unlocks(user_id);

-- Enable Row-Level Security
ALTER TABLE public.course_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_unlocks ENABLE ROW LEVEL SECURITY;

-- Policies: users can read only their own rows; super_admin can view/manage
CREATE POLICY "Users can view own course orders"
  ON public.course_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Super admins can view all course orders"
  ON public.course_orders FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']));

CREATE POLICY "Super admins can update course orders"
  ON public.course_orders FOR UPDATE
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']));

CREATE POLICY "Users can view own course payments"
  ON public.course_payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Super admins can view all course payments"
  ON public.course_payments FOR SELECT
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']));

CREATE POLICY "Users can view own course unlocks"
  ON public.course_unlocks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Super admins can manage course unlocks"
  ON public.course_unlocks FOR ALL
  TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']));

-- Least-privilege DML grants aligned with RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.course_orders,
  public.course_payments,
  public.course_unlocks
TO service_role;

GRANT SELECT ON
  public.course_orders,
  public.course_payments,
  public.course_unlocks
TO authenticated;
