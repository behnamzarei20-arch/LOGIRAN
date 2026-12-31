-- Shipper KYC compatibility checks against the sanitized Production baseline.
DO $production_shipper_kyc$
BEGIN
  IF to_regclass('public.shipper_identity_submissions') IS NULL
    OR to_regclass('public.shipper_identity_evidence') IS NULL
    OR to_regclass('public.shipper_identity_events') IS NULL
    OR to_regclass('public.shipper_role_requests') IS NULL
    OR to_regclass('public.shipper_role_request_events') IS NULL THEN
    RAISE EXCEPTION 'SHIPPER_KYC_SCHEMA_MISSING_AFTER_PRODUCTION_UPGRADE';
  END IF;
  IF has_table_privilege('authenticated','public.shipper_identity_submissions','SELECT')
    OR has_table_privilege('authenticated','public.shipper_identity_evidence','SELECT')
    OR has_table_privilege('authenticated','public.shipper_identity_events','SELECT')
    OR has_table_privilege('authenticated','public.shipper_role_requests','SELECT')
    OR has_table_privilege('authenticated','public.shipper_role_request_events','SELECT') THEN
    RAISE EXCEPTION 'KYC_PRIVATE_TABLES_DIRECTLY_READABLE_BY_AUTHENTICATED';
  END IF;
  IF NOT has_table_privilege('service_role','public.shipper_identity_submissions','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_identity_evidence','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_identity_events','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_role_requests','SELECT')
    OR NOT has_table_privilege('service_role','public.shipper_role_request_events','SELECT') THEN
    RAISE EXCEPTION 'KYC_SERVICE_ROLE_ACCESS_MISSING';
  END IF;
  IF NOT has_schema_privilege('authenticated','private','USAGE')
    OR NOT has_function_privilege('authenticated','private.shipper_identity_submission_is_writable(text)','EXECUTE') THEN
    RAISE EXCEPTION 'KYC_STORAGE_OWNER_POLICY_HELPER_NOT_AVAILABLE';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc
    WHERE oid='private.shipper_identity_submission_is_writable(text)'::regprocedure
      AND prosecdef=true AND proconfig @> ARRAY['search_path=""']
  ) THEN
    RAISE EXCEPTION 'KYC_STORAGE_OWNER_POLICY_HELPER_NOT_HARDENED';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id='shipper-identity-evidence' AND public=false) THEN
    RAISE EXCEPTION 'KYC_EVIDENCE_BUCKET_MUST_REMAIN_PRIVATE';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='user_role_membership_events'
      AND column_name='occurred_at' AND column_default IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'BRIDGED_MEMBERSHIP_EVENT_TIMESTAMP_DEFAULT_MISSING';
  END IF;
  IF to_regprocedure('private.enforce_shipper_identity_v2_for_cargo_ad()') IS NULL
    OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.cargo_ads'::regclass AND tgname='cargo_ads_require_shipper_identity_v2' AND NOT tgisinternal) THEN
    RAISE EXCEPTION 'CARGO_ADS_KYC_V2_PUBLISH_GATE_MISSING';
  END IF;
  IF (SELECT count(*) FROM public.shipments) <> (SELECT shipments_count FROM public.production_upgrade_baseline) THEN
    RAISE EXCEPTION 'KYC_OR_CARGO_ADS_MIGRATION_CREATED_OR_CHANGED_SHIPMENTS';
  END IF;
END;
$production_shipper_kyc$;

SELECT 'Production baseline Shipper KYC compatibility checks passed.' AS result;