-- Isolated contract fixture only. This schema is created on disposable CI PostgreSQL.
-- It does not alter or represent the current product migrations.
DROP SCHEMA IF EXISTS idempotency_contract CASCADE;
CREATE SCHEMA idempotency_contract;

CREATE TABLE idempotency_contract.requests (
  actor_id uuid NOT NULL,
  operation_name text NOT NULL,
  idempotency_key text NOT NULL,
  payload_hash text NOT NULL,
  state text NOT NULL CHECK (state IN ('processing','completed')),
  lease_until timestamptz NOT NULL,
  lease_token uuid NOT NULL,
  result_value text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  completed_at timestamptz,
  PRIMARY KEY (actor_id, operation_name, idempotency_key),
  CHECK (
    (state = 'processing' AND result_value IS NULL AND completed_at IS NULL)
    OR
    (state = 'completed' AND result_value IS NOT NULL AND completed_at IS NOT NULL)
  )
);

CREATE TABLE idempotency_contract.effects (
  actor_id uuid NOT NULL,
  operation_name text NOT NULL,
  idempotency_key text NOT NULL,
  effect_value text NOT NULL,
  UNIQUE (actor_id, operation_name, idempotency_key)
);

CREATE OR REPLACE FUNCTION idempotency_contract.claim_request(
  p_actor_id uuid,
  p_operation_name text,
  p_idempotency_key text,
  p_payload_hash text,
  p_lease_seconds integer DEFAULT 60
)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_row idempotency_contract.requests%ROWTYPE;
  v_inserted integer;
BEGIN
  INSERT INTO idempotency_contract.requests (
    actor_id, operation_name, idempotency_key, payload_hash,
    state, lease_until, lease_token
  ) VALUES (
    p_actor_id, p_operation_name, p_idempotency_key, p_payload_hash,
    'processing', clock_timestamp() + make_interval(secs => p_lease_seconds), gen_random_uuid()
  )
  ON CONFLICT (actor_id, operation_name, idempotency_key) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;
  IF v_inserted = 1 THEN
    RETURN 'acquired';
  END IF;

  SELECT * INTO STRICT v_row
  FROM idempotency_contract.requests
  WHERE actor_id = p_actor_id
    AND operation_name = p_operation_name
    AND idempotency_key = p_idempotency_key
  FOR UPDATE;

  IF v_row.payload_hash IS DISTINCT FROM p_payload_hash THEN
    RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
  END IF;

  IF v_row.state = 'completed' THEN
    RETURN 'replay:' || v_row.result_value;
  END IF;

  IF v_row.lease_until > clock_timestamp() THEN
    RETURN 'processing';
  END IF;

  UPDATE idempotency_contract.requests
  SET lease_until = clock_timestamp() + make_interval(secs => p_lease_seconds),
      lease_token = gen_random_uuid()
  WHERE actor_id = p_actor_id
    AND operation_name = p_operation_name
    AND idempotency_key = p_idempotency_key;

  RETURN 'reclaimed';
END;
$$;

CREATE OR REPLACE FUNCTION idempotency_contract.complete_request(
  p_actor_id uuid,
  p_operation_name text,
  p_idempotency_key text,
  p_lease_token uuid,
  p_result_value text
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  UPDATE idempotency_contract.requests
  SET state = 'completed',
      result_value = p_result_value,
      completed_at = clock_timestamp()
  WHERE actor_id = p_actor_id
    AND operation_name = p_operation_name
    AND idempotency_key = p_idempotency_key
    AND state = 'processing'
    AND lease_token = p_lease_token
    AND lease_until > clock_timestamp();

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count = 1;
END;
$$;

-- Map the proposed contract's actor_id to actor_user_id in the newer product model.
-- The current main migration is intentionally not modified by this test fixture.
DO $$
DECLARE
  v_actor_a constant uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_actor_b constant uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  v_token_a uuid;
  v_token_b uuid;
  v_result boolean;
  v_state text;
  v_payload_rejected boolean;
BEGIN
  -- IDEM-02: payload mismatch must fail during active processing.
  PERFORM idempotency_contract.claim_request(v_actor_a, 'idem02', 'same-key', 'hash-A');
  v_payload_rejected := false;
  BEGIN
    PERFORM idempotency_contract.claim_request(v_actor_a, 'idem02', 'same-key', 'hash-B');
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    v_payload_rejected := true;
  END;
  IF NOT v_payload_rejected THEN
    RAISE EXCEPTION 'IDEM-02 failed: changed payload was accepted during processing';
  END IF;

  -- IDEM-02: payload mismatch must also fail after completion.
  SELECT lease_token INTO v_token_a
  FROM idempotency_contract.requests
  WHERE actor_id = v_actor_a AND operation_name = 'idem02' AND idempotency_key = 'same-key';
  IF NOT idempotency_contract.complete_request(v_actor_a, 'idem02', 'same-key', v_token_a, 'stable-result') THEN
    RAISE EXCEPTION 'IDEM-02 setup failed: could not complete original request';
  END IF;
  v_payload_rejected := false;
  BEGIN
    PERFORM idempotency_contract.claim_request(v_actor_a, 'idem02', 'same-key', 'hash-B');
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    v_payload_rejected := true;
  END;
  IF NOT v_payload_rejected THEN
    RAISE EXCEPTION 'IDEM-02 failed: changed payload was accepted after completion';
  END IF;

  -- IDEM-03 single transaction: request row and domain effect roll back together.
  BEGIN
    INSERT INTO idempotency_contract.requests (
      actor_id, operation_name, idempotency_key, payload_hash, state, lease_until, lease_token
    ) VALUES (
      v_actor_a, 'idem03_atomic', 'atomic-key', 'hash-A', 'processing',
      clock_timestamp() + interval '1 minute', gen_random_uuid()
    );
    INSERT INTO idempotency_contract.effects VALUES (v_actor_a, 'idem03_atomic', 'atomic-key', 'should-rollback');
    RAISE EXCEPTION 'INJECTED_FAILURE';
  EXCEPTION WHEN raise_exception THEN
    NULL;
  END;
  IF EXISTS (SELECT 1 FROM idempotency_contract.requests WHERE operation_name = 'idem03_atomic')
     OR EXISTS (SELECT 1 FROM idempotency_contract.effects WHERE operation_name = 'idem03_atomic') THEN
    RAISE EXCEPTION 'IDEM-03 failed: single-transaction failure left partial state';
  END IF;

  -- IDEM-03 separate durable claim: a later failing effect cannot create a false completion.
  INSERT INTO idempotency_contract.requests (
    actor_id, operation_name, idempotency_key, payload_hash, state, lease_until, lease_token
  ) VALUES (
    v_actor_a, 'idem03_separate', 'separate-key', 'hash-A', 'processing',
    clock_timestamp() + interval '1 minute', gen_random_uuid()
  );
  BEGIN
    INSERT INTO idempotency_contract.effects VALUES (v_actor_a, 'idem03_separate', 'separate-key', 'should-rollback');
    RAISE EXCEPTION 'INJECTED_FAILURE';
  EXCEPTION WHEN raise_exception THEN
    NULL;
  END;
  SELECT state INTO v_state FROM idempotency_contract.requests
  WHERE actor_id = v_actor_a AND operation_name = 'idem03_separate' AND idempotency_key = 'separate-key';
  IF v_state <> 'processing'
     OR EXISTS (SELECT 1 FROM idempotency_contract.effects WHERE operation_name = 'idem03_separate') THEN
    RAISE EXCEPTION 'IDEM-03 failed: separate failure left an effect or false completion';
  END IF;

  -- IDEM-04: expired owner A is fenced out after owner B reclaims with a new token.
  PERFORM idempotency_contract.claim_request(v_actor_a, 'idem04', 'lease-key', 'hash-A');
  SELECT lease_token INTO v_token_a
  FROM idempotency_contract.requests
  WHERE actor_id = v_actor_a AND operation_name = 'idem04' AND idempotency_key = 'lease-key';
  UPDATE idempotency_contract.requests
  SET lease_until = clock_timestamp() - interval '1 second'
  WHERE actor_id = v_actor_a AND operation_name = 'idem04' AND idempotency_key = 'lease-key';

  IF idempotency_contract.claim_request(v_actor_a, 'idem04', 'lease-key', 'hash-A') <> 'reclaimed' THEN
    RAISE EXCEPTION 'IDEM-04 failed: expired lease was not reclaimed';
  END IF;
  SELECT lease_token INTO v_token_b
  FROM idempotency_contract.requests
  WHERE actor_id = v_actor_a AND operation_name = 'idem04' AND idempotency_key = 'lease-key';
  IF v_token_a = v_token_b THEN
    RAISE EXCEPTION 'IDEM-04 failed: reclaim did not rotate fencing token';
  END IF;

  v_result := idempotency_contract.complete_request(v_actor_a, 'idem04', 'lease-key', v_token_a, 'stale-result');
  IF v_result THEN
    RAISE EXCEPTION 'IDEM-04 failed: stale owner A completed after takeover';
  END IF;
  IF NOT idempotency_contract.complete_request(v_actor_a, 'idem04', 'lease-key', v_token_b, 'owner-B-result') THEN
    RAISE EXCEPTION 'IDEM-04 failed: current owner B could not complete';
  END IF;
  IF (SELECT result_value FROM idempotency_contract.requests
      WHERE actor_id = v_actor_a AND operation_name = 'idem04' AND idempotency_key = 'lease-key')
      <> 'owner-B-result' THEN
    RAISE EXCEPTION 'IDEM-04 failed: stale result replaced current result';
  END IF;

  -- Two actors may independently use the same operation/key; actor A replay stays stable.
  PERFORM idempotency_contract.claim_request(v_actor_a, 'two_actor', 'shared-key', 'hash-A');
  SELECT lease_token INTO v_token_a FROM idempotency_contract.requests
  WHERE actor_id = v_actor_a AND operation_name = 'two_actor' AND idempotency_key = 'shared-key';
  IF NOT idempotency_contract.complete_request(v_actor_a, 'two_actor', 'shared-key', v_token_a, 'actor-A-result') THEN
    RAISE EXCEPTION 'Two-actor setup failed for actor A';
  END IF;

  PERFORM idempotency_contract.claim_request(v_actor_b, 'two_actor', 'shared-key', 'hash-B');
  SELECT lease_token INTO v_token_b FROM idempotency_contract.requests
  WHERE actor_id = v_actor_b AND operation_name = 'two_actor' AND idempotency_key = 'shared-key';
  IF NOT idempotency_contract.complete_request(v_actor_b, 'two_actor', 'shared-key', v_token_b, 'actor-B-result') THEN
    RAISE EXCEPTION 'Two-actor setup failed for actor B';
  END IF;

  IF idempotency_contract.claim_request(v_actor_a, 'two_actor', 'shared-key', 'hash-A') <> 'replay:actor-A-result' THEN
    RAISE EXCEPTION 'Two-actor failed: actor A replay changed after actor B operation';
  END IF;
  IF idempotency_contract.claim_request(v_actor_b, 'two_actor', 'shared-key', 'hash-B') <> 'replay:actor-B-result' THEN
    RAISE EXCEPTION 'Two-actor failed: actor B result was not isolated';
  END IF;
END;
$$;

SELECT 'IDEM-02 payload mismatch (processing + completed): PASS' AS result;
SELECT 'IDEM-03 rollback atomicity + no false completion: PASS' AS result;
SELECT 'IDEM-04 lease reclaim + stale-owner fencing: PASS' AS result;
SELECT 'Two-actor isolation + actor-A replay stability: PASS' AS result;
