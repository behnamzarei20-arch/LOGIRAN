-- SEC-02A: source-control and harden the legacy manual identity verification contract.
-- The HMAC secret value remains in Supabase Vault; this migration only references its name.
-- Do not apply to Supabase Production without explicit approval.

-- The bucket is private and all object operations are performed by the authenticated
-- Edge Function with service_role. Clients must not upload or read these objects directly.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'identity-documents',
  'identity-documents',
  false,
  8388608,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "identity_docs_upload_own_folder" ON storage.objects;
DROP POLICY IF EXISTS "identity_docs_read_owner_or_admin" ON storage.objects;

-- The old owner/admin SELECT policy exposed internal reviewer_note through PostgREST.
-- Status is now delivered by the Edge Function through an explicit safe projection.
DROP POLICY IF EXISTS "identity_verification_select_own_or_admin"
  ON public.identity_verification_submissions;
DROP POLICY IF EXISTS "identity_verification_admin_update"
  ON public.identity_verification_submissions;

ALTER TABLE public.identity_verification_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_verification_submissions FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.identity_verification_submissions
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.identity_verification_submissions TO service_role;

-- Status events are readable only by identity reviewers/root authorities.
DROP POLICY IF EXISTS "identity_verification_events_select_own_or_admin"
  ON public.identity_verification_events;
DROP POLICY IF EXISTS identity_verification_events_admin_read
  ON public.identity_verification_events;

ALTER TABLE public.identity_verification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_verification_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.identity_verification_events
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.identity_verification_events TO authenticated;
GRANT ALL ON TABLE public.identity_verification_events TO service_role;

CREATE POLICY identity_verification_events_admin_read
  ON public.identity_verification_events
  FOR SELECT TO authenticated
  USING (private.has_admin_permission('identity.review'));

-- File-access audit records are server-only.
CREATE TABLE IF NOT EXISTS public.identity_verification_access_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL
    REFERENCES public.identity_verification_submissions(id) ON DELETE RESTRICT,
  actor_id uuid NOT NULL
    REFERENCES public.profiles(id) ON DELETE RESTRICT,
  file_kind text NOT NULL
    CHECK (file_kind IN ('identity_document', 'face_photo')),
  request_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_identity_access_submission_created
  ON public.identity_verification_access_events(submission_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_identity_access_actor_created
  ON public.identity_verification_access_events(actor_id, created_at DESC);

ALTER TABLE public.identity_verification_access_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_verification_access_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.identity_verification_access_events
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.identity_verification_access_events TO service_role;

DROP POLICY IF EXISTS identity_access_events_service_role_only
  ON public.identity_verification_access_events;
CREATE POLICY identity_access_events_service_role_only
  ON public.identity_verification_access_events
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- Keep the trusted database function owner able to operate the protected tables.
DO $identity_owner_table_access$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'GRANT ALL ON TABLE public.identity_verification_submissions TO logiran_owner';
    EXECUTE 'GRANT ALL ON TABLE public.identity_verification_events TO logiran_owner';
    EXECUTE 'GRANT ALL ON TABLE public.identity_verification_access_events TO logiran_owner';
    EXECUTE 'DROP POLICY IF EXISTS logiran_owner_access ON public.identity_verification_submissions';
    EXECUTE 'CREATE POLICY logiran_owner_access ON public.identity_verification_submissions FOR ALL TO logiran_owner USING (true) WITH CHECK (true)';
    EXECUTE 'DROP POLICY IF EXISTS logiran_owner_access ON public.identity_verification_events';
    EXECUTE 'CREATE POLICY logiran_owner_access ON public.identity_verification_events FOR ALL TO logiran_owner USING (true) WITH CHECK (true)';
    EXECUTE 'DROP POLICY IF EXISTS logiran_owner_access ON public.identity_verification_access_events';
    EXECUTE 'CREATE POLICY logiran_owner_access ON public.identity_verification_access_events FOR ALL TO logiran_owner USING (true) WITH CHECK (true)';
  END IF;
END;
$identity_owner_table_access$;

-- The audit trail is append-only. Submission rows remain mutable only through the
-- SECURITY DEFINER submit/review functions below.
CREATE OR REPLACE FUNCTION private.prevent_identity_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'IDENTITY_AUDIT_EVENT_IMMUTABLE'
    USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION private.prevent_identity_audit_mutation()
  FROM PUBLIC, anon, authenticated, service_role, logiran_owner;

DROP TRIGGER IF EXISTS identity_verification_events_append_only
  ON public.identity_verification_events;
CREATE TRIGGER identity_verification_events_append_only
  BEFORE UPDATE OR DELETE ON public.identity_verification_events
  FOR EACH ROW EXECUTE FUNCTION private.prevent_identity_audit_mutation();

DROP TRIGGER IF EXISTS identity_verification_access_events_append_only
  ON public.identity_verification_access_events;
CREATE TRIGGER identity_verification_access_events_append_only
  BEFORE UPDATE OR DELETE ON public.identity_verification_access_events
  FOR EACH ROW EXECUTE FUNCTION private.prevent_identity_audit_mutation();

-- Audit actor is the authenticated reviewer, or the submitting user when the
-- Edge Function inserts through service_role (which has no auth.uid()).
CREATE OR REPLACE FUNCTION public.audit_identity_verification_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_actor := COALESCE(auth.uid(), NEW.user_id);
    INSERT INTO public.identity_verification_events (
      submission_id, user_id, status_from, status_to, actor_id
    ) VALUES (NEW.id, NEW.user_id, NULL, NEW.status, v_actor);
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    v_actor := auth.uid();
    INSERT INTO public.identity_verification_events (
      submission_id, user_id, status_from, status_to, actor_id
    ) VALUES (NEW.id, NEW.user_id, OLD.status, NEW.status, v_actor);
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_identity_verification_status()
  FROM PUBLIC, anon, authenticated, service_role;
DROP TRIGGER IF EXISTS identity_verification_status_audit
  ON public.identity_verification_submissions;
CREATE TRIGGER identity_verification_status_audit
  AFTER INSERT OR UPDATE OF status ON public.identity_verification_submissions
  FOR EACH ROW EXECUTE FUNCTION public.audit_identity_verification_status();

CREATE OR REPLACE FUNCTION public.submit_identity_verification(
  p_user_id uuid,
  p_user_role text,
  p_national_id_fingerprint text,
  p_national_id_last4 text,
  p_identity_document_path text,
  p_face_photo_path text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_submission_id uuid;
  v_constraint_name text;
BEGIN
  IF COALESCE(auth.jwt() ->> 'role', '') <> 'service_role' THEN
    RAISE EXCEPTION 'SERVICE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  IF p_user_id IS NULL OR p_user_role IS NULL
     OR p_user_role NOT IN ('driver', 'shipper') THEN
    RAISE EXCEPTION 'IDENTITY_SUBMISSION_INVALID' USING ERRCODE = '22023';
  END IF;

  IF p_national_id_fingerprint IS NULL
     OR p_national_id_fingerprint !~ '^[0-9A-Fa-f]{64}$'
     OR p_national_id_last4 IS NULL
     OR p_national_id_last4 !~ '^[0-9]{4}$' THEN
    RAISE EXCEPTION 'IDENTITY_FINGERPRINT_INVALID' USING ERRCODE = '22023';
  END IF;

  IF p_identity_document_path IS NULL
     OR p_face_photo_path IS NULL
     OR p_identity_document_path NOT LIKE p_user_id::text || '/identity/%'
     OR p_face_photo_path NOT LIKE p_user_id::text || '/face/%'
     OR p_identity_document_path LIKE '%..%'
     OR p_face_photo_path LIKE '%..%' THEN
    RAISE EXCEPTION 'IDENTITY_OBJECT_PATH_INVALID' USING ERRCODE = '42501';
  END IF;

  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = p_user_id AND role = p_user_role AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  PERFORM 1 FROM public.profiles
  WHERE id = p_user_id AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  BEGIN
    INSERT INTO public.identity_verification_submissions (
      user_id, user_role, status, review_method, national_id_fingerprint,
      national_id_last4, identity_document_path, face_photo_path
    ) VALUES (
      p_user_id, p_user_role, 'pending', 'manual', lower(p_national_id_fingerprint),
      p_national_id_last4, p_identity_document_path, p_face_photo_path
    ) RETURNING id INTO v_submission_id;
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS v_constraint_name = CONSTRAINT_NAME;
    IF v_constraint_name = 'idx_identity_verification_one_pending_per_user' THEN
      RAISE EXCEPTION 'IDENTITY_SUBMISSION_ALREADY_PENDING' USING ERRCODE = '23505';
    ELSIF v_constraint_name = 'idx_identity_verification_unique_national_id' THEN
      RAISE EXCEPTION 'NATIONAL_ID_ALREADY_USED' USING ERRCODE = '23505';
    ELSE
      RAISE;
    END IF;
  END;

  IF p_user_role = 'driver' THEN
    UPDATE public.driver_profiles
    SET verification_status = 'pending', verification_note = NULL
    WHERE user_id = p_user_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'DRIVER_PROFILE_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  ELSE
    UPDATE public.shipper_profiles
    SET verification_status = 'pending', verification_note = NULL
    WHERE user_id = p_user_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'SHIPPER_PROFILE_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  END IF;

  RETURN v_submission_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.review_identity_verification(
  p_submission_id uuid,
  p_status text,
  p_reviewer_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_submission public.identity_verification_submissions%ROWTYPE;
BEGIN
  IF v_actor IS NULL OR NOT private.has_admin_permission('identity.review') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;

  PERFORM 1 FROM public.profiles
  WHERE id = v_actor AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;

  IF p_status IS NULL OR p_status NOT IN ('needs_correction', 'verified', 'rejected') THEN
    RAISE EXCEPTION 'INVALID_REVIEW_STATUS' USING ERRCODE = '22023';
  END IF;
  IF p_reviewer_note IS NOT NULL AND length(p_reviewer_note) > 1000 THEN
    RAISE EXCEPTION 'REVIEWER_NOTE_TOO_LONG' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_submission
  FROM public.identity_verification_submissions
  WHERE id = p_submission_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'SUBMISSION_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF v_submission.status NOT IN ('pending', 'needs_correction') THEN
    RAISE EXCEPTION 'SUBMISSION_NOT_REVIEWABLE' USING ERRCODE = '22023';
  END IF;

  UPDATE public.identity_verification_submissions
  SET status = p_status,
      reviewer_note = p_reviewer_note,
      reviewed_at = now(),
      reviewed_by = v_actor,
      updated_at = now()
  WHERE id = p_submission_id;

  IF v_submission.user_role = 'driver' THEN
    UPDATE public.driver_profiles
    SET verification_status =
          CASE WHEN p_status = 'verified' THEN 'verified' ELSE 'rejected' END,
        verification_note = CASE
          WHEN p_status = 'needs_correction' THEN 'مدارک ارسالی نیازمند اصلاح هستند.'
          WHEN p_status = 'rejected' THEN 'احراز هویت تأیید نشد.'
          ELSE NULL
        END
    WHERE user_id = v_submission.user_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'DRIVER_PROFILE_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  ELSE
    UPDATE public.shipper_profiles
    SET verification_status =
          CASE WHEN p_status = 'verified' THEN 'verified' ELSE 'rejected' END,
        verification_note = CASE
          WHEN p_status = 'needs_correction' THEN 'مدارک ارسالی نیازمند اصلاح هستند.'
          WHEN p_status = 'rejected' THEN 'احراز هویت تأیید نشد.'
          ELSE NULL
        END
    WHERE user_id = v_submission.user_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'SHIPPER_PROFILE_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.logiran_identity_hmac_secret()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_secret text;
BEGIN
  IF COALESCE(auth.jwt() ->> 'role', '') <> 'service_role' THEN
    RAISE EXCEPTION 'SERVICE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  SELECT decrypted_secret INTO v_secret
  FROM vault.decrypted_secrets
  WHERE name = 'logiran_identity_hmac_v1'
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_secret IS NULL OR length(v_secret) < 64 THEN
    RAISE EXCEPTION 'IDENTITY_SECRET_UNAVAILABLE' USING ERRCODE = '55000';
  END IF;
  RETURN v_secret;
END;
$$;

CREATE OR REPLACE FUNCTION public.identity_verification_admin_authorized()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.has_admin_permission('identity.review');
$$;

CREATE TABLE IF NOT EXISTS private.identity_verification_rate_limits (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL
    CHECK (action IN ('submit', 'status', 'review_queue', 'signed_file', 'review')),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  PRIMARY KEY (user_id, action)
);

ALTER TABLE private.identity_verification_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.identity_verification_rate_limits FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.identity_verification_rate_limits
  FROM PUBLIC, anon, authenticated, service_role, logiran_owner;

CREATE OR REPLACE FUNCTION private.consume_identity_verification_rate_limit(
  p_user_id uuid,
  p_action text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_attempts integer;
  v_window_expired boolean;
BEGIN
  IF p_user_id IS NULL
     OR p_action NOT IN ('submit', 'status', 'review_queue', 'signed_file', 'review')
     OR p_limit < 1 OR p_limit > 100
     OR p_window_seconds < 1 OR p_window_seconds > 86400 THEN
    RAISE EXCEPTION 'RATE_LIMIT_ARGUMENTS_INVALID' USING ERRCODE = '22023';
  END IF;

  INSERT INTO private.identity_verification_rate_limits AS existing (
    user_id, action, window_started_at, attempts
  ) VALUES (
    p_user_id, p_action, now(), 1
  )
  ON CONFLICT (user_id, action) DO UPDATE
  SET window_started_at = CASE
        WHEN existing.window_started_at + make_interval(secs => p_window_seconds) <= now()
        THEN now() ELSE existing.window_started_at END,
      attempts = CASE
        WHEN existing.window_started_at + make_interval(secs => p_window_seconds) <= now()
        THEN 1 ELSE existing.attempts + 1 END
  RETURNING attempts INTO v_attempts;

  RETURN v_attempts <= p_limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_identity_verification_rate_limit(
  p_user_id uuid,
  p_action text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF COALESCE(auth.jwt() ->> 'role', '') <> 'service_role' THEN
    RAISE EXCEPTION 'SERVICE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  RETURN private.consume_identity_verification_rate_limit(
    p_user_id, p_action, p_limit, p_window_seconds
  );
END;
$$;

-- Only trusted server-side code can call the submission, HMAC and rate-limit RPCs.
REVOKE ALL ON FUNCTION public.submit_identity_verification(uuid,text,text,text,text,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_identity_verification(uuid,text,text,text,text,text)
  TO service_role;

REVOKE ALL ON FUNCTION public.review_identity_verification(uuid,text,text)
  FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.review_identity_verification(uuid,text,text)
  TO authenticated;

REVOKE ALL ON FUNCTION public.logiran_identity_hmac_secret()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.logiran_identity_hmac_secret()
  TO service_role;

REVOKE ALL ON FUNCTION public.identity_verification_admin_authorized()
  FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.identity_verification_admin_authorized()
  TO authenticated;

REVOKE ALL ON FUNCTION public.consume_identity_verification_rate_limit(uuid,text,integer,integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_identity_verification_rate_limit(uuid,text,integer,integer)
  TO service_role;

REVOKE ALL ON FUNCTION private.consume_identity_verification_rate_limit(uuid,text,integer,integer)
  FROM PUBLIC, anon, authenticated, service_role, logiran_owner;

DO $identity_function_owner$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'GRANT USAGE ON SCHEMA private TO logiran_owner';
    EXECUTE 'GRANT EXECUTE ON FUNCTION private.has_admin_permission(text) TO logiran_owner';
    EXECUTE 'GRANT USAGE ON SCHEMA auth TO logiran_owner';
    EXECUTE 'GRANT EXECUTE ON FUNCTION auth.uid() TO logiran_owner';
    EXECUTE 'GRANT EXECUTE ON FUNCTION auth.jwt() TO logiran_owner';
    EXECUTE 'ALTER FUNCTION public.submit_identity_verification(uuid,text,text,text,text,text) OWNER TO logiran_owner';
    EXECUTE 'ALTER FUNCTION public.review_identity_verification(uuid,text,text) OWNER TO logiran_owner';
  END IF;
END;
$identity_function_owner$;
