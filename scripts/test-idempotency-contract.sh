#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

echo "Setting up isolated idempotency contract fixture on disposable PostgreSQL"
psql -X -v ON_ERROR_STOP=1 -f supabase/tests/idempotency-contract.test.sql

echo "IDEM-01: overlapping requests; second caller must observe active processing"
owner_log="$(mktemp)"
second_log="$(mktemp)"
cleanup() { rm -f "$owner_log" "$second_log"; }
trap cleanup EXIT

psql -X -v ON_ERROR_STOP=1 -Atc "
  BEGIN;
  SELECT idempotency_contract.claim_request(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'idem01', 'overlap-key', 'same-payload'
  );
  SELECT pg_sleep(2);
  COMMIT;
" >"$owner_log" &
owner_pid=$!

sleep 0.25
psql -X -v ON_ERROR_STOP=1 -Atc "
  SELECT idempotency_contract.claim_request(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'idem01', 'overlap-key', 'same-payload'
  );
" >"$second_log"

wait "$owner_pid"
if ! grep -qx "processing" "$second_log"; then
  echo "IDEM-01 failed: overlapping second caller did not observe processing"
  cat "$second_log"
  exit 1
fi

echo "IDEM-01 active processing overlap: PASS"
psql -X -v ON_ERROR_STOP=1 -Atc "
  SELECT idempotency_contract.complete_request(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'idem01', 'overlap-key',
    (SELECT lease_token FROM idempotency_contract.requests
     WHERE actor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
       AND operation_name = 'idem01' AND idempotency_key = 'overlap-key'),
    'single-effect'
  );
" | grep -qx "t"

replay="$(psql -X -v ON_ERROR_STOP=1 -Atc "
  SELECT idempotency_contract.claim_request(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'idem01', 'overlap-key', 'same-payload'
  );
")"
if [[ "$replay" != "replay:single-effect" ]]; then
  echo "IDEM-01 failed: completed retry did not replay the stored result"
  printf '%s\n' "$replay"
  exit 1
fi

effect_count="$(psql -X -v ON_ERROR_STOP=1 -Atc "
  SELECT count(*) FROM idempotency_contract.requests
  WHERE actor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
    AND operation_name = 'idem01' AND idempotency_key = 'overlap-key';
")"
[[ "$effect_count" == "1" ]]
echo "IDEM-01 completed replay + one idempotency record: PASS"
echo "All isolated idempotency contract scenarios passed."
