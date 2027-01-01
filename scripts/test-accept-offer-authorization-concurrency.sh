#!/usr/bin/env bash
# L-01/L-02: deterministic two-session authorization races for accept_offer.
# Runs only against the disposable PostgreSQL instance created by GitHub Actions.
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

driver_a="20000000-0000-4000-8000-000000000001"
driver_b="20000000-0000-4000-8000-000000000002"
shipper="20000000-0000-4000-8000-000000000003"
vehicle_a="20000000-0000-4000-8000-000000000011"
vehicle_b="20000000-0000-4000-8000-000000000012"
cargo_race="20000000-0000-4000-8000-000000000021"
cargo_snapshot="20000000-0000-4000-8000-000000000022"
tmp_dir="$(mktemp -d)"
revoke_shell_pid=""
accept_shell_pid=""
cleanup() {
  [[ -n "$revoke_shell_pid" ]] && kill "$revoke_shell_pid" 2>/dev/null || true
  [[ -n "$accept_shell_pid" ]] && kill "$accept_shell_pid" 2>/dev/null || true
  psql -X -qAt -c "
    DROP TRIGGER IF EXISTS test_accept_pause_offer_update ON public.offers;
    DROP FUNCTION IF EXISTS public.test_accept_pause_offer_update();
    DROP TRIGGER IF EXISTS test_accept_pause_membership_revoke ON public.user_role_memberships;
    DROP FUNCTION IF EXISTS public.test_accept_pause_membership_revoke();
    DROP TRIGGER IF EXISTS test_accept_pause_idempotency_insert ON private.operation_idempotency;
    DROP FUNCTION IF EXISTS public.test_accept_pause_idempotency_insert();
  " >/dev/null 2>&1 || true
  rm -rf "$tmp_dir"
}
trap cleanup EXIT

psql -X -v ON_ERROR_STOP=1 <<SQL
INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('$driver_a','{"full_name":"L-01 driver A"}'::jsonb,'{"role":"driver"}'::jsonb),
  ('$driver_b','{"full_name":"L-01 driver B"}'::jsonb,'{"role":"driver"}'::jsonb),
  ('$shipper','{"full_name":"L-01 shipper"}'::jsonb,'{"role":"shipper"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, status)
VALUES
  ('$driver_a','L-01 driver A','active'),
  ('$driver_b','L-01 driver B','active'),
  ('$shipper','L-01 shipper','active')
ON CONFLICT (id) DO UPDATE SET status='active';

INSERT INTO public.user_role_memberships (user_id, role, status)
VALUES
  ('$driver_a','driver','active'),
  ('$driver_b','driver','active'),
  ('$shipper','shipper','active')
ON CONFLICT (user_id, role) DO UPDATE SET status='active';

INSERT INTO public.driver_profiles (user_id, verification_status)
VALUES ('$driver_a','verified'),('$driver_b','verified')
ON CONFLICT (user_id) DO UPDATE SET verification_status='verified';

INSERT INTO public.vehicles (
  id, driver_id, plate_number, vehicle_type, capacity_kg, status, is_active
) VALUES
  ('$vehicle_a','$driver_a','L01-DRIVER-A','truck_heavy',20000,'active',true),
  ('$vehicle_b','$driver_b','L01-DRIVER-B','truck_heavy',20000,'active',true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cargo (
  id, shipper_id, title, origin_city, destination_city, cargo_type,
  weight_kg, required_vehicle_type, pickup_date, status, accept_offers
) VALUES
  ('$cargo_race','$shipper','L-01 revoke race','Tehran','Qom',
   'general',1000,'truck_heavy',CURRENT_DATE,'open',true),
  ('$cargo_snapshot','$shipper','L-02 driver snapshot race','Tehran','Karaj',
   'general',1000,'truck_heavy',CURRENT_DATE,'open',true)
ON CONFLICT (id) DO NOTHING;
SQL

offer_race="$(PGAPPNAME=con-seed-offer psql -X -qAt -v ON_ERROR_STOP=1 -c "
  SELECT set_config('request.jwt.claim.sub','$driver_a',false);
  SELECT public.create_offer(
    '$cargo_race', 4500000, 'L-01 revoke race',
    '70000000-0000-4000-8000-000000000221'
  );
" | tail -n 1)"
offer_snapshot="$(PGAPPNAME=con-seed-offer psql -X -qAt -v ON_ERROR_STOP=1 -c "
  SELECT set_config('request.jwt.claim.sub','$driver_a',false);
  SELECT public.create_offer(
    '$cargo_snapshot', 4600000, 'L-02 snapshot race',
    '70000000-0000-4000-8000-000000000222'
  );
" | tail -n 1)"
for offer in "$offer_race" "$offer_snapshot"; do
  if [[ ! "$offer" =~ ^[0-9a-fA-F-]{36}$ ]]; then
    echo "L-01/L-02 setup failed: invalid offer id '$offer'" >&2
    exit 1
  fi
done
echo "L-01/L-02 fixtures ready: revoke_offer=$offer_race snapshot_offer=$offer_snapshot"

# Test-only barriers are scoped to this disposable database and application_name.
psql -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE OR REPLACE FUNCTION public.test_accept_pause_offer_update()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('application_name',true) = 'con-accept-first' THEN
    PERFORM pg_sleep(2);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER test_accept_pause_offer_update
BEFORE UPDATE OF status ON public.offers
FOR EACH ROW EXECUTE FUNCTION public.test_accept_pause_offer_update();

CREATE OR REPLACE FUNCTION public.test_accept_pause_membership_revoke()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('application_name',true) = 'con-revoke-first' THEN
    PERFORM pg_sleep(2);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER test_accept_pause_membership_revoke
BEFORE UPDATE OF status ON public.user_role_memberships
FOR EACH ROW EXECUTE FUNCTION public.test_accept_pause_membership_revoke();

CREATE OR REPLACE FUNCTION public.test_accept_pause_idempotency_insert()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('application_name',true) = 'con-driver-snapshot-accept' THEN
    PERFORM pg_sleep(2);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER test_accept_pause_idempotency_insert
BEFORE INSERT ON private.operation_idempotency
FOR EACH ROW EXECUTE FUNCTION public.test_accept_pause_idempotency_insert();
SQL

wait_for_pg_sleep() {
  local app="$1"
  local pid=""
  for _ in $(seq 1 60); do
    pid="$(psql -X -qAt -c "
      SELECT pid FROM pg_stat_activity
      WHERE application_name='$app' AND wait_event='PgSleep'
      ORDER BY query_start DESC LIMIT 1;
    ")"
    if [[ -n "$pid" ]]; then echo "$pid"; return 0; fi
    sleep 0.1
  done
  echo "$app did not reach its deterministic PgSleep barrier" >&2
  return 1
}

wait_for_blocker() {
  local app="$1"
  local expected="$2"
  local info=""
  for _ in $(seq 1 60); do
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
    echo "$app did not expose a PostgreSQL lock wait" >&2
    return 1
  fi
  local pid="${info%%|*}"
  local blockers="${info#*|}"
  echo "$app blocked pid=$pid blocker_pids=$blockers"
  if [[ ",$blockers," != *",$expected,"* ]]; then
    echo "$app was not blocked by expected backend $expected" >&2
    return 1
  fi
}

accept_sql="SELECT public.execute_cargo_operation(
  '$shipper','accept_offer','l01-accept-race-key',repeat('a',64),
  jsonb_build_object('offer_id','$offer_race')
);"

# Case 1: revoke wins the membership row lock; accept_offer waits and then fails closed.
PGAPPNAME=con-revoke-first psql -X -v ON_ERROR_STOP=1 -c "
  UPDATE public.user_role_memberships SET status='suspended'
  WHERE user_id='$driver_a' AND role='driver';
" >"$tmp_dir/revoke-first.log" 2>&1 &
revoke_shell_pid=$!
revoke_backend_pid="$(wait_for_pg_sleep con-revoke-first)"

PGAPPNAME=con-accept-after-revoke psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "$accept_sql" >"$tmp_dir/accept-after-revoke.log" 2>&1 &
accept_shell_pid=$!
wait_for_blocker con-accept-after-revoke "$revoke_backend_pid"
wait "$revoke_shell_pid"
revoke_shell_pid=""
if wait "$accept_shell_pid"; then
  echo "L-01 revoke-first case unexpectedly accepted a suspended driver" >&2
  exit 1
else
  accept_shell_pid=""
  if ! grep -E 'P0001.*DRIVER_ACCOUNT_INACTIVE|DRIVER_ACCOUNT_INACTIVE' "$tmp_dir/accept-after-revoke.log" >/dev/null; then
    cat "$tmp_dir/accept-after-revoke.log" >&2
    echo "L-01 revoke-first case returned an unexpected SQLSTATE/error" >&2
    exit 1
  fi
  echo "L-01 revoke-first result: expected SQLSTATE P0001 DRIVER_ACCOUNT_INACTIVE"
fi
state="$(psql -X -qAt -c "
  SELECT offer.status || '|' || cargo.status || '|' ||
    (SELECT count(*) FROM public.shipments WHERE offer_id=offer.id)
  FROM public.offers AS offer JOIN public.cargo AS cargo ON cargo.id=offer.cargo_id
  WHERE offer.id='$offer_race';
")"
if [[ "$state" != "pending|open|0" ]]; then
  echo "L-01 revoke-first final state invalid: $state" >&2
  exit 1
fi

# Restore membership, then prove accept wins and a concurrent revoke waits behind it.
psql -X -v ON_ERROR_STOP=1 -c "
  UPDATE public.user_role_memberships SET status='active'
  WHERE user_id='$driver_a' AND role='driver';
" >/dev/null

PGAPPNAME=con-accept-first psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "$accept_sql" >"$tmp_dir/accept-first.log" 2>&1 &
accept_shell_pid=$!
accept_backend_pid="$(wait_for_pg_sleep con-accept-first)"

PGAPPNAME=con-revoke-after-accept psql -X -v ON_ERROR_STOP=1 -c "
  UPDATE public.user_role_memberships SET status='suspended'
  WHERE user_id='$driver_a' AND role='driver';
" >"$tmp_dir/revoke-after-accept.log" 2>&1 &
revoke_shell_pid=$!
wait_for_blocker con-revoke-after-accept "$accept_backend_pid"
wait "$accept_shell_pid"
accept_shell_pid=""
wait "$revoke_shell_pid"
revoke_shell_pid=""
state="$(psql -X -qAt -c "
  SELECT offer.status || '|' || cargo.status || '|' ||
    (SELECT count(*) FROM public.shipments WHERE offer_id=offer.id) || '|' ||
    membership.status
  FROM public.offers AS offer
  JOIN public.cargo AS cargo ON cargo.id=offer.cargo_id
  JOIN public.user_role_memberships AS membership
    ON membership.user_id=offer.driver_id AND membership.role='driver'
  WHERE offer.id='$offer_race';
")"
if [[ "$state" != "accepted|assigned|1|suspended" ]]; then
  echo "L-01 accept-first final state invalid: $state" >&2
  exit 1
fi
echo "L-01 accept-first result: accept committed once; revoke waited; final=$state; SQLSTATE=00000"

# Snapshot race: after the initial driver_id read and participant locks, pause
# before idempotency insert; mutate driver_id in a second session; accept must
# detect the changed snapshot after it re-locks the offer and return 40001.
psql -X -v ON_ERROR_STOP=1 -c "
  UPDATE public.user_role_memberships SET status='active'
  WHERE user_id='$driver_a' AND role='driver';
" >/dev/null
snapshot_accept_sql="SELECT public.execute_cargo_operation(
  '$shipper','accept_offer','l02-driver-snapshot-key',repeat('b',64),
  jsonb_build_object('offer_id','$offer_snapshot')
);"
PGAPPNAME=con-driver-snapshot-accept psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "$snapshot_accept_sql" >"$tmp_dir/snapshot-accept.log" 2>&1 &
accept_shell_pid=$!
snapshot_backend_pid="$(wait_for_pg_sleep con-driver-snapshot-accept)"
PGAPPNAME=con-driver-snapshot-mutator psql -X -v ON_ERROR_STOP=1 -c "
  UPDATE public.offers SET driver_id='$driver_b' WHERE id='$offer_snapshot';
" >"$tmp_dir/snapshot-mutator.log" 2>&1
if wait "$accept_shell_pid"; then
  echo "L-02 snapshot race unexpectedly accepted a changed driver_id" >&2
  exit 1
else
  accept_shell_pid=""
  if ! grep -E '40001.*OFFER_DRIVER_CHANGED_RETRY|OFFER_DRIVER_CHANGED_RETRY' "$tmp_dir/snapshot-accept.log" >/dev/null; then
    cat "$tmp_dir/snapshot-accept.log" >&2
    echo "L-02 snapshot race returned an unexpected SQLSTATE/error" >&2
    exit 1
  fi
  echo "L-02 driver_id snapshot result: expected SQLSTATE 40001 OFFER_DRIVER_CHANGED_RETRY"
fi
state="$(psql -X -qAt -c "
  SELECT offer.status || '|' || offer.driver_id::text || '|' ||
    (SELECT count(*) FROM public.shipments WHERE offer_id=offer.id)
  FROM public.offers AS offer WHERE offer.id='$offer_snapshot';
")"
if [[ "$state" != "pending|$driver_b|0" ]]; then
  echo "L-02 snapshot race final state invalid: $state" >&2
  exit 1
fi
psql -X -v ON_ERROR_STOP=1 -c "
  UPDATE public.offers SET driver_id='$driver_a' WHERE id='$offer_snapshot';
" >/dev/null

# Replay must return duplicate=true and preserve exactly one shipment and an
# accepted offer. The NOTICE explicitly records successful SQLSTATE 00000.
psql -X -v ON_ERROR_STOP=1 <<SQL
DO $replay$
DECLARE
  v_first jsonb;
  v_replay jsonb;
  v_offer_status text;
  v_cargo_status text;
  v_shipment_count integer;
BEGIN
  v_first := public.execute_cargo_operation(
    '$shipper','accept_offer','l02-replay-key',repeat('c',64),
    jsonb_build_object('offer_id','$offer_snapshot')
  );
  v_replay := public.execute_cargo_operation(
    '$shipper','accept_offer','l02-replay-key',repeat('c',64),
    jsonb_build_object('offer_id','$offer_snapshot')
  );
  SELECT offer.status, cargo.status INTO v_offer_status, v_cargo_status
  FROM public.offers AS offer JOIN public.cargo AS cargo ON cargo.id=offer.cargo_id
  WHERE offer.id='$offer_snapshot';
  SELECT count(*) INTO v_shipment_count
  FROM public.shipments WHERE offer_id='$offer_snapshot';
  IF coalesce((v_first->>'duplicate')::boolean,true)
    OR coalesce((v_replay->>'duplicate')::boolean,false) IS NOT TRUE
    OR v_offer_status <> 'accepted'
    OR v_cargo_status <> 'assigned'
    OR v_shipment_count <> 1 THEN
    RAISE EXCEPTION 'L02_REPLAY_FINAL_STATE_INVALID first=% replay=% offer=% cargo=% shipments=%',
      v_first, v_replay, v_offer_status, v_cargo_status, v_shipment_count;
  END IF;
  RAISE NOTICE 'L-02 replay result=success SQLSTATE=00000 duplicate=true offer_status=% cargo_status=% shipment_count=%',
    v_offer_status, v_cargo_status, v_shipment_count;
END;
$replay$;
SQL

echo "L-01/L-02 two-session authorization concurrency tests passed."
echo "Observed expected SQLSTATEs: revoke-first P0001; changed-driver snapshot 40001; successful accept/replay 00000."
echo "Limit: these deterministic READ COMMITTED scenarios validate the covered interleavings only; they do not prove all deadlock cycles or isolation levels."
