-- Server-only access to the dedicated identity fingerprint key.
-- The key is generated once and stored encrypted in Supabase Vault.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM vault.decrypted_secrets
    WHERE name = 'logiran_identity_hmac_v1'
  ) THEN
    RAISE EXCEPTION 'LOGIRAN_IDENTITY_HMAC_SECRET_MISSING';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.logiran_identity_hmac_secret()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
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
$function$;

REVOKE ALL ON FUNCTION public.logiran_identity_hmac_secret()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.logiran_identity_hmac_secret()
  TO service_role;

-- Audit trail for privileged access to identity document URLs.
CREATE TABLE IF NOT EXISTS public.identity_verification_access_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL
    REFERENCES public.identity_verification_submissions(id) ON DELETE RESTRICT,
  actor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  file_kind text NOT NULL CHECK (file_kind IN ('identity_document', 'face_photo')),
  request_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.identity_verification_access_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_verification_access_events FORCE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_identity_access_submission_created
  ON public.identity_verification_access_events (submission_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_identity_access_actor_created
  ON public.identity_verification_access_events (actor_id, created_at DESC);

REVOKE ALL ON public.identity_verification_access_events
  FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.identity_verification_access_events TO service_role;
REVOKE ALL ON SEQUENCE public.identity_verification_access_events_id_seq
  FROM PUBLIC, anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.identity_verification_access_events_id_seq
  TO service_role;
