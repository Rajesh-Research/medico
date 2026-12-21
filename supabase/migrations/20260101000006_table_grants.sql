-- AVEERANEX AI-READY MEDICO 2030
-- Migration 006: Least-Privilege Table & Schema Grants + Fixed search_path on set_updated_at
-- Aligns Postgres 17 DML privileges strictly with RLS policies in Migration 002.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;

-- anon: strictly public catalog reads, anonymous support submission, and credential verification RPC
GRANT SELECT ON public.roles, public.levels, public.level_prices, public.badges TO anon;
GRANT INSERT ON public.support_requests TO anon;
GRANT EXECUTE ON FUNCTION public.verify_credential(text) TO anon, authenticated;

-- authenticated: strictly aligned with RLS policies in 20260101000002_rls_policies.sql
GRANT SELECT ON
  public.roles,
  public.assessment_attempts,
  public.assessment_responses,
  public.student_progress,
  public.payments,
  public.credential_verifications
TO authenticated;

GRANT SELECT, INSERT ON
  public.content_reviews,
  public.audit_logs
TO authenticated;

GRANT SELECT, INSERT, UPDATE ON
  public.profiles,
  public.orders,
  public.level_unlocks,
  public.refunds,
  public.badge_issuances
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.levels,
  public.level_prices,
  public.challenges,
  public.challenge_versions,
  public.story_nodes,
  public.story_edges,
  public.answer_rubrics,
  public.badges,
  public.support_requests
TO authenticated;

ALTER FUNCTION public.set_updated_at() SET search_path = public;
