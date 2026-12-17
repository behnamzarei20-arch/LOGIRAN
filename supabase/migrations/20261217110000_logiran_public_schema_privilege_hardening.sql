-- Tighten Supabase's permissive default grants for LOGIRAN's exposed schema.
-- Keep intended authenticated SELECT/INSERT/UPDATE grants and RPC entry points,
-- while removing anonymous table access and non-row-level table capabilities.
BEGIN;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN, DELETE
  ON ALL TABLES IN SCHEMA public FROM authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;

-- Trigger-only audit function must never be exposed as an RPC endpoint.
REVOKE ALL ON FUNCTION public.audit_identity_verification_status()
  FROM PUBLIC, anon, authenticated;

-- Pin the trigger helper to pg_catalog-only name resolution.
ALTER FUNCTION public.handle_updated_at() SET search_path = '';

-- New public objects created by the migration owner receive no implicit client grants.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

COMMIT;
