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
readonly TEST_DATABASE="${PGDATABASE}_production_upgrade"

cleanup() {
  export PGDATABASE="$ORIGINAL_DATABASE"
  dropdb --if-exists --maintenance-db=postgres "$TEST_DATABASE"
}
trap cleanup EXIT

dropdb --if-exists --maintenance-db=postgres "$TEST_DATABASE"
createdb --maintenance-db=postgres "$TEST_DATABASE"
export PGDATABASE="$TEST_DATABASE"

psql -v ON_ERROR_STOP=1 -f supabase/tests/bootstrap.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-legacy-admin-authorization.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-legacy-user-rpcs.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/production-profile-preflight.test.sql

# Reconstruct the relevant Production baseline from the read-only catalog snapshot,
# then apply only migrations newer than the observed Production head (20261217075502).
for migration in supabase/migrations/*.sql; do
  version="$(basename "$migration" | cut -d_ -f1)"
  if [[ "$version" > "20261217075502" ]]; then
    echo "Applying Production upgrade candidate: $migration"
    psql -v ON_ERROR_STOP=1 -f "$migration"
  fi
done

psql -v ON_ERROR_STOP=1 -f supabase/tests/production-shipment-upgrade.test.sql

echo "Production baseline migration upgrade tests passed."
