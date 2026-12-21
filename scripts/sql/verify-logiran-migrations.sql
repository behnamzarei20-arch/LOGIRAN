\set ON_ERROR_STOP on

-- This script runs only against the disposable PostgreSQL service in CI.
-- It verifies the migrations, RLS/grants, auth bridge, and core cargo lifecycle.

DO $preflight$
DECLARE
  v_tables integer;
  v_unprotected integer;
  v_anon_table_access integer;
  v_unsafe_authenticated_privileges integer;
BEGIN
  SELECT count(*) INTO v_tables
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind IN ('r', 'p')
    AND c.relname IN (
      'profiles', 'user_role_memberships', 'user_role_membership_events',
      'driver_profiles', 'shipper_profiles', 'vehicles', 'cargo', 'offers',
      'shipments', 'shipment_events', 'ratings', 'notifications',
      'wallet_transactions', 'return_cargo_suggestions', 'commission_settings',
      'idempotency_records', 'vehicle_verification_events',
      'identity_verification_submissions', 'identity_verification_events',
      'identity_verification_access_events'
    );
  IF v_tables <> 20 THEN
    RAISE EXCEPTION 'EXPECTED_20_LOGIRAN_TABLES_GOT_%', v_tables;
  END IF;

  SELECT count(*) INTO v_unprotected
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind IN ('r', 'p')
    AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity);
  IF v_unprotected <> 0 THEN
    RAISE EXCEPTION 'PUBLIC_TABLES_WITHOUT_FORCED_RLS_%', v_unprotected;
  END IF;

  SELECT count(*) INTO v_anon_table_access
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
    AND pg_catalog.has_table_privilege('anon', c.oid,
      'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN');
  IF v_anon_table_access <> 0 THEN
    RAISE EXCEPTION 'ANON_PUBLIC_TABLE_PRIVILEGE_PRESENT_%', v_anon_table_access;
  END IF;

  SELECT count(*) INTO v_unsafe_authenticated_privileges
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
    AND pg_catalog.has_table_privilege('authenticated', c.oid,
      'DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN');
  IF v_unsafe_authenticated_privileges <> 0 THEN
    RAISE EXCEPTION 'UNSAFE_AUTHENTICATED_TABLE_PRIVILEGE_PRESENT_%', v_unsafe_authenticated_privileges;
  END IF;

  IF pg_catalog.has_function_privilege('anon', 'public.audit_identity_verification_status()', 'EXECUTE')
     OR pg_catalog.has_function_privilege('authenticated', 'public.audit_identity_verification_status()', 'EXECUTE') THEN
    RAISE EXCEPTION 'IDENTITY_AUDIT_TRIGGER_RPC_EXPOSED';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc
    WHERE oid = 'public.handle_updated_at()'::regprocedure
      AND proconfig @> ARRAY['search_path=""']
  ) THEN
    RAISE EXCEPTION 'HANDLE_UPDATED_AT_SEARCH_PATH_NOT_PINNED';
  END IF;
  IF pg_catalog.has_function_privilege('anon', 'public.logiran_identity_hmac_secret()', 'EXECUTE')
     OR pg_catalog.has_function_privilege('authenticated', 'public.logiran_identity_hmac_secret()', 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('service_role', 'public.logiran_identity_hmac_secret()', 'EXECUTE') THEN
    RAISE EXCEPTION 'IDENTITY_HMAC_SECRET_RPC_GRANTS_INVALID';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'identity_verification_access_events'
      AND c.relrowsecurity AND c.relforcerowsecurity
  ) THEN
    RAISE EXCEPTION 'IDENTITY_ACCESS_AUDIT_RLS_NOT_FORCED';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'identity_verification_access_events'
      AND policyname = 'identity_access_events_service_role_only'
      AND 'service_role' = ANY(roles)
  ) THEN
    RAISE EXCEPTION 'IDENTITY_ACCESS_AUDIT_SERVICE_POLICY_MISSING';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'notifications'
      AND policyname = 'notifications_select_own'
      AND 'authenticated' = ANY(roles)
      AND cmd = 'SELECT'
  ) OR NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'notifications'
      AND policyname = 'notifications_logiran_owner_rpc'
      AND 'logiran_owner' = ANY(roles)
      AND cmd = 'ALL'
  ) THEN
    RAISE EXCEPTION 'NOTIFICATION_RLS_POLICIES_MISSING';
  END IF;

  IF pg_catalog.has_function_privilege('anon', 'public.mark_notification_read(uuid)', 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('authenticated', 'public.mark_notification_read(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'MARK_NOTIFICATION_READ_GRANTS_INVALID';
  END IF;

  IF NOT pg_catalog.has_table_privilege('authenticated', 'public.cargo', 'SELECT')
     OR NOT pg_catalog.has_table_privilege('authenticated', 'public.offers', 'SELECT')
     OR NOT pg_catalog.has_table_privilege('authenticated', 'public.shipments', 'SELECT')
     OR NOT pg_catalog.has_table_privilege('authenticated', 'public.shipment_events', 'SELECT')
     OR NOT pg_catalog.has_table_privilege('authenticated', 'public.notifications', 'SELECT') THEN
    RAISE EXCEPTION 'REQUIRED_DATA_API_READ_GRANT_MISSING';
  END IF;
  IF pg_catalog.has_table_privilege('authenticated', 'public.driver_profiles', 'SELECT')
     OR pg_catalog.has_table_privilege('authenticated', 'public.shipper_profiles', 'SELECT')
     OR pg_catalog.has_column_privilege('authenticated', 'public.driver_profiles', 'national_id', 'SELECT')
     OR pg_catalog.has_column_privilege('authenticated', 'public.shipper_profiles', 'national_id', 'SELECT') THEN
    RAISE EXCEPTION 'RAW_NATIONAL_ID_COLUMN_READ_EXPOSED';
  END IF;
  IF NOT pg_catalog.has_column_privilege('authenticated', 'public.driver_profiles', 'verification_status', 'SELECT')
     OR NOT pg_catalog.has_column_privilege('authenticated', 'public.shipper_profiles', 'verification_status', 'SELECT') THEN
    RAISE EXCEPTION 'IDENTITY_STATUS_COLUMN_READ_GRANT_MISSING';
  END IF;

  IF pg_catalog.has_table_privilege('authenticated', 'public.cargo', 'INSERT')
     OR pg_catalog.has_table_privilege('authenticated', 'public.offers', 'INSERT')
     OR pg_catalog.has_table_privilege('authenticated', 'public.shipments', 'INSERT') THEN
    RAISE EXCEPTION 'DIRECT_WORKFLOW_WRITE_GRANT_PRESENT';
  END IF;

  IF NOT pg_catalog.has_function_privilege('logiran_owner', 'public.logiran_request_uid()', 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('logiran_owner', 'public.logiran_request_jwt()', 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('logiran_owner', 'public.has_active_role(text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'FUNCTION_OWNER_EXECUTE_GRANT_MISSING';
  END IF;

  IF pg_catalog.has_function_privilege('authenticated', 'public.logiran_request_uid()', 'EXECUTE')
     OR pg_catalog.has_function_privilege('anon', 'public.logiran_request_jwt()', 'EXECUTE') THEN
    RAISE EXCEPTION 'AUTH_CONTEXT_BRIDGE_EXPOSED_TO_CLIENT';
  END IF;

  IF pg_catalog.has_schema_privilege('logiran_owner', 'auth', 'USAGE') THEN
    RAISE EXCEPTION 'LOGIRAN_OWNER_MUST_NOT_REQUIRE_AUTH_SCHEMA_USAGE';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_roles
    WHERE rolname = 'logiran_owner' AND (rolcanlogin OR rolbypassrls)
  ) THEN
    RAISE EXCEPTION 'LOGIRAN_OWNER_ROLE_CONFIGURATION_INVALID';
  END IF;

  IF (SELECT pg_catalog.pg_get_userbyid(proowner)
      FROM pg_catalog.pg_proc WHERE oid = 'public.has_active_role(text)'::regprocedure) <> 'logiran_owner' THEN
    RAISE EXCEPTION 'HAS_ACTIVE_ROLE_OWNER_INVALID';
  END IF;

  IF (SELECT pg_catalog.pg_get_userbyid(proowner)
      FROM pg_catalog.pg_proc WHERE oid = 'public.logiran_request_uid()'::regprocedure) <> 'postgres' THEN
    RAISE EXCEPTION 'AUTH_CONTEXT_BRIDGE_OWNER_INVALID';
  END IF;
END;
$preflight$;

BEGIN;
SET LOCAL request.jwt.claims = '{"role":"service_role"}';
SET LOCAL ROLE service_role;
DO $identity_hmac_secret$
DECLARE
  v_length integer;
BEGIN
  v_length := length(public.logiran_identity_hmac_secret());
  IF v_length <> 64 THEN
    RAISE EXCEPTION 'IDENTITY_HMAC_SECRET_LENGTH_INVALID';
  END IF;
END;
$identity_hmac_secret$;
COMMIT;

INSERT INTO auth.users (id) VALUES
  ('10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000004');

-- Create the shipper profile and its self-assignable role through the real RPCs.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000001';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated","phone":"+989111111111"}';
SET LOCAL ROLE authenticated;
SELECT public.ensure_profile('CI Shipper');
SELECT public.request_role_membership('shipper');
DO $shipper_setup$
BEGIN
  IF NOT public.has_active_role('shipper') THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_NOT_ACTIVE';
  END IF;
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN
    RAISE EXCEPTION 'SHIPPER_PROFILE_RLS_FAILED';
  END IF;
END;
$shipper_setup$;
COMMIT;

-- Create the driver profile and role through the same authenticated path.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000002';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated","phone":"+989222222222"}';
SET LOCAL ROLE authenticated;
SELECT public.ensure_profile('CI Driver');
SELECT public.request_role_membership('driver');
DO $driver_setup$
BEGIN
  IF NOT public.has_active_role('driver') THEN
    RAISE EXCEPTION 'DRIVER_ROLE_NOT_ACTIVE';
  END IF;
  IF (SELECT count(*) FROM public.profiles) <> 1 THEN
    RAISE EXCEPTION 'DRIVER_PROFILE_RLS_FAILED';
  END IF;
END;
$driver_setup$;
COMMIT;

-- A user without an active role must not see the public cargo feed.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000003';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000003","role":"authenticated","phone":"+989333333333"}';
SET LOCAL ROLE authenticated;
SELECT public.ensure_profile('CI Unassigned User');
DO $unassigned_visibility$
BEGIN
  IF (SELECT count(*) FROM public.cargo) <> 0
     OR (SELECT count(*) FROM public.offers) <> 0
     OR (SELECT count(*) FROM public.shipments) <> 0 THEN
    RAISE EXCEPTION 'UNASSIGNED_USER_CAN_READ_OPERATIONAL_DATA';
  END IF;
END;
$unassigned_visibility$;
COMMIT;

-- Seed only the admin-reviewed driver eligibility and active vehicle state.
UPDATE public.driver_profiles
SET verification_status = 'verified'
WHERE user_id = '10000000-0000-0000-0000-000000000002';

-- Driver vehicle registration is server-owned, pending admin review, and idempotent.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000002';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated","phone":"+989222222222"}';
SET LOCAL ROLE authenticated;
SELECT public.register_vehicle(
  'CI-LOGIRAN-REG-001', 'truck_light', 7500, NULL, NULL, NULL,
  '20000000-0000-0000-0000-000000000004'
) AS registered_vehicle_id \gset
SELECT public.register_vehicle(
  'CI-LOGIRAN-REG-001', 'truck_light', 7500, NULL, NULL, NULL,
  '20000000-0000-0000-0000-000000000004'
) AS replay_vehicle_id \gset
SELECT set_config('logiran.test_registered_vehicle_id', :'registered_vehicle_id', false);
SELECT set_config('logiran.test_replay_vehicle_id', :'replay_vehicle_id', false);
DO $vehicle_registration_assertions$
BEGIN
  IF current_setting('logiran.test_registered_vehicle_id') IS DISTINCT FROM current_setting('logiran.test_replay_vehicle_id') THEN
    RAISE EXCEPTION 'VEHICLE_IDEMPOTENCY_REPLAY_MISMATCH';
  END IF;
  IF (SELECT count(*) FROM public.vehicles
      WHERE id = current_setting('logiran.test_registered_vehicle_id')::uuid
        AND driver_id = '10000000-0000-0000-0000-000000000002'
        AND plate_number = 'CI-LOGIRAN-REG-001'
        AND capacity_kg = 7500
        AND status = 'pending_verification') <> 1 THEN
    RAISE EXCEPTION 'VEHICLE_REGISTRATION_STATE_INVALID';
  END IF;
END;
$vehicle_registration_assertions$;
COMMIT;

INSERT INTO public.vehicles (driver_id, plate_number, vehicle_type, capacity_kg, status)
VALUES ('10000000-0000-0000-0000-000000000002', 'CI-LOGIRAN-001', 'truck_light', 5000, 'active');

-- Publish cargo and verify same-key replay returns the same cargo id.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000001';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated","phone":"+989111111111"}';
SET LOCAL ROLE authenticated;
SELECT public.publish_cargo(
  'CI smoke cargo', 'migration integration test', 'تهران', 'قم', 'general',
  1000, 'truck_light', 'manual', 1200000, NULL, 150, NULL,
  'دربستی', 'سرویسی', true, false,
  '20000000-0000-0000-0000-000000000001'
) AS cargo_id \gset
SELECT public.publish_cargo(
  'CI smoke cargo', 'migration integration test', 'تهران', 'قم', 'general',
  1000, 'truck_light', 'manual', 1200000, NULL, 150, NULL,
  'دربستی', 'سرویسی', true, false,
  '20000000-0000-0000-0000-000000000001'
) AS replay_cargo_id \gset
-- Session-scoped test IDs must survive the COMMITs between actor transactions.
SELECT set_config('logiran.test_cargo_id', :'cargo_id', false);
SELECT set_config('logiran.test_replay_cargo_id', :'replay_cargo_id', false);
DO $publish_assertions$
BEGIN
  IF current_setting('logiran.test_cargo_id') IS DISTINCT FROM current_setting('logiran.test_replay_cargo_id') THEN
    RAISE EXCEPTION 'PUBLISH_IDEMPOTENCY_REPLAY_MISMATCH';
  END IF;
  IF auth.uid() IS DISTINCT FROM '10000000-0000-0000-0000-000000000001'::uuid THEN
    RAISE EXCEPTION 'SHIPPER_AUTH_UID_MISMATCH';
  END IF;
  IF NOT public.has_active_role('shipper') THEN
    RAISE EXCEPTION 'SHIPPER_ROLE_NOT_ACTIVE_AFTER_PUBLISH';
  END IF;
  IF (SELECT count(*) FROM public.cargo
      WHERE id = current_setting('logiran.test_cargo_id')::uuid) <> 1 THEN
    RAISE EXCEPTION 'SHIPPER_CANNOT_READ_PUBLISHED_CARGO';
  END IF;
END;
$publish_assertions$;
COMMIT;

-- Driver can read the cargo and create one offer; same-key replay is idempotent.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000002';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated","phone":"+989222222222"}';
SET LOCAL ROLE authenticated;
SELECT public.create_offer(
  :'cargo_id'::uuid, 1100000, 'CI smoke offer',
  '20000000-0000-0000-0000-000000000002'
) AS offer_id \gset
SELECT public.create_offer(
  :'cargo_id'::uuid, 1100000, 'CI smoke offer',
  '20000000-0000-0000-0000-000000000002'
) AS replay_offer_id \gset
SELECT set_config('logiran.test_offer_id', :'offer_id', false);
SELECT set_config('logiran.test_replay_offer_id', :'replay_offer_id', false);
DO $driver_assertions$
BEGIN
  IF auth.uid() IS DISTINCT FROM '10000000-0000-0000-0000-000000000002'::uuid THEN
    RAISE EXCEPTION 'DRIVER_AUTH_UID_MISMATCH';
  END IF;
  IF NOT public.has_active_role('driver') THEN
    RAISE EXCEPTION 'DRIVER_ROLE_NOT_ACTIVE';
  END IF;
  IF (SELECT count(*) FROM public.cargo
      WHERE id = current_setting('logiran.test_cargo_id')::uuid) <> 1 THEN
    RAISE EXCEPTION 'DRIVER_CANNOT_READ_PUBLISHED_CARGO';
  END IF;
  IF current_setting('logiran.test_offer_id') IS DISTINCT FROM current_setting('logiran.test_replay_offer_id') THEN
    RAISE EXCEPTION 'OFFER_IDEMPOTENCY_REPLAY_MISMATCH';
  END IF;
END;
$driver_assertions$;
COMMIT;

-- Shipper can see the offer, accept it once, and replay the same idempotency key.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000001';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated","phone":"+989111111111"}';
SET LOCAL ROLE authenticated;
SELECT public.accept_offer(
  :'offer_id'::uuid, '20000000-0000-0000-0000-000000000003'
) AS shipment_id \gset
SELECT public.accept_offer(
  :'offer_id'::uuid, '20000000-0000-0000-0000-000000000003'
) AS replay_shipment_id \gset
SELECT set_config('logiran.test_shipment_id', :'shipment_id', false);
SELECT set_config('logiran.test_replay_shipment_id', :'replay_shipment_id', false);
DO $shipper_assertions$
BEGIN
  IF (SELECT count(*) FROM public.offers
      WHERE id = current_setting('logiran.test_offer_id')::uuid) <> 1 THEN
    RAISE EXCEPTION 'SHIPPER_CANNOT_READ_OFFER';
  END IF;
  IF current_setting('logiran.test_shipment_id') IS DISTINCT FROM current_setting('logiran.test_replay_shipment_id') THEN
    RAISE EXCEPTION 'ACCEPT_IDEMPOTENCY_REPLAY_MISMATCH';
  END IF;
  IF (SELECT status FROM public.cargo
      WHERE id = current_setting('logiran.test_cargo_id')::uuid) IS DISTINCT FROM 'assigned' THEN
    RAISE EXCEPTION 'CARGO_STATUS_NOT_ASSIGNED_AFTER_ACCEPT';
  END IF;
  IF (SELECT count(*) FROM public.shipments
      WHERE cargo_id = current_setting('logiran.test_cargo_id')::uuid) <> 1 THEN
    RAISE EXCEPTION 'CARGO_SHIPMENT_CARDINALITY_INVALID';
  END IF;
  IF (SELECT count(*) FROM public.shipment_events
      WHERE shipment_id = current_setting('logiran.test_shipment_id')::uuid) < 1 THEN
    RAISE EXCEPTION 'SHIPMENT_EVENT_NOT_CREATED';
  END IF;
  IF (SELECT count(*) FROM public.notifications
      WHERE user_id = '10000000-0000-0000-0000-000000000001') < 1 THEN
    RAISE EXCEPTION 'SHIPPER_NOTIFICATION_NOT_CREATED';
  END IF;
END;
$shipper_assertions$;
COMMIT;

-- Service-role bootstrap and document submission, followed by admin review.
BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"authenticated","phone":"+989444444444"}';
SET LOCAL ROLE authenticated;
SELECT public.ensure_profile('CI Admin');
COMMIT;

BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"service_role"}';
SET LOCAL ROLE service_role;
SELECT public.bootstrap_admin('10000000-0000-0000-0000-000000000004');
SELECT public.submit_identity_verification(
  '10000000-0000-0000-0000-000000000002',
  'driver',
  repeat('a', 64),
  '1234',
  '10000000-0000-0000-0000-000000000002/identity/ci.jpg',
  '10000000-0000-0000-0000-000000000002/face/ci.jpg'
) AS submission_id \gset
COMMIT;

BEGIN;
SET LOCAL request.jwt.claim.sub = '10000000-0000-0000-0000-000000000004';
SET LOCAL request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"authenticated","phone":"+989444444444"}';
SET LOCAL ROLE authenticated;
SET LOCAL logiran.test_submission_id = :'submission_id';
SELECT public.review_identity_verification(:'submission_id'::uuid, 'verified', 'CI review');
DO $identity_review$
BEGIN
  IF (SELECT verification_status FROM public.driver_profiles
      WHERE user_id = '10000000-0000-0000-0000-000000000002') <> 'verified' THEN
    RAISE EXCEPTION 'DRIVER_VERIFICATION_STATUS_NOT_SYNCED';
  END IF;
  IF (SELECT count(*) FROM public.identity_verification_events
      WHERE submission_id = current_setting('logiran.test_submission_id')::uuid AND status_to IN ('pending', 'verified')) <> 2 THEN
    RAISE EXCEPTION 'IDENTITY_AUDIT_EVENTS_MISSING';
  END IF;
END;
$identity_review$;
COMMIT;

\echo 'LOGIRAN_MIGRATION_SMOKE_TEST_PASSED'
