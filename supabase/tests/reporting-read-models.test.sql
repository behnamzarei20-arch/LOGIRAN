-- Reporting read-model authorization and result-shape tests.
-- Runs only against the disposable PostgreSQL instance used by CI.

DO $$
DECLARE
  v_actor uuid := '00000000-0000-0000-0000-000000000101';
  v_report jsonb;
  v_operations_report jsonb;
  v_finance_report jsonb;
  v_operations_actor uuid := '00000000-0000-0000-0000-000000000106';
  v_finance_actor uuid := '00000000-0000-0000-0000-000000000107';
BEGIN
  INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data) VALUES
    (v_operations_actor, '{}'::jsonb, '{}'::jsonb),
    (v_finance_actor, '{}'::jsonb, '{}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO private.admin_memberships (user_id, staff_role) VALUES
    (v_operations_actor, 'operations'),
    (v_finance_actor, 'finance')
  ON CONFLICT (user_id) DO NOTHING;

  IF has_function_privilege('authenticated',
      'private.get_admin_analytics_report(uuid,timestamp with time zone,timestamp with time zone)', 'EXECUTE')
    OR has_function_privilege('anon',
      'private.get_admin_analytics_report(uuid,timestamp with time zone,timestamp with time zone)', 'EXECUTE') THEN
    RAISE EXCEPTION 'client roles must not execute the private analytics report function';
  END IF;
  IF NOT has_function_privilege('service_role',
      'private.get_admin_analytics_report(uuid,timestamp with time zone,timestamp with time zone)', 'EXECUTE') THEN
    RAISE EXCEPTION 'trusted service role must execute the private analytics report function';
  END IF;

  INSERT INTO private.analytics_events (
    event_name, actor_user_id, actor_role, idempotency_key, source, occurred_at
  ) VALUES
    ('identity.submitted', v_actor, 'driver', 'report-test-identity-submitted', 'system', '2026-12-10T10:00:00Z'),
    ('identity.reviewed', v_actor, 'admin', 'report-test-identity-reviewed', 'system', '2026-12-11T10:00:00Z'),
    ('cargo.created', v_actor, 'driver', 'report-test-cargo-created', 'system', '2026-12-10T11:00:00Z')
  ON CONFLICT (idempotency_key) DO NOTHING;

  v_report := private.get_admin_analytics_report(
    v_actor,
    '2026-12-01T00:00:00Z',
    '2027-01-01T00:00:00Z'
  );

  INSERT INTO private.analytics_events (
    event_name, actor_user_id, actor_role, idempotency_key, source, occurred_at,
    user_initiated, interaction_type, result_count,
    province_id, province_name, city_key, city_name, geo_intent
  ) VALUES
    ('driver.search_executed', v_actor, 'driver', 'report-test-search-1', 'android',
      '2026-12-10T12:00:00Z', true, 'search', 0, 23, 'تهران', 'ir-city-23-01-1576', 'تهران', 'search_area'),
    ('driver.search_executed', v_actor, 'driver', 'report-test-search-2', 'android',
      '2026-12-10T12:05:00Z', true, 'refresh', 4, 23, 'تهران', 'ir-city-23-01-1576', 'تهران', 'search_area')
  ON CONFLICT (idempotency_key) DO NOTHING;

  INSERT INTO private.subscription_purchases (
    buyer_user_id, buyer_role, subscription_months, amount_toman,
    payment_provider, provider_reference, idempotency_key,
    purchased_at, provider_confirmed_at
  ) VALUES (
    v_finance_actor, 'driver', 3, 85000,
    'test-provider', 'report-test-provider-ref', 'report-test-subscription-purchase',
    '2026-12-12T10:00:00Z', '2026-12-12T10:00:01Z'
  )
  ON CONFLICT (idempotency_key) DO NOTHING;

  v_operations_report := private.get_admin_analytics_report(
    v_operations_actor,
    '2026-12-10T00:00:00Z',
    '2026-12-12T00:00:00Z'
  );
  IF NOT (v_operations_report ? 'operations') OR v_operations_report ? 'finance' THEN
    RAISE EXCEPTION 'operations staff must receive only the operations report scope';
  END IF;
  IF v_operations_report #>> '{operations,driver_search_summary,executions}' <> '2'
    OR v_operations_report #>> '{operations,driver_search_summary,unique_drivers}' <> '1'
    OR v_operations_report #>> '{operations,driver_search_summary,repeat_executions}' <> '1'
    OR v_operations_report #>> '{operations,driver_search_summary,zero_result_executions}' <> '1' THEN
    RAISE EXCEPTION 'driver search aggregates mismatch: %', v_operations_report #> '{operations,driver_search_summary}';
  END IF;
  IF jsonb_array_length(v_operations_report #> '{operations,driver_search_timeline}') <> 1 THEN
    RAISE EXCEPTION 'driver search timeline must group executions by day';
  END IF;

  v_finance_report := private.get_admin_analytics_report(
    v_finance_actor,
    '2026-12-12T00:00:00Z',
    '2026-12-13T00:00:00Z'
  );
  IF NOT (v_finance_report ? 'finance') OR v_finance_report ? 'operations' THEN
    RAISE EXCEPTION 'finance staff must receive only the finance report scope';
  END IF;
  IF jsonb_array_length(v_finance_report #> '{finance,successful_subscription_purchases}') <> 1
    OR v_finance_report #>> '{finance,successful_subscription_purchases,0,revenue_toman}' <> '85000'
    OR v_finance_report #>> '{finance,popular_subscription_durations,0,subscription_months}' <> '3'
    OR v_finance_report #>> '{finance,popular_subscription_durations,0,purchase_count}' <> '1' THEN
    RAISE EXCEPTION 'finance report must aggregate purchases and rank subscription durations by purchase count';
  END IF;

  IF NOT (v_report ? 'identity') THEN
    RAISE EXCEPTION 'identity staff must receive the identity report scope';
  END IF;
  IF v_report ? 'operations' OR v_report ? 'finance' THEN
    RAISE EXCEPTION 'identity staff must not receive operations or finance report scopes';
  END IF;
  IF jsonb_array_length(v_report #> '{identity,submission_review_timeline}') <> 2 THEN
    RAISE EXCEPTION 'identity report timeline must include the submitted and reviewed events';
  END IF;

  BEGIN
    PERFORM private.get_admin_analytics_report(
      '00000000-0000-0000-0000-000000000105',
      '2026-12-01T00:00:00Z',
      '2027-01-01T00:00:00Z'
    );
    RAISE EXCEPTION 'an actor without analytics permissions was allowed to read reports';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END;
$$;
