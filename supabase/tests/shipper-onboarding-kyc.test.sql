-- Shipper onboarding/KYC v2 contract tests. Disposable PostgreSQL only.
INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('00000000-0000-0000-0000-000000000601','{"full_name":"KYC test shipper"}'::jsonb,'{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000602','{"full_name":"KYC test support"}'::jsonb,'{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000603','{"full_name":"KYC test identity reviewer"}'::jsonb,'{"role":"driver"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO private.admin_memberships(user_id,staff_role,is_active)
VALUES ('00000000-0000-0000-0000-000000000602','support',true)
ON CONFLICT (user_id) DO UPDATE SET staff_role='support',is_active=true;
INSERT INTO private.root_authorities(user_id,is_active,reason)
VALUES ('00000000-0000-0000-0000-000000000603',true,'KYC integration test root authority')
ON CONFLICT (user_id) DO UPDATE SET is_active=true;

DO $$
DECLARE
  v_submission uuid;
  v_request uuid;
  v_result jsonb;
  v_fingerprint text := repeat('a',64);
  v_path_prefix text;
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.shipper_identity_submissions'::regclass)
    OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.shipper_identity_evidence'::regclass)
    OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.shipper_role_requests'::regclass) THEN
    RAISE EXCEPTION 'KYC and role request tables must have RLS enabled';
  END IF;

  IF has_table_privilege('authenticated','public.shipper_identity_submissions','SELECT')
    OR has_table_privilege('authenticated','public.shipper_identity_evidence','SELECT')
    OR has_table_privilege('authenticated','public.shipper_identity_events','SELECT')
    OR has_table_privilege('authenticated','public.shipper_role_requests','SELECT')
    OR has_table_privilege('authenticated','public.shipper_role_request_events','SELECT')
    OR has_table_privilege('authenticated','public.shipper_identity_submissions','INSERT')
    OR has_table_privilege('authenticated','public.shipper_identity_submissions','UPDATE')
    OR has_table_privilege('authenticated','public.shipper_role_requests','INSERT')
    OR has_table_privilege('authenticated','public.shipper_identity_events','DELETE') THEN
    RAISE EXCEPTION 'Authenticated clients must not directly read or write KYC/role request tables';
  END IF;

  IF NOT has_table_privilege('service_role','public.shipper_identity_submissions','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_identity_evidence','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_identity_events','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_role_requests','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_role_request_events','SELECT') THEN
    RAISE EXCEPTION 'Trusted server role must retain KYC table access';
  END IF;

  IF has_function_privilege('authenticated','public.review_shipper_identity_submission(uuid,uuid,text,text)','EXECUTE')
    OR has_function_privilege('anon','public.decide_shipper_role_request(uuid,uuid,text,text)','EXECUTE')
    OR has_function_privilege('authenticated','public.shipper_identity_admin_has_permission(uuid,text)','EXECUTE')
    OR has_function_privilege('anon','public.enforce_shipper_onboarding_rate_limit(uuid,text,integer)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.review_shipper_identity_submission(uuid,uuid,text,text)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.shipper_identity_admin_has_permission(uuid,text)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.enforce_shipper_onboarding_rate_limit(uuid,text,integer)','EXECUTE') THEN
    RAISE EXCEPTION 'KYC RPC execution grants are too broad or missing';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public'
      AND table_name IN ('shipper_identity_submissions','shipper_identity_evidence')
      AND column_name IN ('national_id','national_id_raw','national_id_number')
  ) THEN
    RAISE EXCEPTION 'Raw national ID must never be stored';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets
    WHERE id='shipper-identity-evidence' AND public=false
      AND 'video/mp4' = ANY(allowed_mime_types)
      AND 'image/jpeg' = ANY(allowed_mime_types)
  ) THEN
    RAISE EXCEPTION 'Private evidence bucket or required MIME types missing';
  END IF;

  PERFORM private.enforce_shipper_onboarding_rate_limit(
    '00000000-0000-0000-0000-000000000602','status',1
  );
  BEGIN
    PERFORM private.enforce_shipper_onboarding_rate_limit(
      '00000000-0000-0000-0000-000000000602','status',1
    );
    RAISE EXCEPTION 'Onboarding rate limit was not enforced';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'SHIPPER_ONBOARDING_RATE_LIMITED' THEN RAISE; END IF;
  END;

  v_submission := public.create_shipper_identity_submission(
    '00000000-0000-0000-0000-000000000601','kyc-test-create-601'
  );
  IF v_submission IS NULL THEN RAISE EXCEPTION 'Draft submission was not created'; END IF;

  v_request := public.request_shipper_role(
    '00000000-0000-0000-0000-000000000601','kyc-test-role-601'
  );

  BEGIN
    PERFORM public.decide_shipper_role_request(
      '00000000-0000-0000-0000-000000000603',v_request,'approved',NULL
    );
    RAISE EXCEPTION 'Role approval without verified KYC was accepted';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.review_shipper_identity_submission(
      '00000000-0000-0000-0000-000000000602',v_submission,'verified',NULL
    );
    RAISE EXCEPTION 'Support staff reviewed identity without identity permission';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'IDENTITY_REVIEW_PERMISSION_REQUIRED' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.submit_shipper_identity_submission(
      '00000000-0000-0000-0000-000000000601',v_submission,v_fingerprint,'1234'
    );
    RAISE EXCEPTION 'Submission without three evidence objects was accepted';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' THEN RAISE; END IF;
  END;

  v_path_prefix := '00000000-0000-0000-0000-000000000601/'||v_submission::text||'/';
  INSERT INTO storage.objects(bucket_id,name) VALUES
    ('shipper-identity-evidence',v_path_prefix||'national_id_front.jpg'),
    ('shipper-identity-evidence',v_path_prefix||'national_id_back.jpg'),
    ('shipper-identity-evidence',v_path_prefix||'face_video.mp4');

  INSERT INTO public.shipper_identity_evidence(
    submission_id,user_id,evidence_kind,object_path,content_type,size_bytes
  ) VALUES
    (v_submission,'00000000-0000-0000-0000-000000000601','national_id_front',v_path_prefix||'national_id_front.jpg','image/jpeg',1000),
    (v_submission,'00000000-0000-0000-0000-000000000601','national_id_back',v_path_prefix||'national_id_back.jpg','image/jpeg',1000),
    (v_submission,'00000000-0000-0000-0000-000000000601','face_video',v_path_prefix||'face_video.mp4','video/mp4',10000);

  v_result := public.submit_shipper_identity_submission(
    '00000000-0000-0000-0000-000000000601',v_submission,v_fingerprint,'1234'
  );
  IF v_result->>'ok' <> 'true' THEN RAISE EXCEPTION 'Complete KYC submission failed'; END IF;

  v_result := public.review_shipper_identity_submission(
    '00000000-0000-0000-0000-000000000603',v_submission,'verified','manual review passed'
  );
  IF v_result->>'status' <> 'verified' THEN RAISE EXCEPTION 'Identity review did not verify submission'; END IF;

  v_result := public.decide_shipper_role_request(
    '00000000-0000-0000-0000-000000000603',v_request,'approved','KYC verified'
  );
  IF v_result->>'status' <> 'approved'
    OR NOT private.has_active_user_role('00000000-0000-0000-0000-000000000601','shipper') THEN
    RAISE EXCEPTION 'Approved shipper role was not activated atomically';
  END IF;

  IF (SELECT count(*) FROM public.shipper_identity_events WHERE submission_id=v_submission) <> 3
    OR (SELECT count(*) FROM public.shipper_role_request_events WHERE request_id=v_request) <> 2 THEN
    RAISE EXCEPTION 'KYC or role request audit history is incomplete';
  END IF;

  BEGIN
    UPDATE public.shipper_identity_events SET reason_code='tampered' WHERE submission_id=v_submission;
    RAISE EXCEPTION 'KYC audit history accepted mutation';
  EXCEPTION WHEN SQLSTATE '55000' THEN NULL;
  END;

  IF position('shipper_identity_submissions' IN pg_get_functiondef('public.create_cargo_ad(uuid,text,text,jsonb)'::regprocedure)) = 0
    OR position('shipper_identity_submissions' IN pg_get_functiondef('private.enforce_shipper_identity_v2_for_cargo_ad()'::regprocedure)) = 0 THEN
    RAISE EXCEPTION 'Cargo ad publish gate does not enforce KYC v2';
  END IF;
END;
$$;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000601',false);
DO $
BEGIN
  BEGIN
    PERFORM 1 FROM public.shipper_identity_submissions;
    RAISE EXCEPTION 'Authenticated owner directly read KYC submissions';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    PERFORM 1 FROM public.shipper_identity_evidence;
    RAISE EXCEPTION 'Authenticated owner directly read KYC evidence metadata';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    PERFORM 1 FROM public.shipper_identity_events;
    RAISE EXCEPTION 'Authenticated owner directly read KYC audit events';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    PERFORM 1 FROM public.shipper_role_requests;
    RAISE EXCEPTION 'Authenticated owner directly read role requests';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    PERFORM 1 FROM public.shipper_role_request_events;
    RAISE EXCEPTION 'Authenticated owner directly read role request audit events';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.shipper_role_requests(user_id,idempotency_key)
    VALUES ('00000000-0000-0000-0000-000000000601','client-direct-write');
    RAISE EXCEPTION 'Authenticated client directly created a role request';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$;
RESET ROLE;

-- Deleting an onboarding record does not delete its append-only event history.
DELETE FROM public.shipper_identity_submissions
WHERE id IN (SELECT submission_id FROM public.shipper_identity_events WHERE event_type='draft_created');
DELETE FROM public.shipper_role_requests
WHERE id IN (SELECT request_id FROM public.shipper_role_request_events WHERE event_type='requested');
DO $audit$
BEGIN
  IF (SELECT count(*) FROM public.shipper_identity_events WHERE submission_id IS NULL) <> 3
    OR (SELECT count(*) FROM public.shipper_role_request_events WHERE request_id IS NULL) <> 2 THEN
    RAISE EXCEPTION 'Onboarding deletion did not preserve append-only audit events';
  END IF;
END;
$audit$;
