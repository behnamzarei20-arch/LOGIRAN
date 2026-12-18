-- Read-only, paginated admin directory for driver and shipper accounts.
-- This RPC exposes only basic profile fields and role-membership status.
-- It deliberately excludes phone numbers, national IDs, documents and financial data.

BEGIN;

CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_search text DEFAULT NULL,
  p_role text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_limit integer DEFAULT 25,
  p_offset integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_search text := NULLIF(btrim(p_search), '');
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 25), 1), 100);
  v_offset integer := GREATEST(COALESCE(p_offset, 0), 0);
  v_total bigint;
  v_items jsonb;
BEGIN
  IF NOT public.has_active_role('admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED' USING ERRCODE = '42501';
  END IF;

  IF p_role IS NOT NULL AND p_role NOT IN ('driver', 'shipper') THEN
    RAISE EXCEPTION 'INVALID_USER_ROLE_FILTER' USING ERRCODE = '22023';
  END IF;

  IF p_status IS NOT NULL AND p_status NOT IN ('active', 'suspended', 'pending') THEN
    RAISE EXCEPTION 'INVALID_PROFILE_STATUS_FILTER' USING ERRCODE = '22023';
  END IF;

  SELECT count(*)
  INTO v_total
  FROM public.profiles p
  WHERE (p_status IS NULL OR p.status = p_status)
    AND (
      v_search IS NULL
      OR p.full_name ILIKE '%' || v_search || '%'
      OR COALESCE(p.city, '') ILIKE '%' || v_search || '%'
    )
    AND (
      p_role IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.user_role_memberships m
        WHERE m.user_id = p.id AND m.role = p_role
      )
    );

  SELECT COALESCE(jsonb_agg(to_jsonb(page_row) ORDER BY page_row.created_at DESC, page_row.id DESC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      p.id,
      p.full_name,
      p.city,
      p.status,
      p.created_at,
      COALESCE((
        SELECT jsonb_agg(
          jsonb_build_object('role', m.role, 'status', m.status)
          ORDER BY m.role
        )
        FROM public.user_role_memberships m
        WHERE m.user_id = p.id
          AND m.role IN ('driver', 'shipper')
      ), '[]'::jsonb) AS memberships
    FROM public.profiles p
    WHERE (p_status IS NULL OR p.status = p_status)
      AND (
        v_search IS NULL
        OR p.full_name ILIKE '%' || v_search || '%'
        OR COALESCE(p.city, '') ILIKE '%' || v_search || '%'
      )
      AND (
        p_role IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.user_role_memberships m
          WHERE m.user_id = p.id AND m.role = p_role
        )
      )
    ORDER BY p.created_at DESC, p.id DESC
    LIMIT v_limit OFFSET v_offset
  ) AS page_row;

  RETURN jsonb_build_object('items', v_items, 'total_count', v_total);
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_users(text, text, text, integer, integer)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users(text, text, text, integer, integer)
  TO authenticated;

COMMIT;
