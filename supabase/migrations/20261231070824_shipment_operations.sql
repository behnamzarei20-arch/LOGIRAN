-- SEC-01C: make shipment lifecycle transitions atomic and server-authoritative.
-- This migration is source-controlled only. Do not apply it to Supabase Production
-- without a separate, explicit deployment approval.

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
            WHEN 'operations.manage' THEN membership.staff_role = 'operations'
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
REVOKE ALL ON FUNCTION private.has_admin_permission(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_admin_permission(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.execute_shipment_transition(
  p_actor_user_id uuid,
  p_shipment_id uuid,
  p_action text,
  p_idempotency_key text,
  p_request_sha256 text,
  p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_existing private.operation_idempotency%ROWTYPE;
  v_shipment public.shipments%ROWTYPE;
  v_cargo public.cargo%ROWTYPE;
  v_is_driver boolean := false;
  v_is_shipper boolean := false;
  v_is_root boolean := false;
  v_is_operations boolean := false;
  v_is_admin boolean := false;
  v_status_to text;
  v_event_type text;
  v_notification_title text;
  v_notification_type text := 'shipment_status_update';
  v_request_hash text;
  v_notification_body text;
BEGIN
  IF p_actor_user_id IS NULL OR p_shipment_id IS NULL OR p_action IS NULL
    OR p_action NOT IN ('accept','picked_up','in_transit','delivered','completed','cancel')
    OR p_idempotency_key IS NULL
    OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_request_sha256 IS NULL OR p_request_sha256 !~ '^[0-9a-f]{64}$'
    OR (p_reason IS NOT NULL AND length(p_reason) > 500)
  THEN
    RAISE EXCEPTION 'SHIPMENT_TRANSITION_INVALID' USING ERRCODE = 'P0001';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles AS profile
    WHERE profile.id = p_actor_user_id AND profile.status = 'active'
  ) THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  v_is_driver := private.has_active_user_role(p_actor_user_id, 'driver');
  v_is_shipper := private.has_active_user_role(p_actor_user_id, 'shipper');
  SELECT EXISTS (
    SELECT 1 FROM private.root_authorities AS root
    WHERE root.user_id = p_actor_user_id AND root.is_active = true
  ) INTO v_is_root;
  SELECT EXISTS (
    SELECT 1 FROM private.admin_memberships AS membership
    WHERE membership.user_id = p_actor_user_id
      AND membership.staff_role = 'operations'
      AND membership.is_active = true
  ) INTO v_is_operations;
  v_is_admin := v_is_root OR v_is_operations;

  IF p_action = 'cancel' AND p_reason IS NOT NULL
    AND length(btrim(p_reason)) = 0 THEN
    RAISE EXCEPTION 'CANCELLATION_REASON_INVALID' USING ERRCODE = 'P0001';
  END IF;

  v_request_hash := p_request_sha256;
  INSERT INTO private.operation_idempotency (
    operation_name, idempotency_key, actor_user_id, request_sha256, state
  ) VALUES (
    'shipment_transition', p_idempotency_key, p_actor_user_id, v_request_hash, 'processing'
  )
  ON CONFLICT (operation_name, idempotency_key) DO NOTHING;

  SELECT operation.* INTO v_existing
  FROM private.operation_idempotency AS operation
  WHERE operation.operation_name = 'shipment_transition'
    AND operation.idempotency_key = p_idempotency_key
  FOR UPDATE;

  IF v_existing.actor_user_id IS DISTINCT FROM p_actor_user_id
    OR v_existing.request_sha256 IS DISTINCT FROM v_request_hash THEN
    RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
  END IF;
  IF v_existing.state = 'completed' THEN
    RETURN jsonb_build_object(
      'ok', true, 'duplicate', true,
      'action', p_action,
      'entity_type', v_existing.result_entity_type,
      'entity_id', v_existing.result_entity_id
    );
  END IF;

  SELECT shipment.* INTO v_shipment
  FROM public.shipments AS shipment
  WHERE shipment.id = p_shipment_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'SHIPMENT_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;

  IF p_action = 'accept' THEN
    IF NOT v_is_driver OR v_shipment.driver_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF v_shipment.status <> 'created' THEN
      RAISE EXCEPTION 'SHIPMENT_TRANSITION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    v_status_to := 'accepted';
    v_event_type := 'accepted';
    v_notification_title := 'راننده حمل را پذیرفت';
  ELSIF p_action = 'picked_up' THEN
    IF NOT v_is_driver OR v_shipment.driver_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF v_shipment.status <> 'accepted' THEN
      RAISE EXCEPTION 'SHIPMENT_TRANSITION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    v_status_to := 'picked_up';
    v_event_type := 'picked_up';
    v_notification_type := 'shipment_pickup_confirmed';
    v_notification_title := 'بارگیری تأیید شد';
  ELSIF p_action = 'in_transit' THEN
    IF NOT v_is_driver OR v_shipment.driver_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF v_shipment.status <> 'picked_up' THEN
      RAISE EXCEPTION 'SHIPMENT_TRANSITION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    v_status_to := 'in_transit';
    v_event_type := 'in_transit';
    v_notification_title := 'حمل آغاز شد';
  ELSIF p_action = 'delivered' THEN
    IF NOT v_is_driver OR v_shipment.driver_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'DRIVER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF v_shipment.status <> 'in_transit' THEN
      RAISE EXCEPTION 'SHIPMENT_TRANSITION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    v_status_to := 'delivered';
    v_event_type := 'delivered';
    v_notification_type := 'shipment_delivery_confirmed';
    v_notification_title := 'بار تحویل داده شد';
  ELSIF p_action = 'completed' THEN
    IF NOT v_is_shipper OR v_shipment.shipper_id <> p_actor_user_id THEN
      RAISE EXCEPTION 'SHIPPER_ROLE_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF v_shipment.status <> 'delivered' THEN
      RAISE EXCEPTION 'SHIPMENT_TRANSITION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    v_status_to := 'completed';
    v_event_type := 'completed';
    v_notification_title := 'حمل تکمیل شد';
  ELSE
    IF v_shipment.status IN ('completed','cancelled') THEN
      RAISE EXCEPTION 'SHIPMENT_TRANSITION_CONFLICT' USING ERRCODE = 'P0001';
    END IF;
    IF v_shipment.status IN ('created','accepted') THEN
      IF NOT (
        (v_shipment.shipper_id = p_actor_user_id AND v_is_shipper)
        OR (v_shipment.driver_id = p_actor_user_id AND v_is_driver)
      ) THEN
        RAISE EXCEPTION 'SHIPMENT_PARTICIPANT_REQUIRED' USING ERRCODE = 'P0001';
      END IF;
    ELSE
      IF NOT v_is_admin THEN
        RAISE EXCEPTION 'OPERATIONS_MANAGE_REQUIRED' USING ERRCODE = 'P0001';
      END IF;
      IF p_reason IS NULL OR length(btrim(p_reason)) < 8 THEN
        RAISE EXCEPTION 'CANCELLATION_REASON_REQUIRED' USING ERRCODE = 'P0001';
      END IF;
    END IF;
    v_status_to := 'cancelled';
    v_event_type := 'cancelled';
    v_notification_title := 'حمل لغو شد';
    v_notification_body := nullif(btrim(p_reason),'');
  END IF;

  UPDATE public.shipments AS shipment SET
    status = v_status_to,
    pickup_confirmed = CASE WHEN v_status_to = 'picked_up' THEN true ELSE shipment.pickup_confirmed END,
    pickup_time = CASE WHEN v_status_to = 'picked_up' THEN now() ELSE shipment.pickup_time END,
    delivery_confirmed = CASE WHEN v_status_to = 'delivered' THEN true ELSE shipment.delivery_confirmed END,
    delivery_time = CASE WHEN v_status_to = 'delivered' THEN now() ELSE shipment.delivery_time END,
    completion_time = CASE WHEN v_status_to = 'completed' THEN now() ELSE shipment.completion_time END,
    cancellation_reason = CASE WHEN v_status_to = 'cancelled' THEN nullif(btrim(p_reason),'') ELSE shipment.cancellation_reason END
  WHERE shipment.id = p_shipment_id;

  SELECT cargo.* INTO v_cargo
  FROM public.cargo AS cargo
  WHERE cargo.id = v_shipment.cargo_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'CARGO_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;

  IF v_status_to IN ('picked_up','in_transit') THEN
    UPDATE public.cargo SET status = 'in_transit' WHERE id = v_cargo.id;
  ELSIF v_status_to = 'delivered' THEN
    UPDATE public.cargo SET status = 'delivered' WHERE id = v_cargo.id;
  ELSIF v_status_to = 'completed' THEN
    UPDATE public.cargo SET status = 'completed' WHERE id = v_cargo.id;
  ELSIF v_status_to = 'cancelled' THEN
    UPDATE public.cargo SET status = 'cancelled' WHERE id = v_cargo.id;
  END IF;

  INSERT INTO public.shipment_events (
    shipment_id, event_type, status_from, status_to, note, created_by
  ) VALUES (
    p_shipment_id, v_event_type, v_shipment.status, v_status_to,
    nullif(btrim(p_reason),''), p_actor_user_id
  );

  IF p_action = 'cancel' AND v_shipment.status NOT IN ('created','accepted') THEN
    INSERT INTO private.admin_audit_events (
      actor_user_id, action, target_type, target_id, idempotency_key, metadata
    ) VALUES (
      p_actor_user_id, 'shipment.cancelled_after_pickup', 'shipment', p_shipment_id,
      'shipment-transition:' || p_idempotency_key,
      jsonb_build_object(
        'status_from', v_shipment.status,
        'status_to', v_status_to,
        'reason', btrim(p_reason)
      )
    );
  END IF;

  IF p_action = 'cancel' AND v_shipment.status NOT IN ('created','accepted') THEN
    INSERT INTO public.notifications (user_id, type, title, body, related_id)
    VALUES
      (v_shipment.shipper_id, 'shipment_status_update', v_notification_title, v_notification_body, p_shipment_id),
      (v_shipment.driver_id, 'shipment_status_update', v_notification_title, v_notification_body, p_shipment_id);
  ELSE
    INSERT INTO public.notifications (user_id, type, title, body, related_id)
    VALUES (
      CASE WHEN p_actor_user_id = v_shipment.shipper_id THEN v_shipment.driver_id ELSE v_shipment.shipper_id END,
      v_notification_type, v_notification_title, nullif(btrim(p_reason),''), p_shipment_id
    );
  END IF;

  UPDATE private.operation_idempotency SET
    state = 'completed',
    result_entity_type = 'shipment',
    result_entity_id = p_shipment_id,
    completed_at = now()
  WHERE id = v_existing.id;

  RETURN jsonb_build_object(
    'ok', true, 'duplicate', false,
    'action', p_action,
    'entity_type', 'shipment',
    'entity_id', p_shipment_id,
    'status', v_status_to
  );
END;
$$;

REVOKE ALL ON FUNCTION public.execute_shipment_transition(uuid,uuid,text,text,text,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.execute_shipment_transition(uuid,uuid,text,text,text,text)
  TO service_role;

-- The legacy SECURITY DEFINER helpers accepted arbitrary recipients/actors and bypassed
-- the table grants below. They have no remaining application call-sites and are replaced
-- by execute_shipment_transition, so remove every execution grant.
-- These legacy helper RPCs exist in the main migration lineage but are absent
-- from the current Production snapshot. Revoke only when the exact signature exists.
DO $legacy_shipment_helper_acl$
BEGIN
  IF to_regprocedure('public.create_notification(uuid,text,text,text,uuid)') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.create_notification(uuid,text,text,text,uuid) FROM PUBLIC, anon, authenticated, service_role';
  END IF;
  IF to_regprocedure('public.create_shipment_event(uuid,text,text,text,text,uuid)') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.create_shipment_event(uuid,text,text,text,text,uuid) FROM PUBLIC, anon, authenticated, service_role';
  END IF;
END;
$legacy_shipment_helper_acl$;

-- The client may read shipment state and history, but all lifecycle writes must use
-- the authenticated Edge Function + service-role RPC transaction above.
REVOKE ALL ON public.shipments FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.shipments TO authenticated;
GRANT ALL ON public.shipments TO service_role;

REVOKE ALL ON public.shipment_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.shipment_events TO authenticated;
GRANT ALL ON public.shipment_events TO service_role;

-- Notifications are read through RLS; insertion is server-only. Existing read-state
-- changes should use the dedicated mark_notification_read RPC.
REVOKE ALL ON public.notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
