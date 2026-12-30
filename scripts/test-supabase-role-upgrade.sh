#!/usr/bin/env bash
set -euo pipefail

if [[ "${LOGIRAN_TEST_DISPOSABLE_DB:-}" != "1" ]]; then
  echo "Refusing to create/drop an upgrade-test database without LOGIRAN_TEST_DISPOSABLE_DB=1" >&2
  exit 2
fi

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

readonly ORIGINAL_DATABASE="$PGDATABASE"
readonly UPGRADE_DATABASE="${PGDATABASE}_role_upgrade"
readonly ROLE_MIGRATION="supabase/migrations/20261230100000_create_user_role_memberships.sql"
readonly PROVISIONING_MIGRATION="supabase/migrations/20261230101000_provision_and_authorize_role_memberships.sql"

cleanup() {
  export PGDATABASE="$ORIGINAL_DATABASE"
  dropdb --if-exists --maintenance-db=postgres "$UPGRADE_DATABASE"
}
trap cleanup EXIT

dropdb --if-exists --maintenance-db=postgres "$UPGRADE_DATABASE"
createdb --maintenance-db=postgres "$UPGRADE_DATABASE"
export PGDATABASE="$UPGRADE_DATABASE"

psql -v ON_ERROR_STOP=1 -f supabase/tests/bootstrap.sql

found_role_migration=false
for migration in supabase/migrations/*.sql; do
  if [[ "$migration" == "$ROLE_MIGRATION" ]]; then
    found_role_migration=true
    break
  fi
  echo "Preparing legacy upgrade snapshot: $migration"
  psql -v ON_ERROR_STOP=1 -f "$migration"
done

if [[ "$found_role_migration" != "true" ]]; then
  echo "Role membership migration not found: $ROLE_MIGRATION" >&2
  exit 1
fi

psql -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data) VALUES
  ('00000000-0000-0000-0000-000000000401', '{}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000402', '{}'::jsonb, '{"role":"shipper"}'::jsonb),
  ('00000000-0000-0000-0000-000000000403', '{}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000404', '{}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000405', '{}'::jsonb, '{"role":"driver"}'::jsonb);
UPDATE public.profiles SET status = 'suspended'
WHERE id = '00000000-0000-0000-0000-000000000403';
UPDATE public.profiles SET status = 'pending'
WHERE id = '00000000-0000-0000-0000-000000000404';
UPDATE public.profiles SET role = 'admin'
WHERE id = '00000000-0000-0000-0000-000000000405';
SQL

echo "Applying additive role membership migration to the legacy snapshot"
psql -v ON_ERROR_STOP=1 -f "$ROLE_MIGRATION"
echo "Applying provisioning and membership authorization migration"
psql -v ON_ERROR_STOP=1 -f "$PROVISIONING_MIGRATION"
echo "Reapplying migrations to verify DDL/backfill/provisioning idempotency"
psql -v ON_ERROR_STOP=1 -f "$ROLE_MIGRATION"
psql -v ON_ERROR_STOP=1 -f "$PROVISIONING_MIGRATION"
psql -v ON_ERROR_STOP=1 -f supabase/tests/role-membership-upgrade.test.sql
