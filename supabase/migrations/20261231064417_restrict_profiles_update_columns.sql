-- SEC-01B: restrict client profile updates to the user's avatar only.
-- Preserve service_role and logiran_owner privileges; this migration changes only
-- grants held by PUBLIC, anon, and authenticated.
BEGIN;

REVOKE UPDATE ON TABLE public.profiles FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  v_column text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'avatar_url'
  ) THEN
    RAISE EXCEPTION 'SEC-01B requires public.profiles.avatar_url';
  END IF;

  FOR v_column IN
    SELECT attribute.attname
    FROM pg_attribute AS attribute
    WHERE attribute.attrelid = 'public.profiles'::regclass
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
      AND attribute.attname <> 'avatar_url'
  LOOP
    EXECUTE format(
      'REVOKE UPDATE (%I) ON TABLE public.profiles FROM PUBLIC, anon, authenticated',
      v_column
    );
  END LOOP;

  -- avatar_url is never writable by PUBLIC or anon, even if an old grant exists.
  EXECUTE 'REVOKE UPDATE (avatar_url) ON TABLE public.profiles FROM PUBLIC, anon';
END;
$$;

GRANT UPDATE (avatar_url) ON TABLE public.profiles TO authenticated;

COMMIT;
