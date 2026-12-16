-- LOGIRAN — Stage 1 RPC implementation (SQL DRAFT; NOT A MIGRATION)
-- Target branch: draft/logiran-stage1-schema-review
-- Depends on:
--   1) supabase/migrations/20260907222648_create_brah_core_schema.sql
--   2) supabase/drafts/20261216_stage1_schema_hardening_draft.sql
--   3) supabase/drafts/20261216_stage1_rpc_contracts.md
--
-- IMPORTANT:
--   * This file is a review draft only. It has NOT been executed.
--   * Do not apply until the baseline + hardening schema are reconciled,
--     the security review is complete, and the owner explicitly approves.
--   * Functions use SECURITY DEFINER only because the hardening draft revokes
--     direct client writes to workflow tables. Reassess SECURITY INVOKER if
--     the final grants/RLS model changes.
--   * Subscription entitlement is deliberately NOT calculated here.
--   * GPS/location is deliberately NOT read or used by either function.
--
-- Schema assumptions verified against the current draft files:
--   Cargo pickup-date validity uses ((pg_catalog.now() AT TIME ZONE
--   'Asia/Tehran')::date), independent of the PostgreSQL session timezone.
--   public.cargo/offers/shipments have a bigint version column after hardening.
--   public.shipment_events has event_id, owner_user_id, actor_user_id,
--   expected_shipment_version, client_sequence, client_created_at,
--   server_received_at and payload after hardening.
--   public.shipments has the partial unique index
--   uq_shipments_one_active_per_cargo after hardening.
--
-- Known dependency:
--   Any future create_offer/update_vehicle/admin workflow that touches the
--   same rows must follow a compatible lock order. In particular, workflows
--   involving cargo + offers must lock cargo before offers.

begin;

-- ============================================================================
-- 1) Accept one pending offer and create exactly one active shipment.
-- ============================================================================
create or replace function public.accept_offer(p_offer_id uuid)
returns table (
  outcome text,
  resource_id uuid,
  current_status text,
  current_version bigint
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_caller uuid := auth.uid();
  v_initial_cargo_id uuid;
  v_cargo public.cargo%rowtype;
  v_offer public.offers%rowtype;
  v_driver_profile public.driver_profiles%rowtype;
  v_vehicle public.vehicles%rowtype;
  v_profile_role text;
  v_profile_status text;
  v_shipment_id uuid;
  v_shipment_status text;
  v_shipment_version bigint;
  v_inserted_event_id uuid;
  v_constraint_name text;
begin
  if v_caller is null then
    return query select 'AUTH_REQUIRED'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  if p_offer_id is null then
    return query select 'INVALID_INPUT'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  -- Initial non-locking lookup discovers the cargo row to lock first.
  select o.cargo_id
    into v_initial_cargo_id
  from public.offers as o
  where o.id = p_offer_id;

  if not found then
    return query select 'OFFER_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  -- Canonical lock order: cargo, then offer.
  select c.*
    into v_cargo
  from public.cargo as c
  where c.id = v_initial_cargo_id
  for update;

  if not found then
    return query select 'OFFER_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  select o.*
    into v_offer
  from public.offers as o
  where o.id = p_offer_id
  for update;

  if not found then
    return query select 'OFFER_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  -- Revalidate after acquiring locks; do not trust the initial lookup.
  if v_offer.cargo_id <> v_cargo.id
     or v_offer.cargo_id <> v_initial_cargo_id then
    return query select 'CONFLICT'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  select p.role, p.status
    into v_profile_role, v_profile_status
  from public.profiles as p
  where p.id = v_caller;

  if not found
     or v_profile_role <> 'shipper'
     or v_profile_status <> 'active'
     or v_cargo.shipper_id <> v_caller then
    return query select 'FORBIDDEN'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  if v_cargo.status <> 'open' then
    return query select 'CARGO_NOT_OPEN'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  -- Business dates use the fixed LOGIRAN timezone, never session timezone.
  if v_cargo.pickup_date < ((pg_catalog.now() AT TIME ZONE 'Asia/Tehran')::date) then
    return query select 'CARGO_PICKUP_DATE_PASSED'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  if v_offer.status <> 'pending' then
    return query select 'OFFER_NOT_PENDING'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  -- No active shipment may already exist. delivered remains active until
  -- completed; only cancelled/completed shipments are terminal.
  if exists (
    select 1
    from public.shipments as s
    where s.cargo_id = v_cargo.id
      and s.status not in ('cancelled', 'completed')
  ) then
    return query select 'ACTIVE_SHIPMENT_EXISTS'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  -- The proposing driver must be active and verified.
  select dp.*
    into v_driver_profile
  from public.driver_profiles as dp
  where dp.user_id = v_offer.driver_id
  for share;

  if not found or v_driver_profile.verification_status <> 'verified' then
    return query select 'DRIVER_NOT_VERIFIED'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  select p.role, p.status
    into v_profile_role, v_profile_status
  from public.profiles as p
  where p.id = v_offer.driver_id;

  if not found or v_profile_role <> 'driver' or v_profile_status <> 'active' then
    return query select 'DRIVER_NOT_ELIGIBLE'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  if v_offer.vehicle_id is null then
    return query select 'VEHICLE_REQUIRED'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  select v.*
    into v_vehicle
  from public.vehicles as v
  where v.id = v_offer.vehicle_id
  for share;

  if not found
     or v_vehicle.driver_id <> v_offer.driver_id
     or v_vehicle.status <> 'active' then
    return query select 'VEHICLE_NOT_ELIGIBLE'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  if v_vehicle.capacity_kg < v_cargo.weight_kg
     or (
       v_cargo.volume is not null
       and (
         v_vehicle.capacity_volume is null
         or v_vehicle.capacity_volume < v_cargo.volume
       )
     )
     or (
       v_cargo.required_vehicle_type is not null
       and v_cargo.required_vehicle_type <> 'any'
       and v_cargo.required_vehicle_type <> v_vehicle.vehicle_type
     ) then
    return query select 'VEHICLE_NOT_ELIGIBLE'::text, null::uuid, v_cargo.status, v_cargo.version;
    return;
  end if;

  -- The writes below are one atomic subtransaction. The partial unique index
  -- is the final concurrency guard. No commission fields are read/calculated.
  begin
    update public.offers as o
    set status = 'accepted'
    where o.id = v_offer.id
      and o.status = 'pending';

    update public.offers as o
    set status = 'rejected'
    where o.cargo_id = v_cargo.id
      and o.id <> v_offer.id
      and o.status = 'pending';

    insert into public.shipments (
      cargo_id,
      shipper_id,
      driver_id,
      offer_id,
      vehicle_id,
      agreed_price_toman,
      status,
      version
    )
    values (
      v_cargo.id,
      v_cargo.shipper_id,
      v_offer.driver_id,
      v_offer.id,
      v_vehicle.id,
      v_offer.offered_price_toman,
      'accepted',
      1
    )
    returning id, status, version
      into v_shipment_id, v_shipment_status, v_shipment_version;

    update public.cargo as c
    set status = 'assigned'
    where c.id = v_cargo.id;

    -- The initial event is server-created. Both identity columns derive from
    -- auth.uid(); the client cannot supply an actor or owner identity.
    insert into public.shipment_events (
      event_id,
      shipment_id,
      event_type,
      status_from,
      status_to,
      created_by,
      owner_user_id,
      actor_user_id,
      server_received_at,
      expected_shipment_version,
      payload
    )
    values (
      pg_catalog.gen_random_uuid(),
      v_shipment_id,
      'accepted',
      null,
      'accepted',
      v_caller,
      v_caller,
      v_caller,
      pg_catalog.clock_timestamp(),
      v_shipment_version,
      '{}'::jsonb
    );

  exception
    when unique_violation then
      get stacked diagnostics v_constraint_name = constraint_name;
      if v_constraint_name = 'uq_shipments_one_active_per_cargo' then
        return query select 'ACTIVE_SHIPMENT_EXISTS'::text, null::uuid, null::text, null::bigint;
        return;
      end if;
      raise;
  end;

  return query
    select 'ACCEPTED'::text, v_shipment_id, v_shipment_status, v_shipment_version;
  return;
end;
$function$;

-- ============================================================================
-- 2) Apply one shipment state transition with global event-id idempotency.
-- ============================================================================
create or replace function public.record_shipment_event(
  p_event_id uuid,
  p_shipment_id uuid,
  p_event_type text,
  p_expected_version bigint,
  p_client_sequence bigint default null,
  p_client_created_at timestamptz default null,
  p_payload jsonb default '{}'::jsonb
)
returns table (
  outcome text,
  resource_id uuid,
  current_status text,
  current_version bigint
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_caller uuid := auth.uid();
  v_existing_event public.shipment_events%rowtype;
  v_initial_cargo_id uuid;
  v_cargo public.cargo%rowtype;
  v_shipment public.shipments%rowtype;
  v_target_status text;
begin
  if v_caller is null then
    return query select 'AUTH_REQUIRED'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  if p_event_id is null
     or p_shipment_id is null
     or p_event_type is null
     or p_expected_version is null
     or p_expected_version < 1
     or (p_client_sequence is not null and p_client_sequence < 1)
     or p_payload is null
     or pg_catalog.jsonb_typeof(p_payload) <> 'object' then
    return query select 'INVALID_INPUT'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  -- Serialize all uses of the same event_id, including requests targeting
  -- different shipments. Hash collisions only cause harmless extra waiting.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_event_id::text, 0)
  );

  select e.*
    into v_existing_event
  from public.shipment_events as e
  where e.event_id = p_event_id;

  if found then
    if v_existing_event.shipment_id = p_shipment_id
       and v_existing_event.actor_user_id = v_caller
       and v_existing_event.event_type = p_event_type
       and v_existing_event.expected_shipment_version = p_expected_version
       and v_existing_event.client_sequence is not distinct from p_client_sequence
       and v_existing_event.client_created_at is not distinct from p_client_created_at
       and v_existing_event.payload = p_payload then
      -- Re-authorize before returning current shipment state; an event_id must
      -- never become a side channel for another user's shipment status.
      select s.status, s.version
        into v_shipment.status, v_shipment.version
      from public.shipments as s
      where s.id = p_shipment_id
        and (s.shipper_id = v_caller or s.driver_id = v_caller);

      if not found then
        return query select 'FORBIDDEN'::text, null::uuid, null::text, null::bigint;
        return;
      end if;

      return query
        select 'DUPLICATE_IGNORED'::text,
               p_shipment_id,
               v_shipment.status,
               v_shipment.version;
      return;
    end if;

    -- Do not reveal the other event's private details.
    return query select 'IDEMPOTENCY_KEY_REUSE'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  -- Discover the parent cargo without locking, then acquire locks in the
  -- canonical order shared with accept_offer: cargo first, shipment second.
  select s.cargo_id
    into v_initial_cargo_id
  from public.shipments as s
  where s.id = p_shipment_id;

  if not found then
    return query select 'SHIPMENT_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  select c.*
    into v_cargo
  from public.cargo as c
  where c.id = v_initial_cargo_id
  for update;

  if not found then
    return query select 'SHIPMENT_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  select s.*
    into v_shipment
  from public.shipments as s
  where s.id = p_shipment_id
  for update;

  if not found then
    return query select 'SHIPMENT_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  if v_shipment.cargo_id <> v_cargo.id
     or v_shipment.cargo_id <> v_initial_cargo_id then
    return query select 'SHIPMENT_NOT_FOUND'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  if v_caller <> v_shipment.shipper_id
     and v_caller <> v_shipment.driver_id then
    return query select 'FORBIDDEN'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  if v_shipment.version <> p_expected_version then
    return query
      select 'VERSION_CONFLICT'::text,
             v_shipment.id,
             v_shipment.status,
             v_shipment.version;
    return;
  end if;

  -- Ordinary Stage 1 transition/actor matrix. GPS/location is not consulted.
  if p_event_type = 'picked_up'
     and v_shipment.status = 'accepted'
     and v_caller = v_shipment.driver_id then
    v_target_status := 'picked_up';

  elsif p_event_type = 'in_transit'
     and v_shipment.status = 'picked_up'
     and v_caller = v_shipment.driver_id then
    v_target_status := 'in_transit';

  elsif p_event_type = 'delivered'
     and v_shipment.status = 'in_transit'
     and v_caller = v_shipment.driver_id then
    v_target_status := 'delivered';

  elsif p_event_type = 'completed'
     and v_shipment.status = 'delivered'
     and v_caller = v_shipment.shipper_id then
    v_target_status := 'completed';

  elsif p_event_type = 'cancelled'
     and v_shipment.status = 'accepted'
     and (
       v_caller = v_shipment.shipper_id
       or v_caller = v_shipment.driver_id
     ) then
    v_target_status := 'cancelled';

  else
    -- Includes all ordinary cancellation attempts after pickup/in-transit.
    return query
      select 'INVALID_TRANSITION'::text,
             v_shipment.id,
             v_shipment.status,
             v_shipment.version;
    return;
  end if;

  -- Insert first, then update. Both are in the same function transaction:
  -- if the update fails, the immutable event insert rolls back as well.
  insert into public.shipment_events (
    event_id,
    shipment_id,
    event_type,
    status_from,
    status_to,
    created_by,
    owner_user_id,
    actor_user_id,
    client_sequence,
    client_created_at,
    server_received_at,
    expected_shipment_version,
    payload
  )
  values (
    p_event_id,
    p_shipment_id,
    p_event_type,
    v_shipment.status,
    v_target_status,
    v_caller,
    v_caller,
    v_caller,
    p_client_sequence,
    p_client_created_at,
    pg_catalog.clock_timestamp(),
    p_expected_version,
    p_payload
  )
  on conflict (event_id) do nothing
  returning id into v_inserted_event_id;

  -- The advisory lock serializes this RPC's requests for the same key. The
  -- unique index is the final guard against alternate/legacy writers. Resolve
  -- that race explicitly instead of leaking SQLSTATE 23505.
  if v_inserted_event_id is null then
    select e.* into v_existing_event
    from public.shipment_events as e
    where e.event_id = p_event_id;

    if not found then
      -- Fail closed if the conflicting row is not visible under the current
      -- transaction snapshot; do not leak a raw unique_violation to the client.
      return query select 'IDEMPOTENCY_KEY_REUSE'::text, null::uuid, null::text, null::bigint;
      return;
    end if;

    if v_existing_event.shipment_id = p_shipment_id
       and v_existing_event.actor_user_id = v_caller
       and v_existing_event.event_type = p_event_type
       and v_existing_event.expected_shipment_version = p_expected_version
       and v_existing_event.client_sequence is not distinct from p_client_sequence
       and v_existing_event.client_created_at is not distinct from p_client_created_at
       and v_existing_event.payload = p_payload then
      select s.status, s.version into v_shipment.status, v_shipment.version
      from public.shipments as s
      where s.id = p_shipment_id
        and (s.shipper_id = v_caller or s.driver_id = v_caller);

      if not found then
        return query select 'FORBIDDEN'::text, null::uuid, null::text, null::bigint;
        return;
      end if;

      return query select 'DUPLICATE_IGNORED'::text, p_shipment_id,
                          v_shipment.status, v_shipment.version;
      return;
    end if;

    return query select 'IDEMPOTENCY_KEY_REUSE'::text, null::uuid, null::text, null::bigint;
    return;
  end if;

  update public.shipments as s
  set status = v_target_status,
      pickup_time = case
        when v_target_status = 'picked_up' then pg_catalog.clock_timestamp()
        else s.pickup_time
      end,
      pickup_confirmed = case
        when v_target_status = 'picked_up' then true
        else s.pickup_confirmed
      end,
      delivery_time = case
        when v_target_status = 'delivered' then pg_catalog.clock_timestamp()
        else s.delivery_time
      end,
      delivery_confirmed = case
        when v_target_status = 'delivered' then true
        else s.delivery_confirmed
      end,
      completion_time = case
        when v_target_status = 'completed' then pg_catalog.clock_timestamp()
        else s.completion_time
      end
  where s.id = p_shipment_id
  returning s.status, s.version
    into v_shipment.status, v_shipment.version;

  -- Cancelling an accepted (not yet picked-up) shipment may release the cargo.
  -- The cargo row is already locked before the shipment row, matching
  -- accept_offer and serializing competing acceptance attempts.
  -- Only reopen an assigned, still-valid cargo with no other active shipment.
  -- Rejected competing offers deliberately remain rejected; drivers must submit
  -- fresh offers after the cargo becomes open again.
  if v_target_status = 'cancelled'
     and v_shipment.status = 'cancelled' then
    if not exists (
      select 1
      from public.shipments as other_s
      where other_s.cargo_id = v_cargo.id
        and other_s.id <> p_shipment_id
        and other_s.status not in ('cancelled', 'completed')
    ) then
      update public.cargo as c
      set status = 'open'
      where c.id = v_cargo.id
        and c.status = 'assigned'
        and c.pickup_date >= ((pg_catalog.now() AT TIME ZONE 'Asia/Tehran')::date);
      -- If cargo is expired, inactive, or no longer assigned, leave it unchanged.
      -- The cargo version trigger increments only when this status really changes.
    end if;
  end if;

  return query
    select 'APPLIED'::text,
           p_shipment_id,
           v_shipment.status,
           v_shipment.version;
  return;
end;
$function$;

-- Function EXECUTE is PUBLIC by default in PostgreSQL. Remove broad/default
-- access explicitly, then grant only the exact signatures to authenticated.
revoke all on function public.accept_offer(uuid)
  from public, anon, authenticated;
grant execute on function public.accept_offer(uuid) to authenticated;

revoke all on function public.record_shipment_event(
  uuid, uuid, text, bigint, bigint, timestamptz, jsonb
) from public, anon, authenticated;
grant execute on function public.record_shipment_event(
  uuid, uuid, text, bigint, bigint, timestamptz, jsonb
) to authenticated;

commit;

-- ============================================================================
-- REVIEW CHECKLIST — NOT EXECUTED
-- ============================================================================
-- [ ] Confirm the hardening draft is applied to a disposable local PostgreSQL
--     database before running these function definitions there.
-- [ ] Confirm function owner and effective privileges; SECURITY DEFINER bypasses
--     RLS when owned by a role with BYPASSRLS.
-- [ ] Confirm authenticated can execute these signatures and anon/PUBLIC cannot.
-- [ ] Test two concurrent accept_offer calls for the same cargo.
-- [ ] Test driver verification, active profile, vehicle ownership/status/type,
--     weight and volume limits.
-- [ ] Test rollback after each write in accept_offer.
-- [ ] Test accept_offer rejects past pickup_date using Asia/Tehran business date,
--     including instants around UTC/Tehran midnight boundaries.
-- [ ] Test accepted cancellation: cargo reopens only when pickup_date is today/future
--     in Asia/Tehran,
--     cargo remains assigned to no other active shipment, and no other active
--     shipment exists; rejected offers remain rejected.
-- [ ] Test expired/inactive cargo is not reopened and cargo version changes only
--     when the status actually changes.
-- [ ] Test two simultaneous identical requests with the same event_id: exactly one
--     applies and the other returns DUPLICATE_IGNORED without SQLSTATE 23505.
-- [ ] Test simultaneous reuse of the same event_id with different request data:
--     one applies and the other returns IDEMPOTENCY_KEY_REUSE without SQLSTATE 23505.
-- [ ] Test same event_id + identical request => DUPLICATE_IGNORED.
-- [ ] Test same event_id + any changed request parameter (shipment/actor/event_type/
--     expected version/client sequence/client timestamp/payload) => IDEMPOTENCY_KEY_REUSE.
-- [ ] Test duplicate response cannot reveal shipment status to a non-participant.
-- [ ] Test same expected_version concurrent distinct events: at most one APPLIED.
-- [ ] Test wrong actor, invalid transition, stale version, and cancellation
--     after picked_up/in_transit.
-- [ ] Test that payload/GPS fields cannot affect status or delivery confirmation.
-- [ ] Inject failures after event insert, after shipment update, and during cargo
--     reopen; verify shipment_events, shipments, and cargo all roll back together.
-- [ ] Test version trigger increments exactly once per applied transition.
-- [ ] Test all privilege/RLS behavior with pgTAP; no production DB query or
--     execution is authorized by this draft.
