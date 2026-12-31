-- Production-baseline compatibility checks for Cargo Ads. This runs after candidate migrations.
DO $production_profile_signup$
DECLARE
  v_driver_id uuid := '00000000-0000-0000-0000-000000000007';
  v_shipper_id uuid := '00000000-0000-0000-0000-000000000008';
  v_invalid_role_id uuid := '00000000-0000-0000-0000-000000000009';
  v_trigger_count integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='role') THEN
    RAISE EXCEPTION 'PRODUCTION_PROFILE_ROLE_COMPAT_COLUMN_MISSING';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id='00000000-0000-0000-0000-000000000006' AND role IS NOT NULL) THEN
    RAISE EXCEPTION 'LEGACY_PROFILE_ROLE_WAS_AUTOMATICALLY_ASSIGNED';
  END IF;
  SELECT count(*) INTO v_trigger_count FROM pg_trigger t
  WHERE t.tgrelid='auth.users'::regclass AND t.tgfoid='public.handle_new_user()'::regprocedure
    AND t.tgtype=5 AND t.tgenabled IN ('O','A') AND NOT t.tgisinternal;
  IF v_trigger_count <> 1 THEN RAISE EXCEPTION 'AUTH_SIGNUP_TRIGGER_MISSING_OR_DUPLICATED'; END IF;
  INSERT INTO auth.users(id,raw_user_meta_data,raw_app_meta_data,phone) VALUES
    (v_driver_id,'{"role":"admin","full_name":"Synthetic driver"}'::jsonb,'{"role":"driver"}'::jsonb,'+989120000007'),
    (v_shipper_id,'{"role":"driver","full_name":"Synthetic shipper"}'::jsonb,'{"role":"shipper"}'::jsonb,'+989120000008'),
    (v_invalid_role_id,'{"role":"admin","full_name":"Synthetic invalid role"}'::jsonb,'{"role":"admin"}'::jsonb,'+989120000009');
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=v_driver_id AND role='driver')
    OR NOT EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id=v_driver_id AND role='driver' AND status='active')
    OR EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id=v_driver_id AND role='admin') THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_TRUSTED_DRIVER_PROVISIONING_FAILED';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=v_shipper_id AND role='shipper')
    OR NOT EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id=v_shipper_id AND role='shipper' AND status='active') THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_TRUSTED_SHIPPER_PROVISIONING_FAILED';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=v_invalid_role_id AND role='driver')
    OR NOT EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id=v_invalid_role_id AND role='driver' AND status='active')
    OR EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id=v_invalid_role_id AND role='admin') THEN
    RAISE EXCEPTION 'AUTH_SIGNUP_ACCEPTED_UNTRUSTED_ROLE';
  END IF;
END;
$production_profile_signup$;

DO $production_cargo_ads$
BEGIN
  IF to_regnamespace('private') IS NULL OR to_regclass('private.operation_idempotency') IS NULL
    OR to_regclass('private.admin_memberships') IS NULL OR to_regclass('private.root_authorities') IS NULL THEN
    RAISE EXCEPTION 'PRODUCTION_PRIVATE_FOUNDATION_MISSING';
  END IF;
  IF to_regclass('public.cargo_ads') IS NULL OR to_regclass('public.cargo_ad_offers') IS NULL
    OR to_regclass('public.cargo_ad_views') IS NULL THEN
    RAISE EXCEPTION 'CARGO_ADS_SCHEMA_MISSING_AFTER_PRODUCTION_UPGRADE';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id='00000000-0000-0000-0000-000000000001' AND role='admin' AND status='active') THEN
    RAISE EXCEPTION 'LEGACY_ADMIN_MEMBERSHIP_NOT_PRESERVED';
  END IF;
  IF EXISTS (SELECT 1 FROM private.admin_memberships WHERE user_id='00000000-0000-0000-0000-000000000001')
    OR EXISTS (SELECT 1 FROM private.root_authorities WHERE user_id='00000000-0000-0000-0000-000000000001') THEN
    RAISE EXCEPTION 'LEGACY_ADMIN_AUTOMATICALLY_PROMOTED_TO_PRIVATE_AUTHORITY';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_role_membership_events' AND column_name='action')
    OR NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_role_membership_events' AND column_name='event_type')
    OR NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_role_membership_events' AND column_name='actor_id')
    OR NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_role_membership_events' AND column_name='actor_user_id') THEN
    RAISE EXCEPTION 'LEGACY_MEMBERSHIP_EVENT_COLUMNS_NOT_BRIDGED_WITHOUT_DROPPING_HISTORY';
  END IF;
  IF to_regclass('public.idempotency_records') IS NULL THEN RAISE EXCEPTION 'LEGACY_IDEMPOTENCY_TABLE_MISSING'; END IF;
  IF (SELECT count(*) FROM public.shipments) <> (SELECT shipments_count FROM public.production_upgrade_baseline) THEN
    RAISE EXCEPTION 'UNEXPECTED_SHIPMENT_MUTATION_DURING_CARGO_ADS_MIGRATIONS';
  END IF;
END;
$production_cargo_ads$;

SELECT 'Production baseline Cargo Ads compatibility checks passed.' AS result;