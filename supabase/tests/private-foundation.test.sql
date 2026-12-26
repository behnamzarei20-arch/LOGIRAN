-- Integration assertions for the private analytics/operations migrations.
-- Run only against the disposable PostgreSQL service created by the CI workflow.

INSERT INTO auth.users (id, raw_user_meta_data) VALUES
  ('00000000-0000-0000-0000-000000000101', '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000102', '{"role":"shipper"}'::jsonb),
  ('00000000-0000-0000-0000-000000000103', '{"role":"driver"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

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

  IF private.has_admin_permission('identity.review') THEN
    -- The current request claim may still be set to the driver; no staff row exists yet.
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
