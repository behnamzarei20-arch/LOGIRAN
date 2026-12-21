-- Manual identity verification MVP for LOGIRAN.
-- Raw national IDs and document bytes must never be stored in this table.
-- A trusted server computes the keyed fingerprint and uploads documents to a
-- private bucket before invoking submit_identity_verification with service role.

CREATE TABLE IF NOT EXISTS public.identity_verification_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  user_role text NOT NULL CHECK (user_role IN ('driver', 'shipper')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'needs_correction', 'verified', 'rejected')),
  review_method text NOT NULL DEFAULT 'manual'
    CHECK (review_method IN ('manual', 'automatic')),
  national_id_fingerprint text,
  national_id_last4 char(4),
  identity_document_path text NOT NULL,
  face_photo_path text NOT NULL,
  reviewer_note text,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT identity_verification_review_consistency CHECK (
    (status = 'pending' AND reviewed_at IS NULL AND reviewed_by IS NULL)
    OR (status <> 'pending' AND reviewed_at IS NOT NULL)
  )
);

ALTER TABLE public.identity_verification_submissions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_identity_verification_user_submitted
  ON public.identity_verification_submissions (user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_identity_verification_queue
  ON public.identity_verification_submissions (status, submitted_at ASC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_identity_verification_one_pending_per_user
  ON public.identity_verification_submissions (user_id)
  WHERE status = 'pending';
CREATE UNIQUE INDEX IF NOT EXISTS idx_identity_verification_unique_national_id
  ON public.identity_verification_submissions (national_id_fingerprint)
  WHERE national_id_fingerprint IS NOT NULL AND status IN ('pending', 'verified');

DROP POLICY IF EXISTS identity_verification_select_own_or_admin
  ON public.identity_verification_submissions;
CREATE POLICY identity_verification_select_own_or_admin
  ON public.identity_verification_submissions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

REVOKE ALL ON public.identity_verification_submissions FROM anon, authenticated;
GRANT SELECT ON public.identity_verification_submissions TO authenticated;

DROP TRIGGER IF EXISTS identity_verification_updated_at
  ON public.identity_verification_submissions;
CREATE TRIGGER identity_verification_updated_at
  BEFORE UPDATE ON public.identity_verification_submissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.identity_verification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL
    REFERENCES public.identity_verification_submissions(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status_from text,
  status_to text NOT NULL
    CHECK (status_to IN ('pending', 'needs_correction', 'verified', 'rejected')),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.identity_verification_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_identity_verification_events_submission
  ON public.identity_verification_events (submission_id, created_at DESC);

DROP POLICY IF EXISTS identity_verification_events_select_own_or_admin
  ON public.identity_verification_events;
CREATE POLICY identity_verification_events_select_own_or_admin
  ON public.identity_verification_events
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

REVOKE ALL ON public.identity_verification_events FROM anon, authenticated;
GRANT SELECT ON public.identity_verification_events TO authenticated;

CREATE OR REPLACE FUNCTION public.audit_identity_verification_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.identity_verification_events (
      submission_id, user_id, status_from, status_to, actor_id
    ) VALUES (NEW.id, NEW.user_id, NULL, NEW.status, public.logiran_request_uid());
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.identity_verification_events (
      submission_id, user_id, status_from, status_to, actor_id
    ) VALUES (NEW.id, NEW.user_id, OLD.status, NEW.status, public.logiran_request_uid());
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS identity_verification_status_audit
  ON public.identity_verification_submissions;
CREATE TRIGGER identity_verification_status_audit
  AFTER INSERT OR UPDATE OF status ON public.identity_verification_submissions
  FOR EACH ROW EXECUTE FUNCTION public.audit_identity_verification_status();

-- The private Storage bucket and its object policies must be provisioned using
-- the privileged Supabase Storage API; this migration does not write storage.*.

CREATE OR REPLACE FUNCTION public.submit_identity_verification(
  p_user_id uuid,
  p_user_role text,
  p_national_id_fingerprint text,
  p_national_id_last4 text,
  p_identity_document_path text,
  p_face_photo_path text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_submission_id uuid;
BEGIN
  IF COALESCE(public.logiran_request_jwt() ->> 'role', '') <> 'service_role' THEN
    RAISE EXCEPTION 'SERVICE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  IF p_user_id IS NULL OR p_user_role IS NULL OR p_user_role NOT IN ('driver', 'shipper') THEN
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

  INSERT INTO public.identity_verification_submissions (
    user_id, user_role, status, review_method, national_id_fingerprint,
    national_id_last4, identity_document_path, face_photo_path
  ) VALUES (
    p_user_id, p_user_role, 'pending', 'manual', lower(p_national_id_fingerprint),
    p_national_id_last4, p_identity_document_path, p_face_photo_path
  ) RETURNING id INTO v_submission_id;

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
$function$;

CREATE OR REPLACE FUNCTION public.review_identity_verification(
  p_submission_id uuid,
  p_status text,
  p_reviewer_note text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_submission public.identity_verification_submissions%ROWTYPE;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = v_actor AND role = 'admin' AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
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
        verification_note = p_reviewer_note
    WHERE user_id = v_submission.user_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'DRIVER_PROFILE_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  ELSE
    UPDATE public.shipper_profiles
    SET verification_status =
          CASE WHEN p_status = 'verified' THEN 'verified' ELSE 'rejected' END,
        verification_note = p_reviewer_note
    WHERE user_id = v_submission.user_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'SHIPPER_PROFILE_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_identity_verification(uuid, text, text, text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_identity_verification(uuid, text, text, text, text, text)
  TO service_role;
REVOKE ALL ON FUNCTION public.review_identity_verification(uuid, text, text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_identity_verification(uuid, text, text)
  TO authenticated;

-- SECURITY DEFINER functions use the dedicated NOLOGIN/NOBYPASSRLS owner.
GRANT ALL PRIVILEGES ON public.identity_verification_submissions,
  public.identity_verification_events TO logiran_owner;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO logiran_owner;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO logiran_owner;

ALTER TABLE public.identity_verification_submissions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.identity_verification_events FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS logiran_owner_access ON public.identity_verification_submissions;
CREATE POLICY logiran_owner_access
  ON public.identity_verification_submissions
  FOR ALL TO logiran_owner USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS logiran_owner_access ON public.identity_verification_events;
CREATE POLICY logiran_owner_access
  ON public.identity_verification_events
  FOR ALL TO logiran_owner USING (true) WITH CHECK (true);

ALTER FUNCTION public.audit_identity_verification_status() OWNER TO logiran_owner;
ALTER FUNCTION public.submit_identity_verification(uuid, text, text, text, text, text)
  OWNER TO logiran_owner;
ALTER FUNCTION public.review_identity_verification(uuid, text, text)
  OWNER TO logiran_owner;
