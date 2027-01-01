-- SEC-01D regression tests. Run only in a disposable PostgreSQL database.

BEGIN;

INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('10000000-0000-4000-8000-000000000001','{"full_name":"SEC-01D Driver A"}'::jsonb,'{"role":"driver"}'::jsonb),
  ('10000000-0000-4000-8000-000000000002','{"full_name":"SEC-01D Driver B"}'::jsonb,'{"role":"driver"}'::jsonb),
  ('10000000-0000-4000-8000-000000000003','{"full_name":"SEC-01D Shipper"}'::jsonb,'{"role":"shipper"}'::jsonb),
  ('10000000-0000-4000-8000-000000000004','{"full_name":"SEC-01D Admin"}'::jsonb,'{"role":"driver"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, status)
VALUES
  ('10000000-0000-4000-8000-000000000001','SEC-01D Driver A','active'),
  ('10000000-0000-4000-8000-000000000002','SEC-01D Driver B','active'),
  ('10000000-0000-4000-8000-000000000003','SEC-01D Shipper','active'),
  ('10000000-0000-4000-8000-000000000004','SEC-01D Admin','active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_role_memberships (user_id, role, status)
VALUES
  ('10000000-0000-4000-8000-000000000001','driver','active'),
  ('10000000-0000-4000-8000-000000000002','driver','active'),
  ('10000000-0000-4000-8000-000000000003','shipper','active')
ON CONFLICT (user_id, role) DO UPDATE SET status = 'active';

INSERT INTO private.admin_memberships (user_id, staff_role, is_active)
VALUES ('10000000-0000-4000-8000-000000000004','operations',true)
ON CONFLICT (user_id) DO UPDATE SET staff_role = 'operations', is_active = true;

INSERT INTO public.driver_profiles (user_id, verification_status)
VALUES
  ('10000000-0000-4000-8000-000000000001','verified'),
  ('10000000-0000-4000-8000-000000000002','verified')
ON CONFLICT (user_id) DO UPDATE SET verification_status = 'verified';

INSERT INTO public.vehicles (
  id, driver_id, plate_number, vehicle_type, capacity_kg, status, is_active
) VALUES
  ('10000000-0000-4000-8000-000000000011','10000000-0000-4000-8000-000000000001','SEC01D-LIGHT','truck_light',5000,'active',false),
  ('10000000-0000-4000-8000-000000000012','10000000-0000-4000-8000-000000000001','SEC01D-HEAVY','truck_heavy',20000,'active',false),
  ('10000000-0000-4000-8000-000000000013','10000000-0000-4000-8000-000000000001','SEC01D-PENDING','truck_heavy',20000,'pending_verification',false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cargo (
  id, shipper_id, title, origin_city, destination_city, cargo_type,
  weight_kg, required_vehicle_type, pickup_date, status, accept_offers
) VALUES
  ('10000000-0000-4000-8000-000000000021','10000000-0000-4000-8000-000000000003',
   'SEC-01D heavy cargo','Tehran','Qom','general',10000,'truck_heavy',CURRENT_DATE,'open',true),
  ('10000000-0000-4000-8000-000000000022','10000000-0000-4000-8000-000000000003',
   'SEC-01D second heavy cargo','Tehran','Karaj','general',10000,'truck_heavy',CURRENT_DATE,'open',true)
ON CONFLICT (id) DO NOTHING;

-- Exercise Production per-ton pricing when the legacy column is present.
DO $sec01d_price_mode_fixture$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'cargo' AND column_name = 'price_mode'
  ) THEN
    EXECUTE 'UPDATE public.cargo SET price_mode = $1 WHERE id = $2'
      USING 'تنی', '10000000-0000-4000-8000-000000000021'::uuid;
  END IF;
END;
$sec01d_price_mode_fixture$;

INSERT INTO public.commission_settings (rate_percent, is_active)
VALUES (5, true);

-- A driver can activate only an approved vehicle that belongs to them.
SELECT set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);
DO $$
DECLARE
  v_first uuid;
  v_second uuid;
  v_replay uuid;
  v_offer uuid;
  v_accept jsonb;
BEGIN
  v_first := public.set_active_vehicle(
    '10000000-0000-4000-8000-000000000011',
    '70000000-0000-4000-8000-000000000011'
  );
  v_second := public.set_active_vehicle(
    '10000000-0000-4000-8000-000000000012',
    '70000000-0000-4000-8000-000000000012'
  );

  IF v_first <> '10000000-0000-4000-8000-000000000011'
    OR v_second <> '10000000-0000-4000-8000-000000000012'
    OR (SELECT count(*) FROM public.vehicles
        WHERE driver_id='10000000-0000-4000-8000-000000000001' AND is_active) <> 1
    OR NOT EXISTS (SELECT 1 FROM public.vehicles
        WHERE id='10000000-0000-4000-8000-000000000012' AND is_active) THEN
    RAISE EXCEPTION 'ACTIVE_VEHICLE_SWITCH_DID_NOT_ENFORCE_SINGLE_SELECTION';
  END IF;

  -- Replaying the earlier key returns its original result but must not switch
  -- the currently selected vehicle back from the newer selection.
  v_replay := public.set_active_vehicle(
    '10000000-0000-4000-8000-000000000011',
    '70000000-0000-4000-8000-000000000011'
  );
  IF v_replay <> v_first OR NOT EXISTS (
    SELECT 1 FROM public.vehicles
    WHERE id='10000000-0000-4000-8000-000000000012' AND is_active
  ) THEN
    RAISE EXCEPTION 'ACTIVE_VEHICLE_IDEMPOTENCY_REPLAY_CHANGED_SELECTION';
  END IF;

  v_offer := public.create_offer(
    '10000000-0000-4000-8000-000000000021',
    4500000,
    'SEC-01D snapshot test',
    '70000000-0000-4000-8000-000000000021'
  );

  IF NOT EXISTS (
    SELECT 1 FROM public.offers
    WHERE id = v_offer
      AND vehicle_id = '10000000-0000-4000-8000-000000000012'
      AND vehicle_snapshot ->> 'plate_number' = 'SEC01D-HEAVY'
      AND vehicle_snapshot ->> 'vehicle_type' = 'truck_heavy'
      AND vehicle_snapshot ->> 'snapshot_version' = '1'
      AND vehicle_snapshot ->> 'captured_at' IS NOT NULL
      AND vehicle_snapshot ->> 'legacy_backfill' IS NULL
  ) THEN
    RAISE EXCEPTION 'OFFER_DID_NOT_CAPTURE_SELECTED_VEHICLE_SNAPSHOT';
  END IF;

  -- Changing the active vehicle later must not alter the previous offer.
  PERFORM public.set_active_vehicle(
    '10000000-0000-4000-8000-000000000011',
    '70000000-0000-4000-8000-000000000013'
  );
  IF NOT EXISTS (
    SELECT 1 FROM public.offers
    WHERE id = v_offer
      AND vehicle_snapshot ->> 'plate_number' = 'SEC01D-HEAVY'
  ) THEN
    RAISE EXCEPTION 'LATER_VEHICLE_SWITCH_CHANGED_EXISTING_OFFER_SNAPSHOT';
  END IF;

  -- The shipper can still accept this pending offer after the driver has
  -- switched active selection: the offer remains bound to its original,
  -- still-approved vehicle, not the driver's current selection.
  PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',false);

  UPDATE public.user_role_memberships
  SET status = 'suspended'
  WHERE user_id = '10000000-0000-4000-8000-000000000001'
    AND role = 'driver';
  BEGIN
    PERFORM public.execute_cargo_operation(
      '10000000-0000-4000-8000-000000000003',
      'accept_offer',
      'sec01d-accept-suspended-driver',
      repeat('f',64),
      jsonb_build_object('offer_id',v_offer)
    );
    RAISE EXCEPTION 'TEST_EXPECTED_DRIVER_MEMBERSHIP_REQUIRED';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'DRIVER_ACCOUNT_INACTIVE' THEN RAISE; END IF;
  END;
  UPDATE public.user_role_memberships
  SET status = 'active'
  WHERE user_id = '10000000-0000-4000-8000-000000000001'
    AND role = 'driver';

  v_accept := public.execute_cargo_operation(
    '10000000-0000-4000-8000-000000000003',
    'accept_offer',
    'sec01d-accept-original-vehicle',
    repeat('e',64),
    jsonb_build_object('offer_id',v_offer)
  );
  IF NOT EXISTS (
    SELECT 1
    FROM public.shipments AS shipment
    JOIN public.offers AS offer ON offer.id = shipment.offer_id
    JOIN public.cargo AS cargo_row ON cargo_row.id = offer.cargo_id
    WHERE shipment.offer_id = v_offer
      AND shipment.vehicle_id = '10000000-0000-4000-8000-000000000012'
      AND shipment.commission_rate IS NOT DISTINCT FROM offer.commission_rate
      AND shipment.agreed_price_toman = CASE
        WHEN to_jsonb(cargo_row)->>'price_mode' = 'تنی'
          THEN round(offer.offered_price_toman * cargo_row.weight_kg / 1000)
        ELSE offer.offered_price_toman
      END
      AND shipment.commission_amount = round(
        shipment.agreed_price_toman * coalesce(offer.commission_rate, 0) / 100
      )
  ) OR NOT EXISTS (
    SELECT 1 FROM public.offers
    WHERE id = v_offer
      AND vehicle_snapshot ->> 'plate_number' = 'SEC01D-HEAVY'
  ) THEN
    RAISE EXCEPTION 'ACCEPTED_OFFER_DID_NOT_RETAIN_ORIGINAL_VEHICLE';
  END IF;

  PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);
  -- The function must not silently select another registered vehicle to match
  -- cargo requirements; only the driver's currently selected vehicle counts.
  BEGIN
    PERFORM public.create_offer(
      '10000000-0000-4000-8000-000000000022',
      4600000,
      'Must fail for selected light vehicle',
      '70000000-0000-4000-8000-000000000022'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_VEHICLE_TYPE_MISMATCH';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'VEHICLE_TYPE_MISMATCH' THEN RAISE; END IF;
  END;

  -- Pending vehicles cannot be selected.
  BEGIN
    PERFORM public.set_active_vehicle(
      '10000000-0000-4000-8000-000000000013',
      '70000000-0000-4000-8000-000000000014'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_VEHICLE_NOT_APPROVED';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'VEHICLE_NOT_APPROVED' THEN RAISE; END IF;
  END;

  -- A driver cannot activate another driver's vehicle.
  PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',false);
  BEGIN
    PERFORM public.set_active_vehicle(
      '10000000-0000-4000-8000-000000000011',
      '70000000-0000-4000-8000-000000000015'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_VEHICLE_NOT_FOUND';
  EXCEPTION WHEN SQLSTATE 'P0002' THEN
    IF SQLERRM <> 'VEHICLE_NOT_FOUND' THEN RAISE; END IF;
  END;

  -- An otherwise verified driver with no selected vehicle cannot submit offers.
  BEGIN
    PERFORM public.create_offer(
      '10000000-0000-4000-8000-000000000021',
      4700000,
      'No selected vehicle',
      '70000000-0000-4000-8000-000000000016'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_ACTIVE_VEHICLE_REQUIRED';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'ACTIVE_VEHICLE_REQUIRED' THEN RAISE; END IF;
  END;

  -- Restore driver A, select the heavy vehicle, then have an authorized admin
  -- deactivate it. Review must clear the active flag atomically.
  PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);
  PERFORM public.set_active_vehicle(
    '10000000-0000-4000-8000-000000000012',
    '70000000-0000-4000-8000-000000000017'
  );
  -- A public driver membership must not grant vehicle-review authority.
  BEGIN
    PERFORM public.review_vehicle(
      '10000000-0000-4000-8000-000000000012',
      'inactive',
      'unauthorized reviewer test'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_ADMIN_REQUIRED';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'ADMIN_REQUIRED' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',false);
  PERFORM public.review_vehicle(
    '10000000-0000-4000-8000-000000000012',
    'inactive',
    'SEC-01D deactivation regression'
  );

  IF EXISTS (
    SELECT 1 FROM public.vehicles
    WHERE id='10000000-0000-4000-8000-000000000012'
      AND (status <> 'inactive' OR is_active)
  ) THEN
    RAISE EXCEPTION 'VEHICLE_REVIEW_DID_NOT_CLEAR_ACTIVE_SELECTION';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.vehicles
    WHERE driver_id='10000000-0000-4000-8000-000000000001' AND is_active
  ) THEN
    RAISE EXCEPTION 'VEHICLE_REVIEW_LEFT_AN_ACTIVE_SELECTION';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.vehicle_verification_events
    WHERE vehicle_id='10000000-0000-4000-8000-000000000012'
      AND driver_id='10000000-0000-4000-8000-000000000001'
      AND actor_id='10000000-0000-4000-8000-000000000004'
      AND status_from='active' AND status_to='inactive'
  ) THEN
    RAISE EXCEPTION 'VEHICLE_REVIEW_HISTORY_EVENT_MISSING';
  END IF;
  PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);
  BEGIN
    PERFORM public.create_offer(
      '10000000-0000-4000-8000-000000000022',
      4800000,
      'No active vehicle after review',
      '70000000-0000-4000-8000-000000000023'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_ACTIVE_VEHICLE_REQUIRED_AFTER_REVIEW';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'ACTIVE_VEHICLE_REQUIRED' THEN RAISE; END IF;
  END;
END;
$$;

-- Vehicle review audit events are append-only.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.vehicle_verification_events
    WHERE vehicle_id = '10000000-0000-4000-8000-000000000012'
      AND actor_id = '10000000-0000-4000-8000-000000000004'
  ) THEN
    RAISE EXCEPTION 'VEHICLE_REVIEW_AUDIT_EVENT_MISSING';
  END IF;

  BEGIN
    UPDATE public.vehicle_verification_events
    SET note = 'tampered'
    WHERE vehicle_id = '10000000-0000-4000-8000-000000000012'
      AND actor_id = '10000000-0000-4000-8000-000000000004';
    RAISE EXCEPTION 'TEST_EXPECTED_VEHICLE_EVENT_IMMUTABLE';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'VEHICLE_VERIFICATION_EVENT_IMMUTABLE' THEN RAISE; END IF;
  END;
END;
$$;

-- The snapshot cannot be changed, even by a privileged direct UPDATE.
DO $$
BEGIN
  BEGIN
    UPDATE public.offers
    SET vehicle_snapshot = jsonb_set(vehicle_snapshot, '{plate_number}', '"FORGED"')
    WHERE driver_id = '10000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'TEST_EXPECTED_OFFER_SNAPSHOT_IMMUTABLE';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    IF SQLERRM <> 'OFFER_VEHICLE_SNAPSHOT_IMMUTABLE' THEN RAISE; END IF;
  END;
END;
$$;

-- Verify the database boundary and RPC grants.
DO $$
BEGIN
  IF has_table_privilege('authenticated','public.vehicles','INSERT')
    OR has_table_privilege('authenticated','public.vehicles','UPDATE')
    OR has_table_privilege('authenticated','public.vehicles','DELETE')
    OR has_table_privilege('authenticated','public.offers','INSERT')
    OR has_table_privilege('authenticated','public.offers','UPDATE')
    OR has_table_privilege('authenticated','public.offers','DELETE') THEN
    RAISE EXCEPTION 'AUTHENTICATED_DIRECT_VEHICLE_OR_OFFER_DML_STILL_GRANTED';
  END IF;

  IF has_table_privilege('authenticated','public.idempotency_records','SELECT')
    OR has_table_privilege('authenticated','public.idempotency_records','INSERT')
    OR has_table_privilege('authenticated','public.idempotency_records','UPDATE')
    OR has_table_privilege('authenticated','public.idempotency_records','DELETE') THEN
    RAISE EXCEPTION 'AUTHENTICATED_IDEMPOTENCY_TABLE_ACCESS_STILL_GRANTED';
  END IF;

  IF has_table_privilege('authenticated','public.vehicle_verification_events','INSERT')
    OR has_table_privilege('authenticated','public.vehicle_verification_events','UPDATE')
    OR has_table_privilege('authenticated','public.vehicle_verification_events','DELETE') THEN
    RAISE EXCEPTION 'AUTHENTICATED_VEHICLE_AUDIT_MUTATION_STILL_GRANTED';
  END IF;

  IF NOT has_function_privilege('authenticated','public.set_active_vehicle(uuid,uuid)','EXECUTE')
    OR has_function_privilege('anon','public.set_active_vehicle(uuid,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'SET_ACTIVE_VEHICLE_RPC_GRANTS_INVALID';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname='public'
      AND indexname='vehicles_one_active_per_driver_idx'
  ) THEN
    RAISE EXCEPTION 'ONE_ACTIVE_VEHICLE_UNIQUE_INDEX_MISSING';
  END IF;
END;
$$;


-- Regression guards: verify real row-lock clauses and their order, not
-- merely the textual order of table references.
DO $offer_lock_order$
DECLARE
  v_definition text := pg_get_functiondef(
    'public.create_offer(uuid,numeric,text,uuid)'::regprocedure
  );
  v_cargo_start integer;
  v_driver_start integer;
  v_vehicle_start integer;
  v_cargo_query text;
  v_driver_query text;
  v_vehicle_query text;
BEGIN
  v_cargo_start := strpos(v_definition,
    'FROM public.cargo' || chr(10) || '  WHERE id = p_cargo_id' || chr(10) || '  FOR UPDATE');
  v_driver_start := strpos(v_definition, 'FROM public.driver_profiles');
  v_vehicle_start := strpos(v_definition, 'FROM public.vehicles');

  v_cargo_query := substring(v_definition FROM v_cargo_start FOR
    strpos(substring(v_definition FROM v_cargo_start), ';'));
  v_driver_query := substring(v_definition FROM v_driver_start FOR
    strpos(substring(v_definition FROM v_driver_start), ';'));
  v_vehicle_query := substring(v_definition FROM v_vehicle_start FOR
    strpos(substring(v_definition FROM v_vehicle_start), ';'));

  IF v_cargo_start <= 0 OR v_driver_start <= 0 OR v_vehicle_start <= 0
    OR NOT (v_cargo_start < v_driver_start AND v_driver_start < v_vehicle_start)
    OR position('FOR UPDATE' IN v_cargo_query) = 0
    OR position('FOR UPDATE' IN v_driver_query) = 0
    OR position('FOR UPDATE' IN v_vehicle_query) = 0 THEN
    RAISE EXCEPTION 'CREATE_OFFER_REQUIRES_CARGO_DRIVER_PROFILE_AND_VEHICLE_ROW_LOCKS_IN_ORDER';
  END IF;
END;
$offer_lock_order$;

DO $operation_offer_lock_order$
DECLARE
  v_definition text := pg_get_functiondef(
    'public.execute_cargo_operation(uuid,text,text,text,jsonb)'::regprocedure
  );
  v_create_start integer;
  v_accept_start integer;
  v_create_body text;
  v_accept_body text;
  v_cargo_start integer;
  v_driver_start integer;
  v_vehicle_start integer;
  v_offer_start integer;
  v_accept_cargo_start integer;
  v_accept_vehicle_start integer;
  v_driver_membership_lock integer;
  v_driver_profile_lock integer;
  v_driver_profile_query text;
  v_review_definition text := pg_get_functiondef(
    'public.review_vehicle(uuid,text,text)'::regprocedure
  );
  v_admin_membership_lock integer;
BEGIN
  v_create_start := strpos(v_definition, 'IF p_action = ''create_offer'' THEN');
  v_accept_start := strpos(v_definition, 'ELSIF p_action = ''accept_offer'' THEN');
  IF v_create_start <= 0 OR v_accept_start <= v_create_start THEN
    RAISE EXCEPTION 'CARGO_OPERATION_OFFER_BRANCHES_NOT_FOUND';
  END IF;

  v_create_body := substring(v_definition FROM v_create_start FOR v_accept_start - v_create_start);
  v_cargo_start := strpos(v_create_body, 'FROM public.cargo');
  v_driver_start := strpos(v_create_body, 'FROM public.driver_profiles');
  v_vehicle_start := strpos(v_create_body, 'FROM public.vehicles');

  IF v_cargo_start <= 0 OR v_driver_start <= 0 OR v_vehicle_start <= 0
    OR NOT (v_cargo_start < v_driver_start AND v_driver_start < v_vehicle_start)
    OR position('FOR UPDATE' IN substring(v_create_body FROM v_cargo_start FOR
      strpos(substring(v_create_body FROM v_cargo_start), ';'))) = 0
    OR position('FOR UPDATE' IN substring(v_create_body FROM v_driver_start FOR
      strpos(substring(v_create_body FROM v_driver_start), ';'))) = 0
    OR position('FOR UPDATE' IN substring(v_create_body FROM v_vehicle_start FOR
      strpos(substring(v_create_body FROM v_vehicle_start), ';'))) = 0 THEN
    RAISE EXCEPTION 'SERVER_CREATE_OFFER_REQUIRES_CARGO_DRIVER_PROFILE_AND_VEHICLE_ROW_LOCKS_IN_ORDER';
  END IF;

  v_accept_body := substring(v_definition FROM v_accept_start);
  v_offer_start := strpos(v_accept_body, 'FROM public.offers');
  v_accept_cargo_start := strpos(v_accept_body, 'FROM public.cargo');
  v_accept_vehicle_start := strpos(v_accept_body, 'FROM public.vehicles');
  IF v_offer_start <= 0 OR v_accept_cargo_start <= 0 OR v_accept_vehicle_start <= 0
    OR NOT (v_offer_start < v_accept_cargo_start AND v_accept_cargo_start < v_accept_vehicle_start)
    OR position('FOR UPDATE' IN substring(v_accept_body FROM v_offer_start FOR
      strpos(substring(v_accept_body FROM v_offer_start), ';'))) = 0
    OR position('FOR UPDATE' IN substring(v_accept_body FROM v_accept_cargo_start FOR
      strpos(substring(v_accept_body FROM v_accept_cargo_start), ';'))) = 0
    OR position('FOR UPDATE' IN substring(v_accept_body FROM v_accept_vehicle_start FOR
      strpos(substring(v_accept_body FROM v_accept_vehicle_start), ';'))) = 0 THEN
    RAISE EXCEPTION 'ACCEPT_OFFER_REQUIRES_OFFER_CARGO_AND_VEHICLE_ROW_LOCKS_IN_ORDER';
  END IF;

  -- L-01/L-02 diagnostic: the operation actor (shipper) is locked in the
  -- membership -> profile phases above the action branches. The target driver
  -- must also be revalidated under locks; report this independently because
  -- this PR is a test-only scope and the design bundle is still a draft.
  v_driver_membership_lock := strpos(v_accept_body,
    'membership.user_id = v_offer.driver_id');
  v_driver_profile_lock := strpos(v_accept_body,
    'FROM public.profiles AS driver');
  v_driver_profile_query := substring(v_accept_body FROM v_driver_profile_lock FOR
    strpos(substring(v_accept_body FROM v_driver_profile_lock), ';'));
  IF v_driver_membership_lock = 0 OR v_driver_profile_lock = 0
    OR position('FOR UPDATE' IN v_driver_profile_query) = 0 THEN
    RAISE NOTICE 'CON-04 L-01/L-02 OPEN: accept_offer validates target driver membership/profile without explicit target-driver row locks; no authorization-lock conformance is claimed';
  ELSE
    RAISE NOTICE 'CON-04 L-01/L-02 target-driver lock clauses found; verify their order and post-lock revalidation in the independent design review';
  END IF;

  -- SEC-02A remains a separate authorization race: has_admin_permission()
  -- is checked before profile/vehicle locks; this diagnostic is not a fix.
  v_admin_membership_lock := strpos(v_review_definition,
    'FROM private.admin_memberships');
  IF v_admin_membership_lock = 0 THEN
    RAISE NOTICE 'SEC-02A OPEN: review_vehicle admin-membership serialization is outside this test-only change';
  END IF;
END;
$operation_offer_lock_order$;

ROLLBACK;
RESET ALL;
