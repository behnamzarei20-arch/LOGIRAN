-- Complete the RLS hardening contract for support tables introduced after
-- the core schema migration's initial FORCE RLS pass.
-- Keep this additive: the earlier migration may already be applied elsewhere.
BEGIN;

ALTER TABLE public.support_tickets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_events FORCE ROW LEVEL SECURITY;

-- SECURITY DEFINER support RPCs execute as the dedicated non-login owner.
GRANT ALL PRIVILEGES ON TABLE
  public.support_tickets,
  public.support_ticket_messages,
  public.support_ticket_events
TO logiran_owner;

CREATE POLICY support_tickets_logiran_owner_access
  ON public.support_tickets
  FOR ALL TO logiran_owner
  USING (true) WITH CHECK (true);

CREATE POLICY support_ticket_messages_logiran_owner_access
  ON public.support_ticket_messages
  FOR ALL TO logiran_owner
  USING (true) WITH CHECK (true);

CREATE POLICY support_ticket_events_logiran_owner_access
  ON public.support_ticket_events
  FOR ALL TO logiran_owner
  USING (true) WITH CHECK (true);

COMMIT;
