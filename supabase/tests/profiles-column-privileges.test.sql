-- SEC-01B: profiles column-level UPDATE privileges and RLS regression tests.
-- This test runs only against the disposable PostgreSQL database created by CI.

DO $$
DECLARE
  v_column text;
BEGIN
  IF has_table_privilege('anon', 'public.profiles', 'UPDATE')
    OR has_table_privilege('authenticated', 'public.profiles', 'UPDATE') THEN
    RAISE EXCEPTION 'anon/authenticated must not have table-level UPDATE on profiles';
  END IF;

  IF NOT has_column_privilege('authenticated', 'public.profiles', 'avatar_url', 'UPDATE')
    OR has_column_privilege('anon', 'public.profiles', 'avatar_url', 'UPDATE') THEN
    RAISE EXCEPTION 'only authenticated may update profiles.avatar_url';
  END IF;

  FOR v_column IN
    SELECT attribute.attname
    FROM pg_attribute AS attribute
    WHERE attribute.attrelid = 'public.profiles'::regclass
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
      AND attribute.attname <> 'avatar_url'
  LOOP
    IF has_column_privilege('anon', 'public.profiles', v_column, 'UPDATE')
      OR has_column_privilege('authenticated', 'public.profiles', v_column, 'UPDATE') THEN
      RAISE EXCEPTION 'client UPDATE privilege remains on profiles.%', v_column;
    END IF;
  END LOOP;

  IF EXISTS (
    SELECT 1 FROM information_schema.table_privileges
    WHERE table_schema = 'public' AND table_name = 'profiles'
      AND grantee = 'PUBLIC' AND privilege_type = 'UPDATE'
  ) OR EXISTS (
    SELECT 1 FROM information_schema.column_privileges
    WHERE table_schema = 'public' AND table_name = 'profiles'
      AND grantee = 'PUBLIC' AND privilege_type = 'UPDATE'
  ) THEN
    RAISE EXCEPTION 'PUBLIC must not retain table or column UPDATE privileges on profiles';
  END IF;

  IF NOT (SELECT relation.relrowsecurity
          FROM pg_class AS relation
          WHERE relation.oid = 'public.profiles'::regclass)
    OR NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'profiles'
        AND policyname = 'profiles_update_own_or_admin'
        AND cmd = 'UPDATE'
    ) THEN
    RAISE EXCEPTION 'profiles RLS or the existing owner/admin UPDATE policy was lost';
  END IF;

  IF NOT has_table_privilege('service_role', 'public.profiles', 'UPDATE') THEN
    RAISE EXCEPTION 'service_role UPDATE privilege was unexpectedly revoked';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'logiran_owner')
    AND NOT has_table_privilege('logiran_owner', 'public.profiles', 'UPDATE') THEN
    RAISE EXCEPTION 'logiran_owner UPDATE privilege was unexpectedly revoked';
  END IF;
END;
$$;

INSERT INTO auth.users (id, raw_user_meta_data, raw_app_meta_data, phone)
VALUES
  ('00000000-0000-0000-0000-000000000601', '{"full_name":"SEC-01B owner"}'::jsonb, '{"role":"shipper"}'::jsonb, '+989120000601'),
  ('00000000-0000-0000-0000-000000000602', '{"full_name":"SEC-01B other"}'::jsonb, '{"role":"shipper"}'::jsonb, '+989120000602'),
  ('00000000-0000-0000-0000-000000000603', '{"full_name":"SEC-01B suspended"}'::jsonb, '{"role":"shipper"}'::jsonb, '+989120000603')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, phone, full_name, avatar_url, status, city)
VALUES
  ('00000000-0000-0000-0000-000000000601', 'shipper', '+989120000601', 'SEC-01B owner', NULL, 'active', 'Tehran'),
  ('00000000-0000-0000-0000-000000000602', 'shipper', '+989120000602', 'SEC-01B other', NULL, 'active', 'Karaj'),
  ('00000000-0000-0000-0000-000000000603', 'shipper', '+989120000603', 'SEC-01B suspended', NULL, 'suspended', 'Shiraz')
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  phone = EXCLUDED.phone,
  full_name = EXCLUDED.full_name,
  avatar_url = EXCLUDED.avatar_url,
  status = EXCLUDED.status,
  city = EXCLUDED.city;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000601', false);

DO $$
DECLARE
  v_rows integer;
BEGIN
  UPDATE public.profiles
  SET avatar_url = 'https://example.invalid/sec-01b-avatar.png'
  WHERE id = '00000000-0000-0000-0000-000000000601';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 1 THEN
    RAISE EXCEPTION 'authenticated user could not update their own avatar_url';
  END IF;

  UPDATE public.profiles SET avatar_url = 'https://example.invalid/other.png'
  WHERE id = '00000000-0000-0000-0000-000000000602';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN
    RAISE EXCEPTION 'authenticated user updated another profile avatar';
  END IF;

  BEGIN
    UPDATE public.profiles SET full_name = 'Privilege escalation'
    WHERE id = '00000000-0000-0000-0000-000000000601';
    RAISE EXCEPTION 'authenticated user unexpectedly updated full_name';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    UPDATE public.profiles SET city = 'Mashhad'
    WHERE id = '00000000-0000-0000-0000-000000000601';
    RAISE EXCEPTION 'authenticated user unexpectedly updated city';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    UPDATE public.profiles SET role = 'admin'
    WHERE id = '00000000-0000-0000-0000-000000000601';
    RAISE EXCEPTION 'authenticated user unexpectedly updated role';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000603', false);
DO $$
BEGIN
  BEGIN
    UPDATE public.profiles SET status = 'active'
    WHERE id = '00000000-0000-0000-0000-000000000603';
    RAISE EXCEPTION 'authenticated user unexpectedly self-unbanned';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$$;
RESET ROLE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000601'
      AND avatar_url = 'https://example.invalid/sec-01b-avatar.png'
      AND full_name = 'SEC-01B owner' AND city = 'Tehran' AND role = 'shipper'
  ) THEN
    RAISE EXCEPTION 'own avatar update changed unrelated profile fields or did not persist';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000603' AND status = 'suspended'
  ) THEN
    RAISE EXCEPTION 'authenticated self-unban changed the suspended profile';
  END IF;
END;
$$;

SET ROLE service_role;
UPDATE public.profiles
SET status = 'active'
WHERE id = '00000000-0000-0000-0000-000000000603';
RESET ROLE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = '00000000-0000-0000-0000-000000000603' AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'service_role could not update profile status';
  END IF;
END;
$$;

SELECT 'SEC-01B profiles column privilege tests passed' AS result;
