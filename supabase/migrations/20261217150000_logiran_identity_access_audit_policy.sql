-- Explicitly document that only the trusted service role may access document-view audit rows.
-- service_role also has BYPASSRLS, so this policy is defense-in-depth and an explicit allow-list.
DROP POLICY IF EXISTS identity_access_events_service_role_only
  ON public.identity_verification_access_events;
CREATE POLICY identity_access_events_service_role_only
  ON public.identity_verification_access_events
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);
