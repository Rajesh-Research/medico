-- AVEERANEX AI-READY MEDICO 2030
-- Migration 009: Allow 'ALL' (Entire Course — All 4 Levels ₹799 Package) in public.course_orders.level_code

ALTER TABLE public.course_orders
  DROP CONSTRAINT IF EXISTS course_orders_level_code_check;

ALTER TABLE public.course_orders
  ADD CONSTRAINT course_orders_level_code_check
  CHECK (level_code IN ('PE1', 'PE2', 'PE3', 'PE4', 'ALL'));
