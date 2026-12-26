-- LOGIRAN private operations, staff authorization and support foundation.
-- Source-controlled schema only. This migration does not execute on Production.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS private.admin_memberships (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  staff_role text NOT NULL CHECK (staff_role IN ('identity','support','finance','operations','technical')),
  is_active boolean NOT NULL DEFAULT true,
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Root authority is deliberately separate from staff permissions.
CREATE TABLE IF NOT EXISTS private.root_authorities (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  reason text NOT NULL CHECK (length(reason) BETWEEN 8 AND 500)
);

-- Recovery trustees can participate in account recovery only; this table grants
-- no operational or reporting permissions.
CREATE TABLE IF NOT EXISTS private.recovery_trustees (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  added_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  added_at timestamptz NOT NULL DEFAULT now(),
  reason text NOT NULL CHECK (length(reason) BETWEEN 8 AND 500)
);

CREATE OR REPLACE FUNCTION private.has_admin_permission(p_permission text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL
    AND (
      EXISTS (
        SELECT 1 FROM private.root_authorities AS root
        WHERE root.user_id = auth.uid() AND root.is_active = true
      )
      OR EXISTS (
        SELECT 1 FROM private.admin_memberships AS membership
        WHERE membership.user_id = auth.uid()
          AND membership.is_active = true
          AND CASE p_permission
            WHEN 'identity.read' THEN membership.staff_role = 'identity'
            WHEN 'identity.review' THEN membership.staff_role = 'identity'
            WHEN 'support.read' THEN membership.staff_role = 'support'
            WHEN 'support.manage' THEN membership.staff_role = 'support'
            WHEN 'finance.read' THEN membership.staff_role = 'finance'
            WHEN 'operations.read' THEN membership.staff_role = 'operations'
            WHEN 'technical.read' THEN membership.staff_role = 'technical'
            WHEN 'analytics.identity.read' THEN membership.staff_role = 'identity'
            WHEN 'analytics.support.read' THEN membership.staff_role = 'support'
            WHEN 'analytics.finance.read' THEN membership.staff_role = 'finance'
            WHEN 'analytics.operations.read' THEN membership.staff_role = 'operations'
            WHEN 'analytics.technical.read' THEN membership.staff_role = 'technical'
            ELSE false
          END
      )
    );
$$;
-- This function answers only for auth.uid(); it cannot inspect another user's access.
GRANT EXECUTE ON FUNCTION private.has_admin_permission(text) TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS private.support_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_type text NOT NULL CHECK (case_type IN ('ticket','report','feedback')),
  status text NOT NULL,
  category text NOT NULL CHECK (length(category) BETWEEN 1 AND 100),
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','critical')),
  subject_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  subject text NOT NULL CHECK (length(subject) BETWEEN 1 AND 240),
  description text NOT NULL CHECK (length(description) <= 12000),
  resolution_summary text,
  referred_to_root_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (case_type = 'ticket' AND status IN ('new','in_progress','waiting_user','waiting_root','closed'))
    OR (case_type = 'report' AND status IN ('received','in_review','referred','action_taken','closed','rejected'))
    OR (case_type = 'feedback' AND status IN ('new','in_review','referred','accepted','in_progress','completed','archived'))
  ),
  CHECK (
    status NOT IN ('closed','action_taken','rejected','completed','archived')
    OR resolved_at IS NOT NULL
  )
);
CREATE INDEX IF NOT EXISTS support_cases_queue_idx
  ON private.support_cases (case_type, status, priority, created_at);
CREATE INDEX IF NOT EXISTS support_cases_subject_idx
  ON private.support_cases (subject_user_id, created_at DESC) WHERE subject_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS support_cases_assignee_idx
  ON private.support_cases (assigned_admin_id, status, updated_at DESC) WHERE assigned_admin_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS private.support_case_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES private.support_cases(id) ON DELETE RESTRICT,
  related_case_id uuid REFERENCES private.support_cases(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN (
    'created','status_changed','message_added','assigned',
    'referred_to_root','root_decision','resolution_recorded',
    'feedback_converted_to_ticket'
  )),
  status_from text,
  status_to text,
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  visibility text NOT NULL DEFAULT 'internal' CHECK (visibility IN ('internal','reporter')),
  message text CHECK (message IS NULL OR length(message) <= 12000),
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE CHECK (length(idempotency_key) BETWEEN 1 AND 160),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((event_type = 'feedback_converted_to_ticket' AND related_case_id IS NOT NULL)
      OR (event_type <> 'feedback_converted_to_ticket' AND related_case_id IS NULL))
);
CREATE INDEX IF NOT EXISTS support_case_events_case_time_idx
  ON private.support_case_events (case_id, created_at);

-- A call is an event, not a ticket. If follow-up is needed, create a separate ticket
-- and link it here in the same trusted transaction.
CREATE TABLE IF NOT EXISTS private.support_contact_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  linked_case_id uuid REFERENCES private.support_cases(id) ON DELETE RESTRICT,
  contact_direction text NOT NULL CHECK (contact_direction IN ('inbound','outbound')),
  contact_channel text NOT NULL DEFAULT 'phone' CHECK (contact_channel IN ('phone','other')),
  outcome text NOT NULL CHECK (outcome IN (
    'answered','no_answer','callback_requested','information_given','follow_up_required'
  )),
  internal_summary text CHECK (internal_summary IS NULL OR length(internal_summary) <= 4000),
  occurred_at timestamptz NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE CHECK (length(idempotency_key) BETWEEN 1 AND 160)
);
CREATE INDEX IF NOT EXISTS support_contact_user_time_idx
  ON private.support_contact_events (subject_user_id, occurred_at DESC) WHERE subject_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS support_contact_case_idx
  ON private.support_contact_events (linked_case_id) WHERE linked_case_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS private.admin_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (length(action) BETWEEN 1 AND 120),
  target_type text,
  target_id uuid,
  case_id uuid REFERENCES private.support_cases(id) ON DELETE SET NULL,
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE CHECK (length(idempotency_key) BETWEEN 1 AND 160),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(metadata) = 'object')
    CHECK (octet_length(metadata::text) <= 8192)
    CHECK (NOT private.jsonb_contains_forbidden_analytics_key(metadata))
);
CREATE INDEX IF NOT EXISTS admin_audit_actor_time_idx
  ON private.admin_audit_events (actor_user_id, occurred_at DESC) WHERE actor_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS admin_audit_target_time_idx
  ON private.admin_audit_events (target_type, target_id, occurred_at DESC) WHERE target_id IS NOT NULL;

-- Immutable event and audit history; current case state is maintained separately.
CREATE TRIGGER support_case_events_append_only
  BEFORE UPDATE OR DELETE ON private.support_case_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();
CREATE TRIGGER support_contact_events_append_only
  BEFORE UPDATE OR DELETE ON private.support_contact_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();
CREATE TRIGGER admin_audit_events_append_only
  BEFORE UPDATE OR DELETE ON private.admin_audit_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();

CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER support_cases_updated_at
  BEFORE UPDATE ON private.support_cases
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

ALTER TABLE private.admin_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.root_authorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.recovery_trustees ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.support_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.support_case_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.support_contact_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.admin_audit_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.has_admin_permission(text) TO authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  private.admin_memberships, private.root_authorities, private.recovery_trustees, private.support_cases
TO service_role;
GRANT SELECT, INSERT ON
  private.support_case_events, private.support_contact_events, private.admin_audit_events
TO service_role;
