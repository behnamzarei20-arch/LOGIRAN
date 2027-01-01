-- SEC-01C shipment transition integration/security tests.
-- Run only against the disposable PostgreSQL test database.

INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('00000000-0000-4000-8000-000000000601', '{"full_name":"Shipment test driver"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-4000-8000-000000000602', '{"full_name":"Shipment test shipper"}'::jsonb, '{"role":"shipper"}'::jsonb),
  ('00000000-0000-4000-8000-000000000603', '{"full_name":"Shipment test operations"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-4000-8000-000000000604', '{"full_name":"Shipment test root"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-4000-8000-000000000605', '{"full_name":"Shipment test outsider"}'::jsonb, '{"role":"driver"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO private.admin_memberships (user_id, staff_role, is_active)
VALUES ('00000000-0000-4000-8000-000000000603', 'operations', true)
ON CONFLICT (user_id) DO UPDATE SET staff_role = EXCLUDED.staff_role, is_active = true;

INSERT INTO private.root_authorities (user_id, is_active, reason)
VALUES ('00000000-0000-4000-8000-000000000604', true, 'SEC-01C test root authority')
ON CONFLICT (user_id) DO UPDATE SET is_active = true;

INSERT INTO public.cargo (
  id, shipper_id, title, origin_city, destination_city, cargo_type, pickup_date, status
) VALUES
  ('00000000-0000-4000-8000-000000000611','00000000-0000-4000-8000-000000000602','Lifecycle complete','تهران','قم','general',CURRENT_DATE,'assigned'),
  ('00000000-0000-4000-8000-000000000612','00000000-0000-4000-8000-000000000602','Pre-pickup cancel','تهران','کرج','general',CURRENT_DATE,'assigned'),
  ('00000000-0000-4000-8000-000000000613','00000000-0000-4000-8000-000000000602','Admin cancel','تهران','اصفهان','general',CURRENT_DATE,'assigned'),
  ('00000000-0000-4000-8000-000000000614','00000000-0000-4000-8000-000000000602','Root cancel','تهران','تبریز','general',CURRENT_DATE,'assigned')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.shipments (id, cargo_id, shipper_id, driver_id, status)
VALUES
  ('00000000-0000-4000-8000-000000000621','00000000-0000-4000-8000-000000000611','00000000-0000-4000-8000-000000000602','00000000-0000-4000-8000-000000000601','created'),
  ('00000000-0000-4000-8000-000000000622','00000000-0000-4000-8000-000000000612','00000000-0000-4000-8000-000000000602','00000000-0000-4000-8000-000000000601','created'),
  ('00000000-0000-4000-8000-000000000623','00000000-0000-4000-8000-000000000613','00000000-0000-4000-8000-000000000602','00000000-0000-4000-8000-000000000601','created'),
  ('00000000-0000-4000-8000-000000000624','00000000-0000-4000-8000-000000000614','00000000-0000-4000-8000-000000000602','00000000-0000-4000-8000-000000000601','created')
ON CONFLICT (id) DO NOTHING;

DO $$
DECLARE
  v_result jsonb;
  v_status text;
BEGIN
  IF NOT private.has_active_user_role('00000000-0000-4000-8000-000000000601','driver')
    OR NOT private.has_active_user_role('00000000-0000-4000-8000-000000000602','shipper') THEN
    RAISE EXCEPTION 'SHIPMENT_TEST_MEMBERSHIP_FIXTURE_INVALID';
  END IF;

  -- The initial created status must be explicitly accepted by the assigned driver.
  v_result := public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000621',
    'accept','sec01c-complete-accept',
    repeat('a',64),NULL
  );
  IF v_result->>'status' <> 'accepted' OR v_result->>'duplicate' <> 'false' THEN
    RAISE EXCEPTION 'SHIPMENT_ACCEPT_RESULT_INVALID';
  END IF;

  v_result := public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000621',
    'accept','sec01c-complete-accept',
    repeat('a',64),NULL
  );
  IF v_result->>'duplicate' <> 'true' THEN
    RAISE EXCEPTION 'SHIPMENT_IDEMPOTENCY_REPLAY_FAILED';
  END IF;

  BEGIN
    PERFORM public.execute_shipment_transition(
      '00000000-0000-4000-8000-000000000601',
      '00000000-0000-4000-8000-000000000621',
      'accept','sec01c-complete-accept',
      repeat('9',64),NULL
    );
    RAISE EXCEPTION 'TEST_EXPECTED_IDEMPOTENCY_REUSE_REJECTION';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_IDEMPOTENCY_REUSE_REJECTION' THEN RAISE; END IF;
    IF position('IDEMPOTENCY_KEY_REUSED' in SQLERRM) = 0 THEN RAISE; END IF;
  END;

  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000621',
    'picked_up','sec01c-complete-pickup',repeat('b',64),NULL
  );
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000621',
    'in_transit','sec01c-complete-transit',repeat('c',64),NULL
  );
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000621',
    'delivered','sec01c-complete-delivered',repeat('d',64),NULL
  );
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000602',
    '00000000-0000-4000-8000-000000000621',
    'completed','sec01c-complete-finish',repeat('e',64),NULL
  );

  SELECT status INTO v_status FROM public.shipments
  WHERE id = '00000000-0000-4000-8000-000000000621';
  IF v_status <> 'completed'
    OR NOT (SELECT pickup_confirmed FROM public.shipments WHERE id = '00000000-0000-4000-8000-000000000621')
    OR NOT (SELECT delivery_confirmed FROM public.shipments WHERE id = '00000000-0000-4000-8000-000000000621')
    OR (SELECT status FROM public.cargo WHERE id = '00000000-0000-4000-8000-000000000611') <> 'completed' THEN
    RAISE EXCEPTION 'SHIPMENT_COMPLETE_LIFECYCLE_STATE_INVALID';
  END IF;

  -- A shipper cannot impersonate the assigned driver.
  BEGIN
    PERFORM public.execute_shipment_transition(
      '00000000-0000-4000-8000-000000000602',
      '00000000-0000-4000-8000-000000000622',
      'accept','sec01c-forbidden-accept',repeat('f',64),NULL
    );
    RAISE EXCEPTION 'TEST_EXPECTED_DRIVER_ROLE_REJECTION';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_DRIVER_ROLE_REJECTION' THEN RAISE; END IF;
    IF position('DRIVER_ROLE_REQUIRED' in SQLERRM) = 0 THEN RAISE; END IF;
  END;

  -- A non-participant cannot cancel another user's shipment.

  BEGIN
    PERFORM public.execute_shipment_transition(
      '00000000-0000-4000-8000-000000000605',
      '00000000-0000-4000-8000-000000000622',
      'cancel','sec01c-nonparticipant-cancel',repeat('7',64),NULL
    );
    RAISE EXCEPTION 'TEST_EXPECTED_NONPARTICIPANT_REJECTION';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_NONPARTICIPANT_REJECTION' THEN RAISE; END IF;
    IF position('SHIPMENT_PARTICIPANT_REQUIRED' in SQLERRM) = 0 THEN RAISE; END IF;
  END;

  -- A participant may cancel before pickup.
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000602',
    '00000000-0000-4000-8000-000000000622',
    'cancel','sec01c-pre-pickup-cancel',repeat('1',64),'لغو پیش از بارگیری'
  );
  IF (SELECT status FROM public.shipments WHERE id = '00000000-0000-4000-8000-000000000622') <> 'cancelled'
    OR (SELECT status FROM public.cargo WHERE id = '00000000-0000-4000-8000-000000000612') <> 'cancelled' THEN
    RAISE EXCEPTION 'SHIPMENT_PRE_PICKUP_CANCEL_FAILED';
  END IF;

  -- A participant cannot cancel after pickup; active operations staff can, with a reason.
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000623',
    'accept','sec01c-admin-accept',repeat('2',64),NULL
  );
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000623',
    'picked_up','sec01c-admin-pickup',repeat('3',64),NULL
  );
  BEGIN
    PERFORM public.execute_shipment_transition(
      '00000000-0000-4000-8000-000000000602',
      '00000000-0000-4000-8000-000000000623',
      'cancel','sec01c-participant-post-pickup',repeat('4',64),'participant cancel'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_ADMIN_ONLY_REJECTION';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_ADMIN_ONLY_REJECTION' THEN RAISE; END IF;
    IF position('OPERATIONS_MANAGE_REQUIRED' in SQLERRM) = 0 THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.execute_shipment_transition(
      '00000000-0000-4000-8000-000000000603',
      '00000000-0000-4000-8000-000000000623',
      'cancel','sec01c-admin-missing-reason',repeat('5',64),'short'
    );
    RAISE EXCEPTION 'TEST_EXPECTED_REASON_REJECTION';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'TEST_EXPECTED_REASON_REJECTION' THEN RAISE; END IF;
    IF position('CANCELLATION_REASON_REQUIRED' in SQLERRM) = 0 THEN RAISE; END IF;
  END;

  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000603',
    '00000000-0000-4000-8000-000000000623',
    'cancel','sec01c-admin-cancel',repeat('6',64),'درخواست لغو پس از بارگیری'
  );
  IF (SELECT status FROM public.shipments WHERE id = '00000000-0000-4000-8000-000000000623') <> 'cancelled'
    OR NOT EXISTS (
      SELECT 1 FROM private.admin_audit_events
      WHERE idempotency_key = 'shipment-transition:sec01c-admin-cancel'
        AND actor_user_id = '00000000-0000-4000-8000-000000000603'
    )
    OR (SELECT count(*) FROM public.notifications
        WHERE related_id = '00000000-0000-4000-8000-000000000623') <> 4 THEN
    RAISE EXCEPTION 'SHIPMENT_ADMIN_CANCEL_AUDIT_OR_NOTIFICATIONS_FAILED';
  END IF;


  -- Root authority is independent of staff-role membership and retains override access.
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000624',
    'accept','sec01c-root-accept',repeat('8',64),NULL
  );
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000601',
    '00000000-0000-4000-8000-000000000624',
    'picked_up','sec01c-root-pickup',repeat('a',64),NULL
  );
  PERFORM public.execute_shipment_transition(
    '00000000-0000-4000-8000-000000000604',
    '00000000-0000-4000-8000-000000000624',
    'cancel','sec01c-root-cancel',repeat('b',64),'تصمیم ریشه برای لغو حمل'
  );
  IF (SELECT status FROM public.shipments WHERE id = '00000000-0000-4000-8000-000000000624') <> 'cancelled'
    OR NOT EXISTS (
      SELECT 1 FROM private.admin_audit_events
      WHERE idempotency_key = 'shipment-transition:sec01c-root-cancel'
        AND actor_user_id = '00000000-0000-4000-8000-000000000604'
    ) THEN
    RAISE EXCEPTION 'SHIPMENT_ROOT_OVERRIDE_FAILED';
  END IF;

  PERFORM set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000603',true);
  IF NOT private.has_admin_permission('operations.manage') THEN
    RAISE EXCEPTION 'OPERATIONS_MANAGE_PERMISSION_MAPPING_MISSING';
  END IF;

  IF has_function_privilege('authenticated',
       'public.execute_shipment_transition(uuid,uuid,text,text,text,text)','EXECUTE')
    OR has_function_privilege('anon',
       'public.execute_shipment_transition(uuid,uuid,text,text,text,text)','EXECUTE')
    OR NOT has_function_privilege('service_role',
       'public.execute_shipment_transition(uuid,uuid,text,text,text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'SHIPMENT_TRANSITION_RPC_GRANTS_INVALID';
  END IF;

  IF has_function_privilege('authenticated',
       'public.create_notification(uuid,text,text,text,uuid)','EXECUTE')
    OR has_function_privilege('anon',
       'public.create_notification(uuid,text,text,text,uuid)','EXECUTE')
    OR has_function_privilege('service_role',
       'public.create_notification(uuid,text,text,text,uuid)','EXECUTE')
    OR has_function_privilege('authenticated',
       'public.create_shipment_event(uuid,text,text,text,text,uuid)','EXECUTE')
    OR has_function_privilege('anon',
       'public.create_shipment_event(uuid,text,text,text,text,uuid)','EXECUTE')
    OR has_function_privilege('service_role',
       'public.create_shipment_event(uuid,text,text,text,text,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'LEGACY_SHIPMENT_WRITE_RPC_GRANTS_INVALID';
  END IF;

  IF NOT has_table_privilege('authenticated','public.shipments','SELECT')
    OR has_table_privilege('authenticated','public.shipments','INSERT')
    OR has_table_privilege('authenticated','public.shipments','UPDATE')
    OR has_table_privilege('authenticated','public.shipment_events','INSERT')
    OR has_table_privilege('authenticated','public.notifications','INSERT')
    OR NOT has_table_privilege('service_role','public.shipments','UPDATE')
    OR NOT has_table_privilege('service_role','public.shipment_events','INSERT')
    OR NOT has_table_privilege('service_role','public.notifications','INSERT') THEN
    RAISE EXCEPTION 'SHIPMENT_DIRECT_TABLE_GRANTS_INVALID';
  END IF;
END;
$$;

SELECT 'SEC-01C shipment transition tests passed' AS result;
