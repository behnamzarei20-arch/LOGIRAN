BEGIN;

INSERT INTO auth.users (id, raw_app_meta_data, phone) VALUES
  ('a1000000-0000-4000-8000-000000000001', '{"role":"shipper"}', '+989100000001'),
  ('a1000000-0000-4000-8000-000000000002', '{"role":"driver"}', '+989100000002'),
  ('a1000000-0000-4000-8000-000000000003', '{"role":"shipper"}', '+989100000003')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_role_memberships (user_id, role, status, granted_at)
VALUES
  ('a1000000-0000-4000-8000-000000000001', 'shipper', 'active', now()),
  ('a1000000-0000-4000-8000-000000000002', 'driver', 'active', now()),
  ('a1000000-0000-4000-8000-000000000003', 'shipper', 'active', now())
ON CONFLICT (user_id, role) DO UPDATE SET status = 'active';

INSERT INTO public.vehicles (
  id, driver_id, plate_number, vehicle_type, capacity_kg, status
) VALUES (
  'a2000000-0000-4000-8000-000000000001',
  'a1000000-0000-4000-8000-000000000002',
  '۱۲الف۳۴۵ ایران۱۱', 'trailer', 24000, 'active'
), (
  'a2000000-0000-4000-8000-000000000002',
  'a1000000-0000-4000-8000-000000000001',
  '۲۱ب۶۷۸ ایران۱۱', 'trailer', 18000, 'active'
), (
  'a2000000-0000-4000-8000-000000000003',
  'a1000000-0000-4000-8000-000000000002',
  '۳۴ج۹۱۰ ایران۱۱', 'trailer', 18000, 'inactive'
), (
  'a2000000-0000-4000-8000-000000000004',
  'a1000000-0000-4000-8000-000000000002',
  '۴۵د۱۱۲ ایران۱۱', 'pickup', 3000, 'active'
)
ON CONFLICT (id) DO UPDATE SET
  driver_id = EXCLUDED.driver_id, plate_number = EXCLUDED.plate_number,
  vehicle_type = EXCLUDED.vehicle_type, capacity_kg = EXCLUDED.capacity_kg,
  status = EXCLUDED.status;

INSERT INTO public.identity_verification_submissions (
  user_id, user_role, status, review_method, national_id_last4,
  identity_document_path, face_photo_path, reviewed_at
) VALUES (
  'a1000000-0000-4000-8000-000000000001', 'shipper', 'verified', 'manual',
  '0001', 'test/shipper/document.jpg', 'test/shipper/face.jpg', now()
);


-- KYC v2 fixture: legacy verification alone must no longer authorize publication.
INSERT INTO public.shipper_identity_submissions (
  id,user_id,status,create_idempotency_key,national_id_fingerprint,national_id_last4,submitted_at,reviewed_at
) VALUES (
  'a3000000-0000-4000-8000-000000000001',
  'a1000000-0000-4000-8000-000000000001',
  'verified','cargo-ads-v2-identity-fixture',repeat('a',64),'0001',now(),now()
);
INSERT INTO storage.objects(bucket_id,name) VALUES
  ('shipper-identity-evidence','a1000000-0000-4000-8000-000000000001/a3000000-0000-4000-8000-000000000001/national_id_front.jpg'),
  ('shipper-identity-evidence','a1000000-0000-4000-8000-000000000001/a3000000-0000-4000-8000-000000000001/national_id_back.jpg'),
  ('shipper-identity-evidence','a1000000-0000-4000-8000-000000000001/a3000000-0000-4000-8000-000000000001/face_video.mp4');
INSERT INTO public.shipper_identity_evidence(
  submission_id,user_id,evidence_kind,object_path,content_type,size_bytes
) VALUES
  ('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','national_id_front','a1000000-0000-4000-8000-000000000001/a3000000-0000-4000-8000-000000000001/national_id_front.jpg','image/jpeg',1000),
  ('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','national_id_back','a1000000-0000-4000-8000-000000000001/a3000000-0000-4000-8000-000000000001/national_id_back.jpg','image/jpeg',1000),
  ('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','face_video','a1000000-0000-4000-8000-000000000001/a3000000-0000-4000-8000-000000000001/face_video.mp4','video/mp4',10000);

SET LOCAL ROLE service_role;

DO $$
DECLARE
  v_origin text;
  v_destination text;
  v_create jsonb;
  v_replay jsonb;
  v_offer jsonb;
  v_offer_replay jsonb;
  v_ad_id uuid;
  v_offer_id uuid;
  v_count integer;
  v_first_view boolean;
  v_second_view boolean;
  v_bad_unit_rejected boolean := false;
  v_wrong_role_rejected boolean := false;
  v_unverified_shipper_rejected boolean := false;
  v_vehicle_rejected boolean := false;
  v_disabled_rejected boolean := false;
  v_duplicate_offer_rejected boolean := false;
  v_expired_count integer;
  v_snapshot_plate text;
  v_shipments_before integer;
  v_shipments_after integer;
  v_rate_rejected boolean := false;
  v_foreign_vehicle_rejected boolean := false;
  v_inactive_vehicle_rejected boolean := false;
  v_vehicle_type_rejected boolean := false;
BEGIN
  -- These two canonical city keys are seeded in the source-controlled geo catalogue.
  v_origin := 'ir-city-00-01-1101';
  v_destination := 'ir-city-00-01-2536';

  IF has_table_privilege('authenticated', 'public.cargo_ads', 'SELECT')
    OR has_table_privilege('authenticated', 'public.cargo_ads', 'INSERT')
    OR has_table_privilege('authenticated', 'public.cargo_ad_offers', 'SELECT')
    OR has_table_privilege('authenticated', 'public.cargo_ad_views', 'SELECT')
  THEN
    RAISE EXCEPTION 'CARGO_AD_DIRECT_TABLE_ACCESS_NOT_CLOSED';
  END IF;
  IF has_function_privilege('authenticated', 'public.create_cargo_ad(uuid,text,text,jsonb)', 'EXECUTE')
    OR has_function_privilege('authenticated', 'public.submit_cargo_ad_offer(uuid,text,text,uuid,uuid,numeric,text)', 'EXECUTE')
    OR has_function_privilege('authenticated', 'public.record_cargo_ad_view(uuid,uuid)', 'EXECUTE')
    OR has_function_privilege('authenticated', 'private.enforce_cargo_ad_rate_limit(uuid,text,integer)', 'EXECUTE')
  THEN
    RAISE EXCEPTION 'CARGO_AD_RPC_DIRECT_EXECUTE_NOT_CLOSED';
  END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.cargo_ads'::regclass)
    OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.cargo_ad_offers'::regclass)
    OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.cargo_ad_views'::regclass)
  THEN
    RAISE EXCEPTION 'CARGO_AD_RLS_NOT_ENABLED';
  END IF;

  IF (SELECT provolatile FROM pg_proc WHERE oid = 'public.list_driver_cargo_ads(uuid,integer,timestamptz,uuid,text,text)'::regprocedure) <> 'v'
    OR (SELECT provolatile FROM pg_proc WHERE oid = 'public.list_owner_cargo_ads(uuid)'::regprocedure) <> 'v'
    OR (SELECT provolatile FROM pg_proc WHERE oid = 'public.list_owner_cargo_ad_offers(uuid,uuid)'::regprocedure) <> 'v'
  THEN RAISE EXCEPTION 'CARGO_AD_RATE_LIMITED_READ_RPC_NOT_VOLATILE'; END IF;

  SELECT count(*) INTO v_shipments_before FROM public.shipments;

  PERFORM private.enforce_cargo_ad_rate_limit('a1000000-0000-4000-8000-000000000002', 'list_ads', 2);
  PERFORM private.enforce_cargo_ad_rate_limit('a1000000-0000-4000-8000-000000000002', 'list_ads', 2);
  BEGIN
    PERFORM private.enforce_cargo_ad_rate_limit('a1000000-0000-4000-8000-000000000002', 'list_ads', 2);
  EXCEPTION WHEN OTHERS THEN v_rate_rejected := SQLERRM = 'CARGO_AD_RATE_LIMITED';
  END;
  IF NOT v_rate_rejected THEN RAISE EXCEPTION 'CARGO_AD_RATE_LIMIT_NOT_ENFORCED'; END IF;

  BEGIN
    PERFORM public.create_cargo_ad(
      'a1000000-0000-4000-8000-000000000003',
      'cargo-ad-unverified-shipper', repeat('9',64),
      jsonb_build_object(
        'origin_city_key', v_origin, 'destination_city_key', v_destination,
        'goods_type', 'بار', 'load_kind', 'full', 'quantity', 12,
        'quantity_unit', 'ton', 'required_vehicle_type', 'trailer',
        'price_amount', 1, 'price_basis', 'total', 'route_distance_km', 10
      )
    );
  EXCEPTION WHEN OTHERS THEN
    v_unverified_shipper_rejected := SQLERRM = 'SHIPPER_IDENTITY_VERIFICATION_REQUIRED';
  END;
  IF NOT v_unverified_shipper_rejected THEN
    RAISE EXCEPTION 'CARGO_AD_UNVERIFIED_SHIPPER_ACCEPTED';
  END IF;

  v_create := public.create_cargo_ad(
    'a1000000-0000-4000-8000-000000000001',
    'cargo-ad-create-001', repeat('a',64),
    jsonb_build_object(
      'origin_city_key', v_origin,
      'destination_city_key', v_destination,
      'goods_type', 'مصالح ساختمانی',
      'load_kind', 'partial',
      'quantity', 8500,
      'quantity_unit', 'kg',
      'required_vehicle_type', 'trailer',
      'price_amount', 75000000,
      'price_basis', 'total',
      'description', 'تست توضیحات',
      'route_distance_km', 340,
      'accept_offers', true
    )
  );
  v_ad_id := (v_create->>'cargo_ad_id')::uuid;
  IF v_ad_id IS NULL OR coalesce((v_create->>'duplicate')::boolean, true) THEN
    RAISE EXCEPTION 'CARGO_AD_CREATE_RESULT_INVALID';
  END IF;

  v_replay := public.create_cargo_ad(
    'a1000000-0000-4000-8000-000000000001',
    'cargo-ad-create-001', repeat('a',64),
    jsonb_build_object(
      'origin_city_key', v_origin, 'destination_city_key', v_destination,
      'goods_type', 'مصالح ساختمانی', 'load_kind', 'partial',
      'quantity', 8500, 'quantity_unit', 'kg', 'required_vehicle_type', 'trailer',
      'price_amount', 75000000, 'price_basis', 'total',
      'description', 'تست توضیحات', 'route_distance_km', 340, 'accept_offers', true
    )
  );
  IF (v_replay->>'cargo_ad_id')::uuid <> v_ad_id
    OR coalesce((v_replay->>'duplicate')::boolean, false) IS NOT TRUE
  THEN RAISE EXCEPTION 'CARGO_AD_CREATE_IDEMPOTENCY_FAILED'; END IF;

  IF (SELECT published_at > now() - interval '1 minute'
      AND published_at <= clock_timestamp()
      AND expires_at = published_at + interval '24 hours'
      FROM public.cargo_ads WHERE id = v_ad_id) IS NOT TRUE
  THEN RAISE EXCEPTION 'CARGO_AD_SERVER_PUBLICATION_TIME_INVALID'; END IF;

  BEGIN
    PERFORM public.create_cargo_ad(
      'a1000000-0000-4000-8000-000000000001',
      'cargo-ad-bad-unit', repeat('b',64),
      jsonb_build_object(
        'origin_city_key', v_origin, 'destination_city_key', v_destination,
        'goods_type', 'بار', 'load_kind', 'partial', 'quantity', 5,
        'quantity_unit', 'ton', 'required_vehicle_type', 'trailer',
        'price_amount', 1, 'price_basis', 'total', 'route_distance_km', 10
      )
    );
  EXCEPTION WHEN OTHERS THEN v_bad_unit_rejected := true;
  END;
  IF NOT v_bad_unit_rejected THEN RAISE EXCEPTION 'CARGO_AD_UNIT_MISMATCH_ACCEPTED'; END IF;

  BEGIN
    PERFORM public.create_cargo_ad(
      'a1000000-0000-4000-8000-000000000002',
      'cargo-ad-wrong-role', repeat('c',64),
      jsonb_build_object(
        'origin_city_key', v_origin, 'destination_city_key', v_destination,
        'goods_type', 'بار', 'load_kind', 'full', 'quantity', 12,
        'quantity_unit', 'ton', 'required_vehicle_type', 'trailer',
        'price_amount', 1, 'price_basis', 'total', 'route_distance_km', 10
      )
    );
  EXCEPTION WHEN OTHERS THEN v_wrong_role_rejected := true;
  END;
  IF NOT v_wrong_role_rejected THEN RAISE EXCEPTION 'CARGO_AD_WRONG_ROLE_ACCEPTED'; END IF;

  v_offer := public.submit_cargo_ad_offer(
    'a1000000-0000-4000-8000-000000000002',
    'cargo-ad-offer-001', repeat('d',64), v_ad_id,
    'a2000000-0000-4000-8000-000000000001', 70000000, 'آماده حمل'
  );
  v_offer_id := (v_offer->>'offer_id')::uuid;
  IF v_offer_id IS NULL THEN RAISE EXCEPTION 'CARGO_AD_OFFER_CREATE_FAILED'; END IF;

  v_offer_replay := public.submit_cargo_ad_offer(
    'a1000000-0000-4000-8000-000000000002',
    'cargo-ad-offer-001', repeat('d',64), v_ad_id,
    'a2000000-0000-4000-8000-000000000001', 70000000, 'آماده حمل'
  );
  IF (v_offer_replay->>'offer_id')::uuid <> v_offer_id
    OR coalesce((v_offer_replay->>'duplicate')::boolean, false) IS NOT TRUE
  THEN RAISE EXCEPTION 'CARGO_AD_OFFER_IDEMPOTENCY_FAILED'; END IF;

  BEGIN
    PERFORM public.submit_cargo_ad_offer(
      'a1000000-0000-4000-8000-000000000002',
      'cargo-ad-offer-002', repeat('e',64), v_ad_id,
      'a2000000-0000-4000-8000-000000000001', 70000000, NULL
    );
  EXCEPTION WHEN OTHERS THEN
    v_duplicate_offer_rejected := SQLERRM = 'CARGO_AD_DRIVER_ALREADY_OFFERED';
  END;
  IF NOT v_duplicate_offer_rejected THEN RAISE EXCEPTION 'CARGO_AD_SECOND_DRIVER_OFFER_ACCEPTED'; END IF;

  BEGIN
    PERFORM public.submit_cargo_ad_offer(
      'a1000000-0000-4000-8000-000000000002',
      'cargo-ad-foreign-vehicle', repeat('1',64), v_ad_id,
      'a2000000-0000-4000-8000-000000000002', 70000000, NULL
    );
  EXCEPTION WHEN OTHERS THEN v_foreign_vehicle_rejected := SQLERRM = 'ACTIVE_OWN_VEHICLE_REQUIRED';
  END;
  IF NOT v_foreign_vehicle_rejected THEN RAISE EXCEPTION 'CARGO_AD_FOREIGN_VEHICLE_ACCEPTED'; END IF;

  BEGIN
    PERFORM public.submit_cargo_ad_offer(
      'a1000000-0000-4000-8000-000000000002',
      'cargo-ad-inactive-vehicle', repeat('2',64), v_ad_id,
      'a2000000-0000-4000-8000-000000000003', 70000000, NULL
    );
  EXCEPTION WHEN OTHERS THEN v_inactive_vehicle_rejected := SQLERRM = 'ACTIVE_OWN_VEHICLE_REQUIRED';
  END;
  IF NOT v_inactive_vehicle_rejected THEN RAISE EXCEPTION 'CARGO_AD_INACTIVE_VEHICLE_ACCEPTED'; END IF;

  BEGIN
    PERFORM public.submit_cargo_ad_offer(
      'a1000000-0000-4000-8000-000000000002',
      'cargo-ad-wrong-vehicle-type', repeat('3',64), v_ad_id,
      'a2000000-0000-4000-8000-000000000004', 70000000, NULL
    );
  EXCEPTION WHEN OTHERS THEN v_vehicle_type_rejected := SQLERRM = 'CARGO_AD_VEHICLE_TYPE_MISMATCH';
  END;
  IF NOT v_vehicle_type_rejected THEN RAISE EXCEPTION 'CARGO_AD_WRONG_VEHICLE_TYPE_ACCEPTED'; END IF;

  SELECT vehicle_snapshot->>'plate_number' INTO v_snapshot_plate
  FROM public.cargo_ad_offers WHERE id = v_offer_id;
  UPDATE public.vehicles SET plate_number = 'تغییر بعدی' WHERE id = 'a2000000-0000-4000-8000-000000000001';
  IF (SELECT vehicle_snapshot->>'plate_number' FROM public.cargo_ad_offers WHERE id = v_offer_id)
    IS DISTINCT FROM v_snapshot_plate
  THEN RAISE EXCEPTION 'CARGO_AD_VEHICLE_SNAPSHOT_MUTATED'; END IF;

  v_first_view := public.record_cargo_ad_view('a1000000-0000-4000-8000-000000000002', v_ad_id);
  v_second_view := public.record_cargo_ad_view('a1000000-0000-4000-8000-000000000002', v_ad_id);
  IF v_first_view IS NOT TRUE OR v_second_view IS NOT FALSE THEN
    RAISE EXCEPTION 'CARGO_AD_UNIQUE_VIEW_FAILED';
  END IF;

  SELECT unique_views::integer INTO v_count
  FROM public.list_owner_cargo_ads('a1000000-0000-4000-8000-000000000001')
  WHERE id = v_ad_id;
  IF v_count <> 1 THEN RAISE EXCEPTION 'CARGO_AD_OWNER_VIEW_COUNT_INVALID'; END IF;

  SELECT count(*) INTO v_count
  FROM public.list_owner_cargo_ad_offers('a1000000-0000-4000-8000-000000000001', v_ad_id);
  IF v_count <> 1 THEN RAISE EXCEPTION 'CARGO_AD_OWNER_OFFER_LIST_INVALID'; END IF;

  BEGIN
    PERFORM * FROM public.list_owner_cargo_ad_offers('a1000000-0000-4000-8000-000000000003', v_ad_id);
  EXCEPTION WHEN OTHERS THEN v_vehicle_rejected := true;
  END;
  IF NOT v_vehicle_rejected THEN RAISE EXCEPTION 'CARGO_AD_NON_OWNER_READ_ACCEPTED'; END IF;

  INSERT INTO public.cargo_ads (
    owner_id, origin_city_key, destination_city_key, origin_city_name,
    destination_city_name, goods_type, load_kind, quantity, quantity_unit,
    required_vehicle_type, price_amount, price_basis, route_distance_km, accept_offers
  ) SELECT
    'a1000000-0000-4000-8000-000000000001', v_origin, v_destination,
    'اراک', 'داودآباد', 'بار بدون پیشنهاد', 'full', 20, 'ton',
    'any', 100, 'total', 20, false
  RETURNING id INTO v_ad_id;

  BEGIN
    PERFORM public.submit_cargo_ad_offer(
      'a1000000-0000-4000-8000-000000000002',
      'cargo-ad-disabled-offer', repeat('f',64), v_ad_id,
      'a2000000-0000-4000-8000-000000000001', 50, NULL
    );
  EXCEPTION WHEN OTHERS THEN v_disabled_rejected := SQLERRM = 'CARGO_AD_OFFERS_DISABLED';
  END;
  IF NOT v_disabled_rejected THEN RAISE EXCEPTION 'CARGO_AD_DISABLED_OFFERS_ACCEPTED'; END IF;

  UPDATE public.cargo_ads
  SET published_at = now() - interval '25 hours', expires_at = now() - interval '1 hour'
  WHERE owner_id = 'a1000000-0000-4000-8000-000000000001';
  SELECT count(*) INTO v_expired_count
  FROM public.list_driver_cargo_ads('a1000000-0000-4000-8000-000000000002', 100, NULL, NULL, NULL, NULL);
  IF v_expired_count <> 0 THEN RAISE EXCEPTION 'CARGO_AD_EXPIRED_FEED_FILTER_FAILED'; END IF;

  SELECT count(*) INTO v_shipments_after FROM public.shipments;
  IF v_shipments_after <> v_shipments_before THEN
    RAISE EXCEPTION 'CARGO_AD_OPERATION_CREATED_SHIPMENT';
  END IF;

  RAISE NOTICE 'Cargo Ads MVP tests passed';
END;
$$;

ROLLBACK;
