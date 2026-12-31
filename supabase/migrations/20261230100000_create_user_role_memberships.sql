-- LOGIRAN incremental driver/shipper membership foundation (INF-01, stage A).
-- Production compatibility: the live profiles table currently has no role column.
-- Keep the new column nullable so legacy profiles are never assigned an inferred role.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role text;

DO $profile_role_compat$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND conname = 'profiles_role_compat_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_role_compat_check
      CHECK (role IS NULL OR role IN ('driver', 'shipper', 'admin'));
  END IF;
END;
$profile_role_compat$;

-- Additive only: keep profiles.role and every historical migration unchanged.
-- This migration does not change Supabase Production.

CREATE TABLE IF NOT EXISTS public.user_role_memberships (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('driver', 'shipper')),
  status text NOT NULL CHECK (status IN ('active', 'suspended', 'revoked')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE INDEX IF NOT EXISTS user_role_memberships_active_role_idx
  ON public.user_role_memberships (role, user_id)
  WHERE status = 'active';

CREATE TABLE IF NOT EXISTS public.user_role_membership_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('driver', 'shipper')),
  event_type text NOT NULL CHECK (event_type IN ('requested', 'activated', 'suspended', 'revoked')),
  actor_user_id uuid,
  source text NOT NULL CHECK (source IN ('legacy_backfill', 'admin_console', 'system')),
  reason_code text CHECK (reason_code IS NULL OR length(reason_code) BETWEEN 1 AND 80),
  idempotency_key text NOT NULL UNIQUE CHECK (length(idempotency_key) BETWEEN 1 AND 180),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Production already has a legacy membership schema with an id column and
-- event columns named action/membership_id/actor_id. Bridge it additively so the
-- new membership API can coexist without dropping legacy history or keys.
ALTER TABLE public.user_role_memberships
  ADD COLUMN IF NOT EXISTS granted_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.user_role_membership_events
  ADD COLUMN IF NOT EXISTS event_type text,
  ADD COLUMN IF NOT EXISTS actor_user_id uuid,
  ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS reason_code text,
  ADD COLUMN IF NOT EXISTS idempotency_key text,
  ADD COLUMN IF NOT EXISTS occurred_at timestamptz;

DO $membership_legacy_bridge$
DECLARE
  v_has_legacy_action boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'user_role_membership_events'
      AND column_name = 'action'
  ) INTO v_has_legacy_action;

  IF v_has_legacy_action THEN
    IF EXISTS (
      SELECT 1 FROM public.user_role_membership_events
      WHERE action NOT IN ('requested','activated','suspended','revoked')
    ) THEN
      RAISE EXCEPTION 'Production membership event contains an unsupported legacy action; reconcile it before upgrading.';
    END IF;

    EXECUTE $sql$
      UPDATE public.user_role_membership_events
      SET event_type = COALESCE(event_type, action),
          actor_user_id = COALESCE(actor_user_id, actor_id),
          source = COALESCE(source, 'legacy_backfill'),
          idempotency_key = COALESCE(idempotency_key, 'legacy-membership-event-v1:' || id::text),
          occurred_at = COALESCE(occurred_at, created_at)
      WHERE event_type IS NULL
         OR source IS NULL
         OR idempotency_key IS NULL
         OR occurred_at IS NULL
    $sql$;

    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'user_role_membership_events'
        AND column_name = 'membership_id'
    ) THEN
      ALTER TABLE public.user_role_membership_events
        ALTER COLUMN membership_id DROP NOT NULL;
    END IF;
    ALTER TABLE public.user_role_membership_events
      ALTER COLUMN action DROP NOT NULL;
  ELSE
    UPDATE public.user_role_membership_events
    SET source = COALESCE(source, 'system'),
        idempotency_key = COALESCE(idempotency_key, 'membership-event-v1:' || id::text),
        occurred_at = COALESCE(occurred_at, created_at)
    WHERE source IS NULL OR idempotency_key IS NULL OR occurred_at IS NULL;
  END IF;

  UPDATE public.user_role_membership_events
  SET reason_code = NULL
  WHERE reason_code IS NOT NULL AND length(reason_code) NOT BETWEEN 1 AND 80;
END;
$membership_legacy_bridge$;

ALTER TABLE public.user_role_membership_events
  ALTER COLUMN event_type SET NOT NULL,
  ALTER COLUMN source SET NOT NULL,
  ALTER COLUMN idempotency_key SET NOT NULL,
  ALTER COLUMN occurred_at SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS user_role_membership_events_idempotency_key_uidx
  ON public.user_role_membership_events (idempotency_key);

DO $membership_legacy_constraints$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_role_membership_events'
      AND column_name = 'action'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.user_role_membership_events'::regclass
      AND conname = 'user_role_membership_events_event_type_compat_check'
  ) THEN
    ALTER TABLE public.user_role_membership_events
      ADD CONSTRAINT user_role_membership_events_event_type_compat_check
      CHECK (event_type IN ('requested','activated','suspended','revoked'));
    ALTER TABLE public.user_role_membership_events
      ADD CONSTRAINT user_role_membership_events_source_compat_check
      CHECK (source IN ('legacy_backfill','admin_console','system'));
    ALTER TABLE public.user_role_membership_events
      ADD CONSTRAINT user_role_membership_events_idempotency_key_compat_check
      CHECK (length(idempotency_key) BETWEEN 1 AND 180);
    ALTER TABLE public.user_role_membership_events
      ADD CONSTRAINT user_role_membership_events_reason_code_compat_check
      CHECK (reason_code IS NULL OR length(reason_code) BETWEEN 1 AND 80);
  END IF;
END;
$membership_legacy_constraints$;

CREATE INDEX IF NOT EXISTS user_role_membership_events_user_time_idx
  ON public.user_role_membership_events (user_id, occurred_at DESC);

ALTER TABLE public.user_role_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_role_membership_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_role_memberships_select_own
  ON public.user_role_memberships;
CREATE POLICY user_role_memberships_select_own
  ON public.user_role_memberships
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_role_membership_events_select_own
  ON public.user_role_membership_events;
CREATE POLICY user_role_membership_events_select_own
  ON public.user_role_membership_events
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

REVOKE ALL ON TABLE public.user_role_memberships
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.user_role_membership_events
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.user_role_memberships,
  public.user_role_membership_events TO authenticated;
GRANT ALL ON TABLE public.user_role_memberships,
  public.user_role_membership_events TO service_role;

DROP TRIGGER IF EXISTS user_role_membership_events_append_only
  ON public.user_role_membership_events;
CREATE TRIGGER user_role_membership_events_append_only
  BEFORE UPDATE OR DELETE ON public.user_role_membership_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();

-- Backfill only active/suspended driver and shipper accounts. Pending profiles
-- remain without an active membership until the controlled provisioning flow is added.
-- Legacy admin profiles are deliberately excluded from this public role model.
WITH legacy_memberships AS (
  SELECT profile.id AS user_id,
         profile.role,
         CASE profile.status
           WHEN 'suspended' THEN 'suspended'
           ELSE 'active'
         END AS membership_status,
         profile.created_at,
         profile.updated_at
  FROM public.profiles AS profile
  WHERE profile.role IN ('driver', 'shipper')
    AND profile.status IN ('active', 'suspended')
),
inserted_memberships AS (
  INSERT INTO public.user_role_memberships (
    user_id, role, status, granted_at, created_at, updated_at
  )
  SELECT user_id, role, membership_status, created_at, created_at, updated_at
  FROM legacy_memberships
  ON CONFLICT (user_id, role) DO NOTHING
  RETURNING user_id, role, status, created_at
)
INSERT INTO public.user_role_membership_events (
  user_id, role, event_type, source, reason_code, idempotency_key, occurred_at
)
SELECT user_id,
       role,
       CASE status WHEN 'suspended' THEN 'suspended' ELSE 'activated' END,
       'legacy_backfill',
       'legacy_profile_backfill',
       'legacy-backfill-v1:' || user_id::text || ':' || role,
       created_at
FROM inserted_memberships
ON CONFLICT (idempotency_key) DO NOTHING;

DO $$
DECLARE
  v_legacy_admin_count bigint;
  v_pending_count bigint;
BEGIN
  SELECT count(*) INTO v_legacy_admin_count
  FROM public.profiles WHERE role = 'admin';
  SELECT count(*) INTO v_pending_count
  FROM public.profiles
  WHERE role IN ('driver', 'shipper') AND status = 'pending';

  RAISE NOTICE 'INF-01 preflight: % legacy admin profile(s) excluded from public memberships',
    v_legacy_admin_count;
  RAISE NOTICE 'INF-01 preflight: % pending driver/shipper profile(s) left without membership',
    v_pending_count;
END;
$$;
