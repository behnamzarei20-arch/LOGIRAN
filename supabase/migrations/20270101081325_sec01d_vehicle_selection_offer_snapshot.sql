-- SEC-01D: enforce one driver-selected approved vehicle and preserve offer-time snapshots.
-- Production already has this legacy switch; ensure fresh installs expose the same contract.
ALTER TABLE public.cargo
  ADD COLUMN IF NOT EXISTS accept_offers boolean NOT NULL DEFAULT false;

-- The legacy Production schema has this private-to-the-server idempotency table;
-- create it on fresh installs as well, with no direct client access.
CREATE TABLE IF NOT EXISTS public.idempotency_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  operation_name text NOT NULL,
  idempotency_key uuid NOT NULL,
  payload_hash text NOT NULL,
  response jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (actor_id, operation_name, idempotency_key)
);

-- The table has no client grants. Preserve access for the existing SECURITY DEFINER
-- owner in Production (logiran_owner) and for trusted service-role operations.
REVOKE ALL ON TABLE public.idempotency_records FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.idempotency_records TO service_role;
DO $idempotency_owner_grant$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'GRANT ALL ON TABLE public.idempotency_records TO logiran_owner';
  END IF;
END;
$idempotency_owner_grant$;
ALTER TABLE public.idempotency_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.idempotency_records FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS logiran_owner_access ON public.idempotency_records;
DO $idempotency_owner_policy$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'CREATE POLICY logiran_owner_access ON public.idempotency_records FOR ALL TO logiran_owner USING (true) WITH CHECK (true)';
  END IF;
END;
$idempotency_owner_policy$;

-- Preserve the Production vehicle-review audit trail on fresh installs too.
CREATE TABLE IF NOT EXISTS public.vehicle_verification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE RESTRICT,
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  status_from text,
  status_to text NOT NULL CHECK (status_to IN ('pending_verification','active','inactive')),
  actor_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.vehicle_verification_events
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.vehicle_verification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_verification_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vehicle_verification_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.vehicle_verification_events TO authenticated;
GRANT ALL ON TABLE public.vehicle_verification_events TO service_role;
DO $vehicle_history_owner_grant$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.vehicle_verification_events FROM logiran_owner';
    EXECUTE 'GRANT INSERT ON TABLE public.vehicle_verification_events TO logiran_owner';
  END IF;
END;
$vehicle_history_owner_grant$;

-- Additive and backward-compatible. This migration is source-controlled only; do not
-- apply it to Supabase Production without separate explicit deployment approval.

ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS vehicle_verification_events_vehicle_created_idx
  ON public.vehicle_verification_events(vehicle_id, created_at DESC);
CREATE INDEX IF NOT EXISTS vehicle_verification_events_driver_created_idx
  ON public.vehicle_verification_events(driver_id, created_at DESC);

-- Preserve an existing explicit selection where present; otherwise retain the
-- previous create_offer behavior by selecting the oldest approved vehicle.
WITH ranked AS (
  SELECT
    vehicle.id,
    row_number() OVER (
      PARTITION BY vehicle.driver_id
      ORDER BY vehicle.is_active DESC, vehicle.created_at ASC, vehicle.id ASC
    ) AS position
  FROM public.vehicles AS vehicle
  WHERE vehicle.status = 'active'
)
UPDATE public.vehicles AS vehicle
SET is_active = (ranked.position = 1)
FROM ranked
WHERE ranked.id = vehicle.id
  AND vehicle.is_active IS DISTINCT FROM (ranked.position = 1);

UPDATE public.vehicles
SET is_active = false
WHERE status <> 'active' AND is_active = true;

DO $vehicle_active_constraint$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.vehicles'::regclass
      AND conname = 'vehicles_active_requires_approved_check'
  ) THEN
    ALTER TABLE public.vehicles
      ADD CONSTRAINT vehicles_active_requires_approved_check
      CHECK (NOT is_active OR status = 'active');
  END IF;
END;
$vehicle_active_constraint$;

CREATE UNIQUE INDEX IF NOT EXISTS vehicles_one_active_per_driver_idx
  ON public.vehicles(driver_id)
  WHERE is_active = true;

ALTER TABLE public.offers
  ADD COLUMN IF NOT EXISTS vehicle_snapshot jsonb;

-- Historical offers get the exact vehicle data still available in the linked row.
-- If a historical vehicle row is no longer available, record that limitation
-- explicitly instead of fabricating a snapshot.
UPDATE public.offers AS offer
SET vehicle_snapshot = jsonb_build_object(
  'snapshot_version', 1,
  'vehicle_id', vehicle.id,
  'plate_number', vehicle.plate_number,
  'vehicle_type', vehicle.vehicle_type,
  'capacity_kg', vehicle.capacity_kg,
  'capacity_volume', vehicle.capacity_volume,
  'length_m', vehicle.length_m,
  'width_m', vehicle.width_m,
  'height_m', vehicle.height_m,
  'captured_at', offer.created_at,
  'legacy_backfill', true
)
FROM public.vehicles AS vehicle
WHERE offer.vehicle_snapshot IS NULL
  AND offer.vehicle_id = vehicle.id;

UPDATE public.offers AS offer
SET vehicle_snapshot = jsonb_build_object(
  'snapshot_version', 1,
  'legacy_snapshot_unavailable', true,
  'captured_at', offer.created_at
)
WHERE offer.vehicle_snapshot IS NULL;

ALTER TABLE public.offers
  ALTER COLUMN vehicle_snapshot SET NOT NULL;

DO $offer_snapshot_constraint$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.offers'::regclass
      AND conname = 'offers_vehicle_snapshot_object_check'
  ) THEN
    ALTER TABLE public.offers
      ADD CONSTRAINT offers_vehicle_snapshot_object_check
      CHECK (
        jsonb_typeof(vehicle_snapshot) = 'object'
        AND vehicle_snapshot <> '{}'::jsonb
      );
  END IF;
END;
$offer_snapshot_constraint$;

CREATE OR REPLACE FUNCTION private.prevent_offer_vehicle_snapshot_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.vehicle_snapshot IS DISTINCT FROM OLD.vehicle_snapshot THEN
    RAISE EXCEPTION 'OFFER_VEHICLE_SNAPSHOT_IMMUTABLE'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.prevent_offer_vehicle_snapshot_mutation()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS offers_vehicle_snapshot_immutable ON public.offers;
CREATE TRIGGER offers_vehicle_snapshot_immutable
  BEFORE UPDATE OF vehicle_snapshot ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION private.prevent_offer_vehicle_snapshot_mutation();

-- No client may bypass the approved server-side vehicle/offer workflows.
REVOKE INSERT, UPDATE, DELETE ON public.vehicles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.vehicles TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.offers FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.offers TO authenticated;

CREATE OR REPLACE FUNCTION public.set_active_vehicle(
  p_vehicle_id uuid,
  p_idempotency_key uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_vehicle public.vehicles%ROWTYPE;
  v_vehicle_id uuid;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_vehicle_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'VEHICLE_SELECTION_INVALID' USING ERRCODE = '22023';
  END IF;

  -- Global authorization/idempotency order: membership -> profile -> idempotency.
  -- Apply it to both fresh requests and replays so a replay cannot reverse the order.
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = v_actor AND role = 'driver' AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  PERFORM 1 FROM public.profiles
  WHERE id = v_actor AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = '42501';
  END IF;

  v_payload_hash := md5(jsonb_build_object('vehicle_id', p_vehicle_id)::text);
  INSERT INTO public.idempotency_records(actor_id, operation_name, idempotency_key, payload_hash)
  VALUES (v_actor, 'set_active_vehicle', p_idempotency_key, v_payload_hash)
  ON CONFLICT (actor_id, operation_name, idempotency_key) DO NOTHING;

  IF NOT FOUND THEN
    SELECT payload_hash, response
      INTO v_saved_hash, v_response
    FROM public.idempotency_records
    WHERE actor_id = v_actor
      AND operation_name = 'set_active_vehicle'
      AND idempotency_key = p_idempotency_key
    FOR UPDATE;

    IF v_saved_hash IS DISTINCT FROM v_payload_hash THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE = '22023';
    END IF;
    IF v_response IS NULL THEN
      RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE = '40001';
    END IF;

    v_vehicle_id := (v_response ->> 'vehicle_id')::uuid;
    IF NOT EXISTS (
      SELECT 1 FROM public.vehicles
      WHERE id = v_vehicle_id AND driver_id = v_actor
    ) OR NOT EXISTS (
      SELECT 1 FROM public.user_role_memberships
      WHERE user_id = v_actor AND role = 'driver' AND status = 'active'
    ) OR NOT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = v_actor AND status = 'active'
    ) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE = '42501';
    END IF;
    RETURN v_vehicle_id;
  END IF;

  PERFORM 1 FROM public.driver_profiles
  WHERE user_id = v_actor AND verification_status = 'verified'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_vehicle
  FROM public.vehicles
  WHERE id = p_vehicle_id AND driver_id = v_actor
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'VEHICLE_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF v_vehicle.status <> 'active' THEN
    RAISE EXCEPTION 'VEHICLE_NOT_APPROVED' USING ERRCODE = '42501';
  END IF;

  UPDATE public.vehicles
  SET is_active = false
  WHERE driver_id = v_actor AND is_active = true AND id <> p_vehicle_id;

  UPDATE public.vehicles
  SET is_active = true
  WHERE id = p_vehicle_id AND driver_id = v_actor;

  v_response := jsonb_build_object('vehicle_id', p_vehicle_id);
  UPDATE public.idempotency_records
  SET response = v_response
  WHERE actor_id = v_actor
    AND operation_name = 'set_active_vehicle'
    AND idempotency_key = p_idempotency_key;

  RETURN p_vehicle_id;
END;
$$;

REVOKE ALL ON FUNCTION public.set_active_vehicle(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_active_vehicle(uuid, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.has_admin_permission(p_permission text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $permission$
  SELECT auth.uid() IS NOT NULL
    AND (
      EXISTS (
        SELECT 1 FROM private.root_authorities AS root
        WHERE root.user_id = auth.uid() AND root.is_active = true
      )
      OR EXISTS (
        SELECT 1 FROM private.admin_memberships AS membership
        WHERE membership.user_id = auth.uid()
          AND membership.is_active = true
          AND CASE p_permission
            WHEN 'identity.read' THEN membership.staff_role = 'identity'
            WHEN 'identity.review' THEN membership.staff_role = 'identity'
            WHEN 'support.read' THEN membership.staff_role = 'support'
            WHEN 'support.manage' THEN membership.staff_role = 'support'
            WHEN 'finance.read' THEN membership.staff_role = 'finance'
            WHEN 'operations.read' THEN membership.staff_role = 'operations'
            WHEN 'operations.manage' THEN membership.staff_role = 'operations'
            WHEN 'vehicle.review' THEN membership.staff_role = 'operations'
            WHEN 'technical.read' THEN membership.staff_role = 'technical'
            WHEN 'analytics.identity.read' THEN membership.staff_role = 'identity'
            WHEN 'analytics.support.read' THEN membership.staff_role = 'support'
            WHEN 'analytics.finance.read' THEN membership.staff_role = 'finance'
            WHEN 'analytics.operations.read' THEN membership.staff_role = 'operations'
            WHEN 'analytics.technical.read' THEN membership.staff_role = 'technical'
            ELSE false
          END
      )
    );
$permission$;

GRANT EXECUTE ON FUNCTION private.has_admin_permission(text) TO authenticated, service_role;
DROP POLICY IF EXISTS vehicle_verification_events_read_own_or_admin
  ON public.vehicle_verification_events;
CREATE POLICY vehicle_verification_events_read_own_or_admin
  ON public.vehicle_verification_events
  FOR SELECT TO authenticated
  USING (
    driver_id = auth.uid()
    OR private.has_admin_permission('vehicle.review')
  );

DROP POLICY IF EXISTS logiran_owner_access ON public.vehicle_verification_events;
DROP POLICY IF EXISTS logiran_owner_insert ON public.vehicle_verification_events;
DO $vehicle_event_owner_policy$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'GRANT INSERT ON TABLE public.vehicle_verification_events TO logiran_owner';
    EXECUTE 'CREATE POLICY logiran_owner_insert ON public.vehicle_verification_events FOR INSERT TO logiran_owner WITH CHECK (true)';
  END IF;
END;
$vehicle_event_owner_policy$;

CREATE OR REPLACE FUNCTION private.prevent_vehicle_verification_event_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'VEHICLE_VERIFICATION_EVENT_IMMUTABLE'
    USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION private.prevent_vehicle_verification_event_mutation()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS vehicle_verification_events_append_only
  ON public.vehicle_verification_events;
CREATE TRIGGER vehicle_verification_events_append_only
  BEFORE UPDATE OR DELETE ON public.vehicle_verification_events
  FOR EACH ROW
  EXECUTE FUNCTION private.prevent_vehicle_verification_event_mutation();


DO $permission_owner_grant$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner') THEN
    EXECUTE 'GRANT USAGE ON SCHEMA private TO logiran_owner';
    EXECUTE 'GRANT EXECUTE ON FUNCTION private.has_admin_permission(text) TO logiran_owner';
  END IF;
END;
$permission_owner_grant$;

CREATE OR REPLACE FUNCTION public.review_vehicle(
  p_vehicle_id uuid,
  p_status text,
  p_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_vehicle public.vehicles%ROWTYPE;
  v_driver_id uuid;
  v_driver_verified boolean;
BEGIN
  IF v_actor IS NULL OR NOT private.has_admin_permission('vehicle.review') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;
  PERFORM 1 FROM public.profiles
  WHERE id = v_actor AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_status IS NULL OR p_status NOT IN ('active', 'inactive') THEN
    RAISE EXCEPTION 'INVALID_VEHICLE_REVIEW_STATUS' USING ERRCODE = '22023';
  END IF;

  SELECT driver_id INTO v_driver_id
  FROM public.vehicles
  WHERE id = p_vehicle_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'VEHICLE_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  SELECT (verification_status = 'verified') INTO v_driver_verified
  FROM public.driver_profiles
  WHERE user_id = v_driver_id
  FOR UPDATE;
  IF p_status = 'active' AND NOT COALESCE(v_driver_verified, false) THEN
    RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_vehicle
  FROM public.vehicles
  WHERE id = p_vehicle_id
  FOR UPDATE;
  IF NOT FOUND OR v_vehicle.driver_id <> v_driver_id THEN
    RAISE EXCEPTION 'VEHICLE_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.vehicles
  SET status = p_status,
      is_active = CASE WHEN p_status = 'inactive' THEN false ELSE is_active END
  WHERE id = p_vehicle_id;

  INSERT INTO public.vehicle_verification_events(
    vehicle_id, driver_id, status_from, status_to, actor_id, note
  ) VALUES (
    p_vehicle_id, v_vehicle.driver_id, v_vehicle.status, p_status, v_actor, p_note
  );
END;
$$;

REVOKE ALL ON FUNCTION public.review_vehicle(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_vehicle(uuid, text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_offer(
  p_cargo_id uuid,
  p_offered_price_toman numeric,
  p_message text DEFAULT NULL,
  p_idempotency_key uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_cargo public.cargo%ROWTYPE;
  v_vehicle public.vehicles%ROWTYPE;
  v_offer_id uuid;
  v_rate numeric(5,2) := 0;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE = '22023';
  END IF;
  IF p_offered_price_toman IS NULL OR p_offered_price_toman <= 0 THEN
    RAISE EXCEPTION 'OFFER_PRICE_INVALID' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_cargo FROM public.cargo WHERE id = p_cargo_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  -- Global authorization/idempotency order: membership -> profile -> idempotency.
  -- Keep both fresh requests and replays on the same row-lock path.
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = v_actor AND role = 'driver' AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  PERFORM 1 FROM public.profiles
  WHERE id = v_actor AND status = 'active'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = '42501';
  END IF;

  v_payload_hash := md5(jsonb_build_object(
    'cargo_id', p_cargo_id,
    'offered_price_toman', p_offered_price_toman,
    'message', p_message
  )::text);

  INSERT INTO public.idempotency_records(actor_id, operation_name, idempotency_key, payload_hash)
  VALUES (v_actor, 'create_offer', p_idempotency_key, v_payload_hash)
  ON CONFLICT (actor_id, operation_name, idempotency_key) DO NOTHING;

  IF NOT FOUND THEN
    SELECT payload_hash, response
      INTO v_saved_hash, v_response
    FROM public.idempotency_records
    WHERE actor_id = v_actor
      AND operation_name = 'create_offer'
      AND idempotency_key = p_idempotency_key
    FOR UPDATE;

    IF v_saved_hash <> v_payload_hash THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE = '22023';
    END IF;
    IF v_response IS NULL THEN
      RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE = '40001';
    END IF;

    v_offer_id := (v_response ->> 'offer_id')::uuid;
    IF NOT EXISTS (
        SELECT 1 FROM public.user_role_memberships
        WHERE user_id = v_actor AND role = 'driver' AND status = 'active'
      ) OR NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = v_actor AND status = 'active'
      ) OR NOT EXISTS (
        SELECT 1 FROM public.offers
        WHERE id = v_offer_id AND driver_id = v_actor
      ) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE = '42501';
    END IF;
    RETURN v_offer_id;
  END IF;

  -- Global offer lock order: cargo, driver profile, then vehicle.
  -- Keep this aligned with execute_cargo_operation(create_offer/accept_offer).
  SELECT * INTO v_cargo
  FROM public.cargo
  WHERE id = p_cargo_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  PERFORM 1 FROM public.driver_profiles
  WHERE user_id = v_actor AND verification_status = 'verified'
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_vehicle
  FROM public.vehicles
  WHERE driver_id = v_actor
    AND status = 'active'
    AND is_active = true
  LIMIT 1
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_VEHICLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF v_cargo.status <> 'open' OR NOT v_cargo.accept_offers THEN
    RAISE EXCEPTION 'CARGO_NOT_ACCEPTING_OFFERS' USING ERRCODE = '42501';
  END IF;
  IF v_cargo.required_vehicle_type IS NOT NULL
    AND v_cargo.required_vehicle_type <> 'any'
    AND v_vehicle.vehicle_type <> v_cargo.required_vehicle_type THEN
    RAISE EXCEPTION 'VEHICLE_TYPE_MISMATCH' USING ERRCODE = '42501';
  END IF;
  IF v_cargo.weight_kg > 0 AND v_vehicle.capacity_kg < v_cargo.weight_kg THEN
    RAISE EXCEPTION 'VEHICLE_CAPACITY_INSUFFICIENT' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.offers
    WHERE cargo_id = p_cargo_id AND driver_id = v_actor
  ) THEN
    RAISE EXCEPTION 'OFFER_ALREADY_EXISTS' USING ERRCODE = '23505';
  END IF;

  SELECT rate_percent INTO v_rate
  FROM public.commission_settings
  WHERE is_active = true
  ORDER BY updated_at DESC
  LIMIT 1;

  INSERT INTO public.offers(
    cargo_id, driver_id, vehicle_id, vehicle_snapshot,
    offered_price_toman, commission_rate, commission_amount, message, status
  ) VALUES (
    p_cargo_id,
    v_actor,
    v_vehicle.id,
    jsonb_build_object(
      'snapshot_version', 1,
      'vehicle_id', v_vehicle.id,
      'plate_number', v_vehicle.plate_number,
      'vehicle_type', v_vehicle.vehicle_type,
      'capacity_kg', v_vehicle.capacity_kg,
      'capacity_volume', v_vehicle.capacity_volume,
      'length_m', v_vehicle.length_m,
      'width_m', v_vehicle.width_m,
      'height_m', v_vehicle.height_m,
      'captured_at', now()
    ),
    p_offered_price_toman,
    COALESCE(v_rate, 0),
    round(p_offered_price_toman * COALESCE(v_rate, 0) / 100),
    NULLIF(trim(COALESCE(p_message, '')), ''),
    'pending'
  )
  RETURNING id INTO v_offer_id;

  INSERT INTO public.notifications(user_id, type, title, body, related_id)
  VALUES (
    v_cargo.shipper_id,
    'offer_received',
    'پیشنهاد جدید دریافت شد',
    NULL,
    p_cargo_id
  );

  v_response := jsonb_build_object('offer_id', v_offer_id);
  UPDATE public.idempotency_records
  SET response = v_response
  WHERE actor_id = v_actor
    AND operation_name = 'create_offer'
    AND idempotency_key = p_idempotency_key;

  RETURN v_offer_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_offer(uuid, numeric, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_offer(uuid, numeric, text, uuid) TO authenticated, service_role;

-- Keep the service-role cargo operation boundary aligned with the selected vehicle rule.
CREATE OR REPLACE FUNCTION public.execute_cargo_operation(
  p_actor_user_id uuid,
  p_action text,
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
  v_role text;
  v_target_driver_id uuid;
  v_existing private.operation_idempotency%ROWTYPE;
  v_origin private.geo_places%ROWTYPE;
  v_destination private.geo_places%ROWTYPE;
  v_cargo public.cargo%ROWTYPE;
  v_offer public.offers%ROWTYPE;
  v_vehicle public.vehicles%ROWTYPE;
  v_vehicle_id uuid;
  v_cargo_id uuid;
  v_offer_id uuid;
  v_shipment_id uuid;
  v_entity_id uuid;
  v_entity_type text;
  v_event_name text;
  v_event_key text;
  v_route_changed boolean := false;
  v_route_version integer;
  v_agreed_price numeric(14,0);
  v_result jsonb;
BEGIN
  IF p_actor_user_id IS NULL
    OR p_action IS NULL
    OR p_action NOT IN ('create_cargo','update_cargo','cancel_cargo','delete_cargo','create_offer','accept_offer')
    OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
  THEN
    RAISE EXCEPTION 'CARGO_OPERATION_INVALID' USING ERRCODE = 'P0001';
  END IF;

  -- accept_offer is the only two-party operation in this RPC. Snapshot the
  -- target driver first, then lock both memberships in (user_id, role) order,
  -- then both profiles in user_id order. Revalidate under those row locks.
  IF p_action = 'accept_offer' THEN
    IF NOT (p_payload ? 'offer_id')
      OR EXISTS (
        SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
        WHERE item.key <> ALL (ARRAY['offer_id']::text[])
      ) THEN
      RAISE EXCEPTION 'OFFER_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    v_offer_id := (p_payload->>'offer_id')::uuid;
    SELECT offer.driver_id INTO v_target_driver_id
    FROM public.offers AS offer
    WHERE offer.id = v_offer_id;
    IF NOT FOUND OR v_target_driver_id IS NULL THEN
      RAISE EXCEPTION 'OFFER_NOT_FOUND' USING ERRCODE = 'P0001';
    END IF;
    IF v_target_driver_id = p_actor_user_id THEN
      RAISE EXCEPTION 'CANNOT_ACCEPT_OWN_OFFER' USING ERRCODE = 'P0001';
    END IF;

    PERFORM membership.user_id
    FROM public.user_role_memberships AS membership
    WHERE (membership.user_id = p_actor_user_id AND membership.role = 'shipper')
       OR (membership.user_id = v_target_driver_id AND membership.role = 'driver')
    ORDER BY membership.user_id, membership.role
    FOR UPDATE;

    IF NOT EXISTS (
      SELECT 1 FROM public.user_role_memberships AS membership
      WHERE membership.user_id = p_actor_user_id
        AND membership.role = 'shipper'
        AND membership.status = 'active'
    ) THEN
      RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.user_role_memberships AS membership
      WHERE membership.user_id = v_target_driver_id
        AND membership.role = 'driver'
        AND membership.status = 'active'
    ) THEN
      RAISE EXCEPTION 'DRIVER_ACCOUNT_INACTIVE' USING ERRCODE = 'P0001';
    END IF;

    PERFORM profile.id
    FROM public.profiles AS profile
    WHERE profile.id IN (p_actor_user_id, v_target_driver_id)
    ORDER BY profile.id
    FOR UPDATE;

    IF NOT EXISTS (
      SELECT 1 FROM public.profiles AS profile
      WHERE profile.id = p_actor_user_id AND profile.status = 'active'
    ) THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles AS profile
      WHERE profile.id = v_target_driver_id AND profile.status = 'active'
    ) THEN
      RAISE EXCEPTION 'DRIVER_ACCOUNT_INACTIVE' USING ERRCODE = 'P0001';
    END IF;
    v_role := 'shipper';
  ELSE
    -- All one-party operations follow the same membership -> profile order.
    IF p_action IN ('create_cargo','update_cargo','cancel_cargo','delete_cargo') THEN
      PERFORM 1 FROM public.user_role_memberships AS membership
      WHERE membership.user_id = p_actor_user_id
        AND membership.role = 'shipper'
        AND membership.status = 'active'
      FOR UPDATE;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
      END IF;
      v_role := 'shipper';
    ELSE
      PERFORM 1 FROM public.user_role_memberships AS membership
      WHERE membership.user_id = p_actor_user_id
        AND membership.role = 'driver'
        AND membership.status = 'active'
      FOR UPDATE;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
      END IF;
      v_role := 'driver';
    END IF;

    PERFORM 1 FROM public.profiles AS profile
    WHERE profile.id = p_actor_user_id AND profile.status = 'active'
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  INSERT INTO private.operation_idempotency (
    operation_name, idempotency_key, actor_user_id, request_sha256, state
  ) VALUES (
    p_action, p_idempotency_key, p_actor_user_id, p_request_sha256, 'processing'
  )
  ON CONFLICT (operation_name, idempotency_key) DO NOTHING;

  SELECT operation.* INTO v_existing
  FROM private.operation_idempotency AS operation
  WHERE operation.operation_name = p_action
    AND operation.idempotency_key = p_idempotency_key
  FOR UPDATE;

  IF v_existing.actor_user_id IS DISTINCT FROM p_actor_user_id
    OR v_existing.request_sha256 IS DISTINCT FROM p_request_sha256
  THEN
    RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
  END IF;

  IF v_existing.state = 'completed' THEN
    RETURN jsonb_build_object(
      'ok', true, 'duplicate', true,
      'action', p_action,
      'entity_type', v_existing.result_entity_type,
      'entity_id', v_existing.result_entity_id
    );
  END IF;

  IF p_action = 'create_cargo' THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY[
        'title','description','origin_city_key','destination_city_key','cargo_type',
        'weight_kg','volume','required_vehicle_type','loading_type','pickup_date',
        'delivery_date','price_toman','insurance_required'
      ]::text[])
    ) THEN
      RAISE EXCEPTION 'CARGO_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    IF length(btrim(coalesce(p_payload->>'title',''))) NOT BETWEEN 1 AND 180
      OR length(btrim(coalesce(p_payload->>'cargo_type',''))) = 0
      OR p_payload->>'cargo_type' <> ALL (ARRAY[
        'general','construction','food','industrial','agricultural',
        'hazardous','refrigerated','vehicles','other'
      ]::text[])
      OR p_payload->>'loading_type' NOT IN ('manual','forklift','crane','ramp')
      OR coalesce((p_payload->>'weight_kg')::numeric,0) < 0
      OR coalesce((p_payload->>'price_toman')::numeric,0) < 0
      OR (p_payload ? 'volume' AND p_payload->>'volume' IS NOT NULL AND (p_payload->>'volume')::numeric < 0)
      OR (p_payload ? 'required_vehicle_type' AND nullif(p_payload->>'required_vehicle_type','') IS NOT NULL
        AND p_payload->>'required_vehicle_type' NOT IN ('truck_light','truck_medium','truck_heavy','trailer','pickup','van','any'))
      OR coalesce(p_payload->>'pickup_date','') = ''
    THEN
      RAISE EXCEPTION 'CARGO_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    SELECT place.* INTO v_origin FROM private.geo_places AS place
    WHERE place.city_key = p_payload->>'origin_city_key' AND place.is_active = true;
    IF NOT FOUND THEN RAISE EXCEPTION 'ORIGIN_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;

    SELECT place.* INTO v_destination FROM private.geo_places AS place
    WHERE place.city_key = p_payload->>'destination_city_key' AND place.is_active = true;
    IF NOT FOUND THEN RAISE EXCEPTION 'DESTINATION_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;

    INSERT INTO public.cargo (
      shipper_id, title, description, origin_city, destination_city,
      cargo_type, weight_kg, volume, required_vehicle_type, loading_type,
      pickup_date, delivery_date, price_toman, insurance_required, status
    ) VALUES (
      p_actor_user_id, btrim(p_payload->>'title'), nullif(p_payload->>'description',''),
      v_origin.city_name, v_destination.city_name,
      p_payload->>'cargo_type', coalesce((p_payload->>'weight_kg')::numeric,0),
      nullif(p_payload->>'volume','')::numeric,
      nullif(p_payload->>'required_vehicle_type',''), p_payload->>'loading_type',
      (p_payload->>'pickup_date')::date,
      nullif(p_payload->>'delivery_date','')::date,
      coalesce((p_payload->>'price_toman')::numeric,0),
      coalesce((p_payload->>'insurance_required')::boolean,false), 'open'
    ) RETURNING * INTO v_cargo;

    INSERT INTO private.cargo_route_snapshots (
      cargo_id, route_version,
      origin_city_key, origin_province_id, origin_province_name,
      origin_county_id, origin_county_name, origin_city_name,
      destination_city_key, destination_province_id, destination_province_name,
      destination_county_id, destination_county_name, destination_city_name
    ) VALUES (
      v_cargo.id, 1,
      v_origin.city_key, v_origin.province_id, v_origin.province_name,
      v_origin.county_id, v_origin.county_name, v_origin.city_name,
      v_destination.city_key, v_destination.province_id, v_destination.province_name,
      v_destination.county_id, v_destination.county_name, v_destination.city_name
    );

    v_entity_type := 'cargo';
    v_entity_id := v_cargo.id;
    v_event_name := 'cargo.created';

  ELSIF p_action = 'update_cargo' THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY[
        'cargo_id','title','description','origin_city_key','destination_city_key','cargo_type',
        'weight_kg','volume','required_vehicle_type','loading_type','pickup_date',
        'delivery_date','price_toman','insurance_required'
      ]::text[])
    ) OR NOT (p_payload ? 'cargo_id') THEN
      RAISE EXCEPTION 'CARGO_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    v_cargo_id := (p_payload->>'cargo_id')::uuid;
    SELECT cargo.* INTO v_cargo FROM public.cargo AS cargo
    WHERE cargo.id = v_cargo_id AND cargo.shipper_id = p_actor_user_id
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
    IF v_cargo.status <> 'open' THEN RAISE EXCEPTION 'CARGO_NOT_EDITABLE' USING ERRCODE = 'P0001'; END IF;

    v_route_changed := p_payload ? 'origin_city_key' OR p_payload ? 'destination_city_key';
    IF v_route_changed THEN
      IF NOT (p_payload ? 'origin_city_key' AND p_payload ? 'destination_city_key') THEN
        RAISE EXCEPTION 'BOTH_ROUTE_CITIES_REQUIRED' USING ERRCODE = 'P0001';
      END IF;
      SELECT place.* INTO v_origin FROM private.geo_places AS place
      WHERE place.city_key = p_payload->>'origin_city_key' AND place.is_active = true;
      IF NOT FOUND THEN RAISE EXCEPTION 'ORIGIN_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
      SELECT place.* INTO v_destination FROM private.geo_places AS place
      WHERE place.city_key = p_payload->>'destination_city_key' AND place.is_active = true;
      IF NOT FOUND THEN RAISE EXCEPTION 'DESTINATION_CITY_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
    END IF;

    IF p_payload ? 'title' AND length(btrim(coalesce(p_payload->>'title',''))) NOT BETWEEN 1 AND 180
      OR p_payload ? 'cargo_type' AND p_payload->>'cargo_type' <> ALL (ARRAY[
        'general','construction','food','industrial','agricultural','hazardous','refrigerated','vehicles','other'
      ]::text[])
      OR p_payload ? 'loading_type' AND p_payload->>'loading_type' NOT IN ('manual','forklift','crane','ramp')
      OR p_payload ? 'weight_kg' AND (p_payload->>'weight_kg')::numeric < 0
      OR p_payload ? 'price_toman' AND (p_payload->>'price_toman')::numeric < 0
      OR p_payload ? 'volume' AND p_payload->>'volume' IS NOT NULL AND (p_payload->>'volume')::numeric < 0
      OR p_payload ? 'required_vehicle_type' AND nullif(p_payload->>'required_vehicle_type','') IS NOT NULL
        AND p_payload->>'required_vehicle_type' NOT IN ('truck_light','truck_medium','truck_heavy','trailer','pickup','van','any')
    THEN
      RAISE EXCEPTION 'CARGO_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.cargo AS cargo SET
      title = CASE WHEN p_payload ? 'title' THEN btrim(p_payload->>'title') ELSE cargo.title END,
      description = CASE WHEN p_payload ? 'description' THEN nullif(p_payload->>'description','') ELSE cargo.description END,
      origin_city = CASE WHEN v_route_changed THEN v_origin.city_name ELSE cargo.origin_city END,
      destination_city = CASE WHEN v_route_changed THEN v_destination.city_name ELSE cargo.destination_city END,
      cargo_type = CASE WHEN p_payload ? 'cargo_type' THEN p_payload->>'cargo_type' ELSE cargo.cargo_type END,
      weight_kg = CASE WHEN p_payload ? 'weight_kg' THEN (p_payload->>'weight_kg')::numeric ELSE cargo.weight_kg END,
      volume = CASE WHEN p_payload ? 'volume' THEN nullif(p_payload->>'volume','')::numeric ELSE cargo.volume END,
      required_vehicle_type = CASE WHEN p_payload ? 'required_vehicle_type' THEN nullif(p_payload->>'required_vehicle_type','') ELSE cargo.required_vehicle_type END,
      loading_type = CASE WHEN p_payload ? 'loading_type' THEN p_payload->>'loading_type' ELSE cargo.loading_type END,
      pickup_date = CASE WHEN p_payload ? 'pickup_date' THEN (p_payload->>'pickup_date')::date ELSE cargo.pickup_date END,
      delivery_date = CASE WHEN p_payload ? 'delivery_date' THEN nullif(p_payload->>'delivery_date','')::date ELSE cargo.delivery_date END,
      price_toman = CASE WHEN p_payload ? 'price_toman' THEN (p_payload->>'price_toman')::numeric ELSE cargo.price_toman END,
      insurance_required = CASE WHEN p_payload ? 'insurance_required' THEN (p_payload->>'insurance_required')::boolean ELSE cargo.insurance_required END
    WHERE cargo.id = v_cargo_id
    RETURNING cargo.* INTO v_cargo;

    IF v_route_changed THEN
      SELECT coalesce(max(snapshot.route_version),0) + 1 INTO v_route_version
      FROM private.cargo_route_snapshots AS snapshot
      WHERE snapshot.cargo_id = v_cargo.id;
      INSERT INTO private.cargo_route_snapshots (
        cargo_id, route_version,
        origin_city_key, origin_province_id, origin_province_name,
        origin_county_id, origin_county_name, origin_city_name,
        destination_city_key, destination_province_id, destination_province_name,
        destination_county_id, destination_county_name, destination_city_name
      ) VALUES (
        v_cargo.id, v_route_version,
        v_origin.city_key, v_origin.province_id, v_origin.province_name,
        v_origin.county_id, v_origin.county_name, v_origin.city_name,
        v_destination.city_key, v_destination.province_id, v_destination.province_name,
        v_destination.county_id, v_destination.county_name, v_destination.city_name
      );
    END IF;

    v_entity_type := 'cargo';
    v_entity_id := v_cargo.id;
    v_event_name := 'cargo.updated';

  ELSIF p_action IN ('cancel_cargo','delete_cargo') THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY['cargo_id']::text[])
    ) OR NOT (p_payload ? 'cargo_id') THEN
      RAISE EXCEPTION 'CARGO_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    v_cargo_id := (p_payload->>'cargo_id')::uuid;
    SELECT cargo.* INTO v_cargo FROM public.cargo AS cargo
    WHERE cargo.id = v_cargo_id AND cargo.shipper_id = p_actor_user_id
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
    IF v_cargo.status <> 'open' THEN RAISE EXCEPTION 'CARGO_NOT_OPEN' USING ERRCODE = 'P0001'; END IF;
    IF EXISTS (SELECT 1 FROM public.shipments AS shipment WHERE shipment.cargo_id = v_cargo.id) THEN
      RAISE EXCEPTION 'CARGO_HAS_SHIPMENT' USING ERRCODE = 'P0001';
    END IF;

    IF p_action = 'cancel_cargo' THEN
      UPDATE public.cargo SET status = 'cancelled' WHERE id = v_cargo.id;
      UPDATE public.offers SET status = 'rejected'
      WHERE cargo_id = v_cargo.id AND status = 'pending';
      v_event_name := 'cargo.cancelled';
    ELSE
      v_event_name := 'cargo.deleted';
    END IF;

    v_entity_type := 'cargo';
    v_entity_id := v_cargo.id;

    INSERT INTO private.analytics_events (
      event_name, event_version, actor_user_id, actor_role, entity_type, entity_id,
      idempotency_key, source, occurred_at, recorded_at, schema_version, metadata
    ) VALUES (
      v_event_name, 1, p_actor_user_id, v_role, 'cargo', v_cargo.id,
      'cargo-operation:' || p_action || ':' || p_idempotency_key,
      'edge_function', now(), now(), 1, '{}'::jsonb
    );

    IF p_action = 'delete_cargo' THEN
      DELETE FROM public.cargo WHERE id = v_cargo.id;
    END IF;

    v_event_name := NULL;

  ELSIF p_action = 'create_offer' THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY['cargo_id','offered_price_toman','message','estimated_pickup_time']::text[])
    ) OR NOT (p_payload ? 'cargo_id') OR NOT (p_payload ? 'offered_price_toman') THEN
      RAISE EXCEPTION 'OFFER_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    v_cargo_id := (p_payload->>'cargo_id')::uuid;
    SELECT cargo.* INTO v_cargo FROM public.cargo AS cargo
    WHERE cargo.id = v_cargo_id AND cargo.status = 'open'
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_AVAILABLE' USING ERRCODE = 'P0001'; END IF;
    IF v_cargo.shipper_id = p_actor_user_id THEN RAISE EXCEPTION 'CANNOT_OFFER_OWN_CARGO' USING ERRCODE = 'P0001'; END IF;
    IF (p_payload->>'offered_price_toman')::numeric <= 0 THEN
      RAISE EXCEPTION 'OFFER_PRICE_INVALID' USING ERRCODE = 'P0001';
    END IF;

    -- Use the active membership and selected approved vehicle; never trust a
    -- client-supplied vehicle_id. Lock order matches set_active_vehicle.
    PERFORM 1 FROM public.driver_profiles AS driver_profile
    WHERE driver_profile.user_id = p_actor_user_id
      AND driver_profile.verification_status = 'verified'
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE = 'P0001';
    END IF;

    SELECT vehicle.* INTO v_vehicle
    FROM public.vehicles AS vehicle
    WHERE vehicle.driver_id = p_actor_user_id
      AND vehicle.status = 'active'
      AND vehicle.is_active = true
    LIMIT 1
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'ACTIVE_VEHICLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;

    IF v_cargo.required_vehicle_type IS NOT NULL
      AND v_cargo.required_vehicle_type <> 'any'
      AND v_vehicle.vehicle_type <> v_cargo.required_vehicle_type THEN
      RAISE EXCEPTION 'VEHICLE_TYPE_MISMATCH' USING ERRCODE = 'P0001';
    END IF;
    IF v_cargo.weight_kg > 0 AND v_vehicle.capacity_kg < v_cargo.weight_kg THEN
      RAISE EXCEPTION 'VEHICLE_CAPACITY_INSUFFICIENT' USING ERRCODE = 'P0001';
    END IF;

    v_vehicle_id := v_vehicle.id;

    INSERT INTO public.offers (
      cargo_id, driver_id, vehicle_id, vehicle_snapshot,
      offered_price_toman, message, estimated_pickup_time, status
    ) VALUES (
      v_cargo.id, p_actor_user_id, v_vehicle_id,
      jsonb_build_object(
        'snapshot_version', 1,
        'vehicle_id', v_vehicle.id,
        'plate_number', v_vehicle.plate_number,
        'vehicle_type', v_vehicle.vehicle_type,
        'capacity_kg', v_vehicle.capacity_kg,
        'capacity_volume', v_vehicle.capacity_volume,
        'length_m', v_vehicle.length_m,
        'width_m', v_vehicle.width_m,
        'height_m', v_vehicle.height_m,
        'captured_at', now()
      ),
      (p_payload->>'offered_price_toman')::numeric,
      left(nullif(p_payload->>'message',''),500),
      left(nullif(p_payload->>'estimated_pickup_time',''),120),
      'pending'
    ) RETURNING * INTO v_offer;

    v_entity_type := 'offer';
    v_entity_id := v_offer.id;
    v_event_name := 'cargo.offer_created';

  ELSIF p_action = 'accept_offer' THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_object_keys(p_payload) AS item(key)
      WHERE item.key <> ALL (ARRAY['offer_id']::text[])
    ) OR NOT (p_payload ? 'offer_id') THEN
      RAISE EXCEPTION 'OFFER_FIELDS_INVALID' USING ERRCODE = 'P0001';
    END IF;

    v_offer_id := (p_payload->>'offer_id')::uuid;
    SELECT offer.* INTO v_offer FROM public.offers AS offer
    WHERE offer.id = v_offer_id
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'OFFER_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
    IF v_offer.driver_id IS DISTINCT FROM v_target_driver_id THEN
      RAISE EXCEPTION 'OFFER_DRIVER_CHANGED_RETRY' USING ERRCODE = '40001';
    END IF;

    SELECT cargo.* INTO v_cargo FROM public.cargo AS cargo
    WHERE cargo.id = v_offer.cargo_id AND cargo.shipper_id = p_actor_user_id
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
    IF v_offer.status <> 'pending' OR v_cargo.status <> 'open' THEN
      RAISE EXCEPTION 'OFFER_NOT_PENDING' USING ERRCODE = 'P0001';
    END IF;
    -- A later driver selection must not rewrite the offer snapshot. Acceptance
    -- is allowed for the original vehicle while it remains approved.
    SELECT vehicle.* INTO v_vehicle
    FROM public.vehicles AS vehicle
    WHERE vehicle.id = v_offer.vehicle_id
      AND vehicle.driver_id = v_offer.driver_id
      AND vehicle.status = 'active'
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'OFFER_VEHICLE_NOT_APPROVED' USING ERRCODE = 'P0001';
    END IF;
    IF EXISTS (SELECT 1 FROM public.shipments AS shipment WHERE shipment.cargo_id = v_cargo.id) THEN
      RAISE EXCEPTION 'CARGO_ALREADY_HAS_SHIPMENT' USING ERRCODE = 'P0001';
    END IF;

    -- Preserve Production's per-ton pricing behavior without requiring the
    -- optional legacy price_mode column in fresh source-controlled installs.
    v_agreed_price := CASE
      WHEN to_jsonb(v_cargo)->>'price_mode' = 'تنی'
        THEN round(v_offer.offered_price_toman * v_cargo.weight_kg / 1000)
      ELSE v_offer.offered_price_toman
    END;

    INSERT INTO public.shipments (
      cargo_id, shipper_id, driver_id, offer_id, vehicle_id,
      agreed_price_toman, commission_rate, commission_amount, status
    ) VALUES (
      v_cargo.id, p_actor_user_id, v_offer.driver_id, v_offer.id, v_offer.vehicle_id,
      v_agreed_price,
      coalesce(v_offer.commission_rate, 0),
      round(v_agreed_price * coalesce(v_offer.commission_rate, 0) / 100),
      'created'
    ) RETURNING id INTO v_shipment_id;

    UPDATE public.offers SET status = 'accepted' WHERE id = v_offer.id;
    UPDATE public.offers SET status = 'rejected'
    WHERE cargo_id = v_cargo.id AND id <> v_offer.id AND status = 'pending';
    UPDATE public.cargo SET status = 'assigned' WHERE id = v_cargo.id;

    INSERT INTO public.shipment_events (
      shipment_id, event_type, status_from, status_to, created_by
    ) VALUES (v_shipment_id, 'created', NULL, 'created', p_actor_user_id);

    INSERT INTO private.analytics_events (
      event_name, event_version, actor_user_id, actor_role, entity_type, entity_id,
      idempotency_key, source, occurred_at, recorded_at, schema_version, metadata
    ) VALUES
      ('cargo.offer_accepted',1,p_actor_user_id,v_role,'offer',v_offer.id,
        'offer-accepted:' || p_idempotency_key,'edge_function',now(),now(),1,'{}'::jsonb),
      ('shipment.created',1,p_actor_user_id,v_role,'shipment',v_shipment_id,
        'shipment-created:' || p_idempotency_key,'edge_function',now(),now(),1,'{}'::jsonb);

    v_entity_type := 'shipment';
    v_entity_id := v_shipment_id;
    v_event_name := NULL;
  END IF;

  IF v_event_name IS NOT NULL THEN
    v_event_key := 'cargo-operation:' || p_action || ':' || p_idempotency_key;
    INSERT INTO private.analytics_events (
      event_name, event_version, actor_user_id, actor_role, entity_type, entity_id,
      idempotency_key, source, occurred_at, recorded_at, schema_version, metadata
    ) VALUES (
      v_event_name, 1, p_actor_user_id, v_role, v_entity_type, v_entity_id,
      v_event_key, 'edge_function', now(), now(), 1, '{}'::jsonb
    );
  END IF;

  v_result := jsonb_build_object(
    'ok', true, 'duplicate', false, 'action', p_action,
    'entity_type', v_entity_type, 'entity_id', v_entity_id
  );

  UPDATE private.operation_idempotency SET
    state = 'completed',
    result_entity_type = v_entity_type,
    result_entity_id = v_entity_id,
    completed_at = now()
  WHERE operation_name = p_action AND idempotency_key = p_idempotency_key;

  RETURN v_result;
END;
$$;
