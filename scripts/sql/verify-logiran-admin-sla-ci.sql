\set ON_ERROR_STOP on
-- Runs only against the disposable PostgreSQL service in GitHub Actions.

BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"service_role"}';
SET LOCAL ROLE service_role;
SELECT public.submit_identity_verification(
  '10000000-0000-0000-0000-000000000002', 'driver', repeat('b', 64), '5678',
  '10000000-0000-0000-0000-000000000002/identity/ci-sla.jpg',
  '10000000-0000-0000-0000-000000000002/face/ci-sla.jpg'
) AS sla_submission_id \gset
COMMIT;

BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000002';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated","phone":"+989222222222"}';
SET LOCAL ROLE authenticated;
SELECT 1 / CASE WHEN
  (SELECT count(*) FROM public.admin_action_items) = 0
  AND (SELECT count(*) FROM public.admin_action_item_events) = 0
THEN 1 ELSE 0 END;
COMMIT;

BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"authenticated","phone":"+989444444444"}';
SET LOCAL ROLE authenticated;
SELECT id AS sla_item_id FROM public.admin_action_items
WHERE source_id = :'sla_submission_id'::uuid \gset
SELECT remaining_seconds AS initial_remaining FROM public.admin_action_item_sla
WHERE id = :'sla_item_id'::uuid \gset
SELECT set_config('logiran.test_sla_item_id', :'sla_item_id', false);
SELECT set_config('logiran.test_sla_submission_id', :'sla_submission_id', false);
SELECT set_config('logiran.test_sla_initial_remaining', :'initial_remaining', false);

SELECT 1 / CASE WHEN
  abs((SELECT extract(epoch FROM (i.queued_at-s.submitted_at))
       FROM public.admin_action_items i
       JOIN public.identity_verification_submissions s ON s.id=i.source_id
       WHERE i.id=:'sla_item_id'::uuid)) < 1
  AND (SELECT sla_target_minutes FROM public.admin_action_items
       WHERE id=:'sla_item_id'::uuid)=120
  AND abs(:'initial_remaining'::bigint-7200)<=2
THEN 1 ELSE 0 END;

SELECT public.admin_assign_action_item(:'sla_item_id'::uuid,
  '10000000-0000-0000-0000-000000000004','CI assignment');
SELECT public.admin_assign_action_item(:'sla_item_id'::uuid,
  '10000000-0000-0000-0000-000000000004','retry');
SELECT public.admin_pause_action_item(:'sla_item_id'::uuid,'منتظر پاسخ کاربر');
SELECT public.admin_pause_action_item(:'sla_item_id'::uuid,'منتظر پاسخ کاربر');
SELECT pg_sleep(2);
SELECT remaining_seconds AS paused_remaining FROM public.admin_action_item_sla
WHERE id=:'sla_item_id'::uuid \gset
SELECT set_config('logiran.test_sla_paused_remaining', :'paused_remaining', false);

SELECT 1 / CASE WHEN
  (SELECT state FROM public.admin_action_items WHERE id=:'sla_item_id'::uuid)='paused'
  AND abs(:'initial_remaining'::bigint-:'paused_remaining'::bigint)<=1
  AND (SELECT count(*) FROM public.admin_action_item_events
       WHERE action_item_id=:'sla_item_id'::uuid AND event_type='paused')=1
THEN 1 ELSE 0 END;

SELECT public.admin_resume_action_item(:'sla_item_id'::uuid,'پاسخ دریافت شد');
SELECT public.admin_resume_action_item(:'sla_item_id'::uuid,'retry');
SELECT 1 / CASE WHEN
  (SELECT state FROM public.admin_action_items WHERE id=:'sla_item_id'::uuid)='open'
  AND (SELECT paused_total_seconds FROM public.admin_action_items
       WHERE id=:'sla_item_id'::uuid)>=1
  AND (SELECT count(*) FROM public.admin_action_item_events
       WHERE action_item_id=:'sla_item_id'::uuid AND event_type='resumed')=1
  AND (SELECT count(*) FROM public.admin_action_item_events
       WHERE action_item_id=:'sla_item_id'::uuid AND event_type='assigned')=1
THEN 1 ELSE 0 END;

SELECT public.review_identity_verification(:'sla_submission_id'::uuid,'verified','CI SLA review');
SELECT 1 / CASE WHEN
  (SELECT state FROM public.admin_action_items WHERE id=:'sla_item_id'::uuid)='completed'
  AND (SELECT count(*) FROM public.admin_action_item_events
       WHERE action_item_id=:'sla_item_id'::uuid AND event_type='completed')=1
  AND NOT pg_catalog.has_table_privilege('authenticated','public.admin_action_item_events','UPDATE')
  AND NOT pg_catalog.has_table_privilege('authenticated','public.admin_action_item_events','DELETE')
  AND NOT pg_catalog.has_function_privilege('anon','public.admin_pause_action_item(uuid,text)','EXECUTE')
THEN 1 ELSE 0 END;
COMMIT;

\echo 'LOGIRAN_SERVER_AUTHORITATIVE_SLA_SMOKE_TEST_PASSED'
