#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

# TEMPORARY CI bootstrap: create the migration using the official, pinned CLI.
# The generated filename and exact contents are printed so the migration can be
# copied into the review branch after this one-time workflow_dispatch run.
if ! compgen -G "supabase/migrations/*_restrict_profiles_update_columns.sql" >/dev/null; then
  npx --yes supabase@3.8.0 migration new --help
  npx --yes supabase@3.8.0 migration new restrict_profiles_update_columns <<'SQL'
-- SEC-01B: restrict client profile updates to the user's avatar only.
-- Preserve service_role and logiran_owner privileges; this migration changes only
-- grants held by PUBLIC, anon, and authenticated.
BEGIN;

REVOKE UPDATE ON TABLE public.profiles FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  v_column text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'avatar_url'
  ) THEN
    RAISE EXCEPTION 'SEC-01B requires public.profiles.avatar_url';
  END IF;

  FOR v_column IN
    SELECT attribute.attname
    FROM pg_attribute AS attribute
    WHERE attribute.attrelid = 'public.profiles'::regclass
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
      AND attribute.attname <> 'avatar_url'
  LOOP
    EXECUTE format(
      'REVOKE UPDATE (%I) ON TABLE public.profiles FROM PUBLIC, anon, authenticated',
      v_column
    );
  END LOOP;

  -- avatar_url is never writable by PUBLIC or anon, even if an old grant exists.
  EXECUTE 'REVOKE UPDATE (avatar_url) ON TABLE public.profiles FROM PUBLIC, anon';
END;
$$;

GRANT UPDATE (avatar_url) ON TABLE public.profiles TO authenticated;

COMMIT;
SQL
  generated_migration="$(find supabase/migrations -maxdepth 1 -type f -name '*_restrict_profiles_update_columns.sql' -print -quit)"
  test -n "$generated_migration"
  echo "::group::CLI-generated SEC-01B migration"
  printf 'CLI_GENERATED_MIGRATION_PATH=%s\n' "$generated_migration"
  cat "$generated_migration"
  echo "::endgroup::"
fi

psql -v ON_ERROR_STOP=1 -f supabase/tests/bootstrap.sql
for migration in supabase/migrations/*.sql; do
  echo "Applying locally: $migration"
  psql -v ON_ERROR_STOP=1 -f "$migration"
done
psql -v ON_ERROR_STOP=1 -f supabase/tests/private-foundation.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/reporting-read-models.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/role-membership.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/profiles-column-privileges.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/profiles-column-privileges.test.sql
