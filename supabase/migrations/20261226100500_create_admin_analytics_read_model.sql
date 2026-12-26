-- LOGIRAN admin analytics read model.
-- Source-controlled only. This migration is NOT applied to Supabase Production.
-- The service layer must verify the caller's Supabase JWT, then pass that verified
-- user id to this service_role-only function. Never expose service_role to a client.

CREATE OR REPLACE FUNCTION private.reporting_actor_has_permission(
  p_user_id uuid,
  p_permission text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT p_user_id IS NOT NULL AND (
    EXISTS (
      SELECT 1
      FROM private.root_authorities AS root
      WHERE root.user_id = p_user_id AND root.is_active = true
    )
    OR EXISTS (
      SELECT 1
      FROM private.admin_memberships AS membership
      WHERE membership.user_id = p_user_id
        AND membership.is_active = true
        AND CASE p_permission
          WHEN 'analytics.identity.read' THEN membership.staff_role = 'identity'
          WHEN 'analytics.support.read' THEN membership.staff_role = 'support'
          WHEN 'analytics.finance.read' THEN membership.staff_role = 'finance'
          WHEN 'analytics.operations.read' THEN membership.staff_role = 'operations'
          WHEN 'analytics.technical.read' THEN membership.staff_role = 'technical'
          ELSE false
        END
    )
  );
$function$;

CREATE OR REPLACE FUNCTION private.get_admin_analytics_report(
  p_actor_user_id uuid,
  p_from timestamptz DEFAULT NULL,
  p_to timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_operations boolean;
  v_identity boolean;
  v_finance boolean;
  v_support boolean;
  v_technical boolean;
  v_result jsonb := jsonb_build_object(
    'schema_version', 1,
    'from', p_from,
    'to', p_to
  );
  v_timeline jsonb;
  v_identity_timeline jsonb;
  v_search_summary jsonb;
  v_search_timeline jsonb;
  v_search_places jsonb;
  v_origins jsonb;
  v_destinations jsonb;
  v_routes jsonb;
  v_purchases jsonb;
  v_popular_plans jsonb;
  v_purchase_timeline jsonb;
  v_account_timeline jsonb;
BEGIN
  IF p_actor_user_id IS NULL THEN
    RAISE EXCEPTION 'A verified reporting actor is required' USING ERRCODE = '42501';
  END IF;
  IF p_from IS NOT NULL AND p_to IS NOT NULL AND p_from >= p_to THEN
    RAISE EXCEPTION 'The report start must be earlier than its end' USING ERRCODE = '22023';
  END IF;

  v_operations := private.reporting_actor_has_permission(p_actor_user_id, 'analytics.operations.read');
  v_identity := private.reporting_actor_has_permission(p_actor_user_id, 'analytics.identity.read');
  v_finance := private.reporting_actor_has_permission(p_actor_user_id, 'analytics.finance.read');
  v_support := private.reporting_actor_has_permission(p_actor_user_id, 'analytics.support.read');
  v_technical := private.reporting_actor_has_permission(p_actor_user_id, 'analytics.technical.read');

  IF NOT (v_operations OR v_identity OR v_finance OR v_support OR v_technical) THEN
    RAISE EXCEPTION 'The reporting actor has no analytics permission' USING ERRCODE = '42501';
  END IF;

  IF v_operations THEN
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('day', q.day_key, 'event', q.event_name, 'count', q.event_count)
        ORDER BY q.day_key, q.event_name
      ),
      '[]'::jsonb
    )
    INTO v_timeline
    FROM (
      SELECT date_trunc('day', event.occurred_at)::date AS day_key,
             event.event_name,
             count(*)::bigint AS event_count
      FROM private.analytics_events AS event
      WHERE event.event_name IN (
        'cargo.created','cargo.updated','cargo.cancelled','cargo.deleted',
        'cargo.offer_created','cargo.offer_accepted','shipment.created','shipment.status_changed'
      )
        AND (p_from IS NULL OR event.occurred_at >= p_from)
        AND (p_to IS NULL OR event.occurred_at < p_to)
      GROUP BY 1, 2
    ) AS q;

    SELECT jsonb_build_object(
      'executions', count(*)::bigint,
      'unique_drivers', count(DISTINCT event.actor_user_id)::bigint,
      'zero_result_executions', count(*) FILTER (WHERE event.result_count = 0)::bigint,
      'repeat_executions', (count(*) - count(DISTINCT event.actor_user_id))::bigint,
      'results_total', COALESCE(sum(event.result_count), 0)::bigint
    )
    INTO v_search_summary
    FROM private.analytics_events AS event
    WHERE event.event_name = 'driver.search_executed'
      AND event.user_initiated = true
      AND (p_from IS NULL OR event.occurred_at >= p_from)
      AND (p_to IS NULL OR event.occurred_at < p_to);

    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'day', q.day_key,
          'executions', q.execution_count,
          'unique_drivers', q.driver_count,
          'zero_result_executions', q.zero_result_count
        )
        ORDER BY q.day_key
      ),
      '[]'::jsonb
    )
    INTO v_search_timeline
    FROM (
      SELECT date_trunc('day', event.occurred_at)::date AS day_key,
             count(*)::bigint AS execution_count,
             count(DISTINCT event.actor_user_id)::bigint AS driver_count,
             count(*) FILTER (WHERE event.result_count = 0)::bigint AS zero_result_count
      FROM private.analytics_events AS event
      WHERE event.event_name = 'driver.search_executed'
        AND event.user_initiated = true
        AND (p_from IS NULL OR event.occurred_at >= p_from)
        AND (p_to IS NULL OR event.occurred_at < p_to)
      GROUP BY 1
    ) AS q;

    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'city_key', q.city_key,
          'city', q.city_name,
          'province', q.province_name,
          'searches', q.search_count,
          'unique_drivers', q.driver_count,
          'zero_result_searches', q.zero_result_count
        )
        ORDER BY q.search_count DESC, q.province_name, q.city_name
      ),
      '[]'::jsonb
    )
    INTO v_search_places
    FROM (
      SELECT event.city_key, event.city_name, event.province_name,
             count(*)::bigint AS search_count,
             count(DISTINCT event.actor_user_id)::bigint AS driver_count,
             count(*) FILTER (WHERE event.result_count = 0)::bigint AS zero_result_count
      FROM private.analytics_events AS event
      WHERE event.event_name = 'driver.search_executed'
        AND event.user_initiated = true
        AND event.city_key IS NOT NULL
        AND (p_from IS NULL OR event.occurred_at >= p_from)
        AND (p_to IS NULL OR event.occurred_at < p_to)
      GROUP BY event.city_key, event.city_name, event.province_name
    ) AS q;

    WITH latest_routes AS (
      SELECT DISTINCT ON (snapshot.cargo_id)
        snapshot.*
      FROM private.cargo_route_snapshots AS snapshot
      ORDER BY snapshot.cargo_id, snapshot.route_version DESC
    )
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('city_key', q.city_key, 'city', q.city_name,
          'province', q.province_name, 'cargo_count', q.cargo_count)
        ORDER BY q.cargo_count DESC, q.province_name, q.city_name
      ),
      '[]'::jsonb
    )
    INTO v_origins
    FROM (
      SELECT route.origin_city_key AS city_key,
             route.origin_city_name AS city_name,
             route.origin_province_name AS province_name,
             count(*)::bigint AS cargo_count
      FROM latest_routes AS route
      WHERE (p_from IS NULL OR route.captured_at >= p_from)
        AND (p_to IS NULL OR route.captured_at < p_to)
      GROUP BY route.origin_city_key, route.origin_city_name, route.origin_province_name
    ) AS q;

    WITH latest_routes AS (
      SELECT DISTINCT ON (snapshot.cargo_id)
        snapshot.*
      FROM private.cargo_route_snapshots AS snapshot
      ORDER BY snapshot.cargo_id, snapshot.route_version DESC
    )
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('city_key', q.city_key, 'city', q.city_name,
          'province', q.province_name, 'cargo_count', q.cargo_count)
        ORDER BY q.cargo_count DESC, q.province_name, q.city_name
      ),
      '[]'::jsonb
    )
    INTO v_destinations
    FROM (
      SELECT route.destination_city_key AS city_key,
             route.destination_city_name AS city_name,
             route.destination_province_name AS province_name,
             count(*)::bigint AS cargo_count
      FROM latest_routes AS route
      WHERE (p_from IS NULL OR route.captured_at >= p_from)
        AND (p_to IS NULL OR route.captured_at < p_to)
      GROUP BY route.destination_city_key, route.destination_city_name, route.destination_province_name
    ) AS q;

    WITH latest_routes AS (
      SELECT DISTINCT ON (snapshot.cargo_id)
        snapshot.*
      FROM private.cargo_route_snapshots AS snapshot
      ORDER BY snapshot.cargo_id, snapshot.route_version DESC
    )
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'origin_city_key', q.origin_city_key,
          'origin_city', q.origin_city,
          'origin_province', q.origin_province,
          'destination_city_key', q.destination_city_key,
          'destination_city', q.destination_city,
          'destination_province', q.destination_province,
          'cargo_count', q.cargo_count
        )
        ORDER BY q.cargo_count DESC, q.origin_city, q.destination_city
      ),
      '[]'::jsonb
    )
    INTO v_routes
    FROM (
      SELECT route.origin_city_key, route.origin_city_name AS origin_city,
             route.origin_province_name AS origin_province,
             route.destination_city_key, route.destination_city_name AS destination_city,
             route.destination_province_name AS destination_province,
             count(*)::bigint AS cargo_count
      FROM latest_routes AS route
      WHERE (p_from IS NULL OR route.captured_at >= p_from)
        AND (p_to IS NULL OR route.captured_at < p_to)
      GROUP BY route.origin_city_key, route.origin_city_name, route.origin_province_name,
               route.destination_city_key, route.destination_city_name, route.destination_province_name
    ) AS q;

    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'day', q.day_key,
          'event', q.event_name,
          'event_count', q.event_count,
          'unique_actors', q.unique_actors
        )
        ORDER BY q.day_key, q.event_name
      ),
      '[]'::jsonb
    )
    INTO v_account_timeline
    FROM (
      SELECT date_trunc('day', event.occurred_at)::date AS day_key,
             event.event_name,
             count(*)::bigint AS event_count,
             count(DISTINCT event.actor_user_id)::bigint AS unique_actors
      FROM private.analytics_events AS event
      WHERE event.event_name IN (
        'account.registered','app.opened','app.session_started','app.session_ended'
      )
        AND (p_from IS NULL OR event.occurred_at >= p_from)
        AND (p_to IS NULL OR event.occurred_at < p_to)
      GROUP BY 1, 2
    ) AS q;

    v_result := v_result || jsonb_build_object(
      'operations',
      jsonb_build_object(
        'account_activity_timeline', v_account_timeline,
        'cargo_shipment_timeline', v_timeline,
        'driver_search_summary', v_search_summary,
        'driver_search_timeline', v_search_timeline,
        'driver_search_places', v_search_places,
        'cargo_origins', v_origins,
        'cargo_destinations', v_destinations,
        'popular_routes', v_routes
      )
    );
  END IF;

  IF v_identity THEN
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('day', q.day_key, 'event', q.event_name, 'count', q.event_count)
        ORDER BY q.day_key, q.event_name
      ),
      '[]'::jsonb
    )
    INTO v_identity_timeline
    FROM (
      SELECT date_trunc('day', event.occurred_at)::date AS day_key,
             event.event_name,
             count(*)::bigint AS event_count
      FROM private.analytics_events AS event
      WHERE event.event_name IN ('identity.submitted','identity.reviewed')
        AND (p_from IS NULL OR event.occurred_at >= p_from)
        AND (p_to IS NULL OR event.occurred_at < p_to)
      GROUP BY 1, 2
    ) AS q;

    v_result := v_result || jsonb_build_object(
      'identity',
      jsonb_build_object('submission_review_timeline', v_identity_timeline)
    );
  END IF;

  IF v_finance THEN
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'subscription_months', q.subscription_months,
          'buyer_role', q.buyer_role,
          'purchase_count', q.purchase_count,
          'revenue_toman', q.revenue_toman
        )
        ORDER BY q.subscription_months, q.buyer_role
      ),
      '[]'::jsonb
    )
    INTO v_purchases
    FROM (
      SELECT purchase.subscription_months, purchase.buyer_role,
             count(*)::bigint AS purchase_count,
             sum(purchase.amount_toman)::numeric(18,0) AS revenue_toman
      FROM private.subscription_purchases AS purchase
      WHERE (p_from IS NULL OR purchase.purchased_at >= p_from)
        AND (p_to IS NULL OR purchase.purchased_at < p_to)
      GROUP BY purchase.subscription_months, purchase.buyer_role
    ) AS q;

    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'subscription_months', q.subscription_months,
          'purchase_count', q.purchase_count
        )
        ORDER BY q.purchase_count DESC, q.subscription_months
      ),
      '[]'::jsonb
    )
    INTO v_popular_plans
    FROM (
      SELECT purchase.subscription_months, count(*)::bigint AS purchase_count
      FROM private.subscription_purchases AS purchase
      WHERE (p_from IS NULL OR purchase.purchased_at >= p_from)
        AND (p_to IS NULL OR purchase.purchased_at < p_to)
      GROUP BY purchase.subscription_months
    ) AS q;

    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('day', q.day_key, 'purchase_count', q.purchase_count,
          'revenue_toman', q.revenue_toman)
        ORDER BY q.day_key
      ),
      '[]'::jsonb
    )
    INTO v_purchase_timeline
    FROM (
      SELECT date_trunc('day', purchase.purchased_at)::date AS day_key,
             count(*)::bigint AS purchase_count,
             sum(purchase.amount_toman)::numeric(18,0) AS revenue_toman
      FROM private.subscription_purchases AS purchase
      WHERE (p_from IS NULL OR purchase.purchased_at >= p_from)
        AND (p_to IS NULL OR purchase.purchased_at < p_to)
      GROUP BY 1
    ) AS q;

    v_result := v_result || jsonb_build_object(
      'finance',
      jsonb_build_object(
        'successful_subscription_purchases', v_purchases,
        'popular_subscription_durations', v_popular_plans,
        'subscription_purchase_timeline', v_purchase_timeline
      )
    );
  END IF;

  IF v_support THEN
    v_result := v_result || jsonb_build_object('support', jsonb_build_object('available', false));
  END IF;

  IF v_technical THEN
    -- Provider telemetry is intentionally not inferred from app events.
    v_result := v_result || jsonb_build_object('technical', jsonb_build_object('available', false));
  END IF;

  RETURN v_result;
END;
$function$;

REVOKE ALL ON FUNCTION private.reporting_actor_has_permission(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.get_admin_analytics_report(uuid, timestamptz, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.reporting_actor_has_permission(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION private.get_admin_analytics_report(uuid, timestamptz, timestamptz) TO service_role;


-- PostgREST-facing wrapper: executable only by service_role. The Edge Function
-- authenticates the user first, then passes that verified id to the private
-- read-model. No authenticated browser role can execute this wrapper.
CREATE OR REPLACE FUNCTION public.get_admin_analytics_report(
  p_actor_user_id uuid,
  p_from timestamptz DEFAULT NULL,
  p_to timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $wrapper$
  SELECT private.get_admin_analytics_report(p_actor_user_id, p_from, p_to);
$wrapper$;

REVOKE ALL ON FUNCTION public.get_admin_analytics_report(uuid, timestamptz, timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_analytics_report(uuid, timestamptz, timestamptz)
  TO service_role;
