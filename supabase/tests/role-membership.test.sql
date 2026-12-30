-- Membership foundation integration tests. Run only on disposable PostgreSQL.
INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data)
VALUES
  ('00000000-0000-0000-0000-000000000501', '{"full_name":"Membership test driver"}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000502', '{"full_name":"Membership test shipper"}'::jsonb, '{"role":"shipper"}'::jsonb),
  ('00000000-0000-0000-0000-000000000503', '{}'::jsonb, '{"role":"driver"}'::jsonb),
  ('00000000-0000-0000-0000-000000000504', '{}'::jsonb, '{"role":"shipper"}'::jsonb),
  ('00000000-0000-0000-0000-000000000505', '{}'::jsonb, '{"role":"driver"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_role_memberships
      WHERE user_id = '00000000-0000-0000-0000-000000000501' AND role = 'driver' AND status = 'active')
    OR NOT EXISTS (SELECT 1 FROM public.user_role_membership_events
      WHERE user_id = '00000000-0000-0000-0000-000000000501'
        AND source = 'system' AND reason_code = 'auth_signup_provisioning') THEN
    RAISE EXCEPTION 'Auth signup did not atomically provision membership and history';
  END IF;

  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.user_role_memberships'::regclass)
    OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.user_role_membership_events'::regclass) THEN
    RAISE EXCEPTION 'RLS must be enabled on both membership tables';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.user_role_memberships', 'SELECT')
    OR has_table_privilege('authenticated', 'public.user_role_memberships', 'INSERT')
    OR has_table_privilege('authenticated', 'public.user_role_memberships', 'UPDATE')
    OR has_table_privilege('authenticated', 'public.user_role_memberships', 'DELETE') THEN
    RAISE EXCEPTION 'authenticated membership grants are not read-only';
  END IF;

  IF has_function_privilege('authenticated', 'private.has_active_user_role(uuid,text)', 'EXECUTE')
    OR has_function_privilege('anon', 'private.has_active_user_role(uuid,text)', 'EXECUTE')
    OR NOT has_function_privilege('service_role', 'private.has_active_user_role(uuid,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'membership authorization helper grants are too broad or unavailable to service_role';
  END IF;

  IF has_table_privilege('anon', 'public.user_role_memberships', 'SELECT')
    OR has_table_privilege('anon', 'public.user_role_membership_events', 'SELECT') THEN
    RAISE EXCEPTION 'anon must not read account memberships or their history';
  END IF;

  IF has_table_privilege('authenticated', 'public.user_role_membership_events', 'INSERT')
    OR has_table_privilege('authenticated', 'public.user_role_membership_events', 'UPDATE')
    OR has_table_privilege('authenticated', 'public.user_role_membership_events', 'DELETE') THEN
    RAISE EXCEPTION 'authenticated membership history must be read-only';
  END IF;
END;
$$;

SET ROLE service_role;
INSERT INTO public.user_role_memberships (user_id, role, status)
VALUES ('00000000-0000-0000-0000-000000000501', 'shipper', 'active')
ON CONFLICT (user_id, role) DO NOTHING;
INSERT INTO public.user_role_membership_events (
  user_id, role, event_type, source, reason_code, idempotency_key
) VALUES (
  '00000000-0000-0000-0000-000000000501', 'shipper', 'activated', 'system',
  'test_multi_role', 'membership-test-driver-shipper'
) ON CONFLICT (idempotency_key) DO NOTHING;
UPDATE public.user_role_memberships SET status = 'suspended'
WHERE user_id = '00000000-0000-0000-0000-000000000503' AND role = 'driver';
UPDATE public.user_role_memberships SET status = 'revoked'
WHERE user_id = '00000000-0000-0000-0000-000000000504' AND role = 'shipper';
DELETE FROM public.user_role_memberships
WHERE user_id = '00000000-0000-0000-0000-000000000505';
RESET ROLE;

DO $$
BEGIN
  IF NOT private.has_active_user_role('00000000-0000-0000-0000-000000000501', 'driver')
    OR NOT private.has_active_user_role('00000000-0000-0000-0000-000000000501', 'shipper') THEN
    RAISE EXCEPTION 'active multiple roles were not recognized';
  END IF;
  IF private.has_active_user_role('00000000-0000-0000-0000-000000000503', 'driver')
    OR private.has_active_user_role('00000000-0000-0000-0000-000000000504', 'shipper')
    OR private.has_active_user_role('00000000-0000-0000-0000-000000000505', 'driver')
    OR private.has_active_user_role('00000000-0000-0000-0000-000000000501', 'admin') THEN
    RAISE EXCEPTION 'suspended, revoked, or missing membership granted access';
  END IF;
END;
$$;

DO $$
BEGIN
  BEGIN
    INSERT INTO public.user_role_memberships (user_id, role, status)
    VALUES ('00000000-0000-0000-0000-000000000501', 'admin', 'active');
    RAISE EXCEPTION 'public admin membership was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END;
$$;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000501', false);
DO $$
DECLARE
  v_own_memberships bigint;
  v_other_memberships bigint;
  v_own_events bigint;
  v_other_events bigint;
BEGIN
  SELECT count(*) INTO v_own_memberships FROM public.user_role_memberships;
  SELECT count(*) INTO v_other_memberships FROM public.user_role_memberships
  WHERE user_id = '00000000-0000-0000-0000-000000000502';
  SELECT count(*) INTO v_own_events FROM public.user_role_membership_events;
  SELECT count(*) INTO v_other_events FROM public.user_role_membership_events
  WHERE user_id = '00000000-0000-0000-0000-000000000502';

  IF v_own_memberships <> 2 OR v_other_memberships <> 0 THEN
    RAISE EXCEPTION 'membership RLS did not restrict reads to the current user';
  END IF;
  IF v_own_events <> 2 OR v_other_events <> 0 THEN
    RAISE EXCEPTION 'membership event RLS did not restrict reads to the current user';
  END IF;

  BEGIN
    INSERT INTO public.user_role_memberships (user_id, role, status)
    VALUES ('00000000-0000-0000-0000-000000000501', 'shipper', 'active');
    RAISE EXCEPTION 'authenticated user directly inserted a membership';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END;
$$;
RESET ROLE;

SET ROLE service_role;
DO $$
BEGIN
  BEGIN
    UPDATE public.user_role_membership_events
    SET event_type = 'suspended'
    WHERE idempotency_key = 'auth-signup-v1:00000000-0000-0000-0000-000000000501:driver';
    RAISE EXCEPTION 'membership history update was accepted';
  EXCEPTION WHEN SQLSTATE '55000' THEN
    NULL;
  END;
END;
$$;
RESET ROLE;
