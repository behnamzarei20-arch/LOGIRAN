-- INF-01 stage B1: provision public memberships atomically with Auth signup.
-- The legacy profile role remains as a compatibility mirror; authorization uses memberships.
CREATE OR REPLACE FUNCTION private.has_active_user_role(p_user_id uuid, p_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p_role IN ('driver', 'shipper') AND EXISTS (
    SELECT 1 FROM public.user_role_memberships AS membership
    WHERE membership.user_id = p_user_id
      AND membership.role = p_role
      AND membership.status = 'active'
  );
$$;
REVOKE ALL ON FUNCTION private.has_active_user_role(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.has_active_user_role(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_membership_status text;
BEGIN
  -- Only server-managed app metadata can select the initial public role.
  v_role := CASE WHEN NEW.raw_app_meta_data->>'role' IN ('driver','shipper')
    THEN NEW.raw_app_meta_data->>'role' ELSE 'driver' END;

  INSERT INTO public.profiles (id, role, full_name, phone)
  VALUES (NEW.id, v_role, coalesce(NEW.raw_user_meta_data->>'full_name',''), NULLIF(NEW.phone,''))
  ON CONFLICT (id) DO NOTHING;

  SELECT CASE WHEN profile.status = 'suspended' THEN 'suspended' ELSE 'active' END
  INTO v_membership_status
  FROM public.profiles AS profile
  WHERE profile.id = NEW.id AND profile.status IN ('active','suspended');

  IF v_membership_status IS NOT NULL THEN
    INSERT INTO public.user_role_memberships (user_id, role, status, granted_at)
    VALUES (NEW.id, v_role, v_membership_status, now())
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.user_role_membership_events
      (user_id, role, event_type, source, reason_code, idempotency_key, occurred_at)
    SELECT membership.user_id, membership.role,
      CASE membership.status WHEN 'suspended' THEN 'suspended' ELSE 'activated' END,
      'system', 'auth_signup_provisioning',
      'auth-signup-v1:' || NEW.id::text || ':' || v_role, now()
    FROM public.user_role_memberships AS membership
    WHERE membership.user_id = NEW.id AND membership.role = v_role
    ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- Attach the signup trigger exactly once. If an existing trigger already invokes
-- this function, validate that it is an enabled AFTER INSERT row trigger.
-- Never drop or replace unrelated auth.users triggers.
DO $logiran_signup_trigger$
DECLARE
  v_trigger_count integer;
  v_invalid_count integer;
BEGIN
  SELECT count(*),
         count(*) FILTER (WHERE trigger_row.tgtype <> 5 OR trigger_row.tgenabled NOT IN ('O', 'A'))
  INTO v_trigger_count, v_invalid_count
  FROM pg_trigger AS trigger_row
  WHERE trigger_row.tgrelid = 'auth.users'::regclass
    AND trigger_row.tgfoid = 'public.handle_new_user()'::regprocedure
    AND NOT trigger_row.tgisinternal;

  IF v_invalid_count > 0 OR v_trigger_count > 1 THEN
    RAISE EXCEPTION 'Existing handle_new_user trigger configuration is ambiguous; reconcile before enabling signup provisioning.';
  END IF;

  IF v_trigger_count = 0 THEN
    IF EXISTS (
      SELECT 1 FROM pg_trigger
      WHERE tgrelid = 'auth.users'::regclass
        AND tgname = 'logiran_auth_user_signup'
        AND NOT tgisinternal
    ) THEN
      RAISE EXCEPTION 'Trigger name logiran_auth_user_signup is already used by another trigger.';
    END IF;

    CREATE TRIGGER logiran_auth_user_signup
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END;
$logiran_signup_trigger$;

CREATE OR REPLACE FUNCTION public.record_client_event(
  p_actor_user_id uuid,
  p_event_name text,
  p_idempotency_key text,
  p_request_sha256 text,
  p_source text,
  p_occurred_at timestamptz,
  p_session_id uuid DEFAULT NULL,
  p_interaction_type text DEFAULT NULL,
  p_result_count integer DEFAULT NULL,
  p_city_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_place private.geo_places%ROWTYPE;
  v_event_id uuid;
  v_existing private.analytics_events%ROWTYPE;
BEGIN
  IF p_actor_user_id IS NULL
    OR p_event_name IS NULL
    OR p_event_name NOT IN ('app.opened','app.session_started','app.session_ended','driver.search_executed')
    OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 1 AND 160
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR p_source NOT IN ('web','android','ios')
    OR p_occurred_at IS NULL
    OR p_occurred_at < now() - interval '7 days'
    OR p_occurred_at > now() + interval '5 minutes'
  THEN
    RAISE EXCEPTION 'CLIENT_EVENT_INVALID' USING ERRCODE = 'P0001';
  END IF;

  IF p_event_name = 'driver.search_executed' THEN
    IF NOT private.has_active_user_role(p_actor_user_id, 'driver')
      OR NOT EXISTS (
        SELECT 1 FROM public.profiles AS profile
        WHERE profile.id = p_actor_user_id AND profile.status = 'active'
      ) THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    v_role := 'driver';
  ELSE
    SELECT CASE
      WHEN private.has_active_user_role(p_actor_user_id, 'driver') THEN 'driver'
      WHEN private.has_active_user_role(p_actor_user_id, 'shipper') THEN 'shipper'
      ELSE NULL
    END INTO v_role
    FROM public.profiles AS profile
    WHERE profile.id = p_actor_user_id AND profile.status = 'active';
    IF v_role IS NULL THEN
      RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  IF p_event_name = 'driver.search_executed' THEN
    IF v_role <> 'driver'
      OR p_interaction_type NOT IN ('search','refresh')
      OR p_result_count IS NULL OR p_result_count < 0 OR p_result_count > 10000
    THEN
      RAISE EXCEPTION 'DRIVER_SEARCH_EVENT_INVALID' USING ERRCODE = 'P0001';
    END IF;
  ELSIF p_interaction_type IS NOT NULL OR p_result_count IS NOT NULL OR p_city_key IS NOT NULL THEN
    RAISE EXCEPTION 'APP_EVENT_FIELDS_INVALID' USING ERRCODE = 'P0001';
  END IF;

  IF p_city_key IS NOT NULL THEN
    SELECT place.* INTO v_place
    FROM private.geo_places AS place
    WHERE place.city_key = p_city_key AND place.is_active = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'CITY_KEY_NOT_FOUND' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  INSERT INTO private.analytics_events (
    event_name, event_version, actor_user_id, actor_role, session_id,
    idempotency_key, source, occurred_at, recorded_at, schema_version,
    user_initiated, interaction_type, result_count,
    province_id, province_name, county_id, county_name, city_key, city_name, geo_intent,
    request_sha256, metadata
  ) VALUES (
    p_event_name, 1, p_actor_user_id, v_role, p_session_id,
    p_idempotency_key, p_source, p_occurred_at, now(), 1,
    p_event_name = 'driver.search_executed', p_interaction_type, p_result_count,
    v_place.province_id, v_place.province_name, v_place.county_id, v_place.county_name,
    v_place.city_key, v_place.city_name,
    CASE WHEN p_city_key IS NULL THEN NULL ELSE 'search_area' END,
    p_request_sha256, '{}'::jsonb
  )
  ON CONFLICT (idempotency_key) DO NOTHING
  RETURNING id INTO v_event_id;

  IF v_event_id IS NULL THEN
    SELECT event.* INTO v_existing
    FROM private.analytics_events AS event
    WHERE event.idempotency_key = p_idempotency_key;

    IF v_existing.request_sha256 IS DISTINCT FROM p_request_sha256
      OR v_existing.actor_user_id IS DISTINCT FROM p_actor_user_id
      OR v_existing.event_name IS DISTINCT FROM p_event_name
    THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
    END IF;

    RETURN jsonb_build_object('ok', true, 'duplicate', true, 'event_id', v_existing.id);
  END IF;

  RETURN jsonb_build_object('ok', true, 'duplicate', false, 'event_id', v_event_id);
END;
$$;

-- All business state transitions happen in one database transaction. The function
-- is callable only by the server's service_role after JWT authentication in the Edge Function.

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
  v_existing private.operation_idempotency%ROWTYPE;
  v_origin private.geo_places%ROWTYPE;
  v_destination private.geo_places%ROWTYPE;
  v_cargo public.cargo%ROWTYPE;
  v_offer public.offers%ROWTYPE;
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

  IF p_action = 'create_offer' THEN
    IF private.has_active_user_role(p_actor_user_id, 'driver') THEN
      v_role := 'driver';
    END IF;
  ELSE
    IF private.has_active_user_role(p_actor_user_id, 'shipper') THEN
      v_role := 'shipper';
    END IF;
  END IF;
  IF v_role IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles AS profile
    WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  ) THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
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

  IF p_action IN ('create_cargo','update_cargo','cancel_cargo','delete_cargo','accept_offer')
    AND v_role <> 'shipper'
  THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  IF p_action = 'create_offer' AND v_role <> 'driver' THEN
    RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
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
      WHERE item.key <> ALL (ARRAY['cargo_id','vehicle_id','offered_price_toman','message','estimated_pickup_time']::text[])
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

    IF nullif(p_payload->>'vehicle_id','') IS NOT NULL THEN
      v_vehicle_id := (p_payload->>'vehicle_id')::uuid;
      IF NOT EXISTS (
        SELECT 1 FROM public.vehicles AS vehicle
        WHERE vehicle.id = v_vehicle_id AND vehicle.driver_id = p_actor_user_id AND vehicle.status = 'active'
      ) THEN
        RAISE EXCEPTION 'DRIVER_VEHICLE_NOT_FOUND' USING ERRCODE = 'P0001';
      END IF;
    ELSE
      v_vehicle_id := NULL;
    END IF;

    INSERT INTO public.offers (
      cargo_id, driver_id, vehicle_id, offered_price_toman, message,
      estimated_pickup_time, status
    ) VALUES (
      v_cargo.id, p_actor_user_id, v_vehicle_id,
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

    SELECT cargo.* INTO v_cargo FROM public.cargo AS cargo
    WHERE cargo.id = v_offer.cargo_id AND cargo.shipper_id = p_actor_user_id
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0001'; END IF;
    IF v_offer.status <> 'pending' OR v_cargo.status <> 'open' THEN
      RAISE EXCEPTION 'OFFER_NOT_PENDING' USING ERRCODE = 'P0001';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles AS driver
      WHERE driver.id = v_offer.driver_id AND driver.status = 'active'
    ) OR NOT private.has_active_user_role(v_offer.driver_id, 'driver') THEN
      RAISE EXCEPTION 'DRIVER_ACCOUNT_INACTIVE' USING ERRCODE = 'P0001';
    END IF;
    IF EXISTS (SELECT 1 FROM public.shipments AS shipment WHERE shipment.cargo_id = v_cargo.id) THEN
      RAISE EXCEPTION 'CARGO_ALREADY_HAS_SHIPMENT' USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.shipments (
      cargo_id, shipper_id, driver_id, offer_id, vehicle_id,
      agreed_price_toman, commission_rate, commission_amount, status
    ) VALUES (
      v_cargo.id, p_actor_user_id, v_offer.driver_id, v_offer.id, v_offer.vehicle_id,
      v_offer.offered_price_toman, v_cargo.commission_rate, v_cargo.commission_amount, 'created'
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

-- This function is called only after a provider-specific adapter has verified the
-- provider signature and independently confirmed the successful payment.

REVOKE ALL ON FUNCTION public.record_client_event(uuid,text,text,text,text,timestamptz,uuid,text,integer,text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.execute_cargo_operation(uuid,text,text,text,jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_client_event(uuid,text,text,text,text,timestamptz,uuid,text,integer,text)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.execute_cargo_operation(uuid,text,text,text,jsonb)
  TO service_role;
