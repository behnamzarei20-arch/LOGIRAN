#!/usr/bin/env bash
# CON-04/CON-05 focused concurrency probe.
# Runs only against the disposable PostgreSQL service created by GitHub Actions.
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
offer_id=""
tmp_dir="$(mktemp -d)"
holder_shell_pid=""
worker_shell_pid=""
cleanup() {
  if [[ -n "$worker_shell_pid" ]]; then kill "$worker_shell_pid" 2>/dev/null || true; fi
  if [[ -n "$holder_shell_pid" ]]; then kill "$holder_shell_pid" 2>/dev/null || true; fi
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

start_vehicle_holder() {
  local tag="$1"
  local log="$tmp_dir/$tag-holder.log"
  PGAPPNAME="${tag}-holder" psql -X -qAt -v ON_ERROR_STOP=1 >"$log" 2>&1 <<SQL &
BEGIN;
SELECT pg_backend_pid();
SELECT id FROM public.vehicles WHERE id='$vehicle_id' FOR UPDATE;
SELECT 'LOCK_HELD';
SELECT pg_sleep(5);
COMMIT;
SQL
  holder_shell_pid=$!
  for _ in $(seq 1 50); do
    if grep -q '^LOCK_HELD$' "$log"; then break; fi
    if ! kill -0 "$holder_shell_pid" 2>/dev/null; then
      cat "$log" >&2
      echo "$tag holder exited before acquiring the vehicle row" >&2
      return 1
    fi
    sleep 0.1
  done
  if ! grep -q '^LOCK_HELD$' "$log"; then
    cat "$log" >&2
    echo "$tag holder did not reach the lock barrier" >&2
    return 1
  fi
  holder_db_pid="$(grep -E '^[0-9]+$' "$log" | head -n 1)"
  echo "$holder_db_pid"
}

wait_for_blocker() {
  local app="$1"
  local expected_holder="$2"
  local label="$3"
  local info=""
  for _ in $(seq 1 40); do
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
    echo "$label did not expose a lock wait in pg_stat_activity" >&2
    return 1
  fi
  local worker_pid="${info%%|*}"
  local blockers="${info#*|}"
  echo "$label blocked pid=$worker_pid blocker_pids=$blockers"
  if [[ ",$blockers," != *",$expected_holder,"* ]]; then
    echo "$label was not blocked by the expected vehicle-holder session" >&2
    return 1
  fi
  echo "$worker_pid"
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
    echo "$label did not hold the expected RowShareLock on public.$relation while waiting for vehicle" >&2
    return 1
  fi
  echo "$label confirmed granted RowShareLock on public.$relation before vehicle wait"
}

run_create_offer_case() {
  local holder_pid worker_pid
  start_vehicle_holder con05-create\n  holder_pid="$holder_db_pid"
  PGAPPNAME="con05-create-worker" psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -qAt -c "
    SET lock_timeout='7s';
    SET statement_timeout='10s';
    SELECT set_config('request.jwt.claim.sub','$driver_id',false);
    SELECT public.create_offer(
      '$cargo_create_id', 4600000, 'CON-05 concurrent create',
      '70000000-0000-4000-8000-000000000122'
    );
  " >"$tmp_dir/create-worker.log" 2>&1 &
  worker_shell_pid=$!
  wait_for_blocker con05-create-worker "$holder_pid" "CON-05 create_offer"\n  worker_pid="$worker_db_pid"
  assert_relation_lock "$worker_pid" cargo "CON-05 create_offer"
  wait "$holder_shell_pid"
  holder_shell_pid=""
  if ! wait "$worker_shell_pid"; then cat "$tmp_dir/create-worker.log" >&2; return 1; fi
  worker_shell_pid=""
  if grep -E '40P01|55P03|57014|40001' "$tmp_dir/create-worker.log"; then
    echo "CON-05 create_offer returned a concurrency SQLSTATE; see verbose output above" >&2
    return 1
  fi
  echo "CON-05 create_offer completed after vehicle lock release; SQLSTATE=none"
}

run_accept_offer_case() {
  local holder_pid worker_pid
  start_vehicle_holder con04-accept\n  holder_pid="$holder_db_pid"
  PGAPPNAME="con04-accept-worker" psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -qAt -c "
    SET lock_timeout='7s';
    SET statement_timeout='10s';
    SELECT public.execute_cargo_operation(
      '$shipper_id', 'accept_offer', 'con04-accept-offer-key',
      repeat('a',64), jsonb_build_object('offer_id','$offer_id')
    );
  " >"$tmp_dir/accept-worker.log" 2>&1 &
  worker_shell_pid=$!
  wait_for_blocker con04-accept-worker "$holder_pid" "CON-04 accept_offer"\n  worker_pid="$worker_db_pid"
  assert_relation_lock "$worker_pid" offers "CON-04 accept_offer"
  assert_relation_lock "$worker_pid" cargo "CON-04 accept_offer"
  wait "$holder_shell_pid"
  holder_shell_pid=""
  if ! wait "$worker_shell_pid"; then cat "$tmp_dir/accept-worker.log" >&2; return 1; fi
  worker_shell_pid=""
  if grep -E '40P01|55P03|57014|40001' "$tmp_dir/accept-worker.log"; then
    echo "CON-04 accept_offer returned a concurrency SQLSTATE; see verbose output above" >&2
    return 1
  fi
  echo "CON-04 accept_offer completed after vehicle lock release; SQLSTATE=none"
}

run_create_offer_case
run_accept_offer_case

echo "CON-04/CON-05 two-session vehicle-lock probes passed on disposable PostgreSQL."
echo "Scope: lock acquisition/blocker observation only; this does not prove all deadlock cycles absent, validate all isolation levels, or approve dual writers/Production cutover."
