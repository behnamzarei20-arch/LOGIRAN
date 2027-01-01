-- Regression tests for the remaining ten Production SECURITY DEFINER RPCs.
-- This file runs after production-legacy-admin-authorization.test.sql in the same
-- disposable PostgreSQL database. All function bodies are read-only snapshots
-- from Supabase Production on 2026-12-31.

-- Extend only this disposable fixture to the columns used by the live RPC bodies.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '',
  ALTER COLUMN status SET DEFAULT 'active';

ALTER TABLE public.user_role_memberships
  ADD COLUMN IF NOT EXISTS id uuid NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN IF NOT EXISTS granted_by uuid,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.driver_profiles
  ALTER COLUMN verification_status SET DEFAULT 'unverified';

ALTER TABLE public.shipper_profiles
  ALTER COLUMN verification_status SET DEFAULT 'unverified';

CREATE TABLE public.user_role_membership_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.user_role_memberships(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('driver','shipper','admin')),
  action text NOT NULL CHECK (action IN ('requested','activated','suspended','revoked')),
  actor_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cargo
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ADD COLUMN shipper_id uuid,
  ADD COLUMN title text,
  ADD COLUMN description text,
  ADD COLUMN origin_city text,
  ADD COLUMN destination_city text,
  ADD COLUMN cargo_type text,
  ADD COLUMN weight_kg numeric NOT NULL DEFAULT 0,
  ADD COLUMN required_vehicle_type text,
  ADD COLUMN loading_type text,
  ADD COLUMN pickup_date date,
  ADD COLUMN price_toman numeric NOT NULL DEFAULT 0,
  ADD COLUMN price_per_ton_toman numeric,
  ADD COLUMN road_distance_km numeric,
  ADD COLUMN pickup_note text,
  ADD COLUMN load_mode text NOT NULL DEFAULT 'دربستی',
  ADD COLUMN price_mode text NOT NULL DEFAULT 'سرویسی',
  ADD COLUMN accept_offers boolean NOT NULL DEFAULT false,
  ADD COLUMN commission_rate numeric NOT NULL DEFAULT 0,
  ADD COLUMN commission_amount numeric NOT NULL DEFAULT 0,
  ADD COLUMN is_urgent boolean NOT NULL DEFAULT false;

ALTER TABLE public.vehicles
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ADD COLUMN plate_number text,
  ADD COLUMN vehicle_type text,
  ADD COLUMN capacity_kg numeric,
  ADD COLUMN capacity_volume numeric,
  ADD COLUMN length_m numeric,
  ADD COLUMN width_m numeric,
  ADD COLUMN height_m numeric,
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.offers
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ADD COLUMN cargo_id uuid,
  ADD COLUMN driver_id uuid,
  ADD COLUMN vehicle_id uuid,
  ADD COLUMN offered_price_toman numeric NOT NULL DEFAULT 0,
  ADD COLUMN commission_rate numeric NOT NULL DEFAULT 0,
  ADD COLUMN commission_amount numeric NOT NULL DEFAULT 0,
  ADD COLUMN message text,
  ADD COLUMN status text NOT NULL DEFAULT 'pending',
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE public.commission_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_percent numeric NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shipments
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ADD COLUMN agreed_price_toman numeric NOT NULL DEFAULT 0,
  ADD COLUMN commission_rate numeric NOT NULL DEFAULT 0,
  ADD COLUMN commission_amount numeric NOT NULL DEFAULT 0;

ALTER TABLE public.notifications
  DROP CONSTRAINT notifications_pkey,
  DROP COLUMN id,
  ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ADD COLUMN is_read boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION auth.jwt()
RETURNS jsonb
LANGUAGE sql STABLE
AS $function$
  SELECT COALESCE(NULLIF(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
$function$;

CREATE OR REPLACE FUNCTION public.logiran_request_jwt()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$ SELECT auth.jwt(); $function$;

REVOKE ALL ON FUNCTION public.logiran_request_jwt() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.logiran_request_jwt() TO service_role;

-- Production function snapshots.
CREATE OR REPLACE FUNCTION public.ensure_profile(p_full_name text DEFAULT ''::text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE v_user_id uuid := public.logiran_request_uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000'; END IF;
  INSERT INTO public.profiles (id, phone, full_name)
  VALUES (v_user_id, public.logiran_request_jwt() ->> 'phone', COALESCE(p_full_name, ''))
  ON CONFLICT (id) DO NOTHING;
END;
$function$;

CREATE OR REPLACE FUNCTION public.mark_notification_read(p_notification_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000'; END IF;
  IF NOT (
    public.has_active_role('driver')
    OR public.has_active_role('shipper')
    OR public.is_admin()
  ) THEN RAISE EXCEPTION 'ACTIVE_ROLE_REQUIRED' USING ERRCODE = '42501'; END IF;
  UPDATE public.notifications SET is_read = true
  WHERE id = p_notification_id AND user_id = v_actor;
  RETURN FOUND;
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_role_membership(p_role text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE v_user_id uuid := public.logiran_request_uid(); v_membership_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000'; END IF;
  IF p_role IS NULL OR p_role NOT IN ('driver', 'shipper') THEN
    RAISE EXCEPTION 'ROLE_NOT_SELF_ASSIGNABLE' USING ERRCODE = '42501';
  END IF;
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = v_user_id AND role = p_role FOR UPDATE;
  PERFORM 1 FROM public.profiles
  WHERE id = v_user_id AND status = 'active' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_PROFILE_REQUIRED' USING ERRCODE = '42501'; END IF;
  INSERT INTO public.user_role_memberships (user_id, role, status, granted_by)
  VALUES (v_user_id, p_role, 'active', v_user_id)
  ON CONFLICT (user_id, role) DO NOTHING
  RETURNING id INTO v_membership_id;
  IF v_membership_id IS NOT NULL THEN
    INSERT INTO public.user_role_membership_events (membership_id, user_id, role, action, actor_id)
    VALUES (v_membership_id, v_user_id, p_role, 'activated', v_user_id);
  END IF;
  IF p_role = 'driver' THEN
    INSERT INTO public.driver_profiles (user_id) VALUES (v_user_id) ON CONFLICT (user_id) DO NOTHING;
  ELSE
    INSERT INTO public.shipper_profiles (user_id) VALUES (v_user_id) ON CONFLICT (user_id) DO NOTHING;
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.close_cargo(
  p_cargo_id uuid, p_reason text, p_idempotency_key uuid
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('shipper') THEN
    RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_idempotency_key IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE = '22023'; END IF;
  IF COALESCE(length(trim(p_reason)),0)=0 THEN RAISE EXCEPTION 'CANCELLATION_REASON_REQUIRED' USING ERRCODE = '22023'; END IF;
  v_payload_hash := md5(jsonb_build_object('cargo_id',p_cargo_id,'reason',trim(p_reason))::text);
  INSERT INTO public.idempotency_records(actor_id,operation_name,idempotency_key,payload_hash)
  VALUES(v_actor,'close_cargo',p_idempotency_key,v_payload_hash)
  ON CONFLICT(actor_id,operation_name,idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash,response INTO v_saved_hash,v_response FROM public.idempotency_records
    WHERE actor_id=v_actor AND operation_name='close_cargo' AND idempotency_key=p_idempotency_key FOR UPDATE;
    IF v_saved_hash<>v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE='22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE='40001'; END IF;
    IF NOT public.has_active_role('shipper') OR NOT EXISTS(
      SELECT 1 FROM public.cargo WHERE id=p_cargo_id AND shipper_id=v_actor
    ) THEN RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501'; END IF;
    RETURN;
  END IF;
  PERFORM 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=v_actor FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active') THEN
    RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE='42501';
  END IF;
  UPDATE public.cargo SET status='cancelled'
  WHERE id=p_cargo_id AND shipper_id=v_actor AND status='open'
    AND NOT EXISTS (SELECT 1 FROM public.shipments s WHERE s.cargo_id=p_cargo_id);
  IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_CANCELLABLE' USING ERRCODE='42501'; END IF;
  UPDATE public.offers SET status='rejected' WHERE cargo_id=p_cargo_id AND status='pending';
  UPDATE public.idempotency_records SET response=jsonb_build_object('closed',true)
  WHERE actor_id=v_actor AND operation_name='close_cargo' AND idempotency_key=p_idempotency_key;
END;
$function$;

CREATE OR REPLACE FUNCTION public.publish_cargo(
  p_title text,p_description text,p_origin_city text,p_destination_city text,p_cargo_type text,
  p_weight_kg numeric,p_required_vehicle_type text,p_loading_type text,p_price_toman numeric,
  p_price_per_ton_toman numeric,p_road_distance_km numeric,p_pickup_note text,p_load_mode text,
  p_price_mode text,p_accept_offers boolean,p_is_urgent boolean,p_idempotency_key uuid
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_cargo_id uuid;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('shipper') THEN
    RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_idempotency_key IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE = '22023'; END IF;
  IF COALESCE(length(trim(p_title)), 0) = 0 OR COALESCE(length(trim(p_origin_city)), 0) = 0
     OR COALESCE(length(trim(p_destination_city)), 0) = 0 THEN
    RAISE EXCEPTION 'CARGO_FIELDS_REQUIRED' USING ERRCODE = '22023';
  END IF;
  IF trim(p_origin_city) = trim(p_destination_city) THEN RAISE EXCEPTION 'CARGO_ROUTE_INVALID' USING ERRCODE = '22023'; END IF;
  IF p_cargo_type NOT IN ('general','construction','food','industrial','agricultural','hazardous','refrigerated','vehicles','other')
     OR p_required_vehicle_type NOT IN ('truck_light','truck_medium','truck_heavy','trailer','pickup','van','any')
     OR p_loading_type NOT IN ('manual','forklift','crane','ramp')
     OR p_load_mode NOT IN ('دربستی','روباری') OR p_price_mode NOT IN ('سرویسی','تنی') THEN
    RAISE EXCEPTION 'CARGO_ENUM_INVALID' USING ERRCODE = '22023';
  END IF;
  IF p_weight_kg IS NULL OR p_weight_kg < 0 OR p_road_distance_km IS NULL OR p_road_distance_km < 0 THEN
    RAISE EXCEPTION 'CARGO_NUMERIC_INVALID' USING ERRCODE = '22023';
  END IF;
  IF (p_price_mode = 'تنی' AND p_weight_kg = 0) THEN RAISE EXCEPTION 'TON_PRICE_REQUIRES_KNOWN_WEIGHT' USING ERRCODE = '22023'; END IF;
  IF (p_price_mode = 'سرویسی' AND COALESCE(p_price_toman,0) <= 0)
     OR (p_price_mode = 'تنی' AND COALESCE(p_price_per_ton_toman,0) <= 0) THEN
    RAISE EXCEPTION 'CARGO_PRICE_INVALID' USING ERRCODE = '22023';
  END IF;
  v_payload_hash := md5(jsonb_build_object(
    'title',p_title,'description',p_description,'origin_city',p_origin_city,
    'destination_city',p_destination_city,'cargo_type',p_cargo_type,'weight_kg',p_weight_kg,
    'required_vehicle_type',p_required_vehicle_type,'loading_type',p_loading_type,
    'price_toman',p_price_toman,'price_per_ton_toman',p_price_per_ton_toman,
    'road_distance_km',p_road_distance_km,'pickup_note',p_pickup_note,
    'load_mode',p_load_mode,'price_mode',p_price_mode,
    'accept_offers',p_accept_offers,'is_urgent',p_is_urgent
  )::text);
  INSERT INTO public.idempotency_records(actor_id,operation_name,idempotency_key,payload_hash)
  VALUES(v_actor,'publish_cargo',p_idempotency_key,v_payload_hash)
  ON CONFLICT(actor_id,operation_name,idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash,response INTO v_saved_hash,v_response FROM public.idempotency_records
    WHERE actor_id=v_actor AND operation_name='publish_cargo' AND idempotency_key=p_idempotency_key FOR UPDATE;
    IF v_saved_hash<>v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE='22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE='40001'; END IF;
    v_cargo_id := (v_response->>'cargo_id')::uuid;
    IF NOT public.has_active_role('shipper') OR NOT EXISTS(SELECT 1 FROM public.cargo WHERE id=v_cargo_id AND shipper_id=v_actor) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501';
    END IF;
    RETURN v_cargo_id;
  END IF;
  PERFORM 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=v_actor FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active') THEN
    RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE='42501';
  END IF;
  INSERT INTO public.cargo (
    shipper_id,title,description,origin_city,destination_city,cargo_type,weight_kg,
    required_vehicle_type,loading_type,pickup_date,price_toman,price_per_ton_toman,
    road_distance_km,pickup_note,load_mode,price_mode,accept_offers,is_urgent,status
  ) VALUES (
    v_actor,trim(p_title),NULLIF(trim(COALESCE(p_description,'')),''),trim(p_origin_city),trim(p_destination_city),
    p_cargo_type,p_weight_kg,p_required_vehicle_type,p_loading_type,NULL,
    COALESCE(p_price_toman,0),p_price_per_ton_toman,p_road_distance_km,NULLIF(trim(COALESCE(p_pickup_note,'')),''), 
    p_load_mode,p_price_mode,COALESCE(p_accept_offers,false),COALESCE(p_is_urgent,false),'open'
  ) RETURNING id INTO v_cargo_id;
  v_response := jsonb_build_object('cargo_id',v_cargo_id);
  UPDATE public.idempotency_records SET response=v_response
  WHERE actor_id=v_actor AND operation_name='publish_cargo' AND idempotency_key=p_idempotency_key;
  RETURN v_cargo_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.register_vehicle(
  p_plate_number text,p_vehicle_type text,p_capacity_kg numeric,p_length_m numeric DEFAULT NULL,
  p_width_m numeric DEFAULT NULL,p_height_m numeric DEFAULT NULL,p_idempotency_key uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_vehicle_id uuid;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('driver') THEN RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  IF p_idempotency_key IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE='22023'; END IF;
  IF COALESCE(length(trim(p_plate_number)),0)=0 OR p_vehicle_type NOT IN ('truck_light','truck_medium','truck_heavy','trailer','pickup','van')
     OR p_capacity_kg IS NULL OR p_capacity_kg<=0 THEN RAISE EXCEPTION 'VEHICLE_FIELDS_INVALID' USING ERRCODE='22023'; END IF;
  v_payload_hash:=md5(jsonb_build_object('plate_number',trim(p_plate_number),'vehicle_type',p_vehicle_type,'capacity_kg',p_capacity_kg,'length_m',p_length_m,'width_m',p_width_m,'height_m',p_height_m)::text);
  INSERT INTO public.idempotency_records(actor_id,operation_name,idempotency_key,payload_hash)
  VALUES(v_actor,'register_vehicle',p_idempotency_key,v_payload_hash)
  ON CONFLICT(actor_id,operation_name,idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash,response INTO v_saved_hash,v_response FROM public.idempotency_records
    WHERE actor_id=v_actor AND operation_name='register_vehicle' AND idempotency_key=p_idempotency_key FOR UPDATE;
    IF v_saved_hash<>v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE='22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE='40001'; END IF;
    v_vehicle_id := (v_response->>'vehicle_id')::uuid;
    IF NOT public.has_active_role('driver') OR NOT EXISTS(SELECT 1 FROM public.vehicles WHERE id=v_vehicle_id AND driver_id=v_actor) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501';
    END IF;
    RETURN v_vehicle_id;
  END IF;
  PERFORM 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='driver' AND status='active' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=v_actor FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='driver' AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active') THEN RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.driver_profiles WHERE user_id=v_actor) THEN RAISE EXCEPTION 'DRIVER_PROFILE_REQUIRED' USING ERRCODE='42501'; END IF;
  INSERT INTO public.vehicles(driver_id,plate_number,vehicle_type,capacity_kg,length_m,width_m,height_m,status)
  VALUES(v_actor,trim(p_plate_number),p_vehicle_type,p_capacity_kg,p_length_m,p_width_m,p_height_m,'pending_verification')
  RETURNING id INTO v_vehicle_id;
  INSERT INTO public.vehicle_verification_events(vehicle_id,driver_id,status_from,status_to,actor_id,note)
  VALUES(v_vehicle_id,v_actor,NULL,'pending_verification',v_actor,'ثبت اولیه خودرو');
  v_response:=jsonb_build_object('vehicle_id',v_vehicle_id);
  UPDATE public.idempotency_records SET response=v_response
  WHERE actor_id=v_actor AND operation_name='register_vehicle' AND idempotency_key=p_idempotency_key;
  RETURN v_vehicle_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_offer(
  p_cargo_id uuid,p_offered_price_toman numeric,p_message text DEFAULT NULL,p_idempotency_key uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid:=public.logiran_request_uid();
  v_cargo public.cargo%ROWTYPE;
  v_vehicle public.vehicles%ROWTYPE;
  v_offer_id uuid;
  v_rate numeric(5,2):=0;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('driver') THEN RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  IF p_idempotency_key IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE='22023'; END IF;
  IF p_offered_price_toman IS NULL OR p_offered_price_toman<=0 THEN RAISE EXCEPTION 'OFFER_PRICE_INVALID' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_cargo FROM public.cargo WHERE id=p_cargo_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE='P0002'; END IF;
  v_payload_hash:=md5(jsonb_build_object('cargo_id',p_cargo_id,'offered_price_toman',p_offered_price_toman,'message',p_message)::text);
  INSERT INTO public.idempotency_records(actor_id,operation_name,idempotency_key,payload_hash)
  VALUES(v_actor,'create_offer',p_idempotency_key,v_payload_hash)
  ON CONFLICT(actor_id,operation_name,idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash,response INTO v_saved_hash,v_response FROM public.idempotency_records
    WHERE actor_id=v_actor AND operation_name='create_offer' AND idempotency_key=p_idempotency_key FOR UPDATE;
    IF v_saved_hash<>v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE='22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE='40001'; END IF;
    v_offer_id := (v_response->>'offer_id')::uuid;
    IF NOT public.has_active_role('driver') OR NOT EXISTS(SELECT 1 FROM public.offers WHERE id=v_offer_id AND driver_id=v_actor) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501';
    END IF;
    RETURN v_offer_id;
  END IF;
  PERFORM 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='driver' AND status='active' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=v_actor FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='driver' AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active') THEN RAISE EXCEPTION 'ACTIVE_DRIVER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.driver_profiles WHERE user_id=v_actor AND verification_status='verified' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE='42501'; END IF;
  SELECT * INTO v_vehicle FROM public.vehicles
  WHERE driver_id=v_actor AND status='active'
    AND (v_cargo.required_vehicle_type IS NULL OR v_cargo.required_vehicle_type='any' OR vehicle_type=v_cargo.required_vehicle_type)
    AND (v_cargo.weight_kg=0 OR capacity_kg>=v_cargo.weight_kg)
  ORDER BY created_at ASC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ELIGIBLE_ACTIVE_VEHICLE_REQUIRED' USING ERRCODE='42501'; END IF;
  SELECT * INTO v_cargo FROM public.cargo WHERE id=p_cargo_id FOR UPDATE;
  IF v_cargo.status<>'open' OR NOT v_cargo.accept_offers THEN RAISE EXCEPTION 'CARGO_NOT_ACCEPTING_OFFERS' USING ERRCODE='42501'; END IF;
  IF v_cargo.required_vehicle_type IS NOT NULL AND v_cargo.required_vehicle_type<>'any'
     AND v_vehicle.vehicle_type<>v_cargo.required_vehicle_type THEN RAISE EXCEPTION 'VEHICLE_TYPE_MISMATCH' USING ERRCODE='42501'; END IF;
  IF v_cargo.weight_kg>0 AND v_vehicle.capacity_kg<v_cargo.weight_kg THEN RAISE EXCEPTION 'VEHICLE_CAPACITY_INSUFFICIENT' USING ERRCODE='42501'; END IF;
  IF EXISTS(SELECT 1 FROM public.offers WHERE cargo_id=p_cargo_id AND driver_id=v_actor) THEN
    RAISE EXCEPTION 'OFFER_ALREADY_EXISTS' USING ERRCODE='23505';
  END IF;
  SELECT rate_percent INTO v_rate FROM public.commission_settings WHERE is_active=true ORDER BY updated_at DESC LIMIT 1;
  INSERT INTO public.offers(cargo_id,driver_id,vehicle_id,offered_price_toman,commission_rate,commission_amount,message,status)
  VALUES(p_cargo_id,v_actor,v_vehicle.id,p_offered_price_toman,COALESCE(v_rate,0),
    round(p_offered_price_toman*COALESCE(v_rate,0)/100),NULLIF(trim(COALESCE(p_message,'')),''),'pending')
  RETURNING id INTO v_offer_id;
  INSERT INTO public.notifications(user_id,type,title,body,related_id)
  VALUES(v_cargo.shipper_id,'offer_received','پیشنهاد جدید دریافت شد',NULL,p_cargo_id);
  v_response:=jsonb_build_object('offer_id',v_offer_id);
  UPDATE public.idempotency_records SET response=v_response
  WHERE actor_id=v_actor AND operation_name='create_offer' AND idempotency_key=p_idempotency_key;
  RETURN v_offer_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.accept_offer(p_offer_id uuid,p_idempotency_key uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_actor uuid:=public.logiran_request_uid();
  v_offer public.offers%ROWTYPE;
  v_cargo public.cargo%ROWTYPE;
  v_vehicle public.vehicles%ROWTYPE;
  v_shipment_id uuid;
  v_payload_hash text;
  v_saved_hash text;
  v_response jsonb;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('shipper') THEN RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  IF p_idempotency_key IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REQUIRED' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_offer FROM public.offers WHERE id=p_offer_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'OFFER_NOT_FOUND' USING ERRCODE='P0002'; END IF;
  v_payload_hash:=md5(jsonb_build_object('offer_id',p_offer_id)::text);
  INSERT INTO public.idempotency_records(actor_id,operation_name,idempotency_key,payload_hash)
  VALUES(v_actor,'accept_offer',p_idempotency_key,v_payload_hash)
  ON CONFLICT(actor_id,operation_name,idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash,response INTO v_saved_hash,v_response FROM public.idempotency_records
    WHERE actor_id=v_actor AND operation_name='accept_offer' AND idempotency_key=p_idempotency_key FOR UPDATE;
    IF v_saved_hash<>v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE='22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE='40001'; END IF;
    v_shipment_id := (v_response->>'shipment_id')::uuid;
    IF NOT public.has_active_role('shipper') OR NOT EXISTS(
      SELECT 1 FROM public.shipments WHERE id=v_shipment_id AND shipper_id=v_actor
    ) THEN RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501'; END IF;
    RETURN v_shipment_id;
  END IF;
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id IN (v_actor,v_offer.driver_id) AND status='active' ORDER BY user_id,role FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id IN (v_actor,v_offer.driver_id) ORDER BY id FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_offer.driver_id AND status='active') THEN
    RAISE EXCEPTION 'PARTICIPANT_PROFILE_NOT_ACTIVE' USING ERRCODE='42501';
  END IF;
  PERFORM 1 FROM public.driver_profiles WHERE user_id=v_offer.driver_id AND verification_status='verified' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'DRIVER_NOT_ELIGIBLE' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.vehicles WHERE id=v_offer.vehicle_id FOR UPDATE;
  SELECT * INTO v_cargo FROM public.cargo WHERE id=v_offer.cargo_id FOR UPDATE;
  PERFORM 1 FROM public.offers WHERE cargo_id=v_cargo.id ORDER BY id FOR UPDATE;
  SELECT * INTO v_offer FROM public.offers WHERE id=p_offer_id;
  IF v_cargo.shipper_id<>v_actor THEN RAISE EXCEPTION 'CARGO_OWNER_REQUIRED' USING ERRCODE='42501'; END IF;
  IF v_cargo.status<>'open' OR v_offer.status<>'pending' THEN RAISE EXCEPTION 'OFFER_NOT_ACCEPTABLE' USING ERRCODE='22023'; END IF;
  IF NOT public.has_active_role('shipper') THEN RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_offer.driver_id AND role='driver' AND status='active') THEN
    RAISE EXCEPTION 'DRIVER_NOT_ELIGIBLE' USING ERRCODE='42501';
  END IF;
  SELECT * INTO v_vehicle FROM public.vehicles
  WHERE id=v_offer.vehicle_id AND driver_id=v_offer.driver_id AND status='active';
  IF NOT FOUND THEN RAISE EXCEPTION 'VEHICLE_NOT_ELIGIBLE' USING ERRCODE='42501'; END IF;
  IF v_cargo.required_vehicle_type IS NOT NULL AND v_cargo.required_vehicle_type<>'any'
     AND v_vehicle.vehicle_type<>v_cargo.required_vehicle_type THEN RAISE EXCEPTION 'VEHICLE_TYPE_MISMATCH' USING ERRCODE='42501'; END IF;
  IF v_cargo.weight_kg>0 AND v_vehicle.capacity_kg<v_cargo.weight_kg THEN RAISE EXCEPTION 'VEHICLE_CAPACITY_INSUFFICIENT' USING ERRCODE='42501'; END IF;
  INSERT INTO public.shipments(cargo_id,shipper_id,driver_id,offer_id,vehicle_id,agreed_price_toman,commission_rate,commission_amount,status)
  VALUES(v_cargo.id,v_actor,v_offer.driver_id,v_offer.id,v_offer.vehicle_id,
    CASE WHEN v_cargo.price_mode='تنی' THEN round(v_offer.offered_price_toman*v_cargo.weight_kg/1000) ELSE v_offer.offered_price_toman END,
    v_offer.commission_rate,
    round((CASE WHEN v_cargo.price_mode='تنی' THEN v_offer.offered_price_toman*v_cargo.weight_kg/1000 ELSE v_offer.offered_price_toman END)*v_offer.commission_rate/100),
    'accepted')
  RETURNING id INTO v_shipment_id;
  UPDATE public.cargo SET status='assigned' WHERE id=v_cargo.id;
  UPDATE public.offers SET status=CASE WHEN id=p_offer_id THEN 'accepted' ELSE 'rejected' END
  WHERE cargo_id=v_cargo.id AND status='pending';
  INSERT INTO public.shipment_events(shipment_id,event_type,status_from,status_to,note,created_by)
  VALUES(v_shipment_id,'accepted',NULL,'accepted','پیشنهاد توسط صاحب کالا پذیرفته شد.',v_actor);
  INSERT INTO public.notifications(user_id,type,title,body,related_id)
  VALUES(v_offer.driver_id,'offer_accepted','پیشنهاد شما پذیرفته شد.',NULL,v_shipment_id);
  v_response:=jsonb_build_object('shipment_id',v_shipment_id);
  UPDATE public.idempotency_records SET response=v_response
  WHERE actor_id=v_actor AND operation_name='accept_offer' AND idempotency_key=p_idempotency_key;
  RETURN v_shipment_id;
END;
$function$;

-- Match the live ACLs: client-authenticated execution, no anonymous execution.
REVOKE ALL ON FUNCTION public.ensure_profile(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.mark_notification_read(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.request_role_membership(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.close_cargo(uuid,text,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_offer(uuid,numeric,text,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.accept_offer(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_profile(text), public.mark_notification_read(uuid),
  public.request_role_membership(text), public.close_cargo(uuid,text,uuid),
  public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid),
  public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid),
  public.create_offer(uuid,numeric,text,uuid), public.accept_offer(uuid,uuid)
TO authenticated, service_role;

DO $$
BEGIN
  IF has_function_privilege('anon','public.ensure_profile(text)','EXECUTE')
    OR has_function_privilege('anon','public.mark_notification_read(uuid)','EXECUTE')
    OR has_function_privilege('anon','public.request_role_membership(text)','EXECUTE')
    OR has_function_privilege('anon','public.close_cargo(uuid,text,uuid)','EXECUTE')
    OR has_function_privilege('anon','public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid)','EXECUTE')
    OR has_function_privilege('anon','public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid)','EXECUTE')
    OR has_function_privilege('anon','public.create_offer(uuid,numeric,text,uuid)','EXECUTE')
    OR has_function_privilege('anon','public.accept_offer(uuid,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'anon unexpectedly has execute privilege on a user RPC';
  END IF;
  IF NOT has_function_privilege('authenticated','public.ensure_profile(text)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.mark_notification_read(uuid)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.request_role_membership(text)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.close_cargo(uuid,text,uuid)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.create_offer(uuid,numeric,text,uuid)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.accept_offer(uuid,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'authenticated EXECUTE grants do not match the Production contract';
  END IF;
  IF NOT has_function_privilege('service_role','public.ensure_profile(text)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.mark_notification_read(uuid)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.request_role_membership(text)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.close_cargo(uuid,text,uuid)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.create_offer(uuid,numeric,text,uuid)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.accept_offer(uuid,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'service_role EXECUTE grants do not match the Production contract';
  END IF;
  IF has_function_privilege('anon','public.logiran_request_jwt()','EXECUTE')
    OR has_function_privilege('authenticated','public.logiran_request_jwt()','EXECUTE')
    OR NOT has_function_privilege('service_role','public.logiran_request_jwt()','EXECUTE') THEN
    RAISE EXCEPTION 'JWT extraction helper ACLs are broader than the Production contract';
  END IF;
END;
$$;

-- Helper RPCs: role membership is actor-bound, profiles are not overwritten,
-- and self-service role requests cannot create an admin membership.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
DO $$
BEGIN
  IF NOT public.has_active_role('shipper') OR public.has_active_role('admin') THEN
    RAISE EXCEPTION 'has_active_role returned an unexpected result for the shipper';
  END IF;
  IF public.has_active_role('unknown') OR public.has_active_role(NULL) THEN
    RAISE EXCEPTION 'has_active_role accepted an unsupported role';
  END IF;
  IF public.is_admin() THEN RAISE EXCEPTION 'non-admin actor was recognized as admin'; END IF;
  PERFORM set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
  IF NOT public.has_active_role('admin') OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'active legacy admin was not recognized';
  END IF;
  PERFORM set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
END;
$$;

INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data, phone)
VALUES ('00000000-0000-0000-0000-000000000006',
        '{"full_name":"New profile"}'::jsonb,
        '{"role":"driver"}'::jsonb,
        '+989120000006')
ON CONFLICT (id) DO NOTHING;

SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000006',false);
SELECT set_config('request.jwt.claims','{"phone":"+989120000006"}',false);
SELECT public.ensure_profile('New profile');
SELECT public.ensure_profile('Must not overwrite');
DO $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id='00000000-0000-0000-0000-000000000006'
    AND phone='+989120000006' AND full_name='New profile' AND status='active') THEN
    RAISE EXCEPTION 'ensure_profile did not create profile from authenticated JWT';
  END IF;
END;
$$;

SELECT public.request_role_membership('driver');
SELECT public.request_role_membership('shipper');
DO $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id='00000000-0000-0000-0000-000000000006' AND role='driver' AND status='active')
    OR NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id='00000000-0000-0000-0000-000000000006' AND role='shipper' AND status='active')
    OR NOT EXISTS(SELECT 1 FROM public.user_role_membership_events WHERE user_id='00000000-0000-0000-0000-000000000006' AND action='activated')
    OR NOT EXISTS(SELECT 1 FROM public.driver_profiles WHERE user_id='00000000-0000-0000-0000-000000000006')
    OR NOT EXISTS(SELECT 1 FROM public.shipper_profiles WHERE user_id='00000000-0000-0000-0000-000000000006') THEN
    RAISE EXCEPTION 'request_role_membership failed to provision roles, profiles, or history';
  END IF;
  BEGIN
    PERFORM public.request_role_membership('admin');
    RAISE EXCEPTION 'self-service admin membership was accepted';
  EXCEPTION WHEN SQLSTATE '42501' THEN NULL;
  END;
END;
$$;

-- A user can mark only their own notification as read.
INSERT INTO public.notifications(user_id,type,title)
VALUES
 ('00000000-0000-0000-0000-000000000004','test','own notification'),
 ('00000000-0000-0000-0000-000000000003','test','other notification');
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
DO $$
DECLARE v_own uuid; v_other uuid; v_result boolean;
BEGIN
  SELECT id INTO v_own FROM public.notifications WHERE user_id='00000000-0000-0000-0000-000000000004' AND title='own notification';
  SELECT id INTO v_other FROM public.notifications WHERE user_id='00000000-0000-0000-0000-000000000003' AND title='other notification';
  v_result:=public.mark_notification_read(v_own);
  IF NOT v_result OR NOT EXISTS(SELECT 1 FROM public.notifications WHERE id=v_own AND is_read) THEN
    RAISE EXCEPTION 'mark_notification_read did not mark the actor own notification';
  END IF;
  v_result:=public.mark_notification_read(v_other);
  IF v_result OR EXISTS(SELECT 1 FROM public.notifications WHERE id=v_other AND is_read) THEN
    RAISE EXCEPTION 'mark_notification_read modified another user notification';
  END IF;
END;
$$;

-- Register a vehicle once; idempotent replay returns the same vehicle.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
DO $$
DECLARE v_vehicle uuid; v_replay uuid;
BEGIN
  v_vehicle:=public.register_vehicle('TEST-PLATE-01','truck_medium',12000,NULL,NULL,NULL,
    '70000000-0000-0000-0000-000000000001');
  v_replay:=public.register_vehicle('TEST-PLATE-01','truck_medium',12000,NULL,NULL,NULL,
    '70000000-0000-0000-0000-000000000001');
  IF v_vehicle<>v_replay OR NOT EXISTS(SELECT 1 FROM public.vehicles WHERE id=v_vehicle
    AND driver_id='00000000-0000-0000-0000-000000000004' AND status='pending_verification')
    OR NOT EXISTS(SELECT 1 FROM public.vehicle_verification_events WHERE vehicle_id=v_vehicle
    AND status_to='pending_verification' AND actor_id='00000000-0000-0000-0000-000000000004') THEN
    RAISE EXCEPTION 'register_vehicle did not persist a single idempotent registration and event';
  END IF;
  UPDATE public.vehicles SET status='active' WHERE id=v_vehicle;
END;
$$;

-- Publish cargo; validate owner/role checks, payload validation and idempotency.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
DO $$
DECLARE v_cargo uuid; v_replay uuid;
BEGIN
  v_cargo:=public.publish_cargo('Cargo for regression','description','Tehran','Karaj','general',
    9000,'truck_medium','manual',5000000,NULL,120,'note','دربستی','سرویسی',true,false,
    '70000000-0000-0000-0000-000000000002');
  v_replay:=public.publish_cargo('Cargo for regression','description','Tehran','Karaj','general',
    9000,'truck_medium','manual',5000000,NULL,120,'note','دربستی','سرویسی',true,false,
    '70000000-0000-0000-0000-000000000002');
  IF v_cargo<>v_replay OR NOT EXISTS(SELECT 1 FROM public.cargo WHERE id=v_cargo
    AND shipper_id='00000000-0000-0000-0000-000000000003' AND status='open' AND accept_offers) THEN
    RAISE EXCEPTION 'publish_cargo failed owner-bound insert or idempotent replay';
  END IF;
  BEGIN
    PERFORM public.publish_cargo('Cargo for regression','description','Tehran','Tehran','general',
      9000,'truck_medium','manual',5000000,NULL,120,'note','دربستی','سرویسی',true,false,
      '70000000-0000-0000-0000-000000000003');
    RAISE EXCEPTION 'publish_cargo accepted an invalid same-city route';
  EXCEPTION WHEN SQLSTATE '22023' THEN NULL;
  END;
  BEGIN
    PERFORM public.publish_cargo('Changed payload','description','Tehran','Karaj','general',
      9000,'truck_medium','manual',5000000,NULL,120,'note','دربستی','سرویسی',true,false,
      '70000000-0000-0000-0000-000000000002');
    RAISE EXCEPTION 'publish_cargo accepted idempotency-key payload reuse';
  EXCEPTION WHEN SQLSTATE '22023' THEN NULL;
  END;
END;
$$;

-- Create and accept an offer; verify owner checks, vehicle binding, transaction effects.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
DO $$
DECLARE v_cargo uuid; v_offer uuid; v_replay uuid; v_shipment uuid; v_shipment_replay uuid;
BEGIN
  SELECT id INTO v_cargo FROM public.cargo WHERE title='Cargo for regression' AND shipper_id='00000000-0000-0000-0000-000000000003';
  INSERT INTO public.commission_settings(rate_percent,is_active) VALUES(5,true);
  v_offer:=public.create_offer(v_cargo,4500000,'test offer','70000000-0000-0000-0000-000000000004');
  v_replay:=public.create_offer(v_cargo,4500000,'test offer','70000000-0000-0000-0000-000000000004');
  IF v_offer<>v_replay OR NOT EXISTS(SELECT 1 FROM public.offers WHERE id=v_offer
    AND driver_id='00000000-0000-0000-0000-000000000004'
    AND vehicle_id IN (SELECT id FROM public.vehicles WHERE driver_id='00000000-0000-0000-0000-000000000004' AND status='active')
    AND status='pending' AND commission_rate=5) THEN
    RAISE EXCEPTION 'create_offer failed ownership, vehicle binding, commission or idempotency';
  END IF;
  BEGIN
    PERFORM public.create_offer(v_cargo,0,'invalid','70000000-0000-0000-0000-000000000005');
    RAISE EXCEPTION 'create_offer accepted a non-positive price';
  EXCEPTION WHEN SQLSTATE '22023' THEN NULL;
  END;
  PERFORM set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
  v_shipment:=public.accept_offer(v_offer,'70000000-0000-0000-0000-000000000006');
  v_shipment_replay:=public.accept_offer(v_offer,'70000000-0000-0000-0000-000000000006');
  IF v_shipment<>v_shipment_replay OR NOT EXISTS(SELECT 1 FROM public.shipments WHERE id=v_shipment
    AND shipper_id='00000000-0000-0000-0000-000000000003'
    AND driver_id='00000000-0000-0000-0000-000000000004'
    AND offer_id=v_offer AND status='accepted')
    OR NOT EXISTS(SELECT 1 FROM public.cargo WHERE id=v_cargo AND status='assigned')
    OR NOT EXISTS(SELECT 1 FROM public.offers WHERE id=v_offer AND status='accepted')
    OR NOT EXISTS(SELECT 1 FROM public.shipment_events WHERE shipment_id=v_shipment AND status_to='accepted')
    OR NOT EXISTS(SELECT 1 FROM public.notifications WHERE user_id='00000000-0000-0000-0000-000000000004'
      AND related_id=v_shipment AND type='offer_accepted') THEN
    RAISE EXCEPTION 'accept_offer did not atomically create shipment and related effects';
  END IF;
END;
$$;

-- Close a separate open cargo; only its active shipper owner may close it.
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
DO $$
DECLARE v_cargo uuid;
BEGIN
  INSERT INTO public.cargo(shipper_id,title,origin_city,destination_city,cargo_type,status,accept_offers)
  VALUES('00000000-0000-0000-0000-000000000003','Cargo to close','Tabriz','Rasht','general','open',true)
  RETURNING id INTO v_cargo;
  INSERT INTO public.offers(cargo_id,driver_id,vehicle_id,offered_price_toman,status)
  VALUES(v_cargo,'00000000-0000-0000-0000-000000000004',
    (SELECT id FROM public.vehicles WHERE driver_id='00000000-0000-0000-0000-000000000004' AND status='active' LIMIT 1),
    1000,'pending');
  PERFORM public.close_cargo(v_cargo,'owner cancellation','70000000-0000-0000-0000-000000000007');
  PERFORM public.close_cargo(v_cargo,'owner cancellation','70000000-0000-0000-0000-000000000007');
  IF NOT EXISTS(SELECT 1 FROM public.cargo WHERE id=v_cargo AND status='cancelled')
    OR EXISTS(SELECT 1 FROM public.offers WHERE cargo_id=v_cargo AND status='pending')
    OR NOT EXISTS(SELECT 1 FROM public.idempotency_records WHERE actor_id='00000000-0000-0000-0000-000000000003'
      AND operation_name='close_cargo' AND idempotency_key='70000000-0000-0000-0000-000000000007'
      AND response->>'closed'='true') THEN
    RAISE EXCEPTION 'close_cargo did not cancel cargo, reject offers and persist idempotency';
  END IF;
END;
$$;

RESET ALL;