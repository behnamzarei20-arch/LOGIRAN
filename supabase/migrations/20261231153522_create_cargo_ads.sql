-- LOGIRAN Cargo Ads MVP.
-- Ads are a discovery/lead-generation product only. No shipment is created here.
-- This migration depends on the source-controlled role-membership and canonical
-- geo catalogue foundations. Do not apply to Production without a separate
-- Production-baseline compatibility review.

CREATE TABLE public.cargo_ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  origin_city_key text NOT NULL REFERENCES private.geo_places(city_key),
  destination_city_key text NOT NULL REFERENCES private.geo_places(city_key),
  origin_city_name text NOT NULL,
  destination_city_name text NOT NULL,
  goods_type text NOT NULL CHECK (length(btrim(goods_type)) BETWEEN 1 AND 120),
  load_kind text NOT NULL CHECK (load_kind IN ('partial', 'full')),
  quantity numeric(14,3) NOT NULL CHECK (quantity > 0),
  quantity_unit text NOT NULL CHECK (quantity_unit IN ('kg', 'ton')),
  required_vehicle_type text NOT NULL CHECK (required_vehicle_type IN (
    'truck_light', 'truck_medium', 'truck_heavy', 'trailer', 'pickup', 'van', 'any'
  )),
  price_amount numeric(18,0) NOT NULL CHECK (price_amount > 0),
  price_basis text NOT NULL CHECK (price_basis IN ('total', 'per_ton')),
  description text CHECK (description IS NULL OR length(description) <= 4000),
  route_distance_km numeric(9,2) NOT NULL CHECK (
    route_distance_km >= 0 AND route_distance_km <= 10000
  ),
  accept_offers boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'withdrawn')),
  published_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT cargo_ads_distinct_cities CHECK (origin_city_key <> destination_city_key),
  CONSTRAINT cargo_ads_quantity_unit_matches_kind CHECK (
    (load_kind = 'partial' AND quantity_unit = 'kg')
    OR (load_kind = 'full' AND quantity_unit = 'ton')
  )
);

CREATE OR REPLACE FUNCTION private.set_cargo_ad_publication_window()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $cargo_ad_publication$
BEGIN
  NEW.published_at := clock_timestamp();
  NEW.expires_at := NEW.published_at + interval '24 hours';
  RETURN NEW;
END;
$cargo_ad_publication$;
REVOKE ALL ON FUNCTION private.set_cargo_ad_publication_window() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER cargo_ads_server_publication_window
  BEFORE INSERT ON public.cargo_ads
  FOR EACH ROW EXECUTE FUNCTION private.set_cargo_ad_publication_window();

CREATE INDEX cargo_ads_active_feed_idx
  ON public.cargo_ads (published_at DESC, id DESC)
  WHERE status = 'published';
CREATE INDEX cargo_ads_owner_history_idx
  ON public.cargo_ads (owner_id, published_at DESC, id DESC);
CREATE INDEX cargo_ads_route_feed_idx
  ON public.cargo_ads (origin_city_key, destination_city_key, published_at DESC, id DESC)
  WHERE status = 'published';

CREATE TABLE public.cargo_ad_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cargo_ad_id uuid NOT NULL REFERENCES public.cargo_ads(id) ON DELETE CASCADE,
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE RESTRICT,
  vehicle_snapshot jsonb NOT NULL CHECK (
    jsonb_typeof(vehicle_snapshot) = 'object'
    AND octet_length(vehicle_snapshot::text) <= 4096
  ),
  offered_price_toman numeric(18,0) NOT NULL CHECK (offered_price_toman > 0),
  message text CHECK (message IS NULL OR length(message) <= 500),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT cargo_ad_offers_one_per_driver UNIQUE (cargo_ad_id, driver_id)
);
CREATE INDEX cargo_ad_offers_owner_feed_idx
  ON public.cargo_ad_offers (cargo_ad_id, created_at DESC);
CREATE INDEX cargo_ad_offers_driver_history_idx
  ON public.cargo_ad_offers (driver_id, created_at DESC);

CREATE TABLE public.cargo_ad_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cargo_ad_id uuid NOT NULL REFERENCES public.cargo_ads(id) ON DELETE CASCADE,
  driver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  viewed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT cargo_ad_views_one_per_driver UNIQUE (cargo_ad_id, driver_id)
);
CREATE INDEX cargo_ad_views_owner_count_idx ON public.cargo_ad_views (cargo_ad_id);

CREATE TABLE private.cargo_ad_rate_limits (
  actor_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  operation_name text NOT NULL CHECK (operation_name IN (
    'create_ad', 'list_ads', 'list_my_ads', 'list_offers', 'submit_offer', 'record_view'
  )),
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL CHECK (request_count > 0),
  PRIMARY KEY (actor_user_id, operation_name)
);
REVOKE ALL ON TABLE private.cargo_ad_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE private.cargo_ad_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION private.enforce_cargo_ad_rate_limit(
  p_actor_user_id uuid,
  p_operation_name text,
  p_max_requests integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $cargo_ad_rate_limit$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_count integer;
BEGIN
  IF p_actor_user_id IS NULL OR p_operation_name NOT IN (
    'create_ad', 'list_ads', 'list_my_ads', 'list_offers', 'submit_offer', 'record_view'
  ) OR p_max_requests NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'CARGO_AD_RATE_LIMIT_CONFIG_INVALID' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO private.cargo_ad_rate_limits AS rate (
    actor_user_id, operation_name, window_started_at, request_count
  ) VALUES (p_actor_user_id, p_operation_name, v_now, 1)
  ON CONFLICT (actor_user_id, operation_name) DO UPDATE
  SET window_started_at = CASE
        WHEN rate.window_started_at <= v_now - interval '1 minute' THEN v_now
        ELSE rate.window_started_at
      END,
      request_count = CASE
        WHEN rate.window_started_at <= v_now - interval '1 minute' THEN 1
        ELSE rate.request_count + 1
      END
  RETURNING request_count INTO v_count;

  IF v_count > p_max_requests THEN
    RAISE EXCEPTION 'CARGO_AD_RATE_LIMITED' USING ERRCODE = 'P0001';
  END IF;
END;
$cargo_ad_rate_limit$;
REVOKE ALL ON FUNCTION private.enforce_cargo_ad_rate_limit(uuid,text,integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.enforce_cargo_ad_rate_limit(uuid,text,integer) TO service_role;

CREATE TABLE private.cargo_ad_idempotency (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation_name text NOT NULL CHECK (operation_name IN ('create_cargo_ad', 'submit_cargo_ad_offer')),
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 1 AND 120),
  actor_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  request_sha256 char(64) NOT NULL CHECK (request_sha256 ~ '^[0-9a-f]{64}$'),
  response jsonb,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (operation_name, idempotency_key)
);
REVOKE ALL ON TABLE private.cargo_ad_idempotency FROM PUBLIC, anon, authenticated;

ALTER TABLE public.cargo_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cargo_ad_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cargo_ad_views ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.cargo_ads, public.cargo_ad_offers, public.cargo_ad_views
  FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cargo_ads,
  public.cargo_ad_offers, public.cargo_ad_views TO service_role;
GRANT ALL ON TABLE private.cargo_ad_idempotency TO service_role;

-- Only the trusted Edge Function may invoke these RPCs. Actor IDs are derived
-- from a verified JWT by the Edge Function, never accepted from browser input.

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
    SELECT 1 FROM public.identity_verification_submissions verification
    WHERE verification.user_id = p_actor_user_id
      AND verification.user_role = 'shipper'
      AND verification.status = 'verified'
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

CREATE OR REPLACE FUNCTION public.list_driver_cargo_ads(
  p_actor_user_id uuid,
  p_limit integer DEFAULT 30,
  p_before_published_at timestamptz DEFAULT NULL,
  p_before_id uuid DEFAULT NULL,
  p_origin_city_key text DEFAULT NULL,
  p_destination_city_key text DEFAULT NULL
)
RETURNS TABLE (
  id uuid, origin_city_key text, destination_city_key text,
  origin_city_name text, destination_city_name text, goods_type text,
  load_kind text, quantity numeric, quantity_unit text,
  required_vehicle_type text, price_amount numeric, price_basis text,
  route_distance_km numeric, accept_offers boolean,
  published_at timestamptz, expires_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_actor_user_id IS NULL
    OR NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'driver')
  THEN RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 100
    OR (p_before_published_at IS NULL) <> (p_before_id IS NULL)
  THEN RAISE EXCEPTION 'CARGO_AD_PAGE_INVALID' USING ERRCODE = 'P0001'; END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'list_ads', 60);

  RETURN QUERY
  SELECT ad.id, ad.origin_city_key, ad.destination_city_key,
    ad.origin_city_name, ad.destination_city_name, ad.goods_type,
    ad.load_kind, ad.quantity, ad.quantity_unit, ad.required_vehicle_type,
    ad.price_amount, ad.price_basis, ad.route_distance_km, ad.accept_offers,
    ad.published_at, ad.expires_at
  FROM public.cargo_ads ad
  WHERE ad.status = 'published' AND ad.expires_at > now()
    AND (p_origin_city_key IS NULL OR ad.origin_city_key = p_origin_city_key)
    AND (p_destination_city_key IS NULL OR ad.destination_city_key = p_destination_city_key)
    AND (p_before_published_at IS NULL
      OR (ad.published_at, ad.id) < (p_before_published_at, p_before_id))
  ORDER BY ad.published_at DESC, ad.id DESC
  LIMIT p_limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_owner_cargo_ads(p_actor_user_id uuid)
RETURNS TABLE (
  id uuid, origin_city_key text, destination_city_key text,
  origin_city_name text, destination_city_name text, goods_type text,
  load_kind text, quantity numeric, quantity_unit text,
  required_vehicle_type text, price_amount numeric, price_basis text,
  description text, route_distance_km numeric, accept_offers boolean,
  status text, published_at timestamptz, expires_at timestamptz,
  unique_views bigint, offer_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_actor_user_id IS NULL
    OR NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'shipper')
  THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'list_my_ads', 60);

  RETURN QUERY
  SELECT ad.id, ad.origin_city_key, ad.destination_city_key,
    ad.origin_city_name, ad.destination_city_name, ad.goods_type,
    ad.load_kind, ad.quantity, ad.quantity_unit, ad.required_vehicle_type,
    ad.price_amount, ad.price_basis, ad.description, ad.route_distance_km,
    ad.accept_offers, ad.status, ad.published_at, ad.expires_at,
    (SELECT count(*) FROM public.cargo_ad_views v WHERE v.cargo_ad_id = ad.id),
    (SELECT count(*) FROM public.cargo_ad_offers o WHERE o.cargo_ad_id = ad.id)
  FROM public.cargo_ads ad
  WHERE ad.owner_id = p_actor_user_id
  ORDER BY ad.published_at DESC, ad.id DESC
  LIMIT 200;
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_cargo_ad_offer(
  p_actor_user_id uuid,
  p_idempotency_key text,
  p_request_sha256 text,
  p_cargo_ad_id uuid,
  p_vehicle_id uuid,
  p_offered_price_toman numeric,
  p_message text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_existing private.cargo_ad_idempotency%ROWTYPE;
  v_ad public.cargo_ads%ROWTYPE;
  v_vehicle public.vehicles%ROWTYPE;
  v_offer public.cargo_ad_offers%ROWTYPE;
  v_response jsonb;
BEGIN
  IF p_actor_user_id IS NULL OR p_cargo_ad_id IS NULL OR p_vehicle_id IS NULL
    OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR p_offered_price_toman IS NULL OR p_offered_price_toman <= 0
    OR p_offered_price_toman > 999999999999999999
    OR (p_message IS NOT NULL AND length(p_message) > 500)
  THEN RAISE EXCEPTION 'CARGO_AD_OFFER_INVALID' USING ERRCODE = 'P0001'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'driver')
  THEN RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  INSERT INTO private.cargo_ad_idempotency (
    operation_name, idempotency_key, actor_user_id, request_sha256
  ) VALUES ('submit_cargo_ad_offer', p_idempotency_key, p_actor_user_id, p_request_sha256)
  ON CONFLICT (operation_name, idempotency_key) DO NOTHING;
  SELECT * INTO v_existing FROM private.cargo_ad_idempotency
  WHERE operation_name = 'submit_cargo_ad_offer' AND idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF v_existing.actor_user_id <> p_actor_user_id
    OR v_existing.request_sha256 <> p_request_sha256
  THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001'; END IF;
  IF v_existing.response IS NOT NULL THEN
    RETURN v_existing.response || jsonb_build_object('duplicate', true);
  END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'submit_offer', 20);

  SELECT * INTO v_ad FROM public.cargo_ads
  WHERE id = p_cargo_ad_id AND status = 'published' AND expires_at > now()
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_AD_NOT_ACTIVE' USING ERRCODE = 'P0001'; END IF;
  IF NOT v_ad.accept_offers THEN RAISE EXCEPTION 'CARGO_AD_OFFERS_DISABLED' USING ERRCODE = 'P0001'; END IF;
  IF v_ad.owner_id = p_actor_user_id THEN RAISE EXCEPTION 'CANNOT_OFFER_OWN_CARGO_AD' USING ERRCODE = 'P0001'; END IF;

  SELECT * INTO v_vehicle FROM public.vehicles
  WHERE id = p_vehicle_id AND driver_id = p_actor_user_id AND status = 'active'
  FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_OWN_VEHICLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;
  IF v_ad.required_vehicle_type <> 'any' AND v_ad.required_vehicle_type <> v_vehicle.vehicle_type THEN
    RAISE EXCEPTION 'CARGO_AD_VEHICLE_TYPE_MISMATCH' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.cargo_ad_offers (
    cargo_ad_id, driver_id, vehicle_id, vehicle_snapshot,
    offered_price_toman, message
  ) VALUES (
    v_ad.id, p_actor_user_id, v_vehicle.id,
    jsonb_build_object(
      'vehicle_id', v_vehicle.id, 'vehicle_type', v_vehicle.vehicle_type,
      'plate_number', v_vehicle.plate_number, 'capacity_kg', v_vehicle.capacity_kg,
      'capacity_volume', v_vehicle.capacity_volume, 'length_m', v_vehicle.length_m,
      'width_m', v_vehicle.width_m, 'height_m', v_vehicle.height_m
    ),
    p_offered_price_toman, nullif(btrim(coalesce(p_message,'')), '')
  ) RETURNING * INTO v_offer;

  v_response := jsonb_build_object('ok', true, 'duplicate', false, 'offer_id', v_offer.id);
  UPDATE private.cargo_ad_idempotency SET response = v_response
  WHERE operation_name = 'submit_cargo_ad_offer' AND idempotency_key = p_idempotency_key;
  RETURN v_response;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'CARGO_AD_DRIVER_ALREADY_OFFERED' USING ERRCODE = 'P0001';
END;
$$;

CREATE OR REPLACE FUNCTION public.record_cargo_ad_view(
  p_actor_user_id uuid,
  p_cargo_ad_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ad public.cargo_ads%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL OR NOT private.has_active_user_role(p_actor_user_id, 'driver')
    OR NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
  THEN RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;

  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'record_view', 180);

  SELECT * INTO v_ad FROM public.cargo_ads
  WHERE id = p_cargo_ad_id AND status = 'published' AND expires_at > now();
  IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_AD_NOT_ACTIVE' USING ERRCODE = 'P0001'; END IF;
  IF v_ad.owner_id = p_actor_user_id THEN RETURN false; END IF;

  INSERT INTO public.cargo_ad_views (cargo_ad_id, driver_id)
  VALUES (p_cargo_ad_id, p_actor_user_id)
  ON CONFLICT (cargo_ad_id, driver_id) DO NOTHING;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_owner_cargo_ad_offers(
  p_actor_user_id uuid,
  p_cargo_ad_id uuid
)
RETURNS TABLE (
  id uuid, driver_id uuid, vehicle_snapshot jsonb,
  offered_price_toman numeric, message text, created_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_actor_user_id IS NULL
    OR NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_actor_user_id AND p.status = 'active')
    OR NOT private.has_active_user_role(p_actor_user_id, 'shipper')
  THEN RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001'; END IF;
  PERFORM private.enforce_cargo_ad_rate_limit(p_actor_user_id, 'list_offers', 60);
  IF NOT EXISTS (SELECT 1 FROM public.cargo_ads ad WHERE ad.id = p_cargo_ad_id AND ad.owner_id = p_actor_user_id) THEN
    RAISE EXCEPTION 'CARGO_AD_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;
  RETURN QUERY SELECT o.id, o.driver_id, o.vehicle_snapshot,
    o.offered_price_toman, o.message, o.created_at
  FROM public.cargo_ad_offers o
  WHERE o.cargo_ad_id = p_cargo_ad_id
  ORDER BY o.created_at DESC, o.id DESC
  LIMIT 100;
END;
$$;

REVOKE ALL ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.list_driver_cargo_ads(uuid,integer,timestamptz,uuid,text,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.list_owner_cargo_ads(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_cargo_ad_offer(uuid,text,text,uuid,uuid,numeric,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_cargo_ad_view(uuid,uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.list_owner_cargo_ad_offers(uuid,uuid) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_cargo_ad(uuid,text,text,jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.list_driver_cargo_ads(uuid,integer,timestamptz,uuid,text,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.list_owner_cargo_ads(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.submit_cargo_ad_offer(uuid,text,text,uuid,uuid,numeric,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_cargo_ad_view(uuid,uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.list_owner_cargo_ad_offers(uuid,uuid) TO service_role;
