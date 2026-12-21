-- Notifications are user-owned; expose only the recipient's rows.
DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own
  ON public.notifications
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    AND (
      public.has_active_role('driver')
      OR public.has_active_role('shipper')
      OR public.is_admin()
    )
  );

-- SECURITY DEFINER RPC owner is NOLOGIN and does not bypass RLS.
DROP POLICY IF EXISTS notifications_logiran_owner_rpc
  ON public.notifications;
CREATE POLICY notifications_logiran_owner_rpc
  ON public.notifications
  FOR ALL TO logiran_owner
  USING (true)
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.mark_notification_read(p_notification_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000';
  END IF;
  IF NOT (
    public.has_active_role('driver')
    OR public.has_active_role('shipper')
    OR public.is_admin()
  ) THEN
    RAISE EXCEPTION 'ACTIVE_ROLE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  UPDATE public.notifications
  SET is_read = true
  WHERE id = p_notification_id
    AND user_id = v_actor;
  RETURN FOUND;
END;
$function$;

ALTER FUNCTION public.mark_notification_read(uuid) OWNER TO logiran_owner;
REVOKE ALL ON FUNCTION public.mark_notification_read(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_notification_read(uuid)
  TO authenticated;
