-- Ensure table owners and privileged execution contexts cannot bypass support-ticket RLS.
-- Policies remain the sole source of row visibility; this migration adds no client write grants.
BEGIN;
ALTER TABLE public.support_tickets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_events FORCE ROW LEVEL SECURITY;
COMMIT;
