-- Production profile compatibility: the live profiles table lacks role.
-- Keep it nullable; never infer or bulk-assign roles to legacy profiles.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role text;

DO $profile_role_compat$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND conname = 'profiles_role_compat_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_role_compat_check
      CHECK (role IS NULL OR role IN ('driver', 'shipper', 'admin'));
  END IF;
END;
$profile_role_compat$;

-- LOGIRAN analytics and domain-event foundation.
-- Source-controlled only. Do not apply to Supabase Production until separately reviewed.
-- All writes originate from trusted server-side code after authentication and validation.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA private REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA private REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

-- Prevent users from promoting their own legacy profile role through the existing
-- profiles_update_own_or_admin policy. Trusted server-side provisioning can still
-- change roles; an admin can change another user's role under the existing policy.
CREATE OR REPLACE FUNCTION private.prevent_self_role_escalation()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF auth.uid() = OLD.id AND NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'A user cannot change their own account role' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS profiles_prevent_self_role_escalation ON public.profiles;
CREATE TRIGGER profiles_prevent_self_role_escalation
  BEFORE UPDATE OF role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.prevent_self_role_escalation();

-- Recursively reject common sensitive keys from event metadata.
CREATE OR REPLACE FUNCTION private.jsonb_contains_forbidden_analytics_key(p_value jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = ''
AS $$
  SELECT CASE jsonb_typeof(p_value)
    WHEN 'object' THEN EXISTS (
      SELECT 1 FROM jsonb_each(p_value) AS item(key, value)
      WHERE lower(item.key) = ANY (ARRAY[
        'national_id', 'nationalid', 'phone', 'phone_number', 'email',
        'address', 'full_name', 'first_name', 'last_name',
        'identity_document_path', 'face_photo_path', 'document_path',
        'password', 'access_token', 'refresh_token', 'token', 'secret',
        'ip_address', 'latitude', 'longitude', 'coordinates', 'gps',
        'raw_query', 'search_text', 'message', 'description'
      ]::text[])
      OR private.jsonb_contains_forbidden_analytics_key(item.value)
    )
    WHEN 'array' THEN EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_value) AS item(value)
      WHERE private.jsonb_contains_forbidden_analytics_key(item.value)
    )
    ELSE false
  END;
$$;

CREATE TABLE IF NOT EXISTS private.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name text NOT NULL CHECK (event_name IN (
    'account.registered','app.opened','app.session_started','app.session_ended',
    'identity.submitted','identity.reviewed',
    'cargo.created','cargo.updated','cargo.cancelled','cargo.deleted',
    'cargo.offer_created','cargo.offer_accepted','shipment.created','shipment.status_changed',
    'driver.search_executed','subscription.purchased',
    'support.ticket_created','support.contact_logged','support.report_created','support.feedback_created',
    'admin.case_assigned','admin.case_resolved','admin.permission_changed',
    'system.api_request','system.api_error','system.app_crash'
  )),
  event_version smallint NOT NULL DEFAULT 1 CHECK (event_version > 0),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_role text NOT NULL CHECK (actor_role IN ('driver','shipper','admin','system')),
  session_id uuid,
  entity_type text,
  entity_id uuid,
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE CHECK (length(idempotency_key) BETWEEN 1 AND 160),
  source text NOT NULL CHECK (source IN ('web','android','ios','admin_panel','edge_function','payment_provider','system')),
  occurred_at timestamptz NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  schema_version smallint NOT NULL DEFAULT 1 CHECK (schema_version > 0),
  user_initiated boolean NOT NULL DEFAULT false,
  interaction_type text CHECK (interaction_type IN ('search','refresh')),
  result_count integer CHECK (result_count IS NULL OR result_count >= 0),
  province_id integer,
  province_name text,
  county_id integer,
  county_name text,
  city_key text,
  city_name text,
  geo_intent text CHECK (geo_intent IN ('origin','destination','search_area')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(metadata) = 'object')
    CHECK (octet_length(metadata::text) <= 8192)
    CHECK (NOT private.jsonb_contains_forbidden_analytics_key(metadata)),
  CONSTRAINT analytics_search_is_explicit CHECK (
    event_name <> 'driver.search_executed'
    OR (actor_role = 'driver' AND actor_user_id IS NOT NULL AND user_initiated = true
      AND interaction_type IS NOT NULL AND interaction_type IN ('search','refresh') AND result_count IS NOT NULL)
  ),
  CONSTRAINT analytics_geo_snapshot_consistency CHECK (
    (city_key IS NULL AND city_name IS NULL AND province_id IS NULL
      AND province_name IS NULL AND county_id IS NULL AND county_name IS NULL)
    OR (city_key IS NOT NULL AND city_name IS NOT NULL
      AND province_id IS NOT NULL AND province_name IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS analytics_events_name_time_idx ON private.analytics_events (event_name, occurred_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_actor_time_idx ON private.analytics_events (actor_user_id, occurred_at DESC) WHERE actor_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS analytics_events_entity_time_idx ON private.analytics_events (entity_type, entity_id, occurred_at DESC) WHERE entity_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS analytics_events_geo_time_idx ON private.analytics_events (province_id, city_key, occurred_at DESC) WHERE city_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS analytics_events_correlation_idx ON private.analytics_events (correlation_id);

CREATE OR REPLACE FUNCTION private.reject_append_only_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'This history table is append-only' USING ERRCODE = '55000';
END;
$$;
CREATE TRIGGER analytics_events_append_only
  BEFORE UPDATE OR DELETE ON private.analytics_events
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();

CREATE TABLE IF NOT EXISTS private.operation_idempotency (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation_name text NOT NULL CHECK (length(operation_name) BETWEEN 1 AND 100),
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 1 AND 160),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  request_sha256 char(64) NOT NULL CHECK (request_sha256 ~ '^[0-9a-f]{64}$'),
  state text NOT NULL DEFAULT 'processing' CHECK (state IN ('processing','completed')),
  result_entity_type text,
  result_entity_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (operation_name, idempotency_key),
  CHECK ((state = 'processing' AND completed_at IS NULL)
      OR (state = 'completed' AND completed_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS operation_idempotency_actor_idx
  ON private.operation_idempotency (actor_user_id, created_at DESC) WHERE actor_user_id IS NOT NULL;

-- Canonical city catalogue; city_key is maintained by the trusted location adapter.
-- No coordinates or live location fields exist in this model.
CREATE TABLE IF NOT EXISTS private.geo_places (
  city_key text PRIMARY KEY CHECK (length(city_key) BETWEEN 1 AND 120),
  province_id integer NOT NULL,
  province_name text NOT NULL,
  county_id integer NOT NULL,
  county_name text NOT NULL,
  city_name text NOT NULL,
  normalized_city_name text NOT NULL,
  source_catalog_version text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (province_id, county_id, normalized_city_name)
);
CREATE INDEX IF NOT EXISTS geo_places_province_idx
  ON private.geo_places (province_id, county_id, city_name) WHERE is_active = true;

-- Versioned route snapshots deliberately survive hard deletion of the cargo row.
CREATE TABLE IF NOT EXISTS private.cargo_route_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cargo_id uuid NOT NULL,
  route_version integer NOT NULL CHECK (route_version > 0),
  origin_city_key text NOT NULL REFERENCES private.geo_places(city_key),
  origin_province_id integer NOT NULL,
  origin_province_name text NOT NULL,
  origin_county_id integer NOT NULL,
  origin_county_name text NOT NULL,
  origin_city_name text NOT NULL,
  destination_city_key text NOT NULL REFERENCES private.geo_places(city_key),
  destination_province_id integer NOT NULL,
  destination_province_name text NOT NULL,
  destination_county_id integer NOT NULL,
  destination_county_name text NOT NULL,
  destination_city_name text NOT NULL,
  captured_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cargo_id, route_version)
);
CREATE INDEX IF NOT EXISTS cargo_route_origin_idx
  ON private.cargo_route_snapshots (origin_province_id, origin_city_key, captured_at DESC);
CREATE INDEX IF NOT EXISTS cargo_route_destination_idx
  ON private.cargo_route_snapshots (destination_province_id, destination_city_key, captured_at DESC);
CREATE INDEX IF NOT EXISTS cargo_route_pair_idx
  ON private.cargo_route_snapshots (origin_city_key, destination_city_key, captured_at DESC);
CREATE TRIGGER cargo_route_snapshots_append_only
  BEFORE UPDATE OR DELETE ON private.cargo_route_snapshots
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();

-- A row means payment-provider success has already been verified.
-- Failed payments and refunds are intentionally not represented.
CREATE TABLE IF NOT EXISTS private.subscription_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_role text NOT NULL CHECK (buyer_role IN ('driver','shipper')),
  subscription_months smallint NOT NULL CHECK (subscription_months IN (1,2,3)),
  amount_toman numeric(14,0) NOT NULL CHECK (amount_toman > 0),
  payment_provider text NOT NULL CHECK (length(payment_provider) BETWEEN 1 AND 80),
  provider_reference text NOT NULL CHECK (length(provider_reference) BETWEEN 1 AND 180),
  idempotency_key text NOT NULL UNIQUE CHECK (length(idempotency_key) BETWEEN 1 AND 160),
  purchased_at timestamptz NOT NULL,
  provider_confirmed_at timestamptz NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  UNIQUE (payment_provider, provider_reference)
);
CREATE INDEX IF NOT EXISTS subscription_purchases_time_idx ON private.subscription_purchases (purchased_at DESC);
CREATE INDEX IF NOT EXISTS subscription_purchases_plan_time_idx ON private.subscription_purchases (subscription_months, purchased_at DESC);
CREATE INDEX IF NOT EXISTS subscription_purchases_buyer_time_idx ON private.subscription_purchases (buyer_user_id, purchased_at DESC) WHERE buyer_user_id IS NOT NULL;
CREATE TRIGGER subscription_purchases_append_only
  BEFORE UPDATE OR DELETE ON private.subscription_purchases
  FOR EACH ROW EXECUTE FUNCTION private.reject_append_only_mutation();

-- Enforce one shipment per cargo for its entire lifetime, even after cancellation.
-- Abort if legacy duplicates exist; never silently merge or delete historical rows.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.shipments GROUP BY cargo_id HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'Cannot enforce one-shipment-per-cargo: duplicate cargo_id values exist in public.shipments. Reconcile them before applying this migration.';
  END IF;
END;
$$;
DO $shipment_index_guard$
DECLARE
  v_has_single_column_unique boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM pg_index AS idx
    JOIN pg_attribute AS attr
      ON attr.attrelid = idx.indrelid
     AND attr.attname = 'cargo_id'
     AND attr.attnum = ANY (idx.indkey::smallint[])
    WHERE idx.indrelid = 'public.shipments'::regclass
      AND idx.indisunique
      AND idx.indpred IS NULL
      AND idx.indnkeyatts = 1
  ) INTO v_has_single_column_unique;

  IF NOT v_has_single_column_unique THEN
    CREATE UNIQUE INDEX IF NOT EXISTS shipments_one_per_cargo_uidx
      ON public.shipments (cargo_id);
  END IF;
END;
$shipment_index_guard$;

ALTER TABLE private.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.operation_idempotency ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.geo_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.cargo_route_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.subscription_purchases ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.prevent_self_role_escalation() TO service_role;
GRANT EXECUTE ON FUNCTION private.jsonb_contains_forbidden_analytics_key(jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION private.reject_append_only_mutation() TO service_role;
GRANT SELECT, INSERT ON private.analytics_events TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.operation_idempotency TO service_role;
GRANT SELECT, INSERT, UPDATE ON private.geo_places TO service_role;
GRANT SELECT, INSERT ON private.cargo_route_snapshots TO service_role;
GRANT SELECT, INSERT ON private.subscription_purchases TO service_role;
