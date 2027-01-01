#!/usr/bin/env bash
set -euo pipefail
: "\${PGHOST:=127.0.0.1}"; : "\${PGPORT:=5432}"; : "\${PGUSER:=postgres}"
: "\${PGPASSWORD:=postgres}"; : "\${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE
psql -X -v ON_ERROR_STOP=1 -f supabase/tests/idempotency-contract.test.sql

# Deterministic IDEM-01: coordinator lock -> uncommitted owner claim -> second
# caller observed blocked on unique conflict -> release -> processing/replay/effect.
tmp="$(mktemp -d)"; fifo="$tmp/coordinator.fifo"; mkfifo "$fifo"
trap 'exec 3>&- 2>/dev/null || true; [[ -n "\${coord_pid:-}" ]] && kill "$coord_pid" 2>/dev/null || true; [[ -n "\${owner_pid:-}" ]] && kill "$owner_pid" 2>/dev/null || true; rm -rf "$tmp"' EXIT
PGAPPNAME=idem01-coordinator psql -X -qAt <"$fifo" >"$tmp/coord.log" 2>&1 &
coord_pid=$!; exec 3>"$fifo"
printf "SELECT pg_advisory_lock(918273645); SELECT 'LOCKED';\n" >&3
for _ in $(seq 1 200); do grep -q LOCKED "$tmp/coord.log" && break; sleep .05; done
grep -q LOCKED "$tmp/coord.log" || { echo "IDEM-01 coordinator lock failed"; exit 1; }
PGAPPNAME=idem01-owner psql -X -v ON_ERROR_STOP=1 -Atc "
 BEGIN;
 SELECT outcome FROM idempotency_contract.claim_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','idem01','key','{\"n\":{\"b\":2,\"a\":1}}'::jsonb,'aaaaaaaa-0000-4000-8000-000000000001');
 SELECT pg_advisory_xact_lock(918273645);
 COMMIT;
" >"$tmp/owner.log" &
owner_pid=$!
ow=0
for _ in $(seq 1 200); do ow="$(psql -X -Atc "SELECT count(*) FROM pg_stat_activity WHERE application_name='idem01-owner' AND wait_event_type='Lock';")"; [[ "$ow" == 1 ]] && break; sleep .05; done
[[ "$ow" == 1 ]] || { echo "IDEM-01 owner did not reach barrier"; exit 1; }
PGAPPNAME=idem01-second-caller psql -X -v ON_ERROR_STOP=1 -Atc "
 SELECT outcome FROM idempotency_contract.claim_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','idem01','key','{\"n\":{\"a\":1,\"b\":2}}'::jsonb,'aaaaaaaa-0000-4000-8000-000000000002');
" >"$tmp/second.log" &
second_pid=$!
sw=0
for _ in $(seq 1 200); do sw="$(psql -X -Atc "SELECT count(*) FROM pg_stat_activity WHERE application_name='idem01-second-caller' AND wait_event_type='Lock' AND query LIKE '%claim_request%';")"; [[ "$sw" == 1 ]] && break; sleep .05; done
[[ "$sw" == 1 ]] || { echo "IDEM-01 second session not observed waiting"; exit 1; }
printf "SELECT pg_advisory_unlock(918273645);\\q\n" >&3; exec 3>&-
wait "$owner_pid"; wait "$second_pid"; wait "$coord_pid" || true
[[ "$(cat "$tmp/second.log")" == processing ]] || { echo "IDEM-01 expected processing"; cat "$tmp/second.log"; exit 1; }
psql -X -v ON_ERROR_STOP=1 -Atc "
 SELECT idempotency_contract.apply_effect('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','idem01','key','aaaaaaaa-0000-4000-8000-000000000001',1,'single-effect');
 SELECT idempotency_contract.complete_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','idem01','key','aaaaaaaa-0000-4000-8000-000000000001',1,'stored-result');
" >/dev/null
replay="$(psql -X -Atc "SELECT outcome||':'||result_value FROM idempotency_contract.claim_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','idem01','key','{\"n\":{\"a\":1,\"b\":2}}'::jsonb,'aaaaaaaa-0000-4000-8000-000000000003');")"
effects="$(psql -X -Atc "SELECT count(*) FROM idempotency_contract.effects WHERE operation_name='idem01';")"
[[ "$replay" == replay:stored-result && "$effects" == 1 ]] || { echo "IDEM-01 replay/effect assertion failed"; exit 1; }
echo "IDEM-01 deterministic overlap + one domain effect + completed replay: PASS"

# Distinct actors share operation/key but synchronize at a shared-lock barrier,
# proving both independent transactions reached the overlap window together.
fifo2="$tmp/actors.fifo"; mkfifo "$fifo2"
PGAPPNAME=actors-coordinator psql -X -qAt <"$fifo2" >"$tmp/actors-coord.log" 2>&1 &
coord2_pid=$!; exec 4>"$fifo2"
printf "SELECT pg_advisory_lock(918273646); SELECT 'ACTORS_LOCKED';\n" >&4
for _ in $(seq 1 200); do grep -q ACTORS_LOCKED "$tmp/actors-coord.log" && break; sleep .05; done
grep -q ACTORS_LOCKED "$tmp/actors-coord.log" || { echo "Two-actor barrier setup failed"; exit 1; }
PGAPPNAME=idem-actor-a psql -X -v ON_ERROR_STOP=1 -Atc "
 BEGIN;
 SELECT outcome FROM idempotency_contract.claim_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','two_actor','shared','{\"actor\":\"A\"}'::jsonb,'aaaaaaaa-0000-4000-8000-000000000011');
 SELECT pg_advisory_xact_lock_shared(918273646);
 SELECT idempotency_contract.apply_effect('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','two_actor','shared','aaaaaaaa-0000-4000-8000-000000000011',1,'effect-A');
 SELECT idempotency_contract.complete_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','two_actor','shared','aaaaaaaa-0000-4000-8000-000000000011',1,'result-A');
 COMMIT;
" >"$tmp/a.log" &
pa=$!
PGAPPNAME=idem-actor-b psql -X -v ON_ERROR_STOP=1 -Atc "
 BEGIN;
 SELECT outcome FROM idempotency_contract.claim_request('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','two_actor','shared','{\"actor\":\"B\"}'::jsonb,'bbbbbbbb-0000-4000-8000-000000000022');
 SELECT pg_advisory_xact_lock_shared(918273646);
 SELECT idempotency_contract.apply_effect('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','two_actor','shared','bbbbbbbb-0000-4000-8000-000000000022',1,'effect-B');
 SELECT idempotency_contract.complete_request('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','two_actor','shared','bbbbbbbb-0000-4000-8000-000000000022',1,'result-B');
 COMMIT;
" >"$tmp/b.log" &
pb=$!
aw=0; bw=0
for _ in $(seq 1 200); do
 aw="$(psql -X -Atc "SELECT count(*) FROM pg_stat_activity WHERE application_name='idem-actor-a' AND wait_event_type='Lock';")"
 bw="$(psql -X -Atc "SELECT count(*) FROM pg_stat_activity WHERE application_name='idem-actor-b' AND wait_event_type='Lock';")"
 [[ "$aw" == 1 && "$bw" == 1 ]] && break; sleep .05
done
[[ "$aw" == 1 && "$bw" == 1 ]] || { echo "Two-actor sessions did not both reach barrier"; exit 1; }
printf "SELECT pg_advisory_unlock(918273646);\\q\n" >&4; exec 4>&-
wait "$pa"; wait "$pb"; wait "$coord2_pid" || true
rows="$(psql -X -Atc "SELECT count(*) FROM idempotency_contract.requests WHERE operation_name='two_actor';")"
effs="$(psql -X -Atc "SELECT count(*) FROM idempotency_contract.effects WHERE operation_name='two_actor';")"
ra="$(psql -X -Atc "SELECT outcome||':'||result_value FROM idempotency_contract.claim_request('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','two_actor','shared','{\"actor\":\"A\"}'::jsonb,'aaaaaaaa-0000-4000-8000-000000000033');")"
rb="$(psql -X -Atc "SELECT outcome||':'||result_value FROM idempotency_contract.claim_request('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','two_actor','shared','{\"actor\":\"B\"}'::jsonb,'bbbbbbbb-0000-4000-8000-000000000044');")"
[[ "$rows" == 2 && "$effs" == 2 && "$ra" == replay:result-A && "$rb" == replay:result-B ]] || { echo "Two-actor isolation/replay assertion failed"; exit 1; }
echo "Two-actor concurrent overlap + separate domain effects + stable independent replay: PASS"
echo "All isolated idempotency contract scenarios passed."
