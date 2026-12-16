-- LOGIRAN — Stage 1 schema hardening (DRAFT)
-- Depends on the existing baseline migration:
-- 20260907222648_create_brah_core_schema.sql
-- This file is intentionally additive. It does NOT create a second copy of the
-- 13 baseline tables. Apply only after baseline review and explicit approval.
-- Target project for later review: xbqqbybxipmbfifluixy
-- NOT EXECUTED.

begin;

-- Fail early rather than silently accepting a partial/incompatible baseline.
do $$
declare
  v_missing text[];
begin
  select array_agg(x.table_name)
    into v_missing
  from (values
    ('profiles'), ('driver_profiles'), ('shipper_profiles'), ('vehicles'),
    ('cargo'), ('offers'), ('shipments'), ('shipment_events'), ('ratings'),
    ('notifications'), ('wallet_transactions'), ('return_cargo_suggestions'),
    ('commission_settings')
  ) as x(table_name)
  where to_regclass('public.' || x.table_name) is null;

  if v_missing is not null then
    raise exception 'LOGIRAN baseline tables missing: %', array_to_string(v_missing, ', ');
  end if;
end $$;

-- 1) Cargo distance: one canonical road-distance value shared by shipper/driver apps.
alter table public.cargo
  add column if not exists road_distance_km numeric(8,2),
  add column if not exists distance_source text,
  add column if not exists distance_calculated_at timestamptz;

alter table public.cargo
  add constraint cargo_road_distance_nonnegative
    check (road_distance_km is null or road_distance_km >= 0),
  add constraint cargo_distance_source_nonblank
    check (distance_source is null or length(btrim(distance_source)) > 0);

comment on column public.cargo.road_distance_km is
  'Approximate road distance between canonical city centres; same value is shown to shipper and driver.';
comment on column public.cargo.distance_source is
  'Identifier/version of the routing source used to calculate road_distance_km.';
comment on column public.cargo.distance_calculated_at is
  'Timestamp when the road distance was calculated.';

-- 2) Optimistic concurrency versioning.
alter table public.cargo add column if not exists version bigint not null default 1;
alter table public.offers add column if not exists version bigint not null default 1;
alter table public.shipments add column if not exists version bigint not null default 1;

alter table public.cargo add constraint cargo_version_positive check (version >= 1);
alter table public.offers add constraint offers_version_positive check (version >= 1);
alter table public.shipments add constraint shipments_version_positive check (version >= 1);

create or replace function public.set_row_version_and_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  -- Ignore bookkeeping columns when detecting a real business-data change.
  -- The baseline *_updated_at trigger runs before this trigger; restore the
  -- old timestamp/version for no-op UPDATE statements.
  if (pg_catalog.to_jsonb(new) - 'version' - 'updated_at')
       is not distinct from
     (pg_catalog.to_jsonb(old) - 'version' - 'updated_at') then
    new.version := old.version;
    new.updated_at := old.updated_at;
  else
    new.version := old.version + 1;
    new.updated_at := pg_catalog.now();
  end if;
  return new;
end;
$;

drop trigger if exists cargo_version_updated_at on public.cargo;
create trigger cargo_version_updated_at
before update on public.cargo
for each row execute function public.set_row_version_and_updated_at();

drop trigger if exists offers_version_updated_at on public.offers;
create trigger offers_version_updated_at
before update on public.offers
for each row execute function public.set_row_version_and_updated_at();

drop trigger if exists shipments_version_updated_at on public.shipments;
create trigger shipments_version_updated_at
before update on public.shipments
for each row execute function public.set_row_version_and_updated_at();

-- 3) A cargo may have only one non-terminal shipment.
-- Existing shipments.status values are: created, accepted, picked_up,
-- in_transit, delivered, completed, cancelled. "rejected" is an OFFER status,
-- not a valid shipment status in the baseline schema.
-- delivered remains active until completion; cancelled/completed are terminal.
create unique index if not exists uq_shipments_one_active_per_cargo
  on public.shipments(cargo_id)
  where status not in ('cancelled', 'completed');

-- 4) Offline event contract. owner_user_id and actor_user_id are both derived
-- from auth.uid() by the server-side RPC; clients must never supply trusted IDs.
alter table public.shipment_events
  add column if not exists event_id uuid not null default gen_random_uuid(),
  add column if not exists owner_user_id uuid references auth.users(id) on delete set null,
  add column if not exists actor_user_id uuid references auth.users(id) on delete set null,
  add column if not exists client_sequence bigint,
  add column if not exists client_created_at timestamptz,
  add column if not exists server_received_at timestamptz not null default now(),
  add column if not exists expected_shipment_version bigint,
  add column if not exists payload jsonb not null default '{}'::jsonb;

-- Backfill old baseline events before enforcing new invariants.
update public.shipment_events
set owner_user_id = coalesce(owner_user_id, created_by),
    actor_user_id = coalesce(actor_user_id, created_by),
    server_received_at = coalesce(server_received_at, created_at, now())
where owner_user_id is null or actor_user_id is null;

-- Legacy/system events may have no created_by. Keep them attributable as
-- system-generated by allowing NULL only for pre-existing rows; new RPC events
-- must always populate both identities.
create unique index if not exists uq_shipment_events_event_id
  on public.shipment_events(event_id);

create index if not exists idx_shipment_events_shipment_sequence
  on public.shipment_events(shipment_id, owner_user_id, client_sequence)
  where client_sequence is not null;

create index if not exists idx_shipment_events_owner_received
  on public.shipment_events(owner_user_id, server_received_at desc);

alter table public.shipment_events
  add constraint shipment_events_client_sequence_positive
    check (client_sequence is null or client_sequence > 0),
  add constraint shipment_events_expected_version_positive
    check (expected_shipment_version is null or expected_shipment_version >= 1),
  add constraint shipment_events_payload_object
    check (jsonb_typeof(payload) = 'object');

-- Idempotency at the server boundary: duplicate event_id must be handled by
-- the RPC as DUPLICATE_IGNORED, not by client-side retry assumptions.
comment on column public.shipment_events.event_id is
  'Client-generated idempotency key; UNIQUE across all shipment events.';
comment on column public.shipment_events.owner_user_id is
  'Authenticated queue owner, set by server from auth.uid(); never trust client input.';
comment on column public.shipment_events.actor_user_id is
  'Authenticated actor who submitted the event, set by server from auth.uid().';
comment on column public.shipment_events.client_sequence is
  'Monotonic sequence within an owner/shipment offline queue; not globally unique.';
comment on column public.shipment_events.expected_shipment_version is
  'Optimistic concurrency version observed by client before creating the event.';

-- 5) Restrict direct client writes to sensitive ledgers/state transitions.
-- The corresponding authenticated RPCs must validate ownership, transition
-- rules, expected version, and write event + shipment atomically before app use.
-- Cargo creation/editing and offer creation are also routed through narrow RPCs
-- so clients cannot set workflow status, commission, or routing metadata.
drop policy if exists "cargo_insert_shipper" on public.cargo;
drop policy if exists "cargo_update_own_or_admin" on public.cargo;
drop policy if exists "cargo_delete_own_or_admin" on public.cargo;
drop policy if exists "offers_insert_driver" on public.offers;
revoke insert, update, delete on public.cargo from anon, authenticated;
revoke insert, update, delete on public.offers from anon, authenticated;
drop policy if exists "shipment_events_insert_participants" on public.shipment_events;
drop policy if exists "shipments_insert_shipper" on public.shipments;
drop policy if exists "shipments_update_participants_or_admin" on public.shipments;
drop policy if exists "offers_update_own_or_shipper_or_admin" on public.offers;
drop policy if exists "wallet_insert_own_or_admin" on public.wallet_transactions;
drop policy if exists "wallet_update_own_or_admin" on public.wallet_transactions;

revoke insert, update, delete on public.shipment_events from anon, authenticated;
revoke insert, update, delete on public.shipments from anon, authenticated;
revoke update, delete on public.offers from anon, authenticated;
revoke insert, update, delete on public.wallet_transactions from anon, authenticated;

-- Keep participant reads under the existing SELECT RLS policies.
-- No client-facing RPC is granted in this draft; those contracts are a required
-- companion implementation before enabling production workflows.

-- 6) Prevent users from changing privileged profile fields through table writes.
-- Self-service profile/vehicle registration may be re-enabled later with narrow
-- RPCs after server-side validation of ownership and submitted identifiers.
drop policy if exists "driver_profiles_insert_own" on public.driver_profiles;
drop policy if exists "shipper_profiles_insert_own" on public.shipper_profiles;
drop policy if exists "vehicles_insert_own" on public.vehicles;
revoke insert on public.driver_profiles from anon, authenticated;
revoke insert on public.shipper_profiles from anon, authenticated;
revoke insert on public.vehicles from anon, authenticated;
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_safe_columns" on public.profiles
for update to authenticated
using (id = (select auth.uid()) and role <> 'admin')
with check (id = (select auth.uid()) and role <> 'admin');

revoke update on public.profiles from anon, authenticated;
grant update (phone, full_name, avatar_url, city) on public.profiles to authenticated;

-- Profile creation is server-triggered; users must not self-assign role/status.
drop policy if exists "profiles_insert_self" on public.profiles;
revoke insert on public.profiles from anon, authenticated;

-- Verification fields and aggregate counters are server/admin controlled.
revoke update on public.driver_profiles from anon, authenticated;
grant update (national_id, license_number, license_expiry, license_image_url,
              is_online, current_location) on public.driver_profiles to authenticated;
revoke update on public.shipper_profiles from anon, authenticated;
grant update (company_name, national_id, company_registration_number)
  on public.shipper_profiles to authenticated;

-- Vehicle ownership/status remains protected; only descriptive owner-editable fields.
revoke update on public.vehicles from anon, authenticated;
grant update (plate_number, vehicle_type, capacity_kg, capacity_volume,
              length_m, width_m, height_m, insurance_number, insurance_expiry,
              registration_image_url) on public.vehicles to authenticated;

-- 6b) Make Data API table privileges explicit for every baseline table.
-- RLS alone is not a substitute for GRANT/REVOKE. Remove inherited/default
-- client privileges (including TRUNCATE, REFERENCES and TRIGGER), then grant
-- only the read and narrowly-scoped update/administrative operations required.
revoke all on table
  public.profiles,
  public.driver_profiles,
  public.shipper_profiles,
  public.vehicles,
  public.cargo,
  public.offers,
  public.shipments,
  public.shipment_events,
  public.ratings,
  public.notifications,
  public.wallet_transactions,
  public.return_cargo_suggestions,
  public.commission_settings
from anon, authenticated;

grant select on table
  public.profiles,
  public.driver_profiles,
  public.shipper_profiles,
  public.vehicles,
  public.cargo,
  public.offers,
  public.shipments,
  public.shipment_events,
  public.ratings,
  public.notifications,
  public.wallet_transactions,
  public.return_cargo_suggestions,
  public.commission_settings
to authenticated;

-- Re-enable only the user-editable profile fields already defined above.
grant update (phone, full_name, avatar_url, city)
  on public.profiles to authenticated;
grant update (national_id, license_number, license_expiry, license_image_url,
              is_online, current_location)
  on public.driver_profiles to authenticated;
grant update (company_name, national_id, company_registration_number)
  on public.shipper_profiles to authenticated;
grant update (plate_number, vehicle_type, capacity_kg, capacity_volume,
              length_m, width_m, height_m, insurance_number, insurance_expiry,
              registration_image_url)
  on public.vehicles to authenticated;

-- A user may only mark their own notification as read; notification content
-- and recipient are server-controlled. Existing UPDATE RLS policy still scopes
-- the row to its owner (or admin).
grant update (is_read) on public.notifications to authenticated;

-- Commission settings remain writable only through the existing admin-only
-- INSERT/UPDATE RLS policies. No client DELETE privilege is granted.
grant insert, update on public.commission_settings to authenticated;

-- 7) Harden helper functions used by policies. Explicit schema qualification
-- and fixed search_path prevent object-shadowing attacks.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin' and p.status = 'active'
  );
$$;

create or replace function public.get_current_role()
returns text
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select p.role from public.profiles p where p.id = (select auth.uid());
$$;

-- New-user role is always the safe default. User-editable raw_user_meta_data
-- must not be used to assign privileged roles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    'shipper',
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Remove broad default EXECUTE on SECURITY DEFINER helpers; policy helpers are
-- only called internally by policies/functions. Trigger functions are not API.
revoke all on function public.is_admin() from public, anon;
revoke all on function public.get_current_role() from public, anon;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_row_version_and_updated_at() from public, anon, authenticated;

-- The baseline SECURITY DEFINER helpers are not safe as public RPC endpoints:
-- create_shipment_event accepts caller-supplied actor/status fields and bypasses
-- RLS; create_notification can write arbitrary notification content/recipients.
-- Keep both unavailable until replaced by narrowly validated server workflows.
revoke all on function public.create_shipment_event(uuid, text, text, text, text, uuid)
  from public, anon, authenticated;
revoke all on function public.create_notification(uuid, text, text, text, uuid)
  from public, anon, authenticated;

-- Existing policies invoke is_admin/get_current_role as authenticated users.
grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_current_role() to authenticated;

commit;

-- REQUIRED BEFORE PRODUCTION:
-- A) Implement and grant narrow RPCs for offer acceptance and shipment events.
-- B) RPC event contract: event_id, shipment_id, event_type, expected_version,
--    client_sequence, client_created_at, payload. Derive actor_user_id and
--    owner_user_id from auth.uid(). Return APPLIED, DUPLICATE_IGNORED,
--    VERSION_CONFLICT, or INVALID_TRANSITION with current status/version.
-- C) Make offer acceptance one transaction: lock cargo, validate offer/driver/
--    vehicle, reject competing offers, create shipment, update cargo, and add
--    initial event. The partial unique index is the final concurrency guard.
-- D) Implement validated RPCs for cargo create/edit, offer create, profile
--    onboarding, and vehicle registration before restoring those app workflows;
--    direct client INSERT/UPDATE/DELETE was intentionally revoked in this draft.
-- E) Implement rating creation and return-suggestion lifecycle through narrow
--    RPCs; those tables are intentionally read-only to direct client writes.
-- F) Verify policies against real application queries and run Supabase advisors.
-- G) Add pgTAP allow/deny tests for every table and operation (including
--    TRUNCATE privilege checks) before considering this draft execution-ready.
