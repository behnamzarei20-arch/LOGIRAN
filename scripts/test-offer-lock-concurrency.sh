#!/usr/bin/env bash
# CON-04/CON-05: overlap the real legacy create_offer RPC and the
# server-side accept_offer operation in two independent PostgreSQL sessions.
# This script is invoked only by the disposable PostgreSQL GitHub Actions job.
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

driver_id="10000000-0000-4000-8000-000000000101"
shipper_id="10000000-0000-4000-8000-000000000102"
vehicle_id="10000000-0000-4000-8000-000000000111"
cargo_accept_id="10000000-0000-4000-8000-000000000121"
cargo_create_id="10000000-0000-4000-8000-000000000122"
tmp_dir="$(mktemp -d)"
create_shell_pid=""
accept_shell_pid=""
cleanup() {
  if [[ -n "$create_shell_pid" ]]; then kill "$create_shell_pid" 2>/dev/null || true; fi
  if [[ -n "$accept_shell_pid" ]]; then kill "$accept_shell_pid" 2>/dev/null || true; fi
  psql -X -qAt -c "DROP TRIGGER IF EXISTS test_offer_lock_concurrency_pause ON public.offers; DROP FUNCTION IF EXISTS public.test_offer_lock_concurrency_pause();" >/dev/null 2>&1 || true
  rm -rf "$tmp_dir"
}
trap cleanup EXIT

psql -X -v ON_ERROR_STOP=1 <<SQL
INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('$driver_id', '{"full_name":"CON-04 driver"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('$shipper_id', '{"full_name":"CON-04 shipper"}'::jsonb, '{"role":"shipper"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, status)
VALUES ('$driver_id','CON-04 driver','active'), ('$shipper_id','CON-04 shipper','active')
ON CONFLICT (id) DO UPDATE SET status='active';

INSERT INTO public.user_role_memberships (user_id, role, status)
VALUES ('$driver_id','driver','active'), ('$shipper_id','shipper','active')
ON CONFLICT (user_id, role) DO UPDATE SET status='active';

INSERT INTO public.driver_profiles (user_id, verification_status)
VALUES ('$driver_id','verified')
ON CONFLICT (user_id) DO UPDATE SET verification_status='verified';

INSERT INTO public.vehicles (
  id, driver_id, plate_number, vehicle_type, capacity_kg, status, is_active
) VALUES (
  '$vehicle_id','$driver_id','CON04-LOCK','truck_heavy',20000,'active',true
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cargo (
  id, shipper_id, title, origin_city, destination_city, cargo_type,
  weight_kg, required_vehicle_type, pickup_date, status, accept_offers
) VALUES
  ('$cargo_accept_id','$shipper_id','CON-04 accept cargo','Tehran','Qom',
   'general',10000,'truck_heavy',CURRENT_DATE,'open',true),
  ('$cargo_create_id','$shipper_id','CON-05 create cargo','Tehran','Karaj',
   'general',10000,'truck_heavy',CURRENT_DATE,'open',true)
ON CONFLICT (id) DO NOTHING;
SQL

offer_id="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "
  SELECT set_config('request.jwt.claim.sub','$driver_id',false);
  SELECT public.create_offer(
    '$cargo_accept_id', 4500000, 'CON-04 seed offer',
    '70000000-0000-4000-8000-000000000121'
  );
" | tail -n 1)"
if [[ ! "$offer_id" =~ ^[0-9a-fA-F-]{36}$ ]]; then
  echo "CON-04/05 setup failed: could not create seed offer (output: $offer_id)" >&2
  exit 1
fi
echo "CON-04/05 fixture ready; seed offer=$offer_id"

# A disposable trigger creates a deterministic overlap point after each RPC
# has acquired its business-row locks. It is never part of a migration.
psql -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE OR REPLACE FUNCTION public.test_offer_lock_concurrency_pause()
RETURNS trigger
LANGUAGE plpgsql
AS $pause$
BEGIN
  IF current_setting('application_name', true) IN (
    'con05-create-worker', 'con04-accept-worker'
  ) THEN
    PERFORM pg_sleep(2);
  END IF;
  RETURN NEW;
END;
$pause$;

CREATE TRIGGER test_offer_lock_concurrency_pause
BEFORE INSERT OR UPDATE ON public.offers
FOR EACH ROW EXECUTE FUNCTION public.test_offer_lock_concurrency_pause();
SQL

wait_for_pg_sleep() {
  local app="$1"
  local pid=""
  for _ in $(seq 1 50); do
    pid="$(psql -X -qAt -c "
      SELECT pid FROM pg_stat_activity
      WHERE application_name='$app' AND wait_event='PgSleep'
      ORDER BY query_start DESC LIMIT 1;
    ")"
    if [[ -n "$pid" ]]; then
      echo "$pid"
      return 0
    fi
    sleep 0.1
  done
  echo "$app did not reach the deterministic PgSleep barrier" >&2
  return 1
}

wait_for_blocker() {
  local app="$1"
  local expected_blocker="$2"
  local info=""
  for _ in $(seq 1 50); do
    info="$(psql -X -qAt -c "
      SELECT pid || '|' || array_to_string(pg_blocking_pids(pid), ',')
      FROM pg_stat_activity
      WHERE application_name='$app' AND wait_event_type='Lock'
      ORDER BY query_start DESC LIMIT 1;
    ")"
    if [[ -n "$info" ]]; then break; fi
    sleep 0.1
  done
  if [[ -z "$info" ]]; then
    echo "$app did not expose a lock wait in pg_stat_activity" >&2
    return 1
  fi
  local pid="${info%%|*}"
  local blockers="${info#*|}"
  echo "$app blocked pid=$pid blocker_pids=$blockers"
  if [[ ",$blockers," != *",$expected_blocker,"* ]]; then
    echo "$app was not blocked by expected create_offer backend $expected_blocker" >&2
    return 1
  fi
  blocked_backend_pid="$pid"
}

assert_relation_lock() {
  local pid="$1"
  local relation="$2"
  local label="$3"
  local found
  found="$(psql -X -qAt -c "
    SELECT EXISTS (
      SELECT 1
      FROM pg_locks AS lock_row
      JOIN pg_class AS relation_row ON relation_row.oid=lock_row.relation
      JOIN pg_namespace AS namespace_row ON namespace_row.oid=relation_row.relnamespace
      WHERE lock_row.pid=$pid
        AND lock_row.granted
        AND lock_row.mode='RowShareLock'
        AND namespace_row.nspname='public'
        AND relation_row.relname='$relation'
    );
  ")"
  if [[ "$found" != "t" ]]; then
    echo "$label did not hold granted RowShareLock on public.$relation" >&2
    return 1
  fi
  echo "$label confirmed granted RowShareLock on public.$relation"
}

# Session A executes the legacy RPC and pauses after taking its driver
# membership/profile locks plus cargo, driver_profile and vehicle locks.
# Session B executes accept_offer and must wait on the shared driver membership
# before acquiring its own profile, idempotency or business-row locks. A third
# observer reads PostgreSQL lock state; the business operations use independent sessions.
PGAPPNAME="con05-create-worker" psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -qAt -c "
  SET lock_timeout='7s';
  SET statement_timeout='10s';
  SELECT set_config('request.jwt.claim.sub','$driver_id',false);
  SELECT public.create_offer(
    '$cargo_create_id', 4600000, 'CON-05 concurrent create',
    '70000000-0000-4000-8000-000000000122'
  );
" >"$tmp_dir/create-worker.log" 2>&1 &
create_shell_pid=$!

create_backend_pid="$(wait_for_pg_sleep con05-create-worker)"
echo "CON-05 create_offer backend=$create_backend_pid reached post-lock barrier"
assert_relation_lock "$create_backend_pid" user_role_memberships "CON-05 create_offer"
assert_relation_lock "$create_backend_pid" profiles "CON-05 create_offer"
assert_relation_lock "$create_backend_pid" cargo "CON-05 create_offer"
assert_relation_lock "$create_backend_pid" driver_profiles "CON-05 create_offer"
assert_relation_lock "$create_backend_pid" vehicles "CON-05 create_offer"

PGAPPNAME="con04-accept-worker" psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -qAt -c "
  SET lock_timeout='7s';
  SET statement_timeout='10s';
  SELECT public.execute_cargo_operation(
    '$shipper_id', 'accept_offer', 'con04-accept-offer-key',
    repeat('a',64), jsonb_build_object('offer_id','$offer_id')
  );
" >"$tmp_dir/accept-worker.log" 2>&1 &
accept_shell_pid=$!

wait_for_blocker con04-accept-worker "$create_backend_pid"
accept_backend_pid="$blocked_backend_pid"
assert_relation_lock "$accept_backend_pid" user_role_memberships "CON-04 accept_offer"

if ! wait "$create_shell_pid"; then
  cat "$tmp_dir/create-worker.log" >&2
  exit 1
fi
create_shell_pid=""
if ! wait "$accept_shell_pid"; then
  cat "$tmp_dir/accept-worker.log" >&2
  exit 1
fi
accept_shell_pid=""

for log in "$tmp_dir/create-worker.log" "$tmp_dir/accept-worker.log"; do
  if grep -E '40P01|55P03|57014|40001' "$log"; then
    echo "Unexpected concurrency SQLSTATE detected; verbose PostgreSQL error is shown above" >&2
    exit 1
  fi
done

echo "CON-04/CON-05 real RPC overlap passed: pg_blocking_pids identified the expected vehicle-row blocker."
echo "Observed SQLSTATEs: no 40P01, 55P03, 57014 or 40001 in either session."
echo "Limit: this single READ COMMITTED overlap probe does not prove all deadlock cycles absent, validate all isolation levels, or approve dual writers/Production cutover."
