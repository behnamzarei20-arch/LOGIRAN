BEGIN;

INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('10000000-0000-4000-8000-000000000301', '{"role":"driver"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('10000000-0000-4000-8000-000000000302', '{"role":"driver"}'::jsonb, '{"role":"driver"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

UPDATE public.profiles
SET status = 'active'
WHERE id IN (
  '10000000-0000-4000-8000-000000000301',
  '10000000-0000-4000-8000-000000000302'
);

INSERT INTO public.driver_profiles (user_id)
VALUES
  ('10000000-0000-4000-8000-000000000301'),
  ('10000000-0000-4000-8000-000000000302')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO private.admin_memberships (user_id, staff_role, is_active)
VALUES ('10000000-0000-4000-8000-000000000302', 'identity', true)
ON CONFLICT (user_id) DO UPDATE
SET staff_role = EXCLUDED.staff_role, is_active = true;

-- Submit through the service-role-only RPC. The caller supplies no raw national ID.
SET LOCAL ROLE service_role;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SELECT set_config('request.jwt.claim.sub', '', true);
SELECT set_config(
  'test.identity_submission_id',
  public.submit_identity_verification(
    '10000000-0000-4000-8000-000000000301',
    'driver',
    repeat('a', 64),
    '5946',
    '10000000-0000-4000-8000-000000000301/identity/document.jpg',
    '10000000-0000-4000-8000-000000000301/face/face.jpg'
  )::text,
  true
);
DO $$
BEGIN
  BEGIN
    PERFORM public.submit_identity_verification(
      '10000000-0000-4000-8000-000000000301',
      'driver',
      repeat('b', 64),
      '5946',
      '10000000-0000-4000-8000-000000000301/identity/duplicate.jpg',
      '10000000-0000-4000-8000-000000000301/face/duplicate.jpg'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_IDENTITY_SUBMISSION_ALREADY_PENDING';
  EXCEPTION WHEN unique_violation THEN
    IF SQLERRM <> 'IDENTITY_SUBMISSION_ALREADY_PENDING' THEN RAISE; END IF;
  END;
END;
$$;
RESET ROLE;

-- A normal driver is not an identity reviewer and cannot call the review RPC.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated"}', true);
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000301', true);
DO $$
BEGIN
  IF public.identity_verification_admin_authorized() THEN
    RAISE EXCEPTION 'DRIVER_WRONGLY_AUTHORIZED_AS_IDENTITY_REVIEWER';
  END IF;
  BEGIN
    PERFORM public.review_identity_verification(
      current_setting('test.identity_submission_id')::uuid,
      'verified',
      'should not be accepted'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_ADMIN_REQUIRED';
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM <> 'ADMIN_REQUIRED' THEN RAISE; END IF;
  END;
END;
$$;
RESET ROLE;

-- Identity staff can review; the audit trigger records the reviewer as actor.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated"}', true);
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000302', true);
DO $$
BEGIN
  IF NOT public.identity_verification_admin_authorized() THEN
    RAISE EXCEPTION 'IDENTITY_STAFF_NOT_AUTHORIZED';
  END IF;
  PERFORM public.review_identity_verification(
    current_setting('test.identity_submission_id')::uuid,
    'needs_correction',
    'Internal reviewer-only note.'
  );
END;
$$;
RESET ROLE;

DO $$
DECLARE
  v_submission_id uuid := current_setting('test.identity_submission_id')::uuid;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.identity_verification_submissions
    WHERE id = v_submission_id
      AND status = 'needs_correction'
      AND reviewer_note = 'Internal reviewer-only note.'
      AND reviewed_by = '10000000-0000-4000-8000-000000000302'
  ) THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_RESULT_NOT_PERSISTED';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.identity_verification_events
    WHERE submission_id = v_submission_id
      AND status_from = 'pending'
      AND status_to = 'needs_correction'
      AND actor_id = '10000000-0000-4000-8000-000000000302'
  ) THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_AUDIT_EVENT_MISSING';
  END IF;

  IF (
    SELECT verification_note FROM public.driver_profiles
    WHERE user_id = '10000000-0000-4000-8000-000000000301'
  ) <> 'مدارک ارسالی نیازمند اصلاح هستند.' THEN
    RAISE EXCEPTION 'INTERNAL_REVIEWER_NOTE_LEAKED_TO_PROFILE';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.identity_verification_events
    WHERE submission_id = v_submission_id
      AND status_from IS NULL
      AND status_to = 'pending'
      AND actor_id = '10000000-0000-4000-8000-000000000301'
  ) THEN
    RAISE EXCEPTION 'IDENTITY_SUBMISSION_AUDIT_ACTOR_MISSING';
  END IF;
END;
$$;

-- File access is recorded server-side and the audit event cannot be rewritten.
SET LOCAL ROLE service_role;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SELECT set_config('request.jwt.claim.sub', '', true);
INSERT INTO public.identity_verification_access_events (
  submission_id, actor_id, file_kind, request_id
)
VALUES (
  current_setting('test.identity_submission_id')::uuid,
  '10000000-0000-4000-8000-000000000302',
  'identity_document',
  'sec-02a-test-request'
);
RESET ROLE;

DO $$
DECLARE
  v_submission_id uuid := current_setting('test.identity_submission_id')::uuid;
BEGIN
  BEGIN
    UPDATE public.identity_verification_events
    SET status_to = 'verified'
    WHERE submission_id = v_submission_id;
    RAISE EXCEPTION 'TEST_EXPECTED_IDENTITY_EVENT_IMMUTABLE';
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM <> 'IDENTITY_AUDIT_EVENT_IMMUTABLE' THEN RAISE; END IF;
  END;

  BEGIN
    DELETE FROM public.identity_verification_access_events
    WHERE submission_id = v_submission_id;
    RAISE EXCEPTION 'TEST_EXPECTED_IDENTITY_ACCESS_EVENT_IMMUTABLE';
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM <> 'IDENTITY_AUDIT_EVENT_IMMUTABLE' THEN RAISE; END IF;
  END;
END;
$$;

-- Rate limits are atomic and enforced by a service-role-only RPC.
SET LOCAL ROLE service_role;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SELECT set_config('request.jwt.claim.sub', '', true);
DO $$
DECLARE
  v_first boolean;
  v_second boolean;
  v_third boolean;
BEGIN
  v_first := public.consume_identity_verification_rate_limit(
    '10000000-0000-4000-8000-000000000301', 'status', 2, 60
  );
  v_second := public.consume_identity_verification_rate_limit(
    '10000000-0000-4000-8000-000000000301', 'status', 2, 60
  );
  v_third := public.consume_identity_verification_rate_limit(
    '10000000-0000-4000-8000-000000000301', 'status', 2, 60
  );
  IF NOT v_first OR NOT v_second OR v_third THEN
    RAISE EXCEPTION 'IDENTITY_RATE_LIMIT_CONTRACT_FAILED';
  END IF;
END;
$$;
RESET ROLE;

DO $$
DECLARE
  v_bucket record;
BEGIN
  IF has_table_privilege('authenticated', 'public.identity_verification_submissions', 'SELECT')
     OR has_table_privilege('authenticated', 'public.identity_verification_submissions', 'INSERT')
     OR has_table_privilege('authenticated', 'public.identity_verification_submissions', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.identity_verification_submissions', 'DELETE') THEN
    RAISE EXCEPTION 'IDENTITY_SUBMISSIONS_DIRECT_CLIENT_ACCESS_GRANTED';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.identity_verification_events', 'SELECT')
     OR has_table_privilege('authenticated', 'public.identity_verification_events', 'INSERT')
     OR has_table_privilege('authenticated', 'public.identity_verification_events', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.identity_verification_events', 'DELETE') THEN
    RAISE EXCEPTION 'IDENTITY_EVENTS_CLIENT_ACL_INVALID';
  END IF;

  IF has_table_privilege('authenticated', 'public.identity_verification_access_events', 'SELECT')
     OR has_table_privilege('authenticated', 'public.identity_verification_access_events', 'INSERT') THEN
    RAISE EXCEPTION 'IDENTITY_ACCESS_EVENTS_CLIENT_ACCESS_GRANTED';
  END IF;

  IF has_table_privilege('authenticated', 'private.identity_verification_rate_limits', 'SELECT')
     OR has_table_privilege('authenticated', 'private.identity_verification_rate_limits', 'INSERT') THEN
    RAISE EXCEPTION 'IDENTITY_RATE_LIMIT_TABLE_CLIENT_ACCESS_GRANTED';
  END IF;

  IF has_function_privilege('authenticated', 'public.submit_identity_verification(uuid,text,text,text,text,text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.submit_identity_verification(uuid,text,text,text,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'IDENTITY_SUBMIT_RPC_ACL_INVALID';
  END IF;

  IF NOT has_function_privilege('authenticated', 'public.review_identity_verification(uuid,text,text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.review_identity_verification(uuid,text,text)', 'EXECUTE')
     OR has_function_privilege('service_role', 'public.review_identity_verification(uuid,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_RPC_ACL_INVALID';
  END IF;

  IF has_function_privilege('authenticated', 'public.logiran_identity_hmac_secret()', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.logiran_identity_hmac_secret()', 'EXECUTE') THEN
    RAISE EXCEPTION 'IDENTITY_HMAC_RPC_ACL_INVALID';
  END IF;

  IF has_function_privilege('authenticated', 'public.consume_identity_verification_rate_limit(uuid,text,integer,integer)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.consume_identity_verification_rate_limit(uuid,text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'IDENTITY_RATE_LIMIT_RPC_ACL_INVALID';
  END IF;

  SELECT public, file_size_limit, allowed_mime_types
  INTO v_bucket
  FROM storage.buckets
  WHERE id = 'identity-documents';
  IF NOT FOUND OR v_bucket.public OR v_bucket.file_size_limit <> 8388608
     OR NOT ('application/pdf' = ANY(v_bucket.allowed_mime_types))
     OR NOT ('image/jpeg' = ANY(v_bucket.allowed_mime_types)) THEN
    RAISE EXCEPTION 'IDENTITY_BUCKET_CONFIGURATION_INVALID';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname IN ('identity_docs_upload_own_folder', 'identity_docs_read_owner_or_admin')
  ) THEN
    RAISE EXCEPTION 'IDENTITY_STORAGE_CLIENT_POLICIES_STILL_PRESENT';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'identity_verification_submissions'
      AND column_name IN ('national_id', 'national_id_number', 'national_id_raw')
  ) THEN
    RAISE EXCEPTION 'RAW_NATIONAL_ID_COLUMN_PRESENT';
  END IF;
END;
$$;

-- Direct event reads are identity-staff/root only, never available to the owner.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated"}', true);
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000301', true);
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.identity_verification_events
    WHERE user_id = '10000000-0000-4000-8000-000000000301'
  ) THEN
    RAISE EXCEPTION 'DRIVER_CAN_READ_INTERNAL_IDENTITY_EVENTS';
  END IF;
END;
$$;
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated"}', true);
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000302', true);
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.identity_verification_events
    WHERE user_id = '10000000-0000-4000-8000-000000000301'
  ) THEN
    RAISE EXCEPTION 'IDENTITY_REVIEWER_CANNOT_READ_AUDIT_EVENTS';
  END IF;
END;
$$;
RESET ROLE;

ROLLBACK;
