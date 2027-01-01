#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

psql -v ON_ERROR_STOP=1 -f supabase/tests/bootstrap.sql
for migration in supabase/migrations/*.sql; do
  echo "Applying locally: $migration"
  psql -v ON_ERROR_STOP=1 -f "$migration"
done
psql -v ON_ERROR_STOP=1 -f supabase/tests/private-foundation.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/reporting-read-models.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/role-membership.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/profiles-column-privileges.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/shipment-transition.test.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/vehicle-selection-offer-snapshot.test.sql
echo 'Running CON-03A concurrent handle_new_user provisioning test on disposable PostgreSQL'
bash scripts/test-membership-provisioning-concurrency.sh
echo 'Running CON-03B membership delete/reinsert authorization race probes on disposable PostgreSQL'
bash scripts/test-membership-delete-reinsert-concurrency.sh
echo 'Running CON-04/CON-05 two-session offer lock probes on disposable PostgreSQL'
bash scripts/test-offer-lock-concurrency.sh
echo 'Running L-01/L-02 two-session accept authorization race probes on disposable PostgreSQL'
bash scripts/test-accept-offer-authorization-concurrency.sh
echo 'Running deterministic IDEM-01..04 canonicalization/fencing and concurrent two-actor tests on disposable PostgreSQL'
bash scripts/test-idempotency-contract.sh
