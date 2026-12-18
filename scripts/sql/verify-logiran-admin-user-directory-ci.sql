-- Verify the read-only admin user directory RPC on the isolated CI database.
BEGIN;

INSERT INTO auth.users (id) VALUES
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000003')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, city, status)
VALUES
  ('00000000-0000-4000-8000-000000000001', 'مدیر آزمون', 'تهران', 'active'),
  ('00000000-0000-4000-8000-000000000002', 'راننده آزمون', 'رشت', 'active'),
  ('00000000-0000-4000-8000-000000000003', 'صاحب کالای آزمون', 'تبریز', 'active')
ON CONFLICT (id) DO UPDATE
SET full_name = EXCLUDED.full_name, city = EXCLUDED.city, status = EXCLUDED.status;

INSERT INTO public.user_role_memberships (user_id, role, status, granted_by)
VALUES
  ('00000000-0000-4000-8000-000000000001', 'admin', 'active', NULL),
  ('00000000-0000-4000-8000-000000000002', 'driver', 'active', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000003', 'shipper', 'active', '00000000-0000-4000-8000-000000000001')
ON CONFLICT (user_id, role) DO UPDATE SET status = EXCLUDED.status;

DO $function$
BEGIN
  IF has_function_privilege('anon', 'public.admin_list_users(text,text,text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'ANON_MUST_NOT_EXECUTE_ADMIN_USER_DIRECTORY';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.admin_list_users(text,text,text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'AUTHENTICATED_EXECUTE_GRANT_MISSING';
  END IF;
END;
$function$;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}', true);

DO $function$
BEGIN
  BEGIN
    PERFORM public.admin_list_users(NULL, 'driver', NULL, 25, 0);
    RAISE EXCEPTION 'NON_ADMIN_MUST_NOT_READ_ADMIN_USER_DIRECTORY';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
END;
$function$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

DO $function$
DECLARE
  v_result jsonb;
  v_item jsonb;
BEGIN
  v_result := public.admin_list_users(NULL, 'driver', 'active', 25, 0);
  IF (v_result->>'total_count')::integer <> 1 THEN
    RAISE EXCEPTION 'ADMIN_DRIVER_FILTER_COUNT_MISMATCH: %', v_result;
  END IF;
  IF jsonb_array_length(v_result->'items') <> 1 THEN
    RAISE EXCEPTION 'ADMIN_DRIVER_FILTER_PAGE_MISMATCH: %', v_result;
  END IF;

  v_item := v_result->'items'->0;
  IF v_item->>'id' <> '00000000-0000-4000-8000-000000000002' THEN
    RAISE EXCEPTION 'ADMIN_DRIVER_FILTER_RETURNED_WRONG_USER: %', v_item;
  END IF;
  IF v_item ? 'phone' OR v_item ? 'national_id' OR v_item ? 'license_number' THEN
    RAISE EXCEPTION 'ADMIN_USER_DIRECTORY_EXPOSED_SENSITIVE_FIELDS: %', v_item;
  END IF;
  IF NOT (v_item->'memberships' @> '[{"role":"driver","status":"active"}]'::jsonb) THEN
    RAISE EXCEPTION 'ADMIN_USER_DIRECTORY_MEMBERSHIP_MISSING: %', v_item;
  END IF;

  v_result := public.admin_list_users('صاحب کالا', 'shipper', NULL, 1, 0);
  IF (v_result->>'total_count')::integer <> 1
     OR jsonb_array_length(v_result->'items') <> 1 THEN
    RAISE EXCEPTION 'ADMIN_USER_DIRECTORY_SEARCH_OR_PAGINATION_FAILED: %', v_result;
  END IF;

  v_result := public.admin_list_users(NULL, NULL, NULL, 1, 1);
  IF (v_result->>'total_count')::integer <> 3
     OR jsonb_array_length(v_result->'items') <> 1 THEN
    RAISE EXCEPTION 'ADMIN_USER_DIRECTORY_OFFSET_PAGINATION_FAILED: %', v_result;
  END IF;
END;
$function$;

ROLLBACK;
