-- Production profile compatibility: legacy rows remain role-null until a trusted
-- provisioning event assigns a role. Signup role comes only from app metadata.
DO $profile_signup_upgrade$
DECLARE
  v_driver_id uuid := '00000000-0000-0000-0000-000000000007';
  v_shipper_id uuid := '00000000-0000-0000-0000-000000000008';
  v_invalid_role_id uuid := '00000000-0000-0000-0000-000000000009';
  v_trigger_count integer;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'role'
  ) THEN
    RAISE EXCEPTION 'PROFILE_ROLE_COMPAT_COLUMN_MISSING';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000006' AND role IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'LEGACY_PROFILE_ROLE_WAS_AUTOMATICALLY_ASSIGNED';
  END IF;

  SELECT count(*) INTO v_trigger_count
  FROM pg_trigger AS trigger_row
  WHERE trigger_row.tgrelid = 'auth.users'::regclass
    AND trigger_row.tgfoid = 'public.handle_new_user()'::regprocedure
    AND trigger_row.tgtype = 5
    AND trigger_row.tgenabled IN ('O', 'A')
    AND NOT trigger_row.tgisinternal;
  IF v_trigger_count <> 1 THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_TRIGGER_MISSING_OR_DUPLICATED';
  END IF;

  INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data, phone)
  VALUES (v_driver_id,
          '{"role":"admin","full_name":"Synthetic driver"}'::jsonb,
          '{"role":"driver"}'::jsonb,
          '+989120000007');

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_driver_id AND role = 'driver' AND full_name = 'Synthetic driver'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_driver_id AND role = 'driver' AND status = 'active'
  ) OR EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_driver_id AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_TRUSTED_ROLE_PROVISIONING_FAILED';
  END IF;

  INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data, phone)
  VALUES (v_shipper_id,
          '{"role":"driver","full_name":"Synthetic shipper"}'::jsonb,
          '{"role":"shipper"}'::jsonb,
          '+989120000008');

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_shipper_id AND role = 'shipper' AND full_name = 'Synthetic shipper'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_shipper_id AND role = 'shipper' AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_SHIPPER_PROVISIONING_FAILED';
  END IF;

  -- Even server metadata cannot self-assign the privileged admin role at signup.
  INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data, phone)
  VALUES (v_invalid_role_id,
          '{"role":"admin","full_name":"Synthetic invalid role"}'::jsonb,
          '{"role":"admin"}'::jsonb,
          '+989120000009');

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_invalid_role_id AND role = 'driver'
  ) OR NOT EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_invalid_role_id AND role = 'driver' AND status = 'active'
  ) OR EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_invalid_role_id AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_ACCEPTED_INVALID_PRIVILEGED_ROLE';
  END IF;
END;
$profile_signup_upgrade$;

-- Upgrade regression against the sanitized Production schema snapshot.
-- No real Production rows or identifiers are included in this fixture.
DO $$
DECLARE
  v_shipment_id uuid;
  v_result jsonb;
  v_legacy_admin_id uuid := '00000000-0000-0000-0000-000000000001';
  v_driver_id uuid := '00000000-0000-0000-0000-000000000004';
BEGIN
  IF to_regnamespace('private') IS NULL
    OR to_regclass('private.operation_idempotency') IS NULL
    OR to_regclass('private.admin_memberships') IS NULL
    OR to_regclass('private.root_authorities') IS NULL THEN
    RAISE EXCEPTION 'PRODUCTION_UPGRADE_PRIVATE_FOUNDATION_MISSING';
  END IF;

  IF to_regclass('public.idempotency_records') IS NULL
    OR NOT EXISTS (
      SELECT 1 FROM public.idempotency_records
      WHERE operation_name = 'accept_offer'
        AND actor_id = '00000000-0000-0000-0000-000000000003'
    ) THEN
    RAISE EXCEPTION 'PRODUCTION_IDEMPOTENCY_HISTORY_NOT_PRESERVED';
  END IF;

  IF EXISTS (SELECT 1 FROM private.admin_memberships)
    OR EXISTS (SELECT 1 FROM private.root_authorities) THEN
    RAISE EXCEPTION 'LEGACY_ADMIN_WAS_AUTOMATICALLY_PROMOTED';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_legacy_admin_id AND role = 'admin' AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'LEGACY_ADMIN_FIXTURE_NOT_PRESENT';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_role_membership_events
    WHERE event_type = 'activated'
      AND source = 'legacy_backfill'
      AND idempotency_key IS NOT NULL
      AND occurred_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'LEGACY_MEMBERSHIP_EVENT_BRIDGE_FAILED';
  END IF;

  -- Every legacy actor must be copied even when the other bridge fields were
  -- already populated by an earlier/partial upgrade attempt.
  IF EXISTS (
    SELECT 1
    FROM public.user_role_membership_events
    WHERE actor_id IS NOT NULL
      AND actor_user_id IS DISTINCT FROM actor_id
  ) THEN
    RAISE EXCEPTION 'LEGACY_MEMBERSHIP_EVENT_ACTOR_BACKFILL_FAILED';
  END IF;

  -- Invalid reason codes must be rejected, never silently nulled or truncated.
  BEGIN
    INSERT INTO public.user_role_membership_events (
      user_id, role, event_type, source, reason_code, idempotency_key, occurred_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000004',
      'driver', 'activated', 'system', repeat('x', 81),
      'production-invalid-reason-code-regression-v1', now()
    );
    RAISE EXCEPTION 'TEST_EXPECTED_INVALID_REASON_CODE_REJECTION';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  SELECT shipment.id INTO v_shipment_id
  FROM public.shipments AS shipment
  WHERE shipment.shipper_id = '00000000-0000-0000-0000-000000000003'
    AND shipment.driver_id = v_driver_id
    AND shipment.status = 'accepted'
  ORDER BY shipment.created_at DESC
  LIMIT 1;

  IF v_shipment_id IS NULL THEN
    RAISE EXCEPTION 'PRODUCTION_ACCEPTED_SHIPMENT_FIXTURE_MISSING';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.shipments
    WHERE id = v_shipment_id AND status <> 'accepted'
  ) THEN
    RAISE EXCEPTION 'EXISTING_ACCEPTED_SHIPMENT_STATUS_CHANGED_DURING_UPGRADE';
  END IF;

  v_result := public.execute_shipment_transition(
    v_driver_id, v_shipment_id, 'picked_up',
    'production-snapshot-pickup-v1', repeat('a',64), NULL
  );
  IF v_result->>'status' <> 'picked_up' OR v_result->>'duplicate' <> 'false' THEN
    RAISE EXCEPTION 'PRODUCTION_ACCEPTED_TO_PICKED_UP_FAILED';
  END IF;

  v_result := public.execute_shipment_transition(
    v_driver_id, v_shipment_id, 'picked_up',
    'production-snapshot-pickup-v1', repeat('a',64), NULL
  );
  IF v_result->>'duplicate' <> 'true' THEN
    RAISE EXCEPTION 'PRODUCTION_SHIPMENT_IDEMPOTENCY_REPLAY_FAILED';
  END IF;

  BEGIN
    PERFORM public.execute_shipment_transition(
      v_driver_id, v_shipment_id, 'accept',
      'production-snapshot-reaccept-v1', repeat('b',64), NULL
    );
    RAISE EXCEPTION 'TEST_EXPECTED_REACCEPT_REJECTION';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_REACCEPT_REJECTION' THEN RAISE; END IF;
    IF position('SHIPMENT_TRANSITION_CONFLICT' IN SQLERRM) = 0 THEN RAISE; END IF;
  END;

  -- A legacy public admin membership is not an automatic private operations/root grant.
  BEGIN
    PERFORM public.execute_shipment_transition(
      v_legacy_admin_id, v_shipment_id, 'cancel',
      'production-snapshot-legacy-admin-cancel-v1', repeat('c',64),
      'Legacy public admin membership is not an operations grant'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_LEGACY_ADMIN_DENIAL';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_LEGACY_ADMIN_DENIAL' THEN RAISE; END IF;
    IF position('OPERATIONS_MANAGE_REQUIRED' IN SQLERRM) = 0 THEN RAISE; END IF;
  END;

  IF NOT EXISTS (
    SELECT 1 FROM public.shipments WHERE id = v_shipment_id AND status = 'picked_up'
  ) THEN
    RAISE EXCEPTION 'DENIED_LEGACY_ADMIN_CHANGED_SHIPMENT';
  END IF;

  IF to_regprocedure('public.transition_shipment(uuid,text,text,uuid)') IS NULL
    OR NOT has_function_privilege('authenticated','public.transition_shipment(uuid,text,text,uuid)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.transition_shipment(uuid,text,text,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'LEGACY_TRANSITION_CUTOVER_STATE_CHANGED_UNEXPECTEDLY';
  END IF;

  IF has_function_privilege('authenticated','public.execute_shipment_transition(uuid,uuid,text,text,text,text)','EXECUTE')
    OR NOT has_function_privilege('service_role','public.execute_shipment_transition(uuid,uuid,text,text,text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'NEW_SHIPMENT_RPC_ACL_INVALID';
  END IF;

  IF to_regprocedure('public.create_notification(uuid,text,text,text,uuid)') IS NOT NULL
    OR to_regprocedure('public.create_shipment_event(uuid,text,text,text,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'UNEXPECTED_LEGACY_HELPER_FIXTURE';
  END IF;
END;
$$;

SELECT 'Production snapshot shipment upgrade compatibility tests passed.' AS result;

-- SEC-01D: the legacy offer created by the Production RPC fixture is backfilled
-- from the exact linked vehicle row; the migration must not invent unavailable data.
DO $vehicle_offer_snapshot_backfill$
DECLARE
  v_snapshot jsonb;
BEGIN
  SELECT offer.vehicle_snapshot
    INTO v_snapshot
  FROM public.offers AS offer
  JOIN public.cargo AS cargo ON cargo.id = offer.cargo_id
  WHERE cargo.title = 'Cargo for regression'
    AND offer.driver_id = '00000000-0000-0000-0000-000000000004'
  ORDER BY offer.created_at DESC
  LIMIT 1;

  IF v_snapshot IS NULL
    OR v_snapshot ->> 'plate_number' <> 'TEST-PLATE-01'
    OR v_snapshot ->> 'vehicle_type' <> 'truck_medium'
    OR v_snapshot ->> 'legacy_backfill' <> 'true' THEN
    RAISE EXCEPTION 'PRODUCTION_LEGACY_OFFER_VEHICLE_SNAPSHOT_BACKFILL_FAILED';
  END IF;
END;
$vehicle_offer_snapshot_backfill$;
