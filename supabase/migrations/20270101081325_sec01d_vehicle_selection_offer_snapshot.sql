-- SEC-01D: enforce one driver-selected approved vehicle and preserve offer-time snapshots.
-- Additive and backward-compatible. This migration is source-controlled only; do not
-- apply it to Supabase Production without separate explicit deployment approval.

ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT false;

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
  v_actor uuid := public.logiran_request_uid();
  v_vehicle public.vehicles%ROWTYPE;
  v_vehicle_id uuid;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('driver') THEN
    RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_vehicle_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'VEHICLE_SELECTION_INVALID' USING ERRCODE = '22023';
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
    ) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE = '42501';
    END IF;
    RETURN v_vehicle_id;
  END IF;

  -- Serialize vehicle switches and offer creation for this driver.
  -- Match create_offer lock order (membership, then profile) to avoid deadlocks.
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
  v_actor uuid := public.logiran_request_uid();
  v_vehicle public.vehicles%ROWTYPE;
  v_driver_id uuid;
  v_driver_verified boolean;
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
  v_actor uuid := public.logiran_request_uid();
  v_cargo public.cargo%ROWTYPE;
  v_vehicle public.vehicles%ROWTYPE;
  v_offer_id uuid;
  v_rate numeric(5,2) := 0;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('driver') THEN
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
    IF NOT public.has_active_role('driver')
      OR NOT EXISTS (
        SELECT 1 FROM public.offers
        WHERE id = v_offer_id AND driver_id = v_actor
      ) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE = '42501';
    END IF;
    RETURN v_offer_id;
  END IF;

  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = v_actor AND role = 'driver' AND status = 'active'
  FOR UPDATE;
  PERFORM 1 FROM public.profiles
  WHERE id = v_actor AND status = 'active'
  FOR UPDATE;
  IF NOT EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_actor AND role = 'driver' AND status = 'active'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_actor AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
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

  SELECT * INTO v_cargo
  FROM public.cargo
  WHERE id = p_cargo_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0002';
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
