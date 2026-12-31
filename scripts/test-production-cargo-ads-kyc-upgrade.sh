#!/usr/bin/env bash
set -euo pipefail

if [[ "${LOGIRAN_TEST_DISPOSABLE_DB:-}" != "1" ]]; then
  echo "Refusing to create/drop a Production-snapshot test database without LOGIRAN_TEST_DISPOSABLE_DB=1" >&2
  exit 2
fi

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

readonly ORIGINAL_DATABASE="$PGDATABASE"
readonly TEST_DATABASE="${PGDATABASE}_production_cargo_ads"
readonly INVALID_REASON_DATABASE="${PGDATABASE}_invalid_reason_code"
readonly INVALID_REASON_LOG="/tmp/logiran-invalid-reason-code-${$}.log"

cleanup() {
  export PGDATABASE="$ORIGINAL_DATABASE"
  dropdb --if-exists --maintenance-db=postgres "$TEST_DATABASE"
  dropdb --if-exists --maintenance-db=postgres "$INVALID_REASON_DATABASE"
  rm -f "$INVALID_REASON_LOG"
}
trap cleanup EXIT

dropdb --if-exists --maintenance-db=postgres "$TEST_DATABASE"
createdb --maintenance-db=postgres "$TEST_DATABASE"
export PGDATABASE="$TEST_DATABASE"

psql -v ON_ERROR_STOP=1 -f supabase/tests/bootstrap.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-legacy-admin-authorization.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-legacy-user-rpcs.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-profile-preflight.test.sql
psql -v ON_ERROR_STOP=1 -c "CREATE TABLE public.production_upgrade_baseline AS SELECT count(*)::bigint AS shipments_count FROM public.shipments"

# The fixture reconstructs the observed sanitized Production baseline at migration
# head 20261217075502. Apply every later migration in chronological order.
for migration in supabase/migrations/*.sql; do
  version="$(basename "$migration" | cut -d_ -f1)"
  if [[ "$version" > "20261217075502" ]]; then
    echo "Applying Production upgrade candidate: $migration"
    psql -v ON_ERROR_STOP=1 -f "$migration"
  fi
done

psql -v ON_ERROR_STOP=1 -f supabase/tests/production-cargo-ads-upgrade.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-shipper-kyc-upgrade.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/cargo-ads-mvp.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/shipper-onboarding-kyc.test.sql

# Negative upgrade: malformed historical reason_code must stop the membership
# bridge at its explicit guard and remain unchanged in this disposable database.
dropdb --if-exists --maintenance-db=postgres "$INVALID_REASON_DATABASE"
createdb --maintenance-db=postgres "$INVALID_REASON_DATABASE"
export PGDATABASE="$INVALID_REASON_DATABASE"
psql -v ON_ERROR_STOP=1 -f supabase/tests/bootstrap.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-membership-invalid-reason-code.fixture.sql

set +e
psql -v ON_ERROR_STOP=1 -f supabase/migrations/20261230100000_create_user_role_memberships.sql >"$INVALID_REASON_LOG" 2>&1
migration_status=$?
set -e

if [[ "$migration_status" -eq 0 ]]; then
  echo "Expected membership migration to reject invalid historical reason_code, but it succeeded." >&2
  cat "$INVALID_REASON_LOG" >&2
  exit 1
fi

if ! grep -Fq "Production membership event contains an invalid reason_code; reconcile it before upgrading." "$INVALID_REASON_LOG"; then
  echo "Membership migration failed, but not for the expected invalid reason_code guard." >&2
  cat "$INVALID_REASON_LOG" >&2
  exit 1
fi

preserved_reason="$(psql -v ON_ERROR_STOP=1 -Atq -c "SELECT reason_code FROM public.user_role_membership_events WHERE id = '00000000-0000-0000-0000-0000000000c1'")"
expected_reason="$(printf 'x%.0s' {1..81})"
if [[ "$preserved_reason" != "$expected_reason" ]]; then
  echo "Invalid historical reason_code was changed despite migration rejection." >&2
  exit 1
fi

echo "Invalid historical reason_code was rejected and preserved unchanged."
echo "Combined Production baseline Cargo Ads + Shipper KYC upgrade tests passed."
