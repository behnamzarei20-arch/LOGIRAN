-- Regression harness for the legacy SECURITY DEFINER admin functions still deployed
-- in Supabase Production. This runs only in a dedicated disposable PostgreSQL database.
-- Function bodies below are snapshots read from Production on 2026-12-31.
-- They are intentionally isolated from the current migration-chain test database.

-- Shared Production trigger helper used by updated_at triggers on existing tables.
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  phone text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_role_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('driver','shipper','admin')),
  status text NOT NULL CHECK (status IN ('active','suspended','revoked')),
  granted_by uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE TABLE public.driver_profiles (
  user_id uuid PRIMARY KEY,
  verification_status text NOT NULL,
  verification_note text
);

CREATE TABLE public.shipper_profiles (
  user_id uuid PRIMARY KEY,
  verification_status text NOT NULL,
  verification_note text
);

CREATE TABLE public.identity_verification_submissions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  user_role text NOT NULL,
  status text NOT NULL,
  reviewer_note text,
  reviewed_at timestamptz,
  reviewed_by uuid,
  updated_at timestamptz
);

CREATE TABLE public.vehicles (
  id uuid PRIMARY KEY,
  driver_id uuid NOT NULL,
  status text NOT NULL
);

CREATE TABLE public.vehicle_verification_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  vehicle_id uuid NOT NULL,
  driver_id uuid NOT NULL,
  status_from text,
  status_to text NOT NULL,
  actor_id uuid,
  note text
);

CREATE TABLE public.shipments (
  id uuid PRIMARY KEY,
  cargo_id uuid NOT NULL,
  offer_id uuid NOT NULL,
  vehicle_id uuid NOT NULL,
  shipper_id uuid NOT NULL,
  driver_id uuid NOT NULL,
  status text NOT NULL,
  pickup_time timestamptz,
  delivery_time timestamptz,
  completion_time timestamptz,
  pickup_confirmed boolean NOT NULL DEFAULT false,
  delivery_confirmed boolean NOT NULL DEFAULT false,
  cancellation_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.cargo (
  id uuid PRIMARY KEY,
  status text NOT NULL
);

CREATE TABLE public.offers (
  id uuid PRIMARY KEY
);

CREATE TABLE public.idempotency_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  operation_name text NOT NULL,
  idempotency_key uuid NOT NULL,
  payload_hash text NOT NULL,
  response jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (actor_id, operation_name, idempotency_key)
);

CREATE TABLE public.shipment_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shipment_id uuid NOT NULL,
  event_type text NOT NULL,
  status_from text,
  status_to text NOT NULL,
  note text,
  created_by uuid
);

CREATE TABLE public.notifications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  related_id uuid
);

CREATE OR REPLACE FUNCTION public.logiran_request_uid()
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$ SELECT auth.uid(); $function$;

CREATE OR REPLACE FUNCTION public.has_active_role(p_role text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT CASE WHEN p_role NOT IN ('driver', 'shipper', 'admin') THEN false
    ELSE EXISTS (
      SELECT 1 FROM public.user_role_memberships AS m
      JOIN public.profiles AS p ON p.id = m.user_id
      WHERE m.user_id = public.logiran_request_uid() AND m.role = p_role
        AND m.status = 'active' AND p.status = 'active'
    ) END;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$ SELECT public.has_active_role('admin'); $function$;

-- Match the live helper ACLs: role checks are callable by authenticated users,
-- while request identity extraction is not exposed as a client RPC.
REVOKE ALL ON FUNCTION public.logiran_request_uid() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.logiran_request_uid() TO service_role;
REVOKE ALL ON FUNCTION public.has_active_role(text), public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_role(text), public.is_admin() TO authenticated, service_role;

DO $$
BEGIN
  IF has_function_privilege('anon','public.has_active_role(text)','EXECUTE')
    OR has_function_privilege('anon','public.is_admin()','EXECUTE')
    OR has_function_privilege('authenticated','public.logiran_request_uid()','EXECUTE')
    OR has_function_privilege('anon','public.logiran_request_uid()','EXECUTE') THEN
    RAISE EXCEPTION 'helper function client ACLs are broader than the Production contract';
  END IF;
  IF NOT has_function_privilege('authenticated','public.has_active_role(text)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.is_admin()','EXECUTE')
    OR NOT has_function_privilege('service_role','public.logiran_request_uid()','EXECUTE') THEN
    RAISE EXCEPTION 'helper function grants do not match the Production contract';
  END IF;
END;
$$;

-- Exact Production body snapshot.
CREATE OR REPLACE FUNCTION public.review_identity_verification(
  p_submission_id uuid,
  p_status text,
  p_reviewer_note text DEFAULT NULL::text
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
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

-- Exact Production body snapshot.
CREATE OR REPLACE FUNCTION public.review_vehicle(
  p_vehicle_id uuid,
  p_status text,
  p_note text DEFAULT NULL::text
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid:=public.logiran_request_uid();
  v_vehicle public.vehicles%ROWTYPE;
  v_driver_id uuid;
  v_driver_verified boolean;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id=v_actor AND role='admin' AND status='active' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.profiles WHERE id=v_actor AND status='active' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE='42501'; END IF;
  IF p_status IS NULL OR p_status NOT IN ('active','inactive') THEN RAISE EXCEPTION 'INVALID_VEHICLE_REVIEW_STATUS' USING ERRCODE='22023'; END IF;
  SELECT driver_id INTO v_driver_id FROM public.vehicles WHERE id=p_vehicle_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'VEHICLE_NOT_FOUND' USING ERRCODE='P0002'; END IF;
  SELECT (verification_status='verified') INTO v_driver_verified
  FROM public.driver_profiles WHERE user_id=v_driver_id FOR UPDATE;
  IF p_status='active' AND NOT COALESCE(v_driver_verified,false) THEN
    RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE='42501';
  END IF;
  SELECT * INTO v_vehicle FROM public.vehicles WHERE id=p_vehicle_id FOR UPDATE;
  IF NOT FOUND OR v_vehicle.driver_id<>v_driver_id THEN
    RAISE EXCEPTION 'VEHICLE_NOT_FOUND' USING ERRCODE='P0002';
  END IF;
  UPDATE public.vehicles SET status=p_status WHERE id=p_vehicle_id;
  INSERT INTO public.vehicle_verification_events(vehicle_id,driver_id,status_from,status_to,actor_id,note)
  VALUES(p_vehicle_id,v_vehicle.driver_id,v_vehicle.status,p_status,v_actor,p_note);
END;
$function$;

-- Exact Production body snapshot.
CREATE OR REPLACE FUNCTION public.transition_shipment(
  p_shipment_id uuid,
  p_new_status text,
  p_note text DEFAULT NULL::text,
  p_idempotency_key uuid DEFAULT NULL::uuid
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_shipment public.shipments%ROWTYPE;
  v_cargo_id uuid;
  v_offer_id uuid;
  v_vehicle_id uuid;
  v_shipper_id uuid;
  v_driver_id uuid;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
  v_other_user uuid;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000'; END IF;
  IF p_idempotency_key IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE = '22023'; END IF;
  IF p_new_status NOT IN ('picked_up', 'in_transit', 'delivered', 'completed', 'cancelled') THEN
    RAISE EXCEPTION 'INVALID_SHIPMENT_STATUS' USING ERRCODE = '22023';
  END IF;

  v_payload_hash := md5(jsonb_build_object('shipment_id',p_shipment_id,'new_status',p_new_status,'note',p_note)::text);
  INSERT INTO public.idempotency_records (actor_id, operation_name, idempotency_key, payload_hash)
  VALUES (v_actor, 'transition_shipment', p_idempotency_key, v_payload_hash)
  ON CONFLICT (actor_id, operation_name, idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash, response INTO v_saved_hash, v_response
    FROM public.idempotency_records
    WHERE actor_id = v_actor AND operation_name = 'transition_shipment' AND idempotency_key = p_idempotency_key
    FOR UPDATE;
    IF v_saved_hash <> v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE = '22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE = '40001'; END IF;
    SELECT * INTO v_shipment FROM public.shipments WHERE id=p_shipment_id;
    IF NOT FOUND OR (v_actor NOT IN (v_shipment.shipper_id,v_shipment.driver_id) AND NOT public.is_admin()) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501';
    END IF;
    IF NOT public.is_admin() AND (
      (v_actor=v_shipment.shipper_id AND NOT public.has_active_role('shipper')) OR
      (v_actor=v_shipment.driver_id AND NOT public.has_active_role('driver'))
    ) THEN RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501'; END IF;
    RETURN v_response;
  END IF;

  SELECT cargo_id, offer_id, vehicle_id, shipper_id, driver_id
    INTO v_cargo_id, v_offer_id, v_vehicle_id, v_shipper_id, v_driver_id
  FROM public.shipments WHERE id = p_shipment_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'SHIPMENT_NOT_FOUND' USING ERRCODE = 'P0002'; END IF;

  PERFORM 1 FROM public.user_role_memberships WHERE user_id IN (v_actor,v_shipper_id,v_driver_id) ORDER BY user_id,role FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id IN (v_shipper_id, v_driver_id) ORDER BY id FOR UPDATE;
  PERFORM 1 FROM public.vehicles WHERE id = v_vehicle_id FOR UPDATE;
  PERFORM 1 FROM public.cargo WHERE id = v_cargo_id FOR UPDATE;
  PERFORM 1 FROM public.offers WHERE id = v_offer_id FOR UPDATE;
  SELECT * INTO v_shipment FROM public.shipments WHERE id = p_shipment_id FOR UPDATE;

  IF v_actor NOT IN (v_shipment.shipper_id, v_shipment.driver_id) AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'SHIPMENT_FORBIDDEN' USING ERRCODE = '42501';
  END IF;
  IF NOT public.is_admin() AND (
    NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_actor AND status = 'active') OR
    NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_shipment.shipper_id AND status = 'active') OR
    NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_shipment.driver_id AND status = 'active')
  ) THEN RAISE EXCEPTION 'PARTICIPANT_PROFILE_NOT_ACTIVE' USING ERRCODE = '42501'; END IF;

  IF p_new_status = 'cancelled' THEN
    IF COALESCE(length(trim(p_note)), 0) = 0 THEN RAISE EXCEPTION 'CANCELLATION_REASON_REQUIRED' USING ERRCODE = '22023'; END IF;
    IF v_shipment.status IN ('picked_up', 'in_transit', 'delivered') AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'ADMIN_REQUIRED_AFTER_PICKUP' USING ERRCODE = '42501';
    END IF;
    IF v_shipment.status IN ('completed', 'cancelled') THEN RAISE EXCEPTION 'INVALID_STATUS_TRANSITION' USING ERRCODE = '22023'; END IF;
    IF NOT public.is_admin() AND v_actor = v_shipment.driver_id AND NOT public.has_active_role('driver') THEN
      RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE = '42501';
    END IF;
    IF NOT public.is_admin() AND v_actor = v_shipment.shipper_id AND NOT public.has_active_role('shipper') THEN
      RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE = '42501';
    END IF;
  ELSIF p_new_status = 'picked_up' THEN
    IF v_actor <> v_shipment.driver_id OR NOT public.has_active_role('driver') OR v_shipment.status <> 'accepted' THEN
      RAISE EXCEPTION 'INVALID_STATUS_TRANSITION' USING ERRCODE = '42501';
    END IF;
  ELSIF p_new_status = 'in_transit' THEN
    IF v_actor <> v_shipment.driver_id OR NOT public.has_active_role('driver') OR v_shipment.status <> 'picked_up' THEN
      RAISE EXCEPTION 'INVALID_STATUS_TRANSITION' USING ERRCODE = '42501';
    END IF;
  ELSIF p_new_status = 'delivered' THEN
    IF v_actor <> v_shipment.driver_id OR NOT public.has_active_role('driver') OR v_shipment.status <> 'in_transit' THEN
      RAISE EXCEPTION 'INVALID_STATUS_TRANSITION' USING ERRCODE = '42501';
    END IF;
  ELSIF p_new_status = 'completed' THEN
    IF v_actor <> v_shipment.shipper_id OR NOT public.has_active_role('shipper') OR v_shipment.status <> 'delivered' THEN
      RAISE EXCEPTION 'SHIPPER_CONFIRMATION_REQUIRED' USING ERRCODE = '42501';
    END IF;
  END IF;

  UPDATE public.shipments SET
    status = p_new_status,
    pickup_time = CASE WHEN p_new_status = 'picked_up' THEN now() ELSE pickup_time END,
    delivery_time = CASE WHEN p_new_status = 'delivered' THEN now() ELSE delivery_time END,
    completion_time = CASE WHEN p_new_status = 'completed' THEN now() ELSE completion_time END,
    pickup_confirmed = CASE WHEN p_new_status = 'picked_up' THEN true ELSE pickup_confirmed END,
    delivery_confirmed = CASE WHEN p_new_status = 'delivered' THEN true ELSE delivery_confirmed END,
    cancellation_reason = CASE WHEN p_new_status = 'cancelled' THEN trim(p_note) ELSE cancellation_reason END
  WHERE id = p_shipment_id;
  UPDATE public.cargo SET status = CASE
    WHEN p_new_status = 'picked_up' THEN 'in_transit'
    WHEN p_new_status = 'delivered' THEN 'delivered'
    WHEN p_new_status = 'completed' THEN 'completed'
    WHEN p_new_status = 'cancelled' THEN 'cancelled'
    ELSE status END
  WHERE id = v_shipment.cargo_id;
  INSERT INTO public.shipment_events (shipment_id, event_type, status_from, status_to, note, created_by)
  VALUES (p_shipment_id, p_new_status, v_shipment.status, p_new_status, p_note, v_actor);
  v_other_user := CASE WHEN v_actor = v_shipment.shipper_id THEN v_shipment.driver_id ELSE v_shipment.shipper_id END;
  INSERT INTO public.notifications (user_id, type, title, body, related_id)
  VALUES (v_other_user, 'shipment_status_update', p_new_status, NULLIF(trim(p_note), ''), p_shipment_id);

  v_response := jsonb_build_object('shipment_id', p_shipment_id, 'status', p_new_status);
  UPDATE public.idempotency_records SET response = v_response
  WHERE actor_id = v_actor AND operation_name = 'transition_shipment' AND idempotency_key = p_idempotency_key;
  RETURN v_response;
END;
$function$;

-- Match the live ACL contract: no anon/PUBLIC execution; authenticated and service_role only.
REVOKE ALL ON FUNCTION public.review_identity_verification(uuid,text,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.review_vehicle(uuid,text,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.transition_shipment(uuid,text,text,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_identity_verification(uuid,text,text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.review_vehicle(uuid,text,text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.transition_shipment(uuid,text,text,uuid) TO authenticated, service_role;

DO $$
BEGIN
  IF has_function_privilege('anon', 'public.review_identity_verification(uuid,text,text)', 'EXECUTE')
    OR has_function_privilege('anon', 'public.review_vehicle(uuid,text,text)', 'EXECUTE')
    OR has_function_privilege('anon', 'public.transition_shipment(uuid,text,text,uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'anonymous role unexpectedly has execute privilege';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.review_identity_verification(uuid,text,text)', 'EXECUTE')
    OR NOT has_function_privilege('authenticated', 'public.review_vehicle(uuid,text,text)', 'EXECUTE')
    OR NOT has_function_privilege('authenticated', 'public.transition_shipment(uuid,text,text,uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'authenticated execute grants do not match the Production contract';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.review_identity_verification(uuid,text,text)', 'EXECUTE')
    OR NOT has_function_privilege('service_role', 'public.review_vehicle(uuid,text,text)', 'EXECUTE')
    OR NOT has_function_privilege('service_role', 'public.transition_shipment(uuid,text,text,uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'service_role execute grants do not match the Production contract';
  END IF;
END;
$$;

-- Synthetic Auth principals mirror the foreign-key ownership in Production.
INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data) VALUES
 ('00000000-0000-0000-0000-000000000001','{}'::jsonb,'{}'::jsonb),
 ('00000000-0000-0000-0000-000000000002','{}'::jsonb,'{}'::jsonb),
 ('00000000-0000-0000-0000-000000000003','{}'::jsonb,'{}'::jsonb),
 ('00000000-0000-0000-0000-000000000004','{}'::jsonb,'{}'::jsonb),
 ('00000000-0000-0000-0000-000000000005','{}'::jsonb,'{}'::jsonb);

-- Fixed actors: admin, suspended admin, shipper, driver, and unrelated user.
INSERT INTO public.profiles(id,status) VALUES
 ('00000000-0000-0000-0000-000000000001','active'),
 ('00000000-0000-0000-0000-000000000002','suspended'),
 ('00000000-0000-0000-0000-000000000003','active'),
 ('00000000-0000-0000-0000-000000000004','active'),
 ('00000000-0000-0000-0000-000000000005','active');

INSERT INTO public.user_role_memberships(user_id,role,status) VALUES
 ('00000000-0000-0000-0000-000000000001','admin','active'),
 ('00000000-0000-0000-0000-000000000002','admin','active'),
 ('00000000-0000-0000-0000-000000000003','shipper','active'),
 ('00000000-0000-0000-0000-000000000004','driver','active');

INSERT INTO public.driver_profiles(user_id,verification_status)
VALUES ('00000000-0000-0000-0000-000000000004','verified');

INSERT INTO public.identity_verification_submissions(id,user_id,user_role,status)
VALUES ('10000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000004','driver','pending');

INSERT INTO public.vehicles(id,driver_id,status)
VALUES ('20000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000004','pending_verification');

-- Ordinary authenticated user cannot review identity or vehicle documents.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
DO $$
BEGIN
  BEGIN
    PERFORM public.review_identity_verification(
      '10000000-0000-0000-0000-000000000001','verified',NULL
    );
    RAISE EXCEPTION 'non-admin reviewed an identity submission';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
  BEGIN
    PERFORM public.review_vehicle(
      '20000000-0000-0000-0000-000000000001','active',NULL
    );
    RAISE EXCEPTION 'non-admin reviewed a vehicle';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

-- An admin membership without an active profile is not sufficient.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$
BEGIN
  BEGIN
    PERFORM public.review_identity_verification(
      '10000000-0000-0000-0000-000000000001','verified',NULL
    );
    RAISE EXCEPTION 'suspended admin reviewed an identity submission';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

-- Active legacy admin can review identity and vehicle; effects are checked.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT public.review_identity_verification(
  '10000000-0000-0000-0000-000000000001','verified','approved by test admin'
);
SELECT public.review_vehicle(
  '20000000-0000-0000-0000-000000000001','active','approved by test admin'
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.identity_verification_submissions
    WHERE id='10000000-0000-0000-0000-000000000001'
      AND status='verified'
      AND reviewed_by='00000000-0000-0000-0000-000000000001'
  ) THEN RAISE EXCEPTION 'identity review did not persist the expected decision and actor'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.driver_profiles
    WHERE user_id='00000000-0000-0000-0000-000000000004'
      AND verification_status='verified'
  ) THEN RAISE EXCEPTION 'identity review did not update driver verification'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.vehicles
    WHERE id='20000000-0000-0000-0000-000000000001' AND status='active'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.vehicle_verification_events
    WHERE vehicle_id='20000000-0000-0000-0000-000000000001'
      AND actor_id='00000000-0000-0000-0000-000000000001'
  ) THEN RAISE EXCEPTION 'vehicle review or its event was not persisted'; END IF;
END;
$$;

-- Prepare a shipment that has already been picked up.
INSERT INTO public.cargo(id,status)
VALUES ('30000000-0000-0000-0000-000000000001','in_transit');
INSERT INTO public.offers(id)
VALUES ('40000000-0000-0000-0000-000000000001');
INSERT INTO public.shipments(
  id,cargo_id,offer_id,vehicle_id,shipper_id,driver_id,status,pickup_confirmed
) VALUES (
 '50000000-0000-0000-0000-000000000001',
 '30000000-0000-0000-0000-000000000001',
 '40000000-0000-0000-0000-000000000001',
 '20000000-0000-0000-0000-000000000001',
 '00000000-0000-0000-0000-000000000003',
 '00000000-0000-0000-0000-000000000004',
 'picked_up',true
);

-- Neither shipment participant may cancel after pickup.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
DO $$
BEGIN
  BEGIN
    PERFORM public.transition_shipment(
      '50000000-0000-0000-0000-000000000001','cancelled','participant attempt',
      '60000000-0000-0000-0000-000000000001'
    );
    RAISE EXCEPTION 'shipper cancelled a shipment after pickup';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
DO $$
BEGIN
  BEGIN
    PERFORM public.transition_shipment(
      '50000000-0000-0000-0000-000000000001','cancelled','participant attempt',
      '60000000-0000-0000-0000-000000000002'
    );
    RAISE EXCEPTION 'driver cancelled a shipment after pickup';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

-- An unrelated user cannot operate on the shipment.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000005',false);
DO $$
BEGIN
  BEGIN
    PERFORM public.transition_shipment(
      '50000000-0000-0000-0000-000000000001','cancelled','outsider attempt',
      '60000000-0000-0000-0000-000000000003'
    );
    RAISE EXCEPTION 'unrelated user changed a shipment';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

-- Active admin may cancel after pickup; shipment, cargo, event, notification and
-- idempotency response must all be committed together by the function transaction.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT public.transition_shipment(
  '50000000-0000-0000-0000-000000000001','cancelled','admin cancellation reason',
  '60000000-0000-0000-0000-000000000004'
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.shipments
    WHERE id='50000000-0000-0000-0000-000000000001'
      AND status='cancelled' AND cancellation_reason='admin cancellation reason'
  ) THEN RAISE EXCEPTION 'admin cancellation did not update shipment'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.cargo
    WHERE id='30000000-0000-0000-0000-000000000001' AND status='cancelled'
  ) THEN RAISE EXCEPTION 'admin cancellation did not update cargo'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.shipment_events
    WHERE shipment_id='50000000-0000-0000-0000-000000000001'
      AND status_from='picked_up' AND status_to='cancelled'
      AND created_by='00000000-0000-0000-0000-000000000001'
  ) THEN RAISE EXCEPTION 'admin cancellation event missing or incorrect'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.notifications
    WHERE related_id='50000000-0000-0000-0000-000000000001'
      AND user_id='00000000-0000-0000-0000-000000000003'
  ) THEN RAISE EXCEPTION 'admin cancellation notification missing'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.idempotency_records
    WHERE actor_id='00000000-0000-0000-0000-000000000001'
      AND operation_name='transition_shipment'
      AND idempotency_key='60000000-0000-0000-0000-000000000004'
      AND response->>'status'='cancelled'
  ) THEN RAISE EXCEPTION 'admin cancellation idempotency response missing'; END IF;
END;
$$;

-- Authentication is mandatory even when the caller has no membership.
SELECT set_config('request.jwt.claim.sub','',false);
DO $$
BEGIN
  BEGIN
    PERFORM public.review_vehicle(
      '20000000-0000-0000-0000-000000000001','inactive',NULL
    );
    RAISE EXCEPTION 'unauthenticated caller reviewed a vehicle';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

RESET ALL;
