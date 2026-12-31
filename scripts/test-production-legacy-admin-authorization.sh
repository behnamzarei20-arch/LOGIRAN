#!/usr/bin/env bash
set -euo pipefail

if [[ "${LOGIRAN_TEST_DISPOSABLE_DB:-}" != "1" ]]; then
  echo "Refusing to create/drop a database without LOGIRAN_TEST_DISPOSABLE_DB=1" >&2
  exit 2
fi

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

readonly ORIGINAL_DATABASE="$PGDATABASE"
readonly TEST_DATABASE="${PGDATABASE}_legacy_admin_auth"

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

echo "Production legacy admin and user RPC regression tests passed."
