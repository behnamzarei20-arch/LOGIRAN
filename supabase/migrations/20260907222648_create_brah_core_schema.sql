/*
# براه (Brah) - Core Database Schema

## Overview
Creates the complete database schema for براه (Brah), a Persian RTL logistics marketplace.

## New Tables
1. profiles, driver_profiles, shipper_profiles, vehicles, cargo, offers, shipments,
   shipment_events, ratings, notifications, wallet_transactions, return_cargo_suggestions,
   commission_settings
*/

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  phone text,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  city text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.user_role_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('driver', 'shipper', 'admin')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'revoked')),
  granted_by uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_role_memberships ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.user_role_membership_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.user_role_memberships(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('driver', 'shipper', 'admin')),
  action text NOT NULL CHECK (action IN ('requested', 'activated', 'suspended', 'revoked')),
  actor_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_role_membership_events ENABLE ROW LEVEL SECURITY;

-- Narrow bridge for SECURITY DEFINER routines owned by logiran_owner.
-- The managed auth schema is not grantable by the project's postgres role.
-- These wrappers remain owned by postgres and expose only request identity claims
-- to the dedicated function owner; they perform no table reads or writes.
CREATE OR REPLACE FUNCTION public.logiran_request_uid()
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$ SELECT auth.uid(); $function$;

CREATE OR REPLACE FUNCTION public.logiran_request_jwt()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$ SELECT auth.jwt(); $function$;

REVOKE ALL ON FUNCTION public.logiran_request_uid() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.logiran_request_jwt() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.logiran_request_uid(), public.logiran_request_jwt() TO logiran_owner;

CREATE OR REPLACE FUNCTION public.has_active_role(p_role text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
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
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$ SELECT public.has_active_role('admin'); $function$;

CREATE OR REPLACE FUNCTION public.bootstrap_admin(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE v_membership_id uuid;
BEGIN
  IF COALESCE(public.logiran_request_jwt()->>'role','') <> 'service_role' THEN RAISE EXCEPTION 'SERVICE_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'ACTIVE_PROFILE_REQUIRED' USING ERRCODE='42501';
  END IF;
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id=p_user_id AND role='admin' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=p_user_id AND status='active' FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTIVE_PROFILE_REQUIRED' USING ERRCODE='42501';
  END IF;
  INSERT INTO public.user_role_memberships(user_id,role,status,granted_by)
  VALUES(p_user_id,'admin','active',NULL)
  ON CONFLICT(user_id,role) DO NOTHING
  RETURNING id INTO v_membership_id;
  IF v_membership_id IS NOT NULL THEN
    INSERT INTO public.user_role_membership_events(membership_id,user_id,role,action,actor_id)
    VALUES(v_membership_id,p_user_id,'admin','activated',NULL);
  END IF;
END;
$function$;
REVOKE ALL ON FUNCTION public.bootstrap_admin(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bootstrap_admin(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.ensure_profile(p_full_name text DEFAULT '')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE v_user_id uuid := public.logiran_request_uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000'; END IF;
  INSERT INTO public.profiles (id, phone, full_name)
  VALUES (v_user_id, public.logiran_request_jwt() ->> 'phone', COALESCE(p_full_name, ''))
  ON CONFLICT (id) DO NOTHING;
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_role_membership(p_role text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE v_user_id uuid := public.logiran_request_uid(); v_membership_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000'; END IF;
  IF p_role IS NULL OR p_role NOT IN ('driver', 'shipper') THEN RAISE EXCEPTION 'ROLE_NOT_SELF_ASSIGNABLE' USING ERRCODE = '42501'; END IF;
  PERFORM 1 FROM public.user_role_memberships
  WHERE user_id = v_user_id AND role = p_role
  FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id = v_user_id AND status = 'active' FOR UPDATE;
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

REVOKE ALL ON public.user_role_memberships FROM anon, authenticated;
GRANT SELECT ON public.user_role_memberships TO authenticated;
REVOKE ALL ON public.user_role_membership_events FROM anon, authenticated;
GRANT SELECT ON public.user_role_membership_events TO authenticated;
REVOKE ALL ON FUNCTION public.has_active_role(text), public.is_admin(), public.ensure_profile(text), public.request_role_membership(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_role(text), public.is_admin(), public.ensure_profile(text), public.request_role_membership(text) TO authenticated;
CREATE POLICY user_role_memberships_read_own_or_admin ON public.user_role_memberships
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY user_role_membership_events_read_own_or_admin ON public.user_role_membership_events
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles FOR SELECT
  TO authenticated USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_insert_self" ON public.profiles;
-- Direct profile insertion is disabled; ensure_profile() is the only creation path.

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, city) ON public.profiles TO authenticated;

-- Profile creation is handled through authenticated ensure_profile(); no auth.users trigger is installed.

-- ============================================================================
-- DRIVER PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.driver_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE RESTRICT,
  national_id text,
  license_number text,
  license_expiry date,
  license_image_url text,
  verification_status text NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  verification_note text,
  rating numeric(3,2) NOT NULL DEFAULT 0.00,
  total_ratings integer NOT NULL DEFAULT 0,
  total_deliveries integer NOT NULL DEFAULT 0,
  is_online boolean NOT NULL DEFAULT false,
  current_location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.driver_profiles ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS driver_profiles_updated_at ON public.driver_profiles;
CREATE TRIGGER driver_profiles_updated_at BEFORE UPDATE ON public.driver_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP POLICY IF EXISTS "driver_profiles_select_own_or_admin" ON public.driver_profiles;
CREATE POLICY "driver_profiles_select_own_or_admin" ON public.driver_profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "driver_profiles_insert_own" ON public.driver_profiles;
CREATE POLICY "driver_profiles_insert_own" ON public.driver_profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "driver_profiles_update_own_or_admin" ON public.driver_profiles;
CREATE POLICY "driver_profiles_update_own_or_admin" ON public.driver_profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- SHIPPER PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.shipper_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE RESTRICT,
  company_name text,
  national_id text,
  company_registration_number text,
  verification_status text NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  verification_note text,
  rating numeric(3,2) NOT NULL DEFAULT 0.00,
  total_ratings integer NOT NULL DEFAULT 0,
  total_shipments integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shipper_profiles ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS shipper_profiles_updated_at ON public.shipper_profiles;
CREATE TRIGGER shipper_profiles_updated_at BEFORE UPDATE ON public.shipper_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP POLICY IF EXISTS "shipper_profiles_select_own_or_admin" ON public.shipper_profiles;
CREATE POLICY "shipper_profiles_select_own_or_admin" ON public.shipper_profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "shipper_profiles_insert_own" ON public.shipper_profiles;
CREATE POLICY "shipper_profiles_insert_own" ON public.shipper_profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "shipper_profiles_update_own_or_admin" ON public.shipper_profiles;
CREATE POLICY "shipper_profiles_update_own_or_admin" ON public.shipper_profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- VEHICLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  plate_number text NOT NULL,
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('truck_light', 'truck_medium', 'truck_heavy', 'trailer', 'pickup', 'van')),
  capacity_kg numeric(10,2) NOT NULL DEFAULT 0,
  capacity_volume numeric(10,2),
  length_m numeric(6,2),
  width_m numeric(6,2),
  height_m numeric(6,2),
  insurance_number text,
  insurance_expiry date,
  registration_image_url text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending_verification')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, driver_id)
);

ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS vehicles_updated_at ON public.vehicles;
CREATE TRIGGER vehicles_updated_at BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_vehicles_driver_id ON public.vehicles(driver_id);

DROP POLICY IF EXISTS "vehicles_select_own_or_admin" ON public.vehicles;
CREATE POLICY "vehicles_select_own_or_admin" ON public.vehicles FOR SELECT
  TO authenticated USING (auth.uid() = driver_id OR public.is_admin());

DROP POLICY IF EXISTS "vehicles_insert_own" ON public.vehicles;
CREATE POLICY "vehicles_insert_own" ON public.vehicles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = driver_id);

DROP POLICY IF EXISTS "vehicles_update_own_or_admin" ON public.vehicles;
CREATE POLICY "vehicles_update_own_or_admin" ON public.vehicles FOR UPDATE
  TO authenticated USING (auth.uid() = driver_id OR public.is_admin())
  WITH CHECK (auth.uid() = driver_id OR public.is_admin());

DROP POLICY IF EXISTS "vehicles_delete_own_or_admin" ON public.vehicles;
CREATE POLICY "vehicles_delete_own_or_admin" ON public.vehicles FOR DELETE
  TO authenticated USING (auth.uid() = driver_id OR public.is_admin());

-- ============================================================================
-- CARGO
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.cargo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipper_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  title text NOT NULL,
  description text,
  origin_city text NOT NULL,
  origin_address text,
  destination_city text NOT NULL,
  destination_address text,
  cargo_type text NOT NULL CHECK (cargo_type IN ('general', 'construction', 'food', 'industrial', 'agricultural', 'hazardous', 'refrigerated', 'vehicles', 'other')),
  weight_kg numeric(10,2) NOT NULL DEFAULT 0,
  volume numeric(10,2),
  required_vehicle_type text CHECK (required_vehicle_type IN ('truck_light', 'truck_medium', 'truck_heavy', 'trailer', 'pickup', 'van', 'any')),
  loading_type text NOT NULL DEFAULT 'manual' CHECK (loading_type IN ('manual', 'forklift', 'crane', 'ramp')),
  pickup_date date,
  delivery_date date,
  price_toman numeric(14,0) NOT NULL DEFAULT 0,
  commission_rate numeric(5,2) NOT NULL DEFAULT 0.00,
  commission_amount numeric(14,0) NOT NULL DEFAULT 0,
  insurance_required boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'in_transit', 'delivered', 'completed', 'cancelled', 'expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  copied_from_cargo_id uuid REFERENCES public.cargo(id) ON DELETE RESTRICT,
  road_distance_km numeric(8,2) CHECK (road_distance_km IS NULL OR road_distance_km >= 0),
  pickup_note text,
  load_mode text NOT NULL DEFAULT 'دربستی' CHECK (load_mode IN ('دربستی', 'روباری')),
  price_mode text NOT NULL DEFAULT 'سرویسی' CHECK (price_mode IN ('سرویسی', 'تنی')),
  price_per_ton_toman numeric(14,0) CHECK (price_per_ton_toman IS NULL OR price_per_ton_toman >= 0),
  accept_offers boolean NOT NULL DEFAULT false,
  is_urgent boolean NOT NULL DEFAULT false
);

ALTER TABLE public.cargo ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS cargo_updated_at ON public.cargo;
CREATE TRIGGER cargo_updated_at BEFORE UPDATE ON public.cargo
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_cargo_shipper_id ON public.cargo(shipper_id);
CREATE INDEX IF NOT EXISTS idx_cargo_status ON public.cargo(status);
CREATE INDEX IF NOT EXISTS idx_cargo_origin_city ON public.cargo(origin_city);
CREATE INDEX IF NOT EXISTS idx_cargo_destination_city ON public.cargo(destination_city);
CREATE INDEX IF NOT EXISTS idx_cargo_pickup_date ON public.cargo(pickup_date);

DROP POLICY IF EXISTS "cargo_select_all" ON public.cargo;
CREATE POLICY "cargo_select_all" ON public.cargo FOR SELECT
  TO authenticated USING (
    (SELECT auth.uid()) = shipper_id
    OR (SELECT public.is_admin())
    OR (SELECT public.has_active_role('driver'))
  );

DROP POLICY IF EXISTS "cargo_insert_shipper" ON public.cargo;
CREATE POLICY "cargo_insert_shipper" ON public.cargo FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = shipper_id);

DROP POLICY IF EXISTS "cargo_update_own_or_admin" ON public.cargo;
CREATE POLICY "cargo_update_own_or_admin" ON public.cargo FOR UPDATE
  TO authenticated USING (auth.uid() = shipper_id OR public.is_admin())
  WITH CHECK (auth.uid() = shipper_id OR public.is_admin());

DROP POLICY IF EXISTS "cargo_delete_own_or_admin" ON public.cargo;
CREATE POLICY "cargo_delete_own_or_admin" ON public.cargo FOR DELETE
  TO authenticated USING (auth.uid() = shipper_id OR public.is_admin());

-- ============================================================================
-- OFFERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cargo_id uuid NOT NULL REFERENCES public.cargo(id) ON DELETE RESTRICT,
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE RESTRICT,
  offered_price_toman numeric(14,0) NOT NULL DEFAULT 0,
  commission_rate numeric(5,2) NOT NULL DEFAULT 0.00,
  commission_amount numeric(14,0) NOT NULL DEFAULT 0,
  message text,
  estimated_pickup_time text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, cargo_id, driver_id, vehicle_id),
  FOREIGN KEY (vehicle_id, driver_id) REFERENCES public.vehicles(id, driver_id) ON DELETE RESTRICT
);

ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS offers_updated_at ON public.offers;
CREATE TRIGGER offers_updated_at BEFORE UPDATE ON public.offers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_offers_cargo_id ON public.offers(cargo_id);
CREATE INDEX IF NOT EXISTS idx_offers_driver_id ON public.offers(driver_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON public.offers(status);

DROP POLICY IF EXISTS "offers_select_related" ON public.offers;
CREATE POLICY "offers_select_related" ON public.offers FOR SELECT
  TO authenticated USING (
    auth.uid() = driver_id
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.cargo
      WHERE cargo.id = offers.cargo_id
      AND cargo.shipper_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "offers_insert_driver" ON public.offers;
CREATE POLICY "offers_insert_driver" ON public.offers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = driver_id);

DROP POLICY IF EXISTS "offers_update_own_or_shipper_or_admin" ON public.offers;
CREATE POLICY "offers_update_own_or_shipper_or_admin" ON public.offers FOR UPDATE
  TO authenticated USING (
    auth.uid() = driver_id
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.cargo
      WHERE cargo.id = offers.cargo_id
      AND cargo.shipper_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = driver_id
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.cargo
      WHERE cargo.id = offers.cargo_id
      AND cargo.shipper_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "offers_delete_own" ON public.offers;
CREATE POLICY "offers_delete_own" ON public.offers FOR DELETE
  TO authenticated USING (auth.uid() = driver_id OR public.is_admin());

-- ============================================================================
-- SHIPMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cargo_id uuid NOT NULL REFERENCES public.cargo(id) ON DELETE RESTRICT,
  shipper_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  offer_id uuid NOT NULL REFERENCES public.offers(id) ON DELETE RESTRICT,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE RESTRICT,
  agreed_price_toman numeric(14,0) NOT NULL DEFAULT 0,
  commission_rate numeric(5,2) NOT NULL DEFAULT 0.00,
  commission_amount numeric(14,0) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'created' CHECK (status IN (
    'created', 'accepted', 'picked_up', 'in_transit', 'delivered', 'completed', 'cancelled'
  )),
  pickup_time timestamptz,
  delivery_time timestamptz,
  completion_time timestamptz,
  pickup_confirmed boolean NOT NULL DEFAULT false,
  delivery_confirmed boolean NOT NULL DEFAULT false,
  cancellation_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cargo_id),
  FOREIGN KEY (offer_id, cargo_id, driver_id, vehicle_id)
    REFERENCES public.offers(id, cargo_id, driver_id, vehicle_id) ON DELETE RESTRICT
);

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS shipments_updated_at ON public.shipments;
CREATE TRIGGER shipments_updated_at BEFORE UPDATE ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_shipments_shipper_id ON public.shipments(shipper_id);
CREATE INDEX IF NOT EXISTS idx_shipments_driver_id ON public.shipments(driver_id);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON public.shipments(status);
CREATE INDEX IF NOT EXISTS idx_shipments_cargo_id ON public.shipments(cargo_id);

DROP POLICY IF EXISTS "shipments_select_participants" ON public.shipments;
CREATE POLICY "shipments_select_participants" ON public.shipments FOR SELECT
  TO authenticated USING (
    auth.uid() = shipper_id
    OR auth.uid() = driver_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "shipments_insert_shipper" ON public.shipments;
CREATE POLICY "shipments_insert_shipper" ON public.shipments FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = shipper_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "shipments_update_participants_or_admin" ON public.shipments;
CREATE POLICY "shipments_update_participants_or_admin" ON public.shipments FOR UPDATE
  TO authenticated USING (
    auth.uid() = shipper_id
    OR auth.uid() = driver_id
    OR public.is_admin()
  )
  WITH CHECK (
    auth.uid() = shipper_id
    OR auth.uid() = driver_id
    OR public.is_admin()
  );

-- ============================================================================
-- SHIPMENT EVENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.shipment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN (
    'created', 'accepted', 'picked_up', 'in_transit', 'delivered', 'completed', 'cancelled', 'note'
  )),
  status_from text,
  status_to text NOT NULL,
  note text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shipment_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_shipment_events_shipment_id ON public.shipment_events(shipment_id);

DROP POLICY IF EXISTS "shipment_events_select_participants" ON public.shipment_events;
CREATE POLICY "shipment_events_select_participants" ON public.shipment_events FOR SELECT
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.shipments
      WHERE shipments.id = shipment_events.shipment_id
      AND (shipments.shipper_id = auth.uid() OR shipments.driver_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "shipment_events_insert_participants" ON public.shipment_events;
CREATE POLICY "shipment_events_insert_participants" ON public.shipment_events FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shipments
      WHERE shipments.id = shipment_events.shipment_id
      AND (shipments.shipper_id = auth.uid() OR shipments.driver_id = auth.uid() OR public.is_admin())
    )
  );

-- ============================================================================
-- RATINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE RESTRICT,
  rater_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  ratee_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  rater_role text NOT NULL CHECK (rater_role IN ('shipper', 'driver')),
  score integer NOT NULL CHECK (score >= 1 AND score <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_ratings_shipment_id ON public.ratings(shipment_id);
CREATE INDEX IF NOT EXISTS idx_ratings_ratee_id ON public.ratings(ratee_id);

DROP POLICY IF EXISTS "ratings_select_participants" ON public.ratings;
CREATE POLICY "ratings_select_participants" ON public.ratings FOR SELECT
  TO authenticated USING (
    auth.uid() = rater_id
    OR auth.uid() = ratee_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "ratings_insert_participant" ON public.ratings;
CREATE POLICY "ratings_insert_participant" ON public.ratings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = rater_id);

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  type text NOT NULL CHECK (type IN (
    'offer_received', 'offer_accepted', 'offer_rejected', 'offer_withdrawn',
    'shipment_created', 'shipment_status_update', 'shipment_pickup_confirmed',
    'shipment_delivery_confirmed', 'rating_received', 'verification_update',
    'vehicle_approved', 'admin_message', 'return_cargo_suggestion'
  )),
  title text NOT NULL,
  body text,
  related_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "notifications_insert_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_insert_own_or_admin" ON public.notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "notifications_delete_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_delete_own_or_admin" ON public.notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- WALLET TRANSACTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  shipment_id uuid REFERENCES public.shipments(id) ON DELETE SET NULL,
  type text NOT NULL CHECK (type IN ('credit', 'debit', 'commission', 'refund', 'bonus', 'penalty')),
  amount_toman numeric(14,0) NOT NULL DEFAULT 0,
  balance_after numeric(14,0) NOT NULL DEFAULT 0,
  description text,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON public.wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_created_at ON public.wallet_transactions(created_at);

DROP POLICY IF EXISTS "wallet_select_own_or_admin" ON public.wallet_transactions;
CREATE POLICY "wallet_select_own_or_admin" ON public.wallet_transactions FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "wallet_insert_own_or_admin" ON public.wallet_transactions;
CREATE POLICY "wallet_insert_own_or_admin" ON public.wallet_transactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "wallet_update_own_or_admin" ON public.wallet_transactions;
CREATE POLICY "wallet_update_own_or_admin" ON public.wallet_transactions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- RETURN CARGO SUGGESTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.return_cargo_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  cargo_id uuid REFERENCES public.cargo(id) ON DELETE RESTRICT,
  shipment_id uuid REFERENCES public.shipments(id) ON DELETE SET NULL,
  origin_city text NOT NULL,
  destination_city text NOT NULL,
  match_score numeric(5,2) NOT NULL DEFAULT 0.00,
  status text NOT NULL DEFAULT 'suggested' CHECK (status IN ('suggested', 'viewed', 'accepted', 'dismissed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.return_cargo_suggestions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_return_cargo_driver_id ON public.return_cargo_suggestions(driver_id);

DROP POLICY IF EXISTS "return_cargo_select_own_or_admin" ON public.return_cargo_suggestions;
CREATE POLICY "return_cargo_select_own_or_admin" ON public.return_cargo_suggestions FOR SELECT
  TO authenticated USING (auth.uid() = driver_id OR public.is_admin());

DROP POLICY IF EXISTS "return_cargo_insert_own_or_admin" ON public.return_cargo_suggestions;
CREATE POLICY "return_cargo_insert_own_or_admin" ON public.return_cargo_suggestions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = driver_id OR public.is_admin());

DROP POLICY IF EXISTS "return_cargo_update_own_or_admin" ON public.return_cargo_suggestions;
CREATE POLICY "return_cargo_update_own_or_admin" ON public.return_cargo_suggestions FOR UPDATE
  TO authenticated USING (auth.uid() = driver_id OR public.is_admin())
  WITH CHECK (auth.uid() = driver_id OR public.is_admin());

-- ============================================================================
-- COMMISSION SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.commission_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_percent numeric(5,2) NOT NULL DEFAULT 0.00,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.commission_settings ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS commission_settings_updated_at ON public.commission_settings;
CREATE TRIGGER commission_settings_updated_at BEFORE UPDATE ON public.commission_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

INSERT INTO public.commission_settings (rate_percent, description)
VALUES (0.00, 'کمیسیون پیش‌فرض لوجیران - رایگان در دوره MVP')
ON CONFLICT DO NOTHING;

DROP POLICY IF EXISTS "commission_settings_select_all" ON public.commission_settings;
CREATE POLICY "commission_settings_select_all" ON public.commission_settings FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "commission_settings_update_admin" ON public.commission_settings;
CREATE POLICY "commission_settings_update_admin" ON public.commission_settings FOR UPDATE
  TO authenticated USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "commission_settings_insert_admin" ON public.commission_settings;
CREATE POLICY "commission_settings_insert_admin" ON public.commission_settings FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Browser clients may read operational data but cannot mutate workflow state directly.
-- All writes must go through narrowly-scoped SECURITY DEFINER RPCs.
-- Supabase no longer auto-grants Data API access to newly-created public tables.
-- Explicitly grant only the read access required by the owner and driver apps;
-- row visibility remains constrained by the table RLS policies below.
GRANT SELECT ON public.cargo, public.offers, public.shipments, public.shipment_events, public.notifications TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.cargo FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.offers FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.shipments FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.notifications FROM anon, authenticated;
GRANT UPDATE (is_read) ON public.notifications TO authenticated;

CREATE TABLE IF NOT EXISTS public.idempotency_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  operation_name text NOT NULL,
  idempotency_key uuid NOT NULL,
  payload_hash text NOT NULL,
  response jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (actor_id, operation_name, idempotency_key)
);
-- Role verification and vehicle state cannot be self-edited by browser clients.
REVOKE INSERT, UPDATE, DELETE ON public.driver_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.shipper_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.vehicles FROM anon, authenticated;
GRANT SELECT ON public.driver_profiles, public.shipper_profiles, public.vehicles TO authenticated;

CREATE UNIQUE INDEX IF NOT EXISTS idx_offers_one_per_driver_per_cargo
  ON public.offers(cargo_id, driver_id);

ALTER TABLE public.idempotency_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.idempotency_records FROM anon, authenticated;

-- Role-specific verification data and vehicle eligibility are server-owned.
REVOKE INSERT, UPDATE, DELETE ON public.driver_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.shipper_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.vehicles FROM anon, authenticated;
GRANT SELECT ON public.driver_profiles, public.shipper_profiles, public.vehicles TO authenticated;

CREATE UNIQUE INDEX IF NOT EXISTS idx_vehicles_unique_plate_number ON public.vehicles(plate_number);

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
ALTER TABLE public.vehicle_verification_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vehicle_verification_events FROM anon, authenticated;
GRANT SELECT ON public.vehicle_verification_events TO authenticated;
CREATE POLICY vehicle_verification_events_read_own_or_admin ON public.vehicle_verification_events
  FOR SELECT TO authenticated USING (driver_id=auth.uid() OR public.is_admin());

CREATE OR REPLACE FUNCTION public.register_vehicle(
  p_plate_number text,
  p_vehicle_type text,
  p_capacity_kg numeric,
  p_length_m numeric DEFAULT NULL,
  p_width_m numeric DEFAULT NULL,
  p_height_m numeric DEFAULT NULL,
  p_idempotency_key uuid DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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

CREATE OR REPLACE FUNCTION public.review_vehicle(
  p_vehicle_id uuid,
  p_status text,
  p_note text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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

CREATE OR REPLACE FUNCTION public.create_offer(
  p_cargo_id uuid,
  p_offered_price_toman numeric,
  p_message text DEFAULT NULL,
  p_idempotency_key uuid DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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
  PERFORM 1 FROM public.driver_profiles
  WHERE user_id=v_actor AND verification_status='verified' FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'DRIVER_VERIFICATION_REQUIRED' USING ERRCODE='42501';
  END IF;
  SELECT * INTO v_vehicle FROM public.vehicles
  WHERE driver_id=v_actor AND status='active'
    AND (v_cargo.required_vehicle_type IS NULL OR v_cargo.required_vehicle_type='any' OR vehicle_type=v_cargo.required_vehicle_type)
    AND (v_cargo.weight_kg=0 OR capacity_kg>=v_cargo.weight_kg)
  ORDER BY created_at ASC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ELIGIBLE_ACTIVE_VEHICLE_REQUIRED' USING ERRCODE='42501'; END IF;
  SELECT * INTO v_cargo FROM public.cargo WHERE id=p_cargo_id FOR UPDATE;
  IF v_cargo.status<>'open' OR NOT v_cargo.accept_offers THEN RAISE EXCEPTION 'CARGO_NOT_ACCEPTING_OFFERS' USING ERRCODE='42501'; END IF;
  IF v_cargo.required_vehicle_type IS NOT NULL AND v_cargo.required_vehicle_type<>'any'
     AND v_vehicle.vehicle_type<>v_cargo.required_vehicle_type THEN
    RAISE EXCEPTION 'VEHICLE_TYPE_MISMATCH' USING ERRCODE='42501';
  END IF;
  IF v_cargo.weight_kg>0 AND v_vehicle.capacity_kg<v_cargo.weight_kg THEN
    RAISE EXCEPTION 'VEHICLE_CAPACITY_INSUFFICIENT' USING ERRCODE='42501';
  END IF;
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

CREATE OR REPLACE FUNCTION public.accept_offer(
  p_offer_id uuid,
  p_idempotency_key uuid
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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
  WHERE user_id IN (v_actor,v_offer.driver_id) AND status='active'
  ORDER BY user_id,role FOR UPDATE;
  PERFORM 1 FROM public.profiles
  WHERE id IN (v_actor,v_offer.driver_id)
  ORDER BY id FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_offer.driver_id AND status='active') THEN RAISE EXCEPTION 'PARTICIPANT_PROFILE_NOT_ACTIVE' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.driver_profiles
  WHERE user_id=v_offer.driver_id AND verification_status='verified' FOR UPDATE;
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

REVOKE ALL ON FUNCTION public.accept_offer(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_offer(uuid,uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.review_vehicle(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_vehicle(uuid,text,text) TO authenticated;
REVOKE ALL ON FUNCTION public.create_offer(uuid,numeric,text,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_offer(uuid,numeric,text,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.transition_shipment(
  p_shipment_id uuid, p_new_status text, p_note text DEFAULT NULL, p_idempotency_key uuid DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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

REVOKE ALL ON FUNCTION public.transition_shipment(uuid, text, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transition_shipment(uuid, text, text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.publish_cargo(
  p_title text,
  p_description text,
  p_origin_city text,
  p_destination_city text,
  p_cargo_type text,
  p_weight_kg numeric,
  p_required_vehicle_type text,
  p_loading_type text,
  p_price_toman numeric,
  p_price_per_ton_toman numeric,
  p_road_distance_km numeric,
  p_pickup_note text,
  p_load_mode text,
  p_price_mode text,
  p_accept_offers boolean,
  p_is_urgent boolean,
  p_idempotency_key uuid
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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
  INSERT INTO public.idempotency_records (actor_id, operation_name, idempotency_key, payload_hash)
  VALUES (v_actor, 'publish_cargo', p_idempotency_key, v_payload_hash)
  ON CONFLICT (actor_id, operation_name, idempotency_key) DO NOTHING;
  IF NOT FOUND THEN
    SELECT payload_hash, response INTO v_saved_hash, v_response FROM public.idempotency_records
    WHERE actor_id=v_actor AND operation_name='publish_cargo' AND idempotency_key=p_idempotency_key FOR UPDATE;
    IF v_saved_hash <> v_payload_hash THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSE' USING ERRCODE = '22023'; END IF;
    IF v_response IS NULL THEN RAISE EXCEPTION 'IDEMPOTENCY_IN_PROGRESS' USING ERRCODE = '40001'; END IF;
    v_cargo_id := (v_response->>'cargo_id')::uuid;
    IF NOT public.has_active_role('shipper') OR NOT EXISTS(SELECT 1 FROM public.cargo WHERE id=v_cargo_id AND shipper_id=v_actor) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501';
    END IF;
    RETURN v_cargo_id;
  END IF;

  PERFORM 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=v_actor FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active') THEN RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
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

CREATE OR REPLACE FUNCTION public.close_cargo(
  p_cargo_id uuid,
  p_reason text,
  p_idempotency_key uuid
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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
    IF NOT public.has_active_role('shipper') OR NOT EXISTS(SELECT 1 FROM public.cargo WHERE id=p_cargo_id AND shipper_id=v_actor) THEN
      RAISE EXCEPTION 'IDEMPOTENCY_REPLAY_FORBIDDEN' USING ERRCODE='42501';
    END IF;
    RETURN;
  END IF;
  PERFORM 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active' FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id=v_actor FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.user_role_memberships WHERE user_id=v_actor AND role='shipper' AND status='active')
     OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_actor AND status='active') THEN RAISE EXCEPTION 'ACTIVE_SHIPPER_ROLE_REQUIRED' USING ERRCODE='42501'; END IF;
  UPDATE public.cargo SET status='cancelled'
  WHERE id=p_cargo_id AND shipper_id=v_actor AND status='open'
    AND NOT EXISTS (SELECT 1 FROM public.shipments s WHERE s.cargo_id=p_cargo_id);
  IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_CANCELLABLE' USING ERRCODE='42501'; END IF;
  UPDATE public.offers SET status='rejected' WHERE cargo_id=p_cargo_id AND status='pending';
  UPDATE public.idempotency_records SET response=jsonb_build_object('closed',true)
  WHERE actor_id=v_actor AND operation_name='close_cargo' AND idempotency_key=p_idempotency_key;
END;
$function$;

REVOKE ALL ON FUNCTION public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.close_cargo(uuid,text,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.close_cargo(uuid,text,uuid) TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.shipment_events FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.wallet_transactions FROM anon, authenticated;

-- SECURITY DEFINER routines run as the dedicated NOLOGIN/NOBYPASSRLS owner.
-- This preflight intentionally fails rather than silently falling back to postgres.
DO $owner_setup$
DECLARE
  v_owner record;
  v_table record;
BEGIN
  SELECT rolcanlogin, rolbypassrls INTO v_owner
  FROM pg_catalog.pg_roles WHERE rolname='logiran_owner';
  IF NOT FOUND THEN RAISE EXCEPTION 'LOGIRAN_OWNER_ROLE_MISSING'; END IF;
  IF v_owner.rolcanlogin OR v_owner.rolbypassrls THEN
    RAISE EXCEPTION 'LOGIRAN_OWNER_MUST_BE_NOLOGIN_NOBYPASSRLS';
  END IF;

  GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO logiran_owner;
  GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO logiran_owner;
  GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO logiran_owner;

  FOR v_table IN SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname='public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_table.tablename);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', v_table.tablename);
    IF NOT EXISTS (
      SELECT 1 FROM pg_catalog.pg_policies
      WHERE schemaname='public' AND tablename=v_table.tablename AND policyname='logiran_owner_access'
    ) THEN
      EXECUTE format(
        'CREATE POLICY logiran_owner_access ON public.%I FOR ALL TO logiran_owner USING (true) WITH CHECK (true)',
        v_table.tablename
      );
    END IF;
  END LOOP;
END;
$owner_setup$;

ALTER FUNCTION public.has_active_role(text) OWNER TO logiran_owner;
ALTER FUNCTION public.is_admin() OWNER TO logiran_owner;
ALTER FUNCTION public.ensure_profile(text) OWNER TO logiran_owner;
ALTER FUNCTION public.request_role_membership(text) OWNER TO logiran_owner;
ALTER FUNCTION public.bootstrap_admin(uuid) OWNER TO logiran_owner;
ALTER FUNCTION public.transition_shipment(uuid,text,text,uuid) OWNER TO logiran_owner;
ALTER FUNCTION public.publish_cargo(text,text,text,text,text,numeric,text,text,numeric,numeric,numeric,text,text,text,boolean,boolean,uuid) OWNER TO logiran_owner;
ALTER FUNCTION public.close_cargo(uuid,text,uuid) OWNER TO logiran_owner;
ALTER FUNCTION public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid) OWNER TO logiran_owner;
ALTER FUNCTION public.review_vehicle(uuid,text,text) OWNER TO logiran_owner;
ALTER FUNCTION public.create_offer(uuid,numeric,text,uuid) OWNER TO logiran_owner;
ALTER FUNCTION public.accept_offer(uuid,uuid) OWNER TO logiran_owner;

-- Explicitly close PostgreSQL's default PUBLIC EXECUTE on every exposed
-- SECURITY DEFINER function, then grant only the intended application roles.
REVOKE ALL ON FUNCTION public.has_active_role(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ensure_profile(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.request_role_membership(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.review_vehicle(uuid,text,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_offer(uuid,numeric,text,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.accept_offer(uuid,uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.transition_shipment(uuid,text,text,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_role(text), public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_profile(text), public.request_role_membership(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.register_vehicle(text,text,numeric,numeric,numeric,numeric,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_vehicle(uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_offer(uuid,numeric,text,uuid), public.accept_offer(uuid,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_shipment(uuid,text,text,uuid) TO authenticated;

