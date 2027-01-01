-- Integration assertions for the private analytics/operations migrations.
-- Run only against the disposable PostgreSQL service created by the CI workflow.

INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data) VALUES
  ('00000000-0000-0000-0000-000000000101', '{"role":"driver"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000102', '{"role":"shipper"}'::jsonb, '{"role":"shipper"}'::jsonb),
  ('00000000-0000-0000-0000-000000000103', '{"role":"driver"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000104', '{"role":"admin"}'::jsonb, '{}'::jsonb),
  ('00000000-0000-0000-0000-000000000105', '{"role":"shipper"}'::jsonb, '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- A driver can independently hold an active shipper membership as well.
INSERT INTO public.user_role_memberships (user_id, role, status)
VALUES ('00000000-0000-0000-0000-000000000101', 'shipper', 'active')
ON CONFLICT (user_id, role) DO NOTHING;

-- The driver used by the offer RPC regression has a verified profile and one
-- explicitly selected approved vehicle.
INSERT INTO public.driver_profiles (user_id, verification_status)
VALUES ('00000000-0000-0000-0000-000000000101','verified')
ON CONFLICT (user_id) DO UPDATE SET verification_status = 'verified';

INSERT INTO public.vehicles (
  id, driver_id, plate_number, vehicle_type, capacity_kg, status, is_active
) VALUES (
  '00000000-0000-0000-0000-000000000201',
  '00000000-0000-0000-0000-000000000101',
  'RPC-DRIVER-101',
  'truck_medium',
  5000,
  'active',
  true
)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000104' AND role = 'driver'
  ) THEN
    RAISE EXCEPTION 'client-controlled admin role was not downgraded to the safe driver default';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000105' AND role = 'driver'
  ) THEN
    RAISE EXCEPTION 'client-controlled shipper role was not ignored';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000102' AND role = 'shipper'
  ) THEN
    RAISE EXCEPTION 'server-managed app metadata did not provision the shipper role';
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT private.has_active_user_role('00000000-0000-0000-0000-000000000101', 'driver')
    OR NOT private.has_active_user_role('00000000-0000-0000-0000-000000000101', 'shipper') THEN
    RAISE EXCEPTION 'active multi-role account was not authorized by membership';
  END IF;

  IF has_table_privilege('authenticated', 'private.geo_places', 'SELECT')
    OR has_table_privilege('anon', 'private.geo_places', 'SELECT') THEN
    RAISE EXCEPTION 'client roles must not read the private geo catalogue directly';
  END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'private.geo_places'::regclass) THEN
    RAISE EXCEPTION 'RLS is not enabled on private.geo_places';
  END IF;
  IF (SELECT count(*) FROM private.geo_places) <> 1459 THEN
    RAISE EXCEPTION 'canonical geo catalogue must contain exactly 1459 seeded cities';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM private.geo_places
    WHERE city_key = 'ir-city-23-01-1576'
      AND province_name = 'تهران' AND county_name = 'تهران' AND city_name = 'تهران'
  ) THEN
    RAISE EXCEPTION 'canonical Tehran city key was not seeded correctly';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'private' AND table_name = 'geo_places'
      AND column_name IN ('latitude','longitude','coordinates','gps')
  ) THEN
    RAISE EXCEPTION 'private geo catalogue must not store GPS or coordinates';
  END IF;
END;
$$;

-- Verify the self-service profile policy cannot be used to promote an account.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000101', false);
DO $$
BEGIN
  BEGIN
    UPDATE public.profiles SET role = 'admin'
    WHERE id = '00000000-0000-0000-0000-000000000101';
    RAISE EXCEPTION 'self role escalation was not blocked';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END;
$$;
RESET ROLE;

DO $$
DECLARE
  v_driver uuid := '00000000-0000-0000-0000-000000000101';
  v_shipper uuid := '00000000-0000-0000-0000-000000000102';
  v_recovery uuid := '00000000-0000-0000-0000-000000000103';
  v_cargo uuid := gen_random_uuid();
  v_event uuid;
  v_origin text := 'test:province:county:origin';
  v_destination text := 'test:province:county:destination';
BEGIN
  IF has_table_privilege('authenticated', 'private.analytics_events', 'SELECT')
     OR has_table_privilege('anon', 'private.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'private analytics table privileges are too broad';
  END IF;

  IF NOT (SELECT relrowsecurity FROM pg_class
          WHERE oid = 'private.analytics_events'::regclass) THEN
    RAISE EXCEPTION 'RLS is not enabled on private.analytics_events';
  END IF;

  IF has_function_privilege('authenticated',
      'public.execute_cargo_operation(uuid,text,text,text,jsonb)', 'EXECUTE')
    OR has_function_privilege('anon',
      'public.record_client_event(uuid,text,text,text,text,timestamptz,uuid,text,integer,text)', 'EXECUTE')
  THEN
    RAISE EXCEPTION 'server write RPCs are executable by public client roles';
  END IF;

  IF has_function_privilege('authenticated',
      'public.create_subscription_purchase_intent(uuid,text,smallint,numeric,text,text,timestamptz)', 'EXECUTE')
    OR has_function_privilege('anon',
      'public.create_subscription_purchase_intent(uuid,text,smallint,numeric,text,text,timestamptz)', 'EXECUTE')
    OR NOT has_function_privilege('service_role',
      'public.create_subscription_purchase_intent(uuid,text,smallint,numeric,text,text,timestamptz)', 'EXECUTE')
    OR to_regprocedure('public.create_subscription_purchase_intent(uuid,smallint,numeric,text,text,timestamptz)') IS NOT NULL
  THEN
    RAISE EXCEPTION 'subscription purchase RPC grants or legacy signature are incorrect';
  END IF;

  IF private.has_admin_permission('identity.review') THEN
    RAISE EXCEPTION 'unexpected initial staff permission';
  END IF;

  INSERT INTO private.admin_memberships (user_id, staff_role)
  VALUES (v_driver, 'identity');
  INSERT INTO private.recovery_trustees (user_id, reason)
  VALUES (v_recovery, 'Independent recovery trustee');

  PERFORM set_config('request.jwt.claim.sub', v_driver::text, true);
  IF NOT private.has_admin_permission('identity.review') THEN
    RAISE EXCEPTION 'identity staff permission was not granted';
  END IF;
  IF private.has_admin_permission('support.read') THEN
    RAISE EXCEPTION 'identity staff unexpectedly received support permission';
  END IF;

  PERFORM set_config('request.jwt.claim.sub', v_recovery::text, true);
  IF private.has_admin_permission('support.read') THEN
    RAISE EXCEPTION 'recovery trustee received operational permission';
  END IF;

  INSERT INTO private.geo_places (
    city_key, province_id, province_name, county_id, county_name,
    city_name, normalized_city_name, source_catalog_version
  ) VALUES
    (v_origin, 999, 'آزمایشی', 999001, 'مبدأ', 'شهر مبدأ', 'شهر مبدأ', 'test-v1'),
    (v_destination, 999, 'آزمایشی', 999002, 'مقصد', 'شهر مقصد', 'شهر مقصد', 'test-v1');

  INSERT INTO public.cargo (
    id, shipper_id, title, origin_city, destination_city, cargo_type, pickup_date
  ) VALUES (
    v_cargo, v_shipper, 'Test cargo', 'شهر مبدأ', 'شهر مقصد', 'general', current_date
  );

  INSERT INTO private.cargo_route_snapshots (
    cargo_id, route_version,
    origin_city_key, origin_province_id, origin_province_name,
    origin_county_id, origin_county_name, origin_city_name,
    destination_city_key, destination_province_id, destination_province_name,
    destination_county_id, destination_county_name, destination_city_name
  ) VALUES (
    v_cargo, 1,
    v_origin, 999, 'آزمایشی', 999001, 'مبدأ', 'شهر مبدأ',
    v_destination, 999, 'آزمایشی', 999002, 'مقصد', 'شهر مقصد'
  );

  INSERT INTO public.shipments (cargo_id, shipper_id, driver_id)
  VALUES (v_cargo, v_shipper, v_driver);

  BEGIN
    INSERT INTO public.shipments (cargo_id, shipper_id, driver_id)
    VALUES (v_cargo, v_shipper, v_driver);
    RAISE EXCEPTION 'second shipment for the same cargo was accepted';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;

  INSERT INTO private.analytics_events (
    event_name, actor_user_id, actor_role, idempotency_key, source, occurred_at, metadata
  ) VALUES (
    'cargo.created', v_shipper, 'shipper', 'test-cargo-created-1', 'system', now(), '{}'::jsonb
  ) RETURNING id INTO v_event;

  BEGIN
    UPDATE private.analytics_events SET event_name = 'cargo.updated' WHERE id = v_event;
    RAISE EXCEPTION 'append-only event update was accepted';
  EXCEPTION WHEN SQLSTATE '55000' THEN
    NULL;
  END;

  BEGIN
    INSERT INTO private.analytics_events (
      event_name, actor_user_id, actor_role, idempotency_key, source, occurred_at, metadata
    ) VALUES (
      'cargo.created', v_shipper, 'shipper', 'test-pii-event', 'system', now(),
      '{"nested":{"phone":"must-not-be-stored"}}'::jsonb
    );
    RAISE EXCEPTION 'sensitive analytics metadata was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  BEGIN
    INSERT INTO private.analytics_events (
      event_name, actor_user_id, actor_role, idempotency_key, source,
      occurred_at, user_initiated, interaction_type, result_count
    ) VALUES (
      'driver.search_executed', v_driver, 'driver', 'test-invalid-search',
      'android', now(), false, 'search', 0
    );
    RAISE EXCEPTION 'non-explicit driver search event was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  BEGIN
    INSERT INTO private.analytics_events (
      event_name, actor_user_id, actor_role, idempotency_key, source,
      occurred_at, user_initiated, interaction_type, result_count
    ) VALUES (
      'driver.search_executed', v_driver, 'driver', 'test-null-search-type',
      'android', now(), true, NULL, 0
    );
    RAISE EXCEPTION 'driver search without an interaction type was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  BEGIN
    INSERT INTO private.analytics_events (
      event_name, actor_user_id, actor_role, idempotency_key, source, occurred_at, metadata
    ) VALUES (
      'cargo.created', v_shipper, 'shipper', 'test-cargo-created-1', 'system', now(), '{}'::jsonb
    );
    RAISE EXCEPTION 'duplicate analytics idempotency key was accepted';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;

  INSERT INTO private.subscription_purchases (
    buyer_user_id, buyer_role, subscription_months, amount_toman,
    payment_provider, provider_reference, idempotency_key,
    purchased_at, provider_confirmed_at
  ) VALUES (
    v_driver, 'driver', 3, 150000, 'test-provider',
    'test-provider-ref-1', 'test-purchase-1', now(), now()
  );

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'private' AND table_name = 'subscription_purchases'
      AND column_name IN ('status', 'refund_amount', 'refunded_at', 'failure_reason')
  ) THEN
    RAISE EXCEPTION 'subscription purchase model contains failed/refund state';
  END IF;

  DELETE FROM public.cargo WHERE id = v_cargo;
  IF NOT EXISTS (
    SELECT 1 FROM private.cargo_route_snapshots WHERE cargo_id = v_cargo
  ) THEN
    RAISE EXCEPTION 'cargo route snapshot did not survive cargo deletion';
  END IF;
END;
$$;


-- Server-side RPC contracts: event ingestion, cargo transitions and verified purchases.
DO $$
DECLARE
  v_driver uuid := '00000000-0000-0000-0000-000000000101';
  v_shipper uuid := '00000000-0000-0000-0000-000000000102';
  v_origin text := 'test:province:county:origin';
  v_destination text := 'test:province:county:destination';
  v_result jsonb;
  v_cargo_id uuid;
  v_offer_id uuid;
  v_shipment_id uuid;
BEGIN
  v_result := public.record_client_event(
    v_driver, 'driver.search_executed', 'rpc-search-1', repeat('9',64),
    'android', now(), gen_random_uuid(), 'search', 0, v_origin
  );
  IF coalesce((v_result->>'duplicate')::boolean,true) THEN
    RAISE EXCEPTION 'first explicit search event was treated as duplicate';
  END IF;

  v_result := public.record_client_event(
    v_driver, 'driver.search_executed', 'rpc-search-1', repeat('a',64),
    'android', now(), gen_random_uuid(), 'search', 0, v_origin
  );
  RAISE EXCEPTION 'idempotency mismatch test did not raise';
EXCEPTION WHEN SQLSTATE 'P0001' THEN
  IF SQLERRM <> 'IDEMPOTENCY_KEY_REUSED' THEN RAISE; END IF;
END;
$$;

DO $$
DECLARE
  v_driver uuid := '00000000-0000-0000-0000-000000000101';
  v_shipper uuid := '00000000-0000-0000-0000-000000000102';
  v_origin text := 'test:province:county:origin';
  v_destination text := 'test:province:county:destination';
  v_result jsonb;
  v_cargo_id uuid;
  v_offer_id uuid;
  v_shipment_id uuid;
  v_purchase_id uuid;
  v_intent_id uuid;
BEGIN
  v_result := public.record_client_event(
    v_driver, 'driver.search_executed', 'rpc-search-stable', repeat('b',64),
    'android', now(), NULL, 'refresh', 0, v_origin
  );
  v_result := public.record_client_event(
    v_driver, 'driver.search_executed', 'rpc-search-stable', repeat('b',64),
    'android', now(), NULL, 'refresh', 0, v_origin
  );
  IF NOT coalesce((v_result->>'duplicate')::boolean,false) THEN
    RAISE EXCEPTION 'identical event retry was not idempotent';
  END IF;

  -- A multi-role account with a driver compatibility mirror must still be
  -- authorized for shipper operations by its active shipper membership.
  v_result := public.execute_cargo_operation(
    v_driver, 'create_cargo', 'rpc-multi-role-cargo', repeat('1',64),
    jsonb_build_object(
      'title','Multi-role RPC cargo',
      'origin_city_key',v_origin,
      'destination_city_key',v_destination,
      'cargo_type','general',
      'loading_type','manual',
      'pickup_date',current_date::text,
      'weight_kg',500,
      'price_toman',125000
    )
  );
  IF (v_result->>'entity_id') IS NULL OR coalesce((v_result->>'duplicate')::boolean,true) THEN
    RAISE EXCEPTION 'multi-role shipper membership was not honored by cargo RPC';
  END IF;

  v_result := public.execute_cargo_operation(
    v_shipper, 'create_cargo', 'rpc-cargo-create-1', repeat('c',64),
    jsonb_build_object(
      'title','RPC test cargo',
      'origin_city_key',v_origin,
      'destination_city_key',v_destination,
      'cargo_type','general',
      'loading_type','manual',
      'pickup_date',current_date::text,
      'weight_kg',1000,
      'price_toman',250000
    )
  );
  v_cargo_id := (v_result->>'entity_id')::uuid;
  IF v_cargo_id IS NULL OR coalesce((v_result->>'duplicate')::boolean,true) THEN
    RAISE EXCEPTION 'cargo creation RPC did not return a new cargo';
  END IF;

  v_result := public.execute_cargo_operation(
    v_driver, 'create_offer', 'rpc-offer-create-1', repeat('d',64),
    jsonb_build_object('cargo_id',v_cargo_id,'offered_price_toman',240000)
  );
  v_offer_id := (v_result->>'entity_id')::uuid;
  IF v_offer_id IS NULL THEN RAISE EXCEPTION 'offer creation RPC failed'; END IF;

  v_result := public.execute_cargo_operation(
    v_shipper, 'accept_offer', 'rpc-offer-accept-1', repeat('e',64),
    jsonb_build_object('offer_id',v_offer_id)
  );
  v_shipment_id := (v_result->>'entity_id')::uuid;
  IF v_shipment_id IS NULL THEN RAISE EXCEPTION 'offer acceptance did not create a shipment'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.shipments
    WHERE id = v_shipment_id AND cargo_id = v_cargo_id AND status = 'created'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.cargo WHERE id = v_cargo_id AND status = 'assigned'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.offers WHERE id = v_offer_id AND status = 'accepted'
  ) THEN
    RAISE EXCEPTION 'offer acceptance did not update all related records';
  END IF;

  v_result := public.execute_cargo_operation(
    v_shipper, 'accept_offer', 'rpc-offer-accept-1', repeat('e',64),
    jsonb_build_object('offer_id',v_offer_id)
  );
  IF NOT coalesce((v_result->>'duplicate')::boolean,false) THEN
    RAISE EXCEPTION 'duplicate offer acceptance did not return cached result';
  END IF;

  BEGIN
    INSERT INTO public.shipments (cargo_id, shipper_id, driver_id)
    VALUES (v_cargo_id, v_shipper, v_driver);
    RAISE EXCEPTION 'second shipment for cargo was accepted';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;

  v_result := public.execute_cargo_operation(
    v_shipper, 'create_cargo', 'rpc-cargo-create-cancel', repeat('f',64),
    jsonb_build_object(
      'title','RPC cancel cargo',
      'origin_city_key',v_origin,
      'destination_city_key',v_destination,
      'cargo_type','general',
      'loading_type','manual',
      'pickup_date',current_date::text
    )
  );
  v_cargo_id := (v_result->>'entity_id')::uuid;
  PERFORM public.execute_cargo_operation(
    v_shipper, 'cancel_cargo', 'rpc-cargo-cancel-1', repeat('1',64),
    jsonb_build_object('cargo_id',v_cargo_id)
  );
  IF NOT EXISTS (SELECT 1 FROM public.cargo WHERE id = v_cargo_id AND status = 'cancelled') THEN
    RAISE EXCEPTION 'cargo cancellation RPC failed';
  END IF;

  v_result := public.execute_cargo_operation(
    v_shipper, 'create_cargo', 'rpc-cargo-edit-create', repeat('2',64),
    jsonb_build_object(
      'title','RPC edit cargo',
      'origin_city_key',v_origin,
      'destination_city_key',v_destination,
      'cargo_type','general',
      'loading_type','manual',
      'pickup_date',current_date::text
    )
  );
  v_cargo_id := (v_result->>'entity_id')::uuid;
  PERFORM public.execute_cargo_operation(
    v_shipper, 'update_cargo', 'rpc-cargo-update-1', repeat('3',64),
    jsonb_build_object(
      'cargo_id',v_cargo_id,
      'title','RPC edited cargo',
      'origin_city_key',v_destination,
      'destination_city_key',v_origin
    )
  );
  IF NOT EXISTS (
    SELECT 1 FROM public.cargo WHERE id = v_cargo_id
      AND title = 'RPC edited cargo' AND origin_city = 'شهر مقصد'
  ) OR (SELECT count(*) FROM private.cargo_route_snapshots WHERE cargo_id = v_cargo_id) <> 2 THEN
    RAISE EXCEPTION 'cargo update did not persist the new route snapshot';
  END IF;

  PERFORM public.execute_cargo_operation(
    v_shipper, 'delete_cargo', 'rpc-cargo-delete-1', repeat('4',64),
    jsonb_build_object('cargo_id',v_cargo_id)
  );
  IF EXISTS (SELECT 1 FROM public.cargo WHERE id = v_cargo_id)
    OR (SELECT count(*) FROM private.cargo_route_snapshots WHERE cargo_id = v_cargo_id) <> 2 THEN
    RAISE EXCEPTION 'cargo delete did not preserve immutable route history';
  END IF;

  v_result := public.create_subscription_purchase_intent(
    v_driver, 'driver', 3::smallint, 150000::numeric, 'test-provider', 'rpc-purchase-1', now() + interval '30 minutes'
  );
  v_intent_id := (v_result->>'intent_id')::uuid;
  IF v_intent_id IS NULL OR coalesce((v_result->>'duplicate')::boolean,true) THEN
    RAISE EXCEPTION 'subscription purchase intent was not created';
  END IF;

  -- The selected role is explicit: a multi-role buyer may purchase under either active role.
  v_result := public.create_subscription_purchase_intent(
    v_driver, 'shipper', 1::smallint, 50000::numeric, 'test-provider',
    'rpc-purchase-multi-role', now() + interval '30 minutes'
  );
  IF NOT EXISTS (
    SELECT 1 FROM private.subscription_purchase_intents
    WHERE id = (v_result->>'intent_id')::uuid
      AND buyer_user_id = v_driver AND buyer_role = 'shipper'
  ) THEN
    RAISE EXCEPTION 'purchase intent did not preserve the explicitly selected shipper role';
  END IF;

  BEGIN
    PERFORM public.create_subscription_purchase_intent(
      v_driver, 'shipper', 3::smallint, 150000::numeric, 'test-provider',
      'rpc-purchase-1', now() + interval '30 minutes'
    );
    RAISE EXCEPTION 'idempotency key reuse with a different role was accepted';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'IDEMPOTENCY_KEY_REUSED' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.create_subscription_purchase_intent(
      v_driver, 'admin', 1::smallint, 50000::numeric, 'test-provider',
      'rpc-purchase-invalid-role', now() + interval '30 minutes'
    );
    RAISE EXCEPTION 'unsupported purchase role was accepted';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'SUBSCRIPTION_INTENT_INVALID' THEN RAISE; END IF;
  END;

  -- A legacy profile role cannot authorize a purchase after its membership is suspended.
  UPDATE public.user_role_memberships
  SET status = 'suspended'
  WHERE user_id = '00000000-0000-0000-0000-000000000103' AND role = 'driver';
  BEGIN
    PERFORM public.create_subscription_purchase_intent(
      '00000000-0000-0000-0000-000000000103', 'driver', 1::smallint, 50000::numeric,
      'test-provider', 'rpc-purchase-suspended-membership', now() + interval '30 minutes'
    );
    RAISE EXCEPTION 'purchase with suspended role membership was accepted';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'ACTIVE_ROLE_MEMBERSHIP_REQUIRED' THEN RAISE; END IF;
  END;
  UPDATE public.user_role_memberships
  SET status = 'active'
  WHERE user_id = '00000000-0000-0000-0000-000000000103' AND role = 'driver';
  v_result := public.attach_subscription_checkout_reference(
    v_driver, v_intent_id, 'test-provider', 'rpc-provider-ref-1'
  );
  IF NOT coalesce((v_result->>'ok')::boolean,false) THEN
    RAISE EXCEPTION 'provider checkout reference was not attached';
  END IF;

  v_result := public.record_verified_subscription_purchase(
    v_intent_id, 'test-provider', 'rpc-provider-ref-1', now()
  );
  v_purchase_id := (v_result->>'purchase_id')::uuid;
  IF v_purchase_id IS NULL OR coalesce((v_result->>'duplicate')::boolean,true) THEN
    RAISE EXCEPTION 'verified subscription purchase was not recorded';
  END IF;
  v_result := public.record_verified_subscription_purchase(
    v_intent_id, 'test-provider', 'rpc-provider-ref-1', now()
  );
  IF NOT coalesce((v_result->>'duplicate')::boolean,false) THEN
    RAISE EXCEPTION 'verified purchase retry was not idempotent';
  END IF;
END;
$$;
