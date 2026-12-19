-- LOGIRAN support ticket foundation.
-- Schema and read policies only: all writes are reserved for audited server-side RPCs.
-- This migration is intentionally proposed in GitHub only; it is not applied to Supabase.
BEGIN;

CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  requester_role text NOT NULL CHECK (requester_role IN ('driver', 'shipper')),
  subject text NOT NULL CHECK (length(btrim(subject)) BETWEEN 4 AND 160),
  category text NOT NULL DEFAULT 'general'
    CHECK (category IN ('general', 'account', 'verification', 'cargo', 'shipment', 'payment', 'technical')),
  priority text NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed')),
  assigned_to uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  first_response_due_at timestamptz,
  resolution_due_at timestamptz,
  first_response_at timestamptz,
  resolved_at timestamptz,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  CONSTRAINT support_tickets_resolution_order
    CHECK (resolved_at IS NULL OR resolved_at >= created_at),
  CONSTRAINT support_tickets_first_response_order
    CHECK (first_response_at IS NULL OR first_response_at >= created_at)
);

CREATE TABLE public.support_ticket_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE RESTRICT,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 10000),
  visibility text NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'internal')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.support_ticket_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE RESTRICT,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  event_type text NOT NULL
    CHECK (event_type IN (
      'created', 'message_added', 'internal_note_added', 'assigned',
      'unassigned', 'priority_changed', 'status_changed',
      'first_response_recorded', 'resolved', 'reopened', 'closed'
    )),
  old_value jsonb,
  new_value jsonb,
  note text CHECK (note IS NULL OR length(note) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX support_tickets_requester_created_idx
  ON public.support_tickets (requester_id, created_at DESC);
CREATE INDEX support_tickets_queue_idx
  ON public.support_tickets (status, priority, updated_at DESC);
CREATE INDEX support_tickets_assignee_idx
  ON public.support_tickets (assigned_to, status, updated_at DESC)
  WHERE assigned_to IS NOT NULL;
CREATE INDEX support_ticket_messages_ticket_created_idx
  ON public.support_ticket_messages (ticket_id, created_at ASC);
CREATE INDEX support_ticket_events_ticket_created_idx
  ON public.support_ticket_events (ticket_id, created_at DESC);

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_events ENABLE ROW LEVEL SECURITY;

-- Every public table must enforce RLS, including tables added after the core schema pass.
ALTER TABLE public.support_tickets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_events FORCE ROW LEVEL SECURITY;

CREATE POLICY support_tickets_select_requester_or_admin
  ON public.support_tickets
  FOR SELECT TO authenticated
  USING (requester_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY support_ticket_messages_select_participant
  ON public.support_ticket_messages
  FOR SELECT TO authenticated
  USING (
    (visibility = 'public' AND EXISTS (
      SELECT 1 FROM public.support_tickets t
      WHERE t.id = support_ticket_messages.ticket_id
        AND t.requester_id = (SELECT auth.uid())
    ))
    OR (SELECT public.is_admin())
  );

CREATE POLICY support_ticket_events_select_requester_or_admin
  ON public.support_ticket_events
  FOR SELECT TO authenticated
  USING (
    (SELECT public.is_admin())
    OR (
      event_type IN ('created', 'message_added', 'status_changed',
                     'first_response_recorded', 'resolved', 'reopened', 'closed')
      AND EXISTS (
        SELECT 1 FROM public.support_tickets t
        WHERE t.id = support_ticket_events.ticket_id
          AND t.requester_id = (SELECT auth.uid())
      )
    )
  );

REVOKE ALL ON TABLE public.support_tickets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.support_ticket_messages FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.support_ticket_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.support_tickets TO authenticated;
GRANT SELECT ON TABLE public.support_ticket_messages TO authenticated;
GRANT SELECT ON TABLE public.support_ticket_events TO authenticated;

COMMENT ON TABLE public.support_tickets IS
  'LOGIRAN support cases. Mutations must go through audited server-side RPCs.';
COMMENT ON TABLE public.support_ticket_messages IS
  'Customer-visible replies and admin-only internal notes for support tickets.';
COMMENT ON TABLE public.support_ticket_events IS
  'Append-only support ticket audit timeline; client roles have read-only access.';

COMMIT;
