-- LOGIRAN shipper onboarding and identity verification v2.
-- Additive only. Historical identity verification schema remains unchanged.
-- Source-controlled migration: never apply to Supabase Production without explicit approval.

CREATE TABLE public.shipper_identity_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','pending','needs_correction','verified','rejected')),
  create_idempotency_key text NOT NULL UNIQUE
    CHECK (length(create_idempotency_key) BETWEEN 1 AND 180),
  national_id_fingerprint char(64)
    CHECK (national_id_fingerprint IS NULL OR national_id_fingerprint ~ '^[0-9a-f]{64}$'),
  national_id_last4 char(4)
    CHECK (national_id_last4 IS NULL OR national_id_last4 ~ '^[0-9]{4}$'),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_note text CHECK (reviewer_note IS NULL OR length(reviewer_note) <= 2000),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (
    (status IN ('draft','pending') AND reviewed_at IS NULL AND reviewed_by IS NULL)
    OR (status IN ('needs_correction','verified','rejected') AND reviewed_at IS NOT NULL)
  ),
  CHECK (
    (status = 'draft' AND submitted_at IS NULL)
    OR (status <> 'draft' AND submitted_at IS NOT NULL)
  ),
  CHECK (
    (national_id_fingerprint IS NULL AND national_id_last4 IS NULL)
    OR (national_id_fingerprint IS NOT NULL AND national_id_last4 IS NOT NULL)
  )
);

CREATE UNIQUE INDEX shipper_identity_one_open_submission_per_user
  ON public.shipper_identity_submissions(user_id)
  WHERE status IN ('draft','pending','needs_correction');
CREATE UNIQUE INDEX shipper_identity_fingerprint_active_unique
  ON public.shipper_identity_submissions(national_id_fingerprint)
  WHERE national_id_fingerprint IS NOT NULL AND status IN ('pending','verified');
CREATE INDEX shipper_identity_review_queue_idx
  ON public.shipper_identity_submissions(submitted_at, id)
  WHERE status = 'pending';
CREATE INDEX shipper_identity_user_history_idx
  ON public.shipper_identity_submissions(user_id, created_at DESC);

CREATE TABLE public.shipper_identity_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.shipper_identity_submissions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  evidence_kind text NOT NULL
    CHECK (evidence_kind IN ('national_id_front','national_id_back','face_video')),
  object_path text NOT NULL UNIQUE CHECK (length(object_path) BETWEEN 20 AND 512),
  content_type text NOT NULL
    CHECK (content_type IN ('image/jpeg','image/png','image/webp','video/mp4','video/webm')),
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 104857600),
  uploaded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (submission_id, evidence_kind),
  UNIQUE (submission_id, id)
);
CREATE INDEX shipper_identity_evidence_user_idx
  ON public.shipper_identity_evidence(user_id, submission_id);

CREATE TABLE public.shipper_identity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES public.shipper_identity_submissions(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type text NOT NULL
    CHECK (event_type IN ('draft_created','submitted','needs_correction','verified','rejected')),
  status_from text,
  status_to text NOT NULL
    CHECK (status_to IN ('draft','pending','needs_correction','verified','rejected')),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reason_code text CHECK (reason_code IS NULL OR length(reason_code) BETWEEN 1 AND 80),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX shipper_identity_events_submission_time_idx
  ON public.shipper_identity_events(submission_id, occurred_at DESC);
CREATE INDEX shipper_identity_events_user_time_idx
  ON public.shipper_identity_events(user_id, occurred_at DESC);

CREATE TABLE public.shipper_role_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','cancelled')),
  idempotency_key text NOT NULL UNIQUE
    CHECK (length(idempotency_key) BETWEEN 1 AND 180),
  requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  decided_at timestamptz,
  decided_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  decision_note text CHECK (decision_note IS NULL OR length(decision_note) <= 2000),
  CHECK (
    (status IN ('pending','cancelled') AND decided_at IS NULL AND decided_by IS NULL)
    OR (status IN ('approved','rejected') AND decided_at IS NOT NULL)
  )
);
CREATE UNIQUE INDEX shipper_role_one_pending_request_per_user
  ON public.shipper_role_requests(user_id) WHERE status = 'pending';
CREATE INDEX shipper_role_request_queue_idx
  ON public.shipper_role_requests(requested_at, id) WHERE status = 'pending';
CREATE INDEX shipper_role_request_user_history_idx
  ON public.shipper_role_requests(user_id, requested_at DESC);

CREATE TABLE public.shipper_role_request_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES public.shipper_role_requests(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN ('requested','approved','rejected','cancelled')),
  status_from text,
  status_to text NOT NULL CHECK (status_to IN ('pending','approved','rejected','cancelled')),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reason_code text CHECK (reason_code IS NULL OR length(reason_code) BETWEEN 1 AND 80),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX shipper_role_request_events_request_time_idx
  ON public.shipper_role_request_events(request_id, occurred_at DESC);

-- Browser users can read only their own onboarding state. All writes and all
-- reviewer access go through the authenticated Edge Function + service_role RPCs.
ALTER TABLE public.shipper_identity_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipper_identity_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipper_identity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipper_role_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipper_role_request_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.shipper_identity_submissions,
  public.shipper_identity_evidence, public.shipper_identity_events,
  public.shipper_role_requests, public.shipper_role_request_events
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.shipper_identity_submissions,
  public.shipper_identity_evidence, public.shipper_identity_events,
  public.shipper_role_requests, public.shipper_role_request_events TO authenticated;
GRANT ALL ON TABLE public.shipper_identity_submissions,
  public.shipper_identity_evidence, public.shipper_identity_events,
  public.shipper_role_requests, public.shipper_role_request_events TO service_role;

CREATE POLICY shipper_identity_submission_select_own
  ON public.shipper_identity_submissions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY shipper_identity_evidence_select_own
  ON public.shipper_identity_evidence FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY shipper_identity_events_select_own
  ON public.shipper_identity_events FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY shipper_role_requests_select_own
  ON public.shipper_role_requests FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY shipper_role_request_events_select_own
  ON public.shipper_role_request_events FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE TRIGGER shipper_identity_events_append_only
  BEFORE UPDATE OR DELETE ON public.shipper_identity_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();
CREATE TRIGGER shipper_role_request_events_append_only
  BEFORE UPDATE OR DELETE ON public.shipper_role_request_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();

CREATE TRIGGER shipper_identity_submissions_updated_at
  BEFORE UPDATE ON public.shipper_identity_submissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Private evidence bucket. Admin downloads are signed by the trusted Edge Function;
-- no direct admin Storage policy is introduced.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'shipper-identity-evidence',
  'shipper-identity-evidence',
  false,
  104857600,
  ARRAY['image/jpeg','image/png','image/webp','video/mp4','video/webm']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 104857600,
  allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','video/mp4','video/webm'];

CREATE POLICY shipper_identity_evidence_upload_own_draft
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ (
      '^' || auth.uid()::text ||
      '/[0-9a-f-]{36}/(national_id_front[.](jpg|jpeg|png|webp)|national_id_back[.](jpg|jpeg|png|webp)|face_video[.](mp4|webm))$'
    )
    AND EXISTS (
      SELECT 1
      FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE POLICY shipper_identity_evidence_update_own_draft
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ (
      '^' || auth.uid()::text ||
      '/[0-9a-f-]{36}/(national_id_front[.](jpg|jpeg|png|webp)|national_id_back[.](jpg|jpeg|png|webp)|face_video[.](mp4|webm))$'
    )
    AND EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  )
  WITH CHECK (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ (
      '^' || auth.uid()::text ||
      '/[0-9a-f-]{36}/(national_id_front[.](jpg|jpeg|png|webp)|national_id_back[.](jpg|jpeg|png|webp)|face_video[.](mp4|webm))$'
    )
    AND EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE POLICY shipper_identity_evidence_read_own
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY shipper_identity_evidence_delete_own_draft
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1
      FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE OR REPLACE FUNCTION private.shipper_identity_admin_has_permission(
  p_user_id uuid,
  p_permission text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT p_user_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM private.root_authorities AS root
      WHERE root.user_id = p_user_id AND root.is_active = true
    )
    OR EXISTS (
      SELECT 1 FROM private.admin_memberships AS membership
      WHERE membership.user_id = p_user_id
        AND membership.is_active = true
        AND membership.staff_role = 'identity'
        AND p_permission IN ('identity.read','identity.review')
    )
  );
$function$;
REVOKE ALL ON FUNCTION private.shipper_identity_admin_has_permission(uuid,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.shipper_identity_admin_has_permission(uuid,text)
  TO service_role;

CREATE OR REPLACE FUNCTION public.create_shipper_identity_submission(
  p_actor_user_id uuid,
  p_idempotency_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 180 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_REQUEST_INVALID' USING ERRCODE = 'P0001';
  END IF;
  PERFORM 1 FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.create_idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF v_submission.user_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;
    RETURN v_submission.id;
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.user_id = p_actor_user_id
    AND submission.status IN ('draft','pending','needs_correction')
  ORDER BY submission.created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF FOUND THEN RETURN v_submission.id; END IF;

  INSERT INTO public.shipper_identity_submissions(user_id,create_idempotency_key)
  VALUES (p_actor_user_id,p_idempotency_key)
  RETURNING * INTO v_submission;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    v_submission.id,p_actor_user_id,'draft_created',NULL,'draft',p_actor_user_id,'onboarding_started'
  );
  RETURN v_submission.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.submit_shipper_identity_submission(
  p_actor_user_id uuid,
  p_submission_id uuid,
  p_national_id_fingerprint text,
  p_national_id_last4 text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
  v_count integer;
BEGIN
  IF p_actor_user_id IS NULL OR p_submission_id IS NULL
    OR p_national_id_fingerprint IS NULL OR p_national_id_last4 IS NULL
    OR p_national_id_fingerprint !~ '^[0-9a-f]{64}$'
    OR p_national_id_last4 !~ '^[0-9]{4}$' THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_FIELDS_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.id = p_submission_id AND submission.user_id = p_actor_user_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_submission.status = 'pending' THEN
    IF v_submission.national_id_fingerprint IS DISTINCT FROM p_national_id_fingerprint
      OR v_submission.national_id_last4 IS DISTINCT FROM p_national_id_last4 THEN
      RAISE EXCEPTION 'SHIPPER_IDENTITY_SUBMISSION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    RETURN jsonb_build_object('ok',true,'duplicate',true,'submission_id',p_submission_id);
  END IF;
  IF v_submission.status NOT IN ('draft','needs_correction') THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_STATE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.shipper_identity_evidence AS evidence
  WHERE evidence.submission_id = p_submission_id
    AND evidence.user_id = p_actor_user_id
    AND EXISTS (
      SELECT 1 FROM storage.objects AS object
      WHERE object.bucket_id = 'shipper-identity-evidence'
        AND object.name = evidence.object_path
    )
    AND (
      (evidence.evidence_kind = 'national_id_front' AND evidence.content_type IN ('image/jpeg','image/png','image/webp'))
      OR (evidence.evidence_kind = 'national_id_back' AND evidence.content_type IN ('image/jpeg','image/png','image/webp'))
      OR (evidence.evidence_kind = 'face_video' AND evidence.content_type IN ('video/mp4','video/webm'))
    );
  IF v_count <> 3 OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'national_id_front'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'national_id_back'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'face_video'
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.shipper_identity_submissions
  SET status = 'pending',
      national_id_fingerprint = p_national_id_fingerprint,
      national_id_last4 = p_national_id_last4,
      submitted_at = clock_timestamp(),
      reviewed_at = NULL,
      reviewed_by = NULL,
      reviewer_note = NULL
  WHERE id = p_submission_id;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_submission_id,p_actor_user_id,'submitted',v_submission.status,'pending',p_actor_user_id,'evidence_complete'
  );

  RETURN jsonb_build_object('ok',true,'duplicate',false,'submission_id',p_submission_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_shipper_role(
  p_actor_user_id uuid,
  p_idempotency_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_request public.shipper_role_requests%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 180 THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_INVALID' USING ERRCODE = 'P0001';
  END IF;
  PERFORM 1 FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF v_request.user_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;
    RETURN v_request.id;
  END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.user_id = p_actor_user_id AND request.status = 'pending'
  LIMIT 1 FOR UPDATE;
  IF FOUND THEN RETURN v_request.id; END IF;

  INSERT INTO public.shipper_role_requests(user_id,idempotency_key)
  VALUES (p_actor_user_id,p_idempotency_key)
  RETURNING * INTO v_request;

  INSERT INTO public.shipper_role_request_events(
    request_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    v_request.id,p_actor_user_id,'requested',NULL,'pending',p_actor_user_id,'shipper_role_requested'
  );
  RETURN v_request.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_shipper_identity_submission(
  p_actor_user_id uuid,
  p_submission_id uuid,
  p_decision text,
  p_reviewer_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
  v_next_status text;
BEGIN
  IF NOT private.shipper_identity_admin_has_permission(p_actor_user_id,'identity.review') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_PERMISSION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('verified','rejected','needs_correction')
    OR length(coalesce(p_reviewer_note,'')) > 2000 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_REVIEW_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.id = p_submission_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_submission.status <> 'pending' THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_PENDING' USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'verified' AND (
    SELECT count(*) FROM public.shipper_identity_evidence AS evidence
    WHERE evidence.submission_id = p_submission_id
      AND evidence.user_id = v_submission.user_id
      AND EXISTS (SELECT 1 FROM storage.objects AS object
        WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
  ) <> 3 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  v_next_status := p_decision;
  UPDATE public.shipper_identity_submissions
  SET status = v_next_status,
      reviewed_at = clock_timestamp(),
      reviewed_by = p_actor_user_id,
      reviewer_note = nullif(btrim(p_reviewer_note),'')
  WHERE id = p_submission_id;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_submission_id,v_submission.user_id,p_decision,v_submission.status,v_next_status,
    p_actor_user_id,'manual_identity_review'
  );
  RETURN jsonb_build_object('ok',true,'submission_id',p_submission_id,'status',v_next_status);
END;
$function$;

CREATE OR REPLACE FUNCTION public.decide_shipper_role_request(
  p_actor_user_id uuid,
  p_request_id uuid,
  p_decision text,
  p_decision_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_request public.shipper_role_requests%ROWTYPE;
BEGIN
  IF NOT private.shipper_identity_admin_has_permission(p_actor_user_id,'identity.review') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_PERMISSION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('approved','rejected')
    OR length(coalesce(p_decision_note,'')) > 2000 THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_DECISION_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.id = p_request_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_request.status <> 'pending' THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_NOT_PENDING' USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'approved' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles AS profile
      WHERE profile.id = v_request.user_id AND profile.status = 'active'
    ) THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.user_id = v_request.user_id
        AND submission.status = 'verified'
        AND (
          SELECT count(*) FROM public.shipper_identity_evidence AS evidence
          WHERE evidence.submission_id = submission.id
            AND evidence.user_id = submission.user_id
            AND EXISTS (SELECT 1 FROM storage.objects AS object
              WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
        ) = 3
    ) THEN
      RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.user_role_memberships(user_id,role,status,granted_at,granted_by)
    VALUES (v_request.user_id,'shipper','active',clock_timestamp(),p_actor_user_id)
    ON CONFLICT (user_id,role) DO UPDATE
      SET status = 'active', granted_at = clock_timestamp(),
          granted_by = EXCLUDED.granted_by, updated_at = clock_timestamp();

    INSERT INTO public.user_role_membership_events(
      user_id,role,event_type,actor_user_id,source,reason_code,idempotency_key
    ) VALUES (
      v_request.user_id,'shipper','activated',p_actor_user_id,'admin_console',
      'shipper_role_request_approved','shipper-role-approved:' || v_request.id::text
    ) ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;

  UPDATE public.shipper_role_requests
  SET status = p_decision, decided_at = clock_timestamp(),
      decided_by = p_actor_user_id, decision_note = nullif(btrim(p_decision_note),'')
  WHERE id = p_request_id;

  INSERT INTO public.shipper_role_request_events(
    request_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_request_id,v_request.user_id,p_decision,'pending',p_decision,
    p_actor_user_id,'shipper_role_admin_decision'
  );

  RETURN jsonb_build_object('ok',true,'request_id',p_request_id,'status',p_decision);
END;
$function$;

-- Enforce the v2 identity gate even when the cargo-ad creation RPC is called
-- through any future server path. Legacy "verified" submissions alone do not pass.
CREATE OR REPLACE FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_submissions AS submission
    WHERE submission.user_id = NEW.owner_id
      AND submission.status = 'verified'
      AND (
        SELECT count(*) FROM public.shipper_identity_evidence AS evidence
        WHERE evidence.submission_id = submission.id
          AND evidence.user_id = submission.user_id
          AND EXISTS (SELECT 1 FROM storage.objects AS object
            WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
      ) = 3
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$function$;
DROP TRIGGER IF EXISTS cargo_ads_require_shipper_identity_v2 ON public.cargo_ads;
CREATE TRIGGER cargo_ads_require_shipper_identity_v2
  BEFORE INSERT ON public.cargo_ads
  FOR EACH ROW EXECUTE FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad();

REVOKE ALL ON FUNCTION public.create_shipper_identity_submission(uuid,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_shipper_identity_submission(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.request_shipper_role(uuid,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.review_shipper_identity_submission(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.decide_shipper_role_request(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_shipper_identity_submission(uuid,text),
  public.submit_shipper_identity_submission(uuid,uuid,text,text),
  public.request_shipper_role(uuid,text),
  public.review_shipper_identity_submission(uuid,uuid,text,text),
  public.decide_shipper_role_request(uuid,uuid,text,text)
  TO service_role;



-- Replace the legacy publish gate: v2 submissions and all three real private objects are required.
CREATE OR REPLACE FUNCTION public.create_cargo_ad(
  p_actor_user_id uuid,
  p_idempotency_key text,
  p_request_sha256 text,
  p_payload jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_origin private.geo_places%ROWTYPE;
  v_destination private.geo_places%ROWTYPE;
  v_existing private.cargo_ad_idempotency%ROWTYPE;
  v_ad public.cargo_ads%ROWTYPE;
  v_response jsonb;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
    OR EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY[
        'origin_city_key','destination_city_key','goods_type','load_kind','quantity',
        'quantity_unit','required_vehicle_type','price_amount','price_basis',
        'description','route_distance_km','accept_offers'
      ]::text[])
    )
  THEN RAISE EXCEPTION 'CARGO_AD_FIELDS_INVALID' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'shipper')
  THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_submissions AS submission
    WHERE submission.user_id = p_actor_user_id
      AND submission.status = 'verified'
      AND (
        SELECT count(*) FROM public.shipper_identity_evidence AS evidence
        JOIN storage.objects AS object
          ON object.bucket_id = 'shipper-identity-evidence'
         AND object.name = evidence.object_path
        WHERE evidence.submission_id = submission.id
          AND evidence.user_id = submission.user_id
      ) = 3
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  IF length(btrim(coalesce(p_payload->>'goods_type',''))) NOT BETWEEN 1 AND 120
    OR p_payload->>'load_kind' NOT IN ('partial','full')
    OR p_payload->>'quantity_unit' NOT IN ('kg','ton')
    OR (p_payload->>'quantity') IS NULL
    OR (p_payload->>'quantity')::numeric <= 0
    OR (p_payload->>'load_kind' = 'partial' AND p_payload->>'quantity_unit' <> 'kg')
    OR (p_payload->>'load_kind' = 'full' AND p_payload->>'quantity_unit' <> 'ton')
    OR p_payload->>'required_vehicle_type' NOT IN (
      'truck_light','truck_medium','truck_heavy','trailer','pickup','van','any'
    )
    OR (p_payload->>'price_amount') IS NULL
    OR (p_payload->>'price_amount')::numeric <= 0
    OR (p_payload->>'price_amount')::numeric > 999999999999999999
    OR p_payload->>'price_basis' NOT IN ('total','per_ton')
    OR (p_payload->>'route_distance_km') IS NULL
    OR (p_payload->>'route_distance_km')::numeric < 0
    OR (p_payload->>'route_distance_km')::numeric > 10000
    OR (p_payload ? 'accept_offers' AND jsonb_typeof(p_payload->'accept_offers') <> 'boolean')
    OR length(coalesce(p_payload->>'description','')) > 4000
  THEN RAISE EXCEPTION 'CARGO_AD_FIELDS_INVALID' USING ERRCODE = 'P0001'; END IF;

  INSERT INTO private.cargo_ad_idempotency (
    operation_name, idempotency_key, actor_user_id, request_sha256
  ) VALUES ('create_cargo_ad', p_idempotency_key, p_actor_user_id, p_request_sha256)
  ON CONFLICT (operation_name, idempotency_key) DO NOTHING;

  SELECT * INTO v_existing FROM private.cargo_ad_idempotency
  WHERE operation_name = 'create_cargo_ad' AND idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF v_existing.actor_user_id <> p_actor_user_id
    OR v_existing.request_sha256 <> p_request_sha256
  THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001'; END IF;
  IF v_existing.response IS NOT NULL THEN
    RETURN v_existing.response || jsonb_build_object('duplicate', true);
  END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'create_ad', 10);
  SELECT * INTO v_origin FROM private.geo_places
  WHERE city_key = p_payload->>'origin_city_key' AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORIGIN_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  SELECT * INTO v_destination FROM private.geo_places
  WHERE city_key = p_payload->>'destination_city_key' AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'DESTINATION_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_origin.city_key = v_destination.city_key THEN
    RAISE EXCEPTION 'CARGO_AD_ROUTE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.cargo_ads (
    owner_id, origin_city_key, destination_city_key, origin_city_name,
    destination_city_name, goods_type, load_kind, quantity, quantity_unit,
    required_vehicle_type, price_amount, price_basis, description,
    route_distance_km, accept_offers
  ) VALUES (
    p_actor_user_id, v_origin.city_key, v_destination.city_key,
    v_origin.city_name, v_destination.city_name, btrim(p_payload->>'goods_type'),
    p_payload->>'load_kind', (p_payload->>'quantity')::numeric,
    p_payload->>'quantity_unit', p_payload->>'required_vehicle_type',
    (p_payload->>'price_amount')::numeric, p_payload->>'price_basis',
    nullif(btrim(coalesce(p_payload->>'description','')), ''),
    (p_payload->>'route_distance_km')::numeric,
    coalesce((p_payload->>'accept_offers')::boolean, false)
  ) RETURNING * INTO v_ad;

  v_response := jsonb_build_object(
    'ok', true, 'duplicate', false, 'cargo_ad_id', v_ad.id,
    'published_at', v_ad.published_at, 'expires_at', v_ad.expires_at
  );
  UPDATE private.cargo_ad_idempotency SET response = v_response
  WHERE operation_name = 'create_cargo_ad' AND idempotency_key = p_idempotency_key;
  RETURN v_response;
END;
$$;
REVOKE ALL ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) TO service_role;

    )
    AND EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  )
  WITH CHECK (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ (
      '^' || auth.uid()::text ||
      '/[0-9a-f-]{36}/(national_id_front\\.(jpg|jpeg|png|webp)|national_id_back\\.(jpg|jpeg|png|webp)|face_video\\.(mp4|webm))
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE POLICY shipper_identity_evidence_read_own
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY shipper_identity_evidence_delete_own_draft
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1
      FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE OR REPLACE FUNCTION private.shipper_identity_admin_has_permission(
  p_user_id uuid,
  p_permission text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT p_user_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM private.root_authorities AS root
      WHERE root.user_id = p_user_id AND root.is_active = true
    )
    OR EXISTS (
      SELECT 1 FROM private.admin_memberships AS membership
      WHERE membership.user_id = p_user_id
        AND membership.is_active = true
        AND membership.staff_role = 'identity'
        AND p_permission IN ('identity.read','identity.review')
    )
  );
$function$;
REVOKE ALL ON FUNCTION private.shipper_identity_admin_has_permission(uuid,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.shipper_identity_admin_has_permission(uuid,text)
  TO service_role;

CREATE OR REPLACE FUNCTION public.create_shipper_identity_submission(
  p_actor_user_id uuid,
  p_idempotency_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 180 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_REQUEST_INVALID' USING ERRCODE = 'P0001';
  END IF;
  PERFORM 1 FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.create_idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF v_submission.user_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;
    RETURN v_submission.id;
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.user_id = p_actor_user_id
    AND submission.status IN ('draft','pending','needs_correction')
  ORDER BY submission.created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF FOUND THEN RETURN v_submission.id; END IF;

  INSERT INTO public.shipper_identity_submissions(user_id,create_idempotency_key)
  VALUES (p_actor_user_id,p_idempotency_key)
  RETURNING * INTO v_submission;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    v_submission.id,p_actor_user_id,'draft_created',NULL,'draft',p_actor_user_id,'onboarding_started'
  );
  RETURN v_submission.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.submit_shipper_identity_submission(
  p_actor_user_id uuid,
  p_submission_id uuid,
  p_national_id_fingerprint text,
  p_national_id_last4 text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
  v_count integer;
BEGIN
  IF p_actor_user_id IS NULL OR p_submission_id IS NULL
    OR p_national_id_fingerprint IS NULL OR p_national_id_last4 IS NULL
    OR p_national_id_fingerprint !~ '^[0-9a-f]{64}$'
    OR p_national_id_last4 !~ '^[0-9]{4}$' THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_FIELDS_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.id = p_submission_id AND submission.user_id = p_actor_user_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_submission.status = 'pending' THEN
    IF v_submission.national_id_fingerprint IS DISTINCT FROM p_national_id_fingerprint
      OR v_submission.national_id_last4 IS DISTINCT FROM p_national_id_last4 THEN
      RAISE EXCEPTION 'SHIPPER_IDENTITY_SUBMISSION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    RETURN jsonb_build_object('ok',true,'duplicate',true,'submission_id',p_submission_id);
  END IF;
  IF v_submission.status NOT IN ('draft','needs_correction') THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_STATE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.shipper_identity_evidence AS evidence
  WHERE evidence.submission_id = p_submission_id
    AND evidence.user_id = p_actor_user_id
    AND EXISTS (
      SELECT 1 FROM storage.objects AS object
      WHERE object.bucket_id = 'shipper-identity-evidence'
        AND object.name = evidence.object_path
    )
    AND (
      (evidence.evidence_kind = 'national_id_front' AND evidence.content_type IN ('image/jpeg','image/png','image/webp'))
      OR (evidence.evidence_kind = 'national_id_back' AND evidence.content_type IN ('image/jpeg','image/png','image/webp'))
      OR (evidence.evidence_kind = 'face_video' AND evidence.content_type IN ('video/mp4','video/webm'))
    );
  IF v_count <> 3 OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'national_id_front'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'national_id_back'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'face_video'
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.shipper_identity_submissions
  SET status = 'pending',
      national_id_fingerprint = p_national_id_fingerprint,
      national_id_last4 = p_national_id_last4,
      submitted_at = clock_timestamp(),
      reviewed_at = NULL,
      reviewed_by = NULL,
      reviewer_note = NULL
  WHERE id = p_submission_id;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_submission_id,p_actor_user_id,'submitted',v_submission.status,'pending',p_actor_user_id,'evidence_complete'
  );

  RETURN jsonb_build_object('ok',true,'duplicate',false,'submission_id',p_submission_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_shipper_role(
  p_actor_user_id uuid,
  p_idempotency_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_request public.shipper_role_requests%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 180 THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_INVALID' USING ERRCODE = 'P0001';
  END IF;
  PERFORM 1 FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF v_request.user_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;
    RETURN v_request.id;
  END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.user_id = p_actor_user_id AND request.status = 'pending'
  LIMIT 1 FOR UPDATE;
  IF FOUND THEN RETURN v_request.id; END IF;

  INSERT INTO public.shipper_role_requests(user_id,idempotency_key)
  VALUES (p_actor_user_id,p_idempotency_key)
  RETURNING * INTO v_request;

  INSERT INTO public.shipper_role_request_events(
    request_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    v_request.id,p_actor_user_id,'requested',NULL,'pending',p_actor_user_id,'shipper_role_requested'
  );
  RETURN v_request.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_shipper_identity_submission(
  p_actor_user_id uuid,
  p_submission_id uuid,
  p_decision text,
  p_reviewer_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
  v_next_status text;
BEGIN
  IF NOT private.shipper_identity_admin_has_permission(p_actor_user_id,'identity.review') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_PERMISSION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('verified','rejected','needs_correction')
    OR length(coalesce(p_reviewer_note,'')) > 2000 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_REVIEW_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.id = p_submission_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_submission.status <> 'pending' THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_PENDING' USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'verified' AND (
    SELECT count(*) FROM public.shipper_identity_evidence AS evidence
    WHERE evidence.submission_id = p_submission_id
      AND evidence.user_id = v_submission.user_id
      AND EXISTS (SELECT 1 FROM storage.objects AS object
        WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
  ) <> 3 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  v_next_status := p_decision;
  UPDATE public.shipper_identity_submissions
  SET status = v_next_status,
      reviewed_at = clock_timestamp(),
      reviewed_by = p_actor_user_id,
      reviewer_note = nullif(btrim(p_reviewer_note),'')
  WHERE id = p_submission_id;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_submission_id,v_submission.user_id,p_decision,v_submission.status,v_next_status,
    p_actor_user_id,'manual_identity_review'
  );
  RETURN jsonb_build_object('ok',true,'submission_id',p_submission_id,'status',v_next_status);
END;
$function$;

CREATE OR REPLACE FUNCTION public.decide_shipper_role_request(
  p_actor_user_id uuid,
  p_request_id uuid,
  p_decision text,
  p_decision_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_request public.shipper_role_requests%ROWTYPE;
BEGIN
  IF NOT private.shipper_identity_admin_has_permission(p_actor_user_id,'identity.review') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_PERMISSION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('approved','rejected')
    OR length(coalesce(p_decision_note,'')) > 2000 THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_DECISION_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.id = p_request_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_request.status <> 'pending' THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_NOT_PENDING' USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'approved' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles AS profile
      WHERE profile.id = v_request.user_id AND profile.status = 'active'
    ) THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.user_id = v_request.user_id
        AND submission.status = 'verified'
        AND (
          SELECT count(*) FROM public.shipper_identity_evidence AS evidence
          WHERE evidence.submission_id = submission.id
            AND evidence.user_id = submission.user_id
            AND EXISTS (SELECT 1 FROM storage.objects AS object
              WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
        ) = 3
    ) THEN
      RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.user_role_memberships(user_id,role,status,granted_at,granted_by)
    VALUES (v_request.user_id,'shipper','active',clock_timestamp(),p_actor_user_id)
    ON CONFLICT (user_id,role) DO UPDATE
      SET status = 'active', granted_at = clock_timestamp(),
          granted_by = EXCLUDED.granted_by, updated_at = clock_timestamp();

    INSERT INTO public.user_role_membership_events(
      user_id,role,event_type,actor_user_id,source,reason_code,idempotency_key
    ) VALUES (
      v_request.user_id,'shipper','activated',p_actor_user_id,'admin_console',
      'shipper_role_request_approved','shipper-role-approved:' || v_request.id::text
    ) ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;

  UPDATE public.shipper_role_requests
  SET status = p_decision, decided_at = clock_timestamp(),
      decided_by = p_actor_user_id, decision_note = nullif(btrim(p_decision_note),'')
  WHERE id = p_request_id;

  INSERT INTO public.shipper_role_request_events(
    request_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_request_id,v_request.user_id,p_decision,'pending',p_decision,
    p_actor_user_id,'shipper_role_admin_decision'
  );

  RETURN jsonb_build_object('ok',true,'request_id',p_request_id,'status',p_decision);
END;
$function$;

-- Enforce the v2 identity gate even when the cargo-ad creation RPC is called
-- through any future server path. Legacy "verified" submissions alone do not pass.
CREATE OR REPLACE FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_submissions AS submission
    WHERE submission.user_id = NEW.owner_id
      AND submission.status = 'verified'
      AND (
        SELECT count(*) FROM public.shipper_identity_evidence AS evidence
        WHERE evidence.submission_id = submission.id
          AND evidence.user_id = submission.user_id
          AND EXISTS (SELECT 1 FROM storage.objects AS object
            WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
      ) = 3
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$function$;
DROP TRIGGER IF EXISTS cargo_ads_require_shipper_identity_v2 ON public.cargo_ads;
CREATE TRIGGER cargo_ads_require_shipper_identity_v2
  BEFORE INSERT ON public.cargo_ads
  FOR EACH ROW EXECUTE FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad();

REVOKE ALL ON FUNCTION public.create_shipper_identity_submission(uuid,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_shipper_identity_submission(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.request_shipper_role(uuid,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.review_shipper_identity_submission(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.decide_shipper_role_request(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_shipper_identity_submission(uuid,text),
  public.submit_shipper_identity_submission(uuid,uuid,text,text),
  public.request_shipper_role(uuid,text),
  public.review_shipper_identity_submission(uuid,uuid,text,text),
  public.decide_shipper_role_request(uuid,uuid,text,text)
  TO service_role;



-- Replace the legacy publish gate: v2 submissions and all three real private objects are required.
CREATE OR REPLACE FUNCTION public.create_cargo_ad(
  p_actor_user_id uuid,
  p_idempotency_key text,
  p_request_sha256 text,
  p_payload jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_origin private.geo_places%ROWTYPE;
  v_destination private.geo_places%ROWTYPE;
  v_existing private.cargo_ad_idempotency%ROWTYPE;
  v_ad public.cargo_ads%ROWTYPE;
  v_response jsonb;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
    OR EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY[
        'origin_city_key','destination_city_key','goods_type','load_kind','quantity',
        'quantity_unit','required_vehicle_type','price_amount','price_basis',
        'description','route_distance_km','accept_offers'
      ]::text[])
    )
  THEN RAISE EXCEPTION 'CARGO_AD_FIELDS_INVALID' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'shipper')
  THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_submissions AS submission
    WHERE submission.user_id = p_actor_user_id
      AND submission.status = 'verified'
      AND (
        SELECT count(*) FROM public.shipper_identity_evidence AS evidence
        JOIN storage.objects AS object
          ON object.bucket_id = 'shipper-identity-evidence'
         AND object.name = evidence.object_path
        WHERE evidence.submission_id = submission.id
          AND evidence.user_id = submission.user_id
      ) = 3
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  IF length(btrim(coalesce(p_payload->>'goods_type',''))) NOT BETWEEN 1 AND 120
    OR p_payload->>'load_kind' NOT IN ('partial','full')
    OR p_payload->>'quantity_unit' NOT IN ('kg','ton')
    OR (p_payload->>'quantity') IS NULL
    OR (p_payload->>'quantity')::numeric <= 0
    OR (p_payload->>'load_kind' = 'partial' AND p_payload->>'quantity_unit' <> 'kg')
    OR (p_payload->>'load_kind' = 'full' AND p_payload->>'quantity_unit' <> 'ton')
    OR p_payload->>'required_vehicle_type' NOT IN (
      'truck_light','truck_medium','truck_heavy','trailer','pickup','van','any'
    )
    OR (p_payload->>'price_amount') IS NULL
    OR (p_payload->>'price_amount')::numeric <= 0
    OR (p_payload->>'price_amount')::numeric > 999999999999999999
    OR p_payload->>'price_basis' NOT IN ('total','per_ton')
    OR (p_payload->>'route_distance_km') IS NULL
    OR (p_payload->>'route_distance_km')::numeric < 0
    OR (p_payload->>'route_distance_km')::numeric > 10000
    OR (p_payload ? 'accept_offers' AND jsonb_typeof(p_payload->'accept_offers') <> 'boolean')
    OR length(coalesce(p_payload->>'description','')) > 4000
  THEN RAISE EXCEPTION 'CARGO_AD_FIELDS_INVALID' USING ERRCODE = 'P0001'; END IF;

  INSERT INTO private.cargo_ad_idempotency (
    operation_name, idempotency_key, actor_user_id, request_sha256
  ) VALUES ('create_cargo_ad', p_idempotency_key, p_actor_user_id, p_request_sha256)
  ON CONFLICT (operation_name, idempotency_key) DO NOTHING;

  SELECT * INTO v_existing FROM private.cargo_ad_idempotency
  WHERE operation_name = 'create_cargo_ad' AND idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF v_existing.actor_user_id <> p_actor_user_id
    OR v_existing.request_sha256 <> p_request_sha256
  THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001'; END IF;
  IF v_existing.response IS NOT NULL THEN
    RETURN v_existing.response || jsonb_build_object('duplicate', true);
  END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'create_ad', 10);
  SELECT * INTO v_origin FROM private.geo_places
  WHERE city_key = p_payload->>'origin_city_key' AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORIGIN_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  SELECT * INTO v_destination FROM private.geo_places
  WHERE city_key = p_payload->>'destination_city_key' AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'DESTINATION_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_origin.city_key = v_destination.city_key THEN
    RAISE EXCEPTION 'CARGO_AD_ROUTE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.cargo_ads (
    owner_id, origin_city_key, destination_city_key, origin_city_name,
    destination_city_name, goods_type, load_kind, quantity, quantity_unit,
    required_vehicle_type, price_amount, price_basis, description,
    route_distance_km, accept_offers
  ) VALUES (
    p_actor_user_id, v_origin.city_key, v_destination.city_key,
    v_origin.city_name, v_destination.city_name, btrim(p_payload->>'goods_type'),
    p_payload->>'load_kind', (p_payload->>'quantity')::numeric,
    p_payload->>'quantity_unit', p_payload->>'required_vehicle_type',
    (p_payload->>'price_amount')::numeric, p_payload->>'price_basis',
    nullif(btrim(coalesce(p_payload->>'description','')), ''),
    (p_payload->>'route_distance_km')::numeric,
    coalesce((p_payload->>'accept_offers')::boolean, false)
  ) RETURNING * INTO v_ad;

  v_response := jsonb_build_object(
    'ok', true, 'duplicate', false, 'cargo_ad_id', v_ad.id,
    'published_at', v_ad.published_at, 'expires_at', v_ad.expires_at
  );
  UPDATE private.cargo_ad_idempotency SET response = v_response
  WHERE operation_name = 'create_cargo_ad' AND idempotency_key = p_idempotency_key;
  RETURN v_response;
END;
$$;
REVOKE ALL ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) TO service_role;

    )
    AND EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE POLICY shipper_identity_evidence_read_own
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY shipper_identity_evidence_delete_own_draft
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'shipper-identity-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1
      FROM public.shipper_identity_submissions AS submission
      WHERE submission.id::text = (storage.foldername(name))[2]
        AND submission.user_id = auth.uid()
        AND submission.status IN ('draft','needs_correction')
    )
  );

CREATE OR REPLACE FUNCTION private.shipper_identity_admin_has_permission(
  p_user_id uuid,
  p_permission text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT p_user_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM private.root_authorities AS root
      WHERE root.user_id = p_user_id AND root.is_active = true
    )
    OR EXISTS (
      SELECT 1 FROM private.admin_memberships AS membership
      WHERE membership.user_id = p_user_id
        AND membership.is_active = true
        AND membership.staff_role = 'identity'
        AND p_permission IN ('identity.read','identity.review')
    )
  );
$function$;
REVOKE ALL ON FUNCTION private.shipper_identity_admin_has_permission(uuid,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.shipper_identity_admin_has_permission(uuid,text)
  TO service_role;

CREATE OR REPLACE FUNCTION public.create_shipper_identity_submission(
  p_actor_user_id uuid,
  p_idempotency_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 180 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_REQUEST_INVALID' USING ERRCODE = 'P0001';
  END IF;
  PERFORM 1 FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.create_idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF v_submission.user_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;
    RETURN v_submission.id;
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.user_id = p_actor_user_id
    AND submission.status IN ('draft','pending','needs_correction')
  ORDER BY submission.created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF FOUND THEN RETURN v_submission.id; END IF;

  INSERT INTO public.shipper_identity_submissions(user_id,create_idempotency_key)
  VALUES (p_actor_user_id,p_idempotency_key)
  RETURNING * INTO v_submission;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    v_submission.id,p_actor_user_id,'draft_created',NULL,'draft',p_actor_user_id,'onboarding_started'
  );
  RETURN v_submission.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.submit_shipper_identity_submission(
  p_actor_user_id uuid,
  p_submission_id uuid,
  p_national_id_fingerprint text,
  p_national_id_last4 text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
  v_count integer;
BEGIN
  IF p_actor_user_id IS NULL OR p_submission_id IS NULL
    OR p_national_id_fingerprint IS NULL OR p_national_id_last4 IS NULL
    OR p_national_id_fingerprint !~ '^[0-9a-f]{64}$'
    OR p_national_id_last4 !~ '^[0-9]{4}$' THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_FIELDS_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.id = p_submission_id AND submission.user_id = p_actor_user_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_submission.status = 'pending' THEN
    IF v_submission.national_id_fingerprint IS DISTINCT FROM p_national_id_fingerprint
      OR v_submission.national_id_last4 IS DISTINCT FROM p_national_id_last4 THEN
      RAISE EXCEPTION 'SHIPPER_IDENTITY_SUBMISSION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    RETURN jsonb_build_object('ok',true,'duplicate',true,'submission_id',p_submission_id);
  END IF;
  IF v_submission.status NOT IN ('draft','needs_correction') THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_STATE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.shipper_identity_evidence AS evidence
  WHERE evidence.submission_id = p_submission_id
    AND evidence.user_id = p_actor_user_id
    AND EXISTS (
      SELECT 1 FROM storage.objects AS object
      WHERE object.bucket_id = 'shipper-identity-evidence'
        AND object.name = evidence.object_path
    )
    AND (
      (evidence.evidence_kind = 'national_id_front' AND evidence.content_type IN ('image/jpeg','image/png','image/webp'))
      OR (evidence.evidence_kind = 'national_id_back' AND evidence.content_type IN ('image/jpeg','image/png','image/webp'))
      OR (evidence.evidence_kind = 'face_video' AND evidence.content_type IN ('video/mp4','video/webm'))
    );
  IF v_count <> 3 OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'national_id_front'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'national_id_back'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_evidence
    WHERE submission_id = p_submission_id AND evidence_kind = 'face_video'
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.shipper_identity_submissions
  SET status = 'pending',
      national_id_fingerprint = p_national_id_fingerprint,
      national_id_last4 = p_national_id_last4,
      submitted_at = clock_timestamp(),
      reviewed_at = NULL,
      reviewed_by = NULL,
      reviewer_note = NULL
  WHERE id = p_submission_id;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_submission_id,p_actor_user_id,'submitted',v_submission.status,'pending',p_actor_user_id,'evidence_complete'
  );

  RETURN jsonb_build_object('ok',true,'duplicate',false,'submission_id',p_submission_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_shipper_role(
  p_actor_user_id uuid,
  p_idempotency_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_request public.shipper_role_requests%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 180 THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_INVALID' USING ERRCODE = 'P0001';
  END IF;
  PERFORM 1 FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF v_request.user_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;
    RETURN v_request.id;
  END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.user_id = p_actor_user_id AND request.status = 'pending'
  LIMIT 1 FOR UPDATE;
  IF FOUND THEN RETURN v_request.id; END IF;

  INSERT INTO public.shipper_role_requests(user_id,idempotency_key)
  VALUES (p_actor_user_id,p_idempotency_key)
  RETURNING * INTO v_request;

  INSERT INTO public.shipper_role_request_events(
    request_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    v_request.id,p_actor_user_id,'requested',NULL,'pending',p_actor_user_id,'shipper_role_requested'
  );
  RETURN v_request.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_shipper_identity_submission(
  p_actor_user_id uuid,
  p_submission_id uuid,
  p_decision text,
  p_reviewer_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission public.shipper_identity_submissions%ROWTYPE;
  v_next_status text;
BEGIN
  IF NOT private.shipper_identity_admin_has_permission(p_actor_user_id,'identity.review') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_PERMISSION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('verified','rejected','needs_correction')
    OR length(coalesce(p_reviewer_note,'')) > 2000 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_REVIEW_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT submission.* INTO v_submission
  FROM public.shipper_identity_submissions AS submission
  WHERE submission.id = p_submission_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_submission.status <> 'pending' THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_NOT_PENDING' USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'verified' AND (
    SELECT count(*) FROM public.shipper_identity_evidence AS evidence
    WHERE evidence.submission_id = p_submission_id
      AND evidence.user_id = v_submission.user_id
      AND EXISTS (SELECT 1 FROM storage.objects AS object
        WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
  ) <> 3 THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  v_next_status := p_decision;
  UPDATE public.shipper_identity_submissions
  SET status = v_next_status,
      reviewed_at = clock_timestamp(),
      reviewed_by = p_actor_user_id,
      reviewer_note = nullif(btrim(p_reviewer_note),'')
  WHERE id = p_submission_id;

  INSERT INTO public.shipper_identity_events(
    submission_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_submission_id,v_submission.user_id,p_decision,v_submission.status,v_next_status,
    p_actor_user_id,'manual_identity_review'
  );
  RETURN jsonb_build_object('ok',true,'submission_id',p_submission_id,'status',v_next_status);
END;
$function$;

CREATE OR REPLACE FUNCTION public.decide_shipper_role_request(
  p_actor_user_id uuid,
  p_request_id uuid,
  p_decision text,
  p_decision_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_request public.shipper_role_requests%ROWTYPE;
BEGIN
  IF NOT private.shipper_identity_admin_has_permission(p_actor_user_id,'identity.review') THEN
    RAISE EXCEPTION 'IDENTITY_REVIEW_PERMISSION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('approved','rejected')
    OR length(coalesce(p_decision_note,'')) > 2000 THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_DECISION_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT request.* INTO v_request
  FROM public.shipper_role_requests AS request
  WHERE request.id = p_request_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_request.status <> 'pending' THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUEST_NOT_PENDING' USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'approved' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles AS profile
      WHERE profile.id = v_request.user_id AND profile.status = 'active'
    ) THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.shipper_identity_submissions AS submission
      WHERE submission.user_id = v_request.user_id
        AND submission.status = 'verified'
        AND (
          SELECT count(*) FROM public.shipper_identity_evidence AS evidence
          WHERE evidence.submission_id = submission.id
            AND evidence.user_id = submission.user_id
            AND EXISTS (SELECT 1 FROM storage.objects AS object
              WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
        ) = 3
    ) THEN
      RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.user_role_memberships(user_id,role,status,granted_at,granted_by)
    VALUES (v_request.user_id,'shipper','active',clock_timestamp(),p_actor_user_id)
    ON CONFLICT (user_id,role) DO UPDATE
      SET status = 'active', granted_at = clock_timestamp(),
          granted_by = EXCLUDED.granted_by, updated_at = clock_timestamp();

    INSERT INTO public.user_role_membership_events(
      user_id,role,event_type,actor_user_id,source,reason_code,idempotency_key
    ) VALUES (
      v_request.user_id,'shipper','activated',p_actor_user_id,'admin_console',
      'shipper_role_request_approved','shipper-role-approved:' || v_request.id::text
    ) ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;

  UPDATE public.shipper_role_requests
  SET status = p_decision, decided_at = clock_timestamp(),
      decided_by = p_actor_user_id, decision_note = nullif(btrim(p_decision_note),'')
  WHERE id = p_request_id;

  INSERT INTO public.shipper_role_request_events(
    request_id,user_id,event_type,status_from,status_to,actor_user_id,reason_code
  ) VALUES (
    p_request_id,v_request.user_id,p_decision,'pending',p_decision,
    p_actor_user_id,'shipper_role_admin_decision'
  );

  RETURN jsonb_build_object('ok',true,'request_id',p_request_id,'status',p_decision);
END;
$function$;

-- Enforce the v2 identity gate even when the cargo-ad creation RPC is called
-- through any future server path. Legacy "verified" submissions alone do not pass.
CREATE OR REPLACE FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_submissions AS submission
    WHERE submission.user_id = NEW.owner_id
      AND submission.status = 'verified'
      AND (
        SELECT count(*) FROM public.shipper_identity_evidence AS evidence
        WHERE evidence.submission_id = submission.id
          AND evidence.user_id = submission.user_id
          AND EXISTS (SELECT 1 FROM storage.objects AS object
            WHERE object.bucket_id = 'shipper-identity-evidence' AND object.name = evidence.object_path)
      ) = 3
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$function$;
DROP TRIGGER IF EXISTS cargo_ads_require_shipper_identity_v2 ON public.cargo_ads;
CREATE TRIGGER cargo_ads_require_shipper_identity_v2
  BEFORE INSERT ON public.cargo_ads
  FOR EACH ROW EXECUTE FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad();

REVOKE ALL ON FUNCTION public.create_shipper_identity_submission(uuid,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_shipper_identity_submission(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.request_shipper_role(uuid,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.review_shipper_identity_submission(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.decide_shipper_role_request(uuid,uuid,text,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.enforce_shipper_identity_v2_for_cargo_ad()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_shipper_identity_submission(uuid,text),
  public.submit_shipper_identity_submission(uuid,uuid,text,text),
  public.request_shipper_role(uuid,text),
  public.review_shipper_identity_submission(uuid,uuid,text,text),
  public.decide_shipper_role_request(uuid,uuid,text,text)
  TO service_role;



-- Replace the legacy publish gate: v2 submissions and all three real private objects are required.
CREATE OR REPLACE FUNCTION public.create_cargo_ad(
  p_actor_user_id uuid,
  p_idempotency_key text,
  p_request_sha256 text,
  p_payload jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_origin private.geo_places%ROWTYPE;
  v_destination private.geo_places%ROWTYPE;
  v_existing private.cargo_ad_idempotency%ROWTYPE;
  v_ad public.cargo_ads%ROWTYPE;
  v_response jsonb;
BEGIN
  IF p_actor_user_id IS NULL OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
    OR EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY[
        'origin_city_key','destination_city_key','goods_type','load_kind','quantity',
        'quantity_unit','required_vehicle_type','price_amount','price_basis',
        'description','route_distance_km','accept_offers'
      ]::text[])
    )
  THEN RAISE EXCEPTION 'CARGO_AD_FIELDS_INVALID' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'shipper')
  THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.shipper_identity_submissions AS submission
    WHERE submission.user_id = p_actor_user_id
      AND submission.status = 'verified'
      AND (
        SELECT count(*) FROM public.shipper_identity_evidence AS evidence
        JOIN storage.objects AS object
          ON object.bucket_id = 'shipper-identity-evidence'
         AND object.name = evidence.object_path
        WHERE evidence.submission_id = submission.id
          AND evidence.user_id = submission.user_id
      ) = 3
  ) THEN
    RAISE EXCEPTION 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  IF length(btrim(coalesce(p_payload->>'goods_type',''))) NOT BETWEEN 1 AND 120
    OR p_payload->>'load_kind' NOT IN ('partial','full')
    OR p_payload->>'quantity_unit' NOT IN ('kg','ton')
    OR (p_payload->>'quantity') IS NULL
    OR (p_payload->>'quantity')::numeric <= 0
    OR (p_payload->>'load_kind' = 'partial' AND p_payload->>'quantity_unit' <> 'kg')
    OR (p_payload->>'load_kind' = 'full' AND p_payload->>'quantity_unit' <> 'ton')
    OR p_payload->>'required_vehicle_type' NOT IN (
      'truck_light','truck_medium','truck_heavy','trailer','pickup','van','any'
    )
    OR (p_payload->>'price_amount') IS NULL
    OR (p_payload->>'price_amount')::numeric <= 0
    OR (p_payload->>'price_amount')::numeric > 999999999999999999
    OR p_payload->>'price_basis' NOT IN ('total','per_ton')
    OR (p_payload->>'route_distance_km') IS NULL
    OR (p_payload->>'route_distance_km')::numeric < 0
    OR (p_payload->>'route_distance_km')::numeric > 10000
    OR (p_payload ? 'accept_offers' AND jsonb_typeof(p_payload->'accept_offers') <> 'boolean')
    OR length(coalesce(p_payload->>'description','')) > 4000
  THEN RAISE EXCEPTION 'CARGO_AD_FIELDS_INVALID' USING ERRCODE = 'P0001'; END IF;

  INSERT INTO private.cargo_ad_idempotency (
    operation_name, idempotency_key, actor_user_id, request_sha256
  ) VALUES ('create_cargo_ad', p_idempotency_key, p_actor_user_id, p_request_sha256)
  ON CONFLICT (operation_name, idempotency_key) DO NOTHING;

  SELECT * INTO v_existing FROM private.cargo_ad_idempotency
  WHERE operation_name = 'create_cargo_ad' AND idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF v_existing.actor_user_id <> p_actor_user_id
    OR v_existing.request_sha256 <> p_request_sha256
  THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001'; END IF;
  IF v_existing.response IS NOT NULL THEN
    RETURN v_existing.response || jsonb_build_object('duplicate', true);
  END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'create_ad', 10);
  SELECT * INTO v_origin FROM private.geo_places
  WHERE city_key = p_payload->>'origin_city_key' AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORIGIN_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  SELECT * INTO v_destination FROM private.geo_places
  WHERE city_key = p_payload->>'destination_city_key' AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'DESTINATION_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
  IF v_origin.city_key = v_destination.city_key THEN
    RAISE EXCEPTION 'CARGO_AD_ROUTE_INVALID' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.cargo_ads (
    owner_id, origin_city_key, destination_city_key, origin_city_name,
    destination_city_name, goods_type, load_kind, quantity, quantity_unit,
    required_vehicle_type, price_amount, price_basis, description,
    route_distance_km, accept_offers
  ) VALUES (
    p_actor_user_id, v_origin.city_key, v_destination.city_key,
    v_origin.city_name, v_destination.city_name, btrim(p_payload->>'goods_type'),
    p_payload->>'load_kind', (p_payload->>'quantity')::numeric,
    p_payload->>'quantity_unit', p_payload->>'required_vehicle_type',
    (p_payload->>'price_amount')::numeric, p_payload->>'price_basis',
    nullif(btrim(coalesce(p_payload->>'description','')), ''),
    (p_payload->>'route_distance_km')::numeric,
    coalesce((p_payload->>'accept_offers')::boolean, false)
  ) RETURNING * INTO v_ad;

  v_response := jsonb_build_object(
    'ok', true, 'duplicate', false, 'cargo_ad_id', v_ad.id,
    'published_at', v_ad.published_at, 'expires_at', v_ad.expires_at
  );
  UPDATE private.cargo_ad_idempotency SET response = v_response
  WHERE operation_name = 'create_cargo_ad' AND idempotency_key = p_idempotency_key;
  RETURN v_response;
END;
$$;
REVOKE ALL ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) TO service_role;
