-- Upgrade-path assertions for a database with legacy profiles but no membership tables.
DO $$
DECLARE
  v_driver constant uuid := '00000000-0000-0000-0000-000000000401';
  v_shipper constant uuid := '00000000-0000-0000-0000-000000000402';
  v_suspended constant uuid := '00000000-0000-0000-0000-000000000403';
  v_pending constant uuid := '00000000-0000-0000-0000-000000000404';
  v_admin constant uuid := '00000000-0000-0000-0000-000000000405';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_driver AND role = 'driver' AND status = 'active') THEN
    RAISE EXCEPTION 'active legacy driver was not backfilled';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_shipper AND role = 'shipper' AND status = 'active') THEN
    RAISE EXCEPTION 'active legacy shipper was not backfilled';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_role_memberships
    WHERE user_id = v_suspended AND role = 'driver' AND status = 'suspended') THEN
    RAISE EXCEPTION 'suspended legacy driver status was not preserved';
  END IF;
  IF EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id = v_pending) THEN
    RAISE EXCEPTION 'pending legacy profile must not receive an active membership';
  END IF;
  IF EXISTS (SELECT 1 FROM public.user_role_memberships WHERE user_id = v_admin OR role = 'admin') THEN
    RAISE EXCEPTION 'legacy admin must not enter the public membership model';
  END IF;
  IF (SELECT count(*) FROM public.user_role_memberships
      WHERE user_id IN (v_driver, v_shipper, v_suspended)) <> 3 THEN
    RAISE EXCEPTION 'unexpected number of backfilled memberships';
  END IF;
  IF (SELECT count(*) FROM public.user_role_membership_events
      WHERE source = 'legacy_backfill'
        AND user_id IN (v_driver, v_shipper, v_suspended)) <> 3 THEN
    RAISE EXCEPTION 'backfill history events are missing or duplicated';
  END IF;
END;
$$;
