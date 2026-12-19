-- Isolated PostgreSQL smoke tests for the LOGIRAN support ticket foundation.
-- Run after the core schema, Auth fixture, and support ticket migration.
BEGIN;

INSERT INTO auth.users (id) VALUES
  ('10000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000003'),
  ('10000000-0000-4000-8000-000000000004')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, status) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Ticket requester A', 'active'),
  ('10000000-0000-4000-8000-000000000002', 'Ticket requester B', 'active'),
  ('10000000-0000-4000-8000-000000000003', 'Ticket admin', 'active'),
  ('10000000-0000-4000-8000-000000000004', 'Suspended ticket admin', 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_role_memberships (user_id, role, status)
VALUES ('10000000-0000-4000-8000-000000000003', 'admin', 'active'),
       ('10000000-0000-4000-8000-000000000004', 'admin', 'suspended')
ON CONFLICT DO NOTHING;

INSERT INTO public.support_tickets
  (id, requester_id, requester_role, subject, status)
VALUES
  ('20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000001', 'shipper', 'Own support ticket', 'open'),
  ('20000000-0000-4000-8000-000000000002',
   '10000000-0000-4000-8000-000000000002', 'driver', 'Other support ticket', 'open')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.support_ticket_messages
  (id, ticket_id, author_id, body, visibility)
VALUES
  ('30000000-0000-4000-8000-000000000001',
   '20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000001', 'Public response', 'public'),
  ('30000000-0000-4000-8000-000000000002',
   '20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000003', 'Private operator note', 'internal'),
  ('30000000-0000-4000-8000-000000000003',
   '20000000-0000-4000-8000-000000000002',
   '10000000-0000-4000-8000-000000000002', 'Other user response', 'public')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.support_ticket_events
  (id, ticket_id, actor_id, event_type, note)
VALUES
  ('40000000-0000-4000-8000-000000000001',
   '20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000001', 'created', 'Ticket created'),
  ('40000000-0000-4000-8000-000000000002',
   '20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000003', 'internal_note_added', 'Private note metadata'),
  ('40000000-0000-4000-8000-000000000003',
   '20000000-0000-4000-8000-000000000002',
   '10000000-0000-4000-8000-000000000002', 'created', 'Other ticket created')
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT has_table_privilege('authenticated', 'public.support_tickets', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.support_ticket_messages', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.support_ticket_events', 'SELECT') THEN
    RAISE EXCEPTION 'authenticated must have read access to support ticket tables';
  END IF;

  IF has_table_privilege('authenticated', 'public.support_tickets', 'INSERT')
     OR has_table_privilege('authenticated', 'public.support_tickets', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.support_ticket_messages', 'INSERT')
     OR has_table_privilege('authenticated', 'public.support_ticket_events', 'DELETE') THEN
    RAISE EXCEPTION 'authenticated unexpectedly has direct write privileges';
  END IF;

  IF has_table_privilege('anon', 'public.support_tickets', 'SELECT') THEN
    RAISE EXCEPTION 'anon unexpectedly has support ticket read privileges';
  END IF;

  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.support_tickets'::regclass)
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.support_ticket_messages'::regclass)
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.support_ticket_events'::regclass) THEN
    RAISE EXCEPTION 'RLS must be enabled on every support ticket table';
  END IF;

  IF NOT (SELECT relforcerowsecurity FROM pg_class WHERE oid = 'public.support_tickets'::regclass)
     OR NOT (SELECT relforcerowsecurity FROM pg_class WHERE oid = 'public.support_ticket_messages'::regclass)
     OR NOT (SELECT relforcerowsecurity FROM pg_class WHERE oid = 'public.support_ticket_events'::regclass) THEN
    RAISE EXCEPTION 'FORCE RLS must be enabled on every support ticket table';
  END IF;

  IF NOT has_table_privilege('logiran_owner', 'public.support_tickets', 'SELECT')
     OR NOT has_table_privilege('logiran_owner', 'public.support_tickets', 'INSERT')
     OR NOT has_table_privilege('logiran_owner', 'public.support_tickets', 'UPDATE')
     OR NOT has_table_privilege('logiran_owner', 'public.support_tickets', 'DELETE')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_messages', 'SELECT')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_messages', 'INSERT')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_messages', 'UPDATE')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_messages', 'DELETE')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_events', 'SELECT')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_events', 'INSERT')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_events', 'UPDATE')
     OR NOT has_table_privilege('logiran_owner', 'public.support_ticket_events', 'DELETE') THEN
    RAISE EXCEPTION 'logiran_owner must retain table privileges for audited SECURITY DEFINER operations';
  END IF;

  IF NOT EXISTS (
       SELECT 1 FROM pg_catalog.pg_policies
       WHERE schemaname = 'public'
         AND tablename = 'support_tickets'
         AND policyname = 'support_tickets_logiran_owner_access'
         AND cmd = 'ALL'
         AND 'logiran_owner' = ANY(roles)
     )
     OR NOT EXISTS (
       SELECT 1 FROM pg_catalog.pg_policies
       WHERE schemaname = 'public'
         AND tablename = 'support_ticket_messages'
         AND policyname = 'support_ticket_messages_logiran_owner_access'
         AND cmd = 'ALL'
         AND 'logiran_owner' = ANY(roles)
     )
     OR NOT EXISTS (
       SELECT 1 FROM pg_catalog.pg_policies
       WHERE schemaname = 'public'
         AND tablename = 'support_ticket_events'
         AND policyname = 'support_ticket_events_logiran_owner_access'
         AND cmd = 'ALL'
         AND 'logiran_owner' = ANY(roles)
     ) THEN
    RAISE EXCEPTION 'Dedicated logiran_owner RLS policies are missing on support ticket tables';
  END IF;
END;
$$;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);

DO $$
BEGIN
  IF (SELECT count(*) FROM public.support_tickets) <> 1 THEN
    RAISE EXCEPTION 'requester can see tickets other than their own';
  END IF;
  IF (SELECT count(*) FROM public.support_ticket_messages) <> 1 THEN
    RAISE EXCEPTION 'requester can see internal or unrelated messages';
  END IF;
  IF (SELECT count(*) FROM public.support_ticket_events) <> 1 THEN
    RAISE EXCEPTION 'requester can see internal or unrelated ticket events';
  END IF;
END;
$$;

SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);

DO $$
BEGIN
  IF (SELECT count(*) FROM public.support_tickets) <> 2 THEN
    RAISE EXCEPTION 'active admin cannot see the full support queue';
  END IF;
  IF (SELECT count(*) FROM public.support_ticket_messages) <> 3 THEN
    RAISE EXCEPTION 'active admin cannot inspect internal and public messages';
  END IF;
  IF (SELECT count(*) FROM public.support_ticket_events) <> 3 THEN
    RAISE EXCEPTION 'active admin cannot inspect the full audit timeline';
  END IF;
END;
$$;

SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);

DO $$
BEGIN
  IF (SELECT count(*) FROM public.support_tickets) <> 0
     OR (SELECT count(*) FROM public.support_ticket_messages) <> 0
     OR (SELECT count(*) FROM public.support_ticket_events) <> 0 THEN
    RAISE EXCEPTION 'suspended admin membership unexpectedly grants support access';
  END IF;
END;
$$;

RESET ROLE;
ROLLBACK;
