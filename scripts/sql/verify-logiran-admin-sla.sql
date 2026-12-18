\set ON_ERROR_STOP on

-- Run after verify-logiran-migrations.sql on the disposable PostgreSQL CI service.
-- Create a second submission so the existing identity-review smoke test remains intact.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"service_role"}';
SET LOCAL ROLE service_role;
SELECT public.submit_identity_verification(
  '10000000-0000-0000-0000-000000000002',
  'driver',
  repeat('b', 64),
  '5678',
  '10000000-0000-0000-0000-000000000002/identity/ci-sla.jpg',
  '10000000-0000-0000-0000-000000000002/face/ci-sla.jpg'
) AS sla_submission_id \gset
COMMIT;

-- A non-admin authenticated user cannot read action items or their audit trail.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000002';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated","phone":"+989222222222"}';
SET LOCAL ROLE authenticated;
DO $non_admin_visibility$
BEGIN
  IF (SELECT count(*) FROM public.admin_action_items) <> 0
     OR (SELECT count(*) FROM public.admin_action_item_events) <> 0 THEN
    RAISE EXCEPTION 'NON_ADMIN_CAN_READ_ADMIN_ACTION_ITEMS';
  END IF;
END;
$non_admin_visibility$;
COMMIT;

-- Admin assignment, pause/resume, server-side deadline and completion lifecycle.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"authenticated","phone":"+989444444444"}';
SET LOCAL ROLE authenticated;

SELECT id AS sla_action_item_id
FROM public.admin_action_items
WHERE source_id = current_setting('logiran.test_sla_submission_id')::uuid
\gset

SELECT remaining_seconds AS sla_remaining_before
FROM public.admin_action_item_sla
WHERE id = current_setting('logiran.test_sla_item_id')::uuid
\gset
SELECT set_config('logiran.test_sla_item_id', :'sla_action_item_id', false);
SELECT set_config('logiran.test_sla_submission_id', :'sla_submission_id', false);
SELECT set_config('logiran.test_sla_remaining_before', :'sla_remaining_before', false);

DO $sla_initial_assertions$
DECLARE
  v_queued_at timestamptz;
  v_submitted_at timestamptz;
  v_target integer;
  v_state text;
BEGIN
  SELECT i.queued_at, s.submitted_at, i.sla_target_minutes, i.state
  INTO v_queued_at, v_submitted_at, v_target, v_state
  FROM public.admin_action_items i
  JOIN public.identity_verification_submissions s ON s.id = i.source_id
  WHERE i.id = current_setting('logiran.test_sla_item_id')::uuid;

  IF v_state <> 'open' OR v_target <> 120
     OR abs(extract(epoch FROM (v_queued_at - v_submitted_at))) > 1 THEN
    RAISE EXCEPTION 'SLA_QUEUE_INITIAL_STATE_INVALID';
  END IF;
  IF abs(current_setting('logiran.test_sla_remaining_before')::bigint - 7200) > 2 THEN
    RAISE EXCEPTION 'SLA_INITIAL_DEADLINE_NOT_SERVER_BASED';
  END IF;
END;
$sla_initial_assertions$;

SELECT public.admin_assign_action_item(
  current_setting('logiran.test_sla_item_id')::uuid,
  '10000000-0000-0000-0000-000000000004',
  'CI assignment'
);
-- Repeating the same assignment must not create another event.
SELECT public.admin_assign_action_item(
  current_setting('logiran.test_sla_item_id')::uuid,
  '10000000-0000-0000-0000-000000000004',
  'CI assignment retry'
);

SELECT public.admin_pause_action_item(current_setting('logiran.test_sla_item_id')::uuid, 'منتظر پاسخ کاربر');
-- Same pause request is an idempotent retry.
SELECT public.admin_pause_action_item(current_setting('logiran.test_sla_item_id')::uuid, 'منتظر پاسخ کاربر');
SELECT pg_sleep(2);

SELECT remaining_seconds AS sla_remaining_while_paused
FROM public.admin_action_item_sla
WHERE id = current_setting('logiran.test_sla_item_id')::uuid
\gset
SELECT set_config('logiran.test_sla_remaining_paused', :'sla_remaining_while_paused', false);

DO $sla_pause_assertions$
DECLARE
  v_state text;
  v_pause_total bigint;
BEGIN
  SELECT state, paused_total_seconds INTO v_state, v_pause_total
  FROM public.admin_action_items WHERE id = current_setting('logiran.test_sla_item_id')::uuid;
  IF v_state <> 'paused' OR v_pause_total <> 0 THEN
    RAISE EXCEPTION 'SLA_PAUSE_STATE_INVALID';
  END IF;
  IF abs(current_setting('logiran.test_sla_remaining_before')::bigint - current_setting('logiran.test_sla_remaining_paused')::bigint) > 1 THEN
    RAISE EXCEPTION 'SLA_DEADLINE_MOVED_WHILE_PAUSED';
  END IF;
  IF (SELECT count(*) FROM public.admin_action_item_events
      WHERE action_item_id = current_setting('logiran.test_sla_item_id')::uuid AND event_type = 'paused') <> 1 THEN
    RAISE EXCEPTION 'SLA_PAUSE_RETRY_NOT_IDEMPOTENT';
  END IF;
END;
$sla_pause_assertions$;

SELECT public.admin_resume_action_item(current_setting('logiran.test_sla_item_id')::uuid, 'پاسخ دریافت شد');
-- Repeating resume must not add another pause interval or event.
SELECT public.admin_resume_action_item(current_setting('logiran.test_sla_item_id')::uuid, 'resume retry');

DO $sla_resume_assertions$
DECLARE
  v_state text;
  v_pause_total bigint;
BEGIN
  SELECT state, paused_total_seconds INTO v_state, v_pause_total
  FROM public.admin_action_items WHERE id = current_setting('logiran.test_sla_item_id')::uuid;
  IF v_state <> 'open' OR v_pause_total < 1 THEN
    RAISE EXCEPTION 'SLA_RESUME_DID_NOT_PRESERVE_PAUSE_DURATION';
  END IF;
  IF (SELECT count(*) FROM public.admin_action_item_events
      WHERE action_item_id = current_setting('logiran.test_sla_item_id')::uuid AND event_type = 'resumed') <> 1 THEN
    RAISE EXCEPTION 'SLA_RESUME_RETRY_NOT_IDEMPOTENT';
  END IF;
  IF (SELECT count(*) FROM public.admin_action_item_events
      WHERE action_item_id = current_setting('logiran.test_sla_item_id')::uuid AND event_type = 'assigned') <> 1 THEN
    RAISE EXCEPTION 'SLA_ASSIGN_RETRY_NOT_IDEMPOTENT';
  END IF;
END;
$sla_resume_assertions$;

-- Completing the underlying identity decision closes the action item atomically.
SELECT public.review_identity_verification(current_setting('logiran.test_sla_submission_id')::uuid, 'verified', 'CI SLA review');

DO $sla_completion_assertions$
BEGIN
  IF (SELECT state FROM public.admin_action_items
      WHERE id = current_setting('logiran.test_sla_item_id')::uuid) <> 'completed' THEN
    RAISE EXCEPTION 'SLA_ITEM_NOT_COMPLETED_WITH_IDENTITY_REVIEW';
  END IF;
  IF (SELECT count(*) FROM public.admin_action_item_events
      WHERE action_item_id = current_setting('logiran.test_sla_item_id')::uuid AND event_type = 'completed') <> 1 THEN
    RAISE EXCEPTION 'SLA_COMPLETION_EVENT_MISSING_OR_DUPLICATED';
  END IF;
  IF pg_catalog.has_table_privilege('authenticated', 'public.admin_action_item_events', 'UPDATE')
     OR pg_catalog.has_table_privilege('authenticated', 'public.admin_action_item_events', 'DELETE')
     OR pg_catalog.has_function_privilege('anon', 'public.admin_pause_action_item(uuid,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'SLA_AUDIT_OR_RPC_PRIVILEGE_EXPOSED';
  END IF;
END;
$sla_completion_assertions$;
COMMIT;

\echo 'LOGIRAN_SERVER_AUTHORITATIVE_SLA_SMOKE_TEST_PASSED'
