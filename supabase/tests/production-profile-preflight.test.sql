-- This test runs before any candidate migrations are applied.
-- It asserts the fixture reproduces the observed Production profile/Auth baseline.
DO $production_profile_preflight$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'role'
  ) THEN
    RAISE EXCEPTION 'PRODUCTION_BASELINE_FIXTURE_MUST_NOT_START_WITH_PROFILES_ROLE';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_trigger AS trigger_row
    WHERE trigger_row.tgrelid = 'auth.users'::regclass
      AND NOT trigger_row.tgisinternal
  ) THEN
    RAISE EXCEPTION 'PRODUCTION_BASELINE_FIXTURE_MUST_START_WITHOUT_AUTH_USER_TRIGGERS';
  END IF;
END;
$production_profile_preflight$;

SELECT 'Production profile pre-migration baseline verified.' AS result;
