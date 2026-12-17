-- Revoke RPC execution from the trigger-only identity audit function as its owner.
BEGIN;
SET LOCAL ROLE logiran_owner;
REVOKE ALL ON FUNCTION public.audit_identity_verification_status()
  FROM PUBLIC, anon, authenticated;
RESET ROLE;
COMMIT;
