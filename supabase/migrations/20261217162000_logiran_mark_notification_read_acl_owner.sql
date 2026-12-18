-- The function is owned by logiran_owner; revoke/grant as its owner.
BEGIN;
SET LOCAL ROLE logiran_owner;
REVOKE ALL ON FUNCTION public.mark_notification_read(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_notification_read(uuid)
  TO authenticated;
RESET ROLE;
COMMIT;
