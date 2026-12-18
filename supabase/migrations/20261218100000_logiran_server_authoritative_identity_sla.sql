-- Server-authoritative action item SLA for the existing identity verification queue.
-- Scope is deliberately limited to identity verification. No other queue is activated.
-- Baseline policy: 120 calendar minutes (24/7); working-hours calendars are deferred.

CREATE TABLE public.admin_action_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type text NOT NULL CHECK (source_type = 'identity_verification'),
  source_id uuid NOT NULL UNIQUE
    REFERENCES public.identity_verification_submissions(id) ON DELETE RESTRICT,
  state text NOT NULL DEFAULT 'open'
    CHECK (state IN ('open', 'paused', 'completed')),
  queued_at timestamptz NOT NULL,
  sla_target_minutes integer NOT NULL DEFAULT 120
    CHECK (sla_target_minutes > 0 AND sla_target_minutes <= 10080),
  paused_at timestamptz,
  paused_total_seconds bigint NOT NULL DEFAULT 0
    CHECK (paused_total_seconds >= 0),
  pause_reason text,
  assigned_to uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT admin_action_item_pause_consistency CHECK (
    (state = 'paused' AND paused_at IS NOT NULL AND pause_reason IS NOT NULL)
    OR (state <> 'paused' AND paused_at IS NULL)
  ),
  CONSTRAINT admin_action_item_completion_consistency CHECK (
    (state = 'completed' AND completed_at IS NOT NULL)
    OR (state <> 'completed' AND completed_at IS NULL)
  ),
  CONSTRAINT admin_action_item_assignment_consistency CHECK (
    (assigned_to IS NULL AND assigned_at IS NULL)
    OR (assigned_to IS NOT NULL AND assigned_at IS NOT NULL)
  )
);

CREATE INDEX admin_action_items_queue_order_idx
  ON public.admin_action_items (state, queued_at ASC);
CREATE INDEX admin_action_items_assignee_idx
  ON public.admin_action_items (assigned_to, state, queued_at ASC);

CREATE TABLE public.admin_action_item_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_item_id uuid NOT NULL
    REFERENCES public.admin_action_items(id) ON DELETE RESTRICT,
  event_type text NOT NULL
    CHECK (event_type IN ('created', 'assigned', 'unassigned', 'paused', 'resumed', 'completed')),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  reason text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX admin_action_item_events_timeline_idx
  ON public.admin_action_item_events (action_item_id, created_at ASC, id ASC);

ALTER TABLE public.admin_action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_action_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_action_item_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_action_item_events FORCE ROW LEVEL SECURITY;

REVOKE ALL ON public.admin_action_items, public.admin_action_item_events
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_action_items, public.admin_action_item_events
  TO authenticated;
GRANT ALL PRIVILEGES ON public.admin_action_items, public.admin_action_item_events
  TO logiran_owner;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO logiran_owner;

CREATE POLICY admin_action_items_admin_read
  ON public.admin_action_items FOR SELECT TO authenticated
  USING (public.is_admin());
CREATE POLICY admin_action_items_owner_access
  ON public.admin_action_items FOR ALL TO logiran_owner
  USING (true) WITH CHECK (true);
CREATE POLICY admin_action_item_events_admin_read
  ON public.admin_action_item_events FOR SELECT TO authenticated
  USING (public.is_admin());
CREATE POLICY admin_action_item_events_owner_access
  ON public.admin_action_item_events FOR ALL TO logiran_owner
  USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.reject_admin_action_item_event_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'ADMIN_ACTION_ITEM_EVENTS_APPEND_ONLY'
    USING ERRCODE = '42501';
END;
$function$;

CREATE TRIGGER admin_action_item_events_append_only
  BEFORE UPDATE OR DELETE ON public.admin_action_item_events
  FOR EACH ROW EXECUTE FUNCTION public.reject_admin_action_item_event_mutation();

CREATE OR REPLACE FUNCTION public.sync_identity_verification_action_item()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_item_id uuid;
  v_actor uuid := public.logiran_request_uid();
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IN ('pending', 'needs_correction') THEN
      INSERT INTO public.admin_action_items (
        source_type, source_id, queued_at, sla_target_minutes
      ) VALUES (
        'identity_verification', NEW.id, NEW.submitted_at, 120
      )
      ON CONFLICT (source_id) DO NOTHING
      RETURNING id INTO v_item_id;

      IF v_item_id IS NOT NULL THEN
        INSERT INTO public.admin_action_item_events (
          action_item_id, event_type, actor_id, metadata
        ) VALUES (
          v_item_id, 'created', v_actor,
          jsonb_build_object('source_type', 'identity_verification', 'source_id', NEW.id)
        );
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status
     AND NEW.status IN ('verified', 'rejected') THEN
    UPDATE public.admin_action_items
    SET state = 'completed',
        completed_at = clock_timestamp(),
        paused_total_seconds = paused_total_seconds
          + CASE WHEN state = 'paused'
              THEN GREATEST(0, floor(extract(epoch FROM (clock_timestamp() - paused_at)))::bigint)
              ELSE 0
            END,
        paused_at = NULL,
        pause_reason = NULL,
        updated_at = clock_timestamp()
    WHERE source_id = NEW.id
      AND state <> 'completed'
    RETURNING id INTO v_item_id;

    IF v_item_id IS NOT NULL THEN
      INSERT INTO public.admin_action_item_events (
        action_item_id, event_type, actor_id, reason, metadata
      ) VALUES (
        v_item_id, 'completed', v_actor, NEW.reviewer_note,
        jsonb_build_object(
          'submission_status', NEW.status,
          'paused_seconds_at_completion', CASE WHEN OLD.status IS DISTINCT FROM NEW.status
            THEN (SELECT paused_total_seconds FROM public.admin_action_items WHERE id = v_item_id)
            ELSE 0
          END
        )
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER identity_verification_action_item_sync
  AFTER INSERT OR UPDATE OF status ON public.identity_verification_submissions
  FOR EACH ROW EXECUTE FUNCTION public.sync_identity_verification_action_item();

-- Backfill any open identity reviews already present when this migration is applied.
WITH inserted AS (
  INSERT INTO public.admin_action_items (
    source_type, source_id, queued_at, sla_target_minutes
  )
  SELECT 'identity_verification', s.id, s.submitted_at, 120
  FROM public.identity_verification_submissions s
  WHERE s.status IN ('pending', 'needs_correction')
  ON CONFLICT (source_id) DO NOTHING
  RETURNING id, source_id
)
INSERT INTO public.admin_action_item_events (
  action_item_id, event_type, actor_id, metadata
)
SELECT
  i.id, 'created', NULL,
  jsonb_build_object('source_type', 'identity_verification',
                     'source_id', i.source_id,
                     'backfilled', true)
FROM inserted i;

CREATE OR REPLACE FUNCTION public.admin_assign_action_item(
  p_action_item_id uuid,
  p_assignee_id uuid,
  p_reason text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_current public.admin_action_items%ROWTYPE;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_assignee_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.user_role_memberships m
    JOIN public.profiles p ON p.id = m.user_id
    WHERE m.user_id = p_assignee_id
      AND m.role = 'admin' AND m.status = 'active' AND p.status = 'active'
  ) THEN
    RAISE EXCEPTION 'ACTIVE_ADMIN_ASSIGNEE_REQUIRED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_current
  FROM public.admin_action_items
  WHERE id = p_action_item_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTION_ITEM_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF v_current.state = 'completed' THEN
    RAISE EXCEPTION 'ACTION_ITEM_COMPLETED' USING ERRCODE = '22023';
  END IF;
  IF v_current.assigned_to IS NOT DISTINCT FROM p_assignee_id THEN
    RETURN;
  END IF;

  UPDATE public.admin_action_items
  SET assigned_to = p_assignee_id,
      assigned_at = CASE WHEN p_assignee_id IS NULL THEN NULL ELSE clock_timestamp() END,
      updated_at = clock_timestamp()
  WHERE id = p_action_item_id;

  INSERT INTO public.admin_action_item_events (
    action_item_id, event_type, actor_id, reason, metadata
  ) VALUES (
    p_action_item_id,
    CASE WHEN p_assignee_id IS NULL THEN 'unassigned' ELSE 'assigned' END,
    v_actor, NULLIF(btrim(p_reason), ''),
    jsonb_build_object('assignee_id', p_assignee_id)
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_pause_action_item(
  p_action_item_id uuid,
  p_reason text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_current public.admin_action_items%ROWTYPE;
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_reason IS NULL OR length(btrim(p_reason)) < 3 OR length(p_reason) > 500 THEN
    RAISE EXCEPTION 'PAUSE_REASON_REQUIRED' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_current
  FROM public.admin_action_items
  WHERE id = p_action_item_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTION_ITEM_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF v_current.state = 'completed' THEN
    RAISE EXCEPTION 'ACTION_ITEM_COMPLETED' USING ERRCODE = '22023';
  END IF;
  IF v_current.state = 'paused' THEN
    IF v_current.pause_reason = btrim(p_reason) THEN RETURN; END IF;
    RAISE EXCEPTION 'ACTION_ITEM_ALREADY_PAUSED' USING ERRCODE = '22023';
  END IF;

  UPDATE public.admin_action_items
  SET state = 'paused',
      paused_at = clock_timestamp(),
      pause_reason = btrim(p_reason),
      updated_at = clock_timestamp()
  WHERE id = p_action_item_id;

  INSERT INTO public.admin_action_item_events (
    action_item_id, event_type, actor_id, reason
  ) VALUES (p_action_item_id, 'paused', v_actor, btrim(p_reason));
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_resume_action_item(
  p_action_item_id uuid,
  p_reason text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.logiran_request_uid();
  v_current public.admin_action_items%ROWTYPE;
  v_now timestamptz := clock_timestamp();
BEGIN
  IF v_actor IS NULL OR NOT public.has_active_role('admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_current
  FROM public.admin_action_items
  WHERE id = p_action_item_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ACTION_ITEM_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF v_current.state = 'completed' THEN
    RAISE EXCEPTION 'ACTION_ITEM_COMPLETED' USING ERRCODE = '22023';
  END IF;
  IF v_current.state = 'open' THEN RETURN; END IF;

  UPDATE public.admin_action_items
  SET state = 'open',
      paused_total_seconds = paused_total_seconds
        + GREATEST(0, floor(extract(epoch FROM (v_now - paused_at)))::bigint),
      paused_at = NULL,
      pause_reason = NULL,
      updated_at = v_now
  WHERE id = p_action_item_id;

  INSERT INTO public.admin_action_item_events (
    action_item_id, event_type, actor_id, reason, metadata
  ) VALUES (
    p_action_item_id, 'resumed', v_actor, NULLIF(btrim(p_reason), ''),
    jsonb_build_object('paused_seconds',
      GREATEST(0, floor(extract(epoch FROM (v_now - v_current.paused_at)))::bigint))
  );
END;
$function$;

ALTER FUNCTION public.reject_admin_action_item_event_mutation() OWNER TO logiran_owner;
ALTER FUNCTION public.sync_identity_verification_action_item() OWNER TO logiran_owner;
ALTER FUNCTION public.admin_assign_action_item(uuid, uuid, text) OWNER TO logiran_owner;
ALTER FUNCTION public.admin_pause_action_item(uuid, text) OWNER TO logiran_owner;
ALTER FUNCTION public.admin_resume_action_item(uuid, text) OWNER TO logiran_owner;

GRANT EXECUTE ON FUNCTION public.sync_identity_verification_action_item()
  TO logiran_owner;
GRANT EXECUTE ON FUNCTION public.reject_admin_action_item_event_mutation()
  TO logiran_owner;
GRANT EXECUTE ON FUNCTION public.admin_assign_action_item(uuid, uuid, text),
  public.admin_pause_action_item(uuid, text),
  public.admin_resume_action_item(uuid, text)
  TO authenticated;

REVOKE ALL ON FUNCTION public.admin_assign_action_item(uuid, uuid, text),
  public.admin_pause_action_item(uuid, text),
  public.admin_resume_action_item(uuid, text)
  FROM PUBLIC, anon;

CREATE OR REPLACE VIEW public.admin_action_item_sla
WITH (security_invoker = true)
AS
SELECT
  i.id,
  i.source_type,
  i.source_id,
  i.state,
  i.queued_at,
  i.sla_target_minutes,
  i.assigned_to,
  i.assigned_at,
  i.paused_at,
  i.paused_total_seconds,
  i.pause_reason,
  i.completed_at,
  i.queued_at
    + make_interval(mins => i.sla_target_minutes)
    + make_interval(secs => i.paused_total_seconds)
    + CASE WHEN i.state = 'paused'
        THEN (clock_timestamp() - i.paused_at)
        ELSE interval '0 seconds'
      END AS due_at,
  CASE WHEN i.state = 'completed' THEN NULL
    ELSE floor(extract(epoch FROM (
      i.queued_at
        + make_interval(mins => i.sla_target_minutes)
        + make_interval(secs => i.paused_total_seconds)
        + CASE WHEN i.state = 'paused'
            THEN (clock_timestamp() - i.paused_at)
            ELSE interval '0 seconds'
          END
      - clock_timestamp()
    )))::bigint
  END AS remaining_seconds,
  i.created_at,
  i.updated_at
FROM public.admin_action_items i;

GRANT SELECT ON public.admin_action_item_sla TO authenticated;
