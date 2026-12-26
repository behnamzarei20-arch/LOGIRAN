-- Reporting read-model authorization and result-shape tests.
-- Runs only against the disposable PostgreSQL instance used by CI.

DO $$
DECLARE
  v_actor uuid := '00000000-0000-0000-0000-000000000101';
  v_report jsonb;
BEGIN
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
