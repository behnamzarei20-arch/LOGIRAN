-- LOGIRAN phone OTP provisioning hardening.
-- Source-controlled migration only. Do not apply to Supabase Production without separate approval.
-- A client may edit raw_user_meta_data; account roles must come only from server-managed
-- raw_app_meta_data. This mobile/web entry point defaults new public signups to driver.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
BEGIN
  v_role := CASE
    WHEN NEW.raw_app_meta_data->>'role' IN ('driver','shipper')
      THEN NEW.raw_app_meta_data->>'role'
    ELSE 'driver'
  END;

  INSERT INTO public.profiles (id, role, full_name, phone)
  VALUES (
    NEW.id,
    v_role,
    coalesce(NEW.raw_user_meta_data->>'full_name',''),
    NULLIF(NEW.phone,'')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
