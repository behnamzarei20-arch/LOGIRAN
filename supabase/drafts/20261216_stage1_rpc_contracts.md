# LOGIRAN — Stage 1 RPC Contracts (DESIGN DRAFT)

Status: design only. No SQL in this document has been executed.
Target branch: `draft/logiran-stage1-schema-review`
Depends on:
- `supabase/migrations/20260907222648_create_brah_core_schema.sql`
- `supabase/drafts/20261216_stage1_schema_hardening_draft.sql`

This document defines contracts, not production-ready function bodies. It must be reviewed against the final schema and tested before any migration is approved.

## 1. Global security contract

### Identity and authorization
- Every user-facing RPC obtains the caller only from `auth.uid()`; a NULL result is `AUTH_REQUIRED`.
- Do not accept `actor_user_id`, `owner_user_id`, `shipper_id`, or `driver_id` as trusted caller identity parameters.
- Derive resource ownership from locked database rows. For example, the shipper is `cargo.shipper_id`; the driver is `offers.driver_id`.
- Verify role and resource ownership inside each function. A client-supplied role, user metadata, or payload field is never authorization evidence.
- Admin privileges must be checked against the protected `profiles` record using the hardened helper, not `raw_user_meta_data`.
- Payload is descriptive data only. It must not override status, owner, actor, agreed price, subscription state, or other server-controlled fields.
- Subscription entitlement is independent of freight pricing and offer acceptance. Subscription-based feature access is governed by the separately approved authorization/access-policy layer; this RPC does not calculate commission or mutate subscription records.

### Function execution model
- Prefer `SECURITY INVOKER` whenever table grants and RLS can express the intended authorization.
- Where direct table writes are intentionally revoked and a transaction must write multiple protected tables, a narrowly scoped `SECURITY DEFINER` RPC may be required. Such a function must explicitly validate `auth.uid()`, role, ownership, state transitions and every referenced row.
- Do not apply `SET search_path = public, pg_temp` as a blanket template. Preferred hardened form is `SET search_path = ''` with every relation/function fully schema-qualified. If `pg_temp` is deliberately included, it must be last. No unqualified object references or dynamic SQL based on client input.
- Revoke default execution from `PUBLIC`, `anon`, and any role not explicitly intended. Grant only the exact function signature to `authenticated` (or a dedicated backend role when applicable).
- For each definer function, review its owner, table privileges, RLS-bypass capability, schema exposure, and effective EXECUTE grants in the actual project before deployment. Function ownership is not assumed safe from its SQL text alone.
- No function accepts a caller-selected table, column, SQL fragment, schema, or arbitrary target user.
- Database exceptions roll back the whole function statement/transaction. Do not catch an exception and return success after partial writes.

### Common response envelope
Use a stable result object (or equivalent typed RETURNS TABLE) with:
- `outcome`: stable machine-readable result code.
- `resource_id`: created/affected row ID when applicable.
- `current_status`: authoritative status after the operation, if applicable.
- `current_version`: authoritative version after the operation, if applicable.

Expected business conflicts should be returned as explicit outcomes. Unexpected database errors should raise and roll back; do not disguise them as successful outcomes.

## 2. `public.accept_offer(p_offer_id uuid)`

### Purpose
Atomically accept one driver's pending offer for a cargo owned by the authenticated shipper, create exactly one active shipment, reject competing pending offers, assign the cargo, and create the initial shipment event. Stage 1 has no freight commission; the current revenue model is subscription-only.

### Inputs
- `p_offer_id uuid` — required offer identifier.
- No caller ID, cargo ID, shipper ID, driver ID, vehicle ID, commission, agreed price, or status is accepted as trusted input. These values are read from locked database rows.

### Authorization and validation
1. Require non-NULL `auth.uid()`.
2. Read the offer's cargo identifier, then acquire locks in the canonical order: cargo row first, offer row second. Re-read/revalidate the offer after locking. All workflows touching both rows must use the same lock order.
3. Require `cargo.shipper_id = auth.uid()` and the caller's permitted shipper role. Admin impersonation is not part of this MVP contract.
4. Require cargo status = `open`.
5. Require `cargo.pickup_date` to be today or later using the fixed business date
   `(now() AT TIME ZONE 'Asia/Tehran')::date`; never use session-dependent `current_date`.
6. Require offer status = `pending` and that the offer still belongs to the locked cargo.
6. Require `driver_profiles.verification_status = 'verified'`. No implicit test or privileged-driver exception is allowed; any future exception requires an explicit, auditable admin-controlled rule.
7. Require `offers.vehicle_id IS NOT NULL`; the referenced vehicle must be registered, belong to the same driver (`vehicles.driver_id = offers.driver_id`), and have an eligible status. An offer without a vehicle is ineligible in Stage 1.
8. Validate vehicle capacity and, where cargo requirements specify it, vehicle type against authoritative database values.
9. Require no existing active shipment for the cargo. The partial unique index on shipments is the final concurrency guard, not the primary validation mechanism.
10. Read the agreed freight price from the accepted offer using the authoritative database row. Do not calculate, require, snapshot, or write any commission value.

### Atomic write sequence
Within the same transaction:
1. Set selected offer to `accepted`. The agreed freight price remains the offer's agreed price; no commission calculation or deduction occurs.
2. Set other pending offers for this cargo to `rejected`.
3. Insert one shipment with cargo/shipper/driver/offer/vehicle references and status `accepted`; version begins at 1.
4. Set cargo status to `assigned`.
5. Insert the initial shipment event with event type/status_to `accepted`, status_from NULL, actor and queue owner derived from `auth.uid()`, a server-generated event_id, and server_received_at from the database.
6. Return the new shipment ID and authoritative status/version.

Any failure in steps 1–5 must roll back all writes. In particular, never leave an accepted offer without its shipment, or a shipment without its initial event.

### Proposed result codes
- `ACCEPTED` — shipment created.
- `AUTH_REQUIRED`
- `FORBIDDEN` — caller does not own cargo or lacks required role.
- `OFFER_NOT_FOUND`
- `CARGO_NOT_OPEN`
- `CARGO_PICKUP_DATE_PASSED` — pickup date is before the current Asia/Tehran business date.
- `OFFER_NOT_PENDING`
- `DRIVER_NOT_VERIFIED`
- `VEHICLE_REQUIRED`
- `VEHICLE_NOT_ELIGIBLE`
- `ACTIVE_SHIPMENT_EXISTS`
- `CONFLICT` — serialization/unique constraint race after revalidation.

### Concurrency
- Lock cargo before offer to serialize competing acceptances for the same cargo.
- The unique partial index `uq_shipments_one_active_per_cargo` remains mandatory.
- Catch only the specifically identified unique-violation constraint if translating it to `ACTIVE_SHIPMENT_EXISTS`; re-raise unrelated constraint failures.
- A retry after successful acceptance should not create a second shipment. It may return `OFFER_NOT_PENDING` or a separately designed idempotent response that resolves the already-created shipment. Do not claim idempotency unless a request key/unique persistence mechanism is added.

## 3. `public.record_shipment_event(
  p_event_id uuid,
  p_shipment_id uuid,
  p_event_type text,
  p_expected_version bigint,
  p_client_sequence bigint DEFAULT NULL,
  p_client_created_at timestamptz DEFAULT NULL,
  p_payload jsonb DEFAULT '{}'::jsonb
)`

### Purpose
Atomically validate and apply one shipment state transition, record its immutable event, and increment the shipment version through the version trigger.

### Inputs deliberately excluded
- No `actor_user_id`, `owner_user_id`, `shipper_id`, or `driver_id`.
- No direct `status_to`, `status_from`, `version`, `created_by`, or server timestamp input. The target state is derived from the allowed transition map and event type.
- `p_payload` must be a JSON object and is not allowed to override authoritative columns.

### Processing contract
1. Require authenticated `auth.uid()`.
2. Validate non-NULL event_id and shipment_id, positive expected version, positive client_sequence when supplied, and object-shaped payload.
3. Acquire `pg_advisory_xact_lock(hashtextextended(event_id::text, 0))` before looking up the key. This serializes all calls using the same event_id, including calls targeting different shipments. Hash collisions may add harmless waiting but must not affect correctness.
4. Check whether event_id already exists before attempting a new state change:
   - If shipment, authenticated actor, event type, expected version, client_sequence, client_created_at, and payload all match exactly, return `DUPLICATE_IGNORED` with the current shipment status/version after re-authorizing the caller as a participant.
   - If it exists for another shipment or actor, or any request-defining field differs, return `IDEMPOTENCY_KEY_REUSE`; do not disclose the other event's private details.
   - Insert with `ON CONFLICT (event_id) DO NOTHING` as the final race guard. If no row is inserted, re-read and classify the existing row by the same exact comparison; never leak raw `23505` for event_id reuse.
5. Discover the parent cargo, lock cargo first and shipment second (`cargo → shipment`) before applying a new transition.
5. Require caller to be the shipment's shipper or driver. Check the actor-specific transition permission.
6. Compare `p_expected_version` to the locked shipment.version. If unequal, return `VERSION_CONFLICT` and current status/version without writing an event.
7. Derive the target status from the transition map below. Reject unsupported event types and transitions.
8. Insert the immutable shipment_events row with:
   - event_id = p_event_id
   - owner_user_id = auth.uid()
   - actor_user_id = auth.uid()
   - created_by = auth.uid() (legacy compatibility)
   - expected_shipment_version = p_expected_version
   - client_sequence/client_created_at from the supplied metadata
   - server_received_at = database time
   - status_from/status_to derived from the locked row and transition map
   - payload validated as a JSON object
9. Update shipments.status and only the server-derived timestamp/confirmation fields appropriate to the transition. The version trigger increments version exactly once for the real status change.
10. Return `APPLIED` with new status/version.

The event insert and shipment update must be in the same transaction. If either fails, neither persists. A unique event_id race must be resolved without applying the state transition twice; use a safe insert/uniqueness strategy and ensure the duplicate branch cannot run after a second status update has already occurred.

### Proposed MVP transition and actor matrix
| Current status | Event type | Target status | Allowed actor |
|---|---|---|---|
| `accepted` | `picked_up` | `picked_up` | assigned driver |
| `picked_up` | `in_transit` | `in_transit` | assigned driver |
| `in_transit` | `delivered` | `delivered` | assigned driver |
| `delivered` | `completed` | `completed` | cargo owner / shipper |
| `accepted` | `cancelled` | `cancelled` | shipper or assigned driver |

- This Stage 1 matrix is approved for ordinary transitions. Once status is `picked_up` or `in_transit`, the ordinary driver/shipper path must reject cancellation.
- Any cancellation after pickup must use a separate controlled admin-only exception workflow with authorization, reason, audit event, and explicit status-transition handling. It is not implemented by this RPC's ordinary participant transition path.
- When an `accepted` shipment is cancelled before pickup, `record_shipment_event` must lock the parent cargo first and the shipment second (`cargo → shipment`), matching `accept_offer` lock order. It must atomically set the shipment to `cancelled`, append the cancellation event, and conditionally reopen the cargo in the same transaction.
- Reopen only when no other non-terminal shipment exists for that cargo, `cargo.status = 'assigned'`, and `cargo.pickup_date >= (now() AT TIME ZONE 'Asia/Tehran')::date`. The baseline schema has no separate cargo expiry timestamp; `pickup_date` is the validity boundary used by this Stage 1 rule. If the cargo is expired, already inactive/terminal, or no longer assigned, do not change its status. The cargo version trigger must increment only when the status changes.
- Existing competing offers already marked `rejected` remain `rejected`; they are not revived. Drivers may submit new offers only after the cargo is reopened to `open`.
- The shipment status update, immutable cancellation event insert, and conditional cargo reopen are one atomic operation; any unexpected failure rolls back all three.
- `created` is retained in the baseline enum but is not emitted by this function; `accept_offer` creates the shipment directly in `accepted` state with its initial event.
- `note` is not a state transition and should use a separate append-only note RPC if the product needs it. It must not increment shipment version unless the shipment row itself changes.
- No transition out of `completed` or `cancelled` is allowed.
- GPS/location telemetry is not an input to this state machine. No GPS-derived automatic transition, arrival proof, or delivery confirmation is supported in Stage 1.

### Proposed result codes
- `APPLIED`
- `DUPLICATE_IGNORED`
- `VERSION_CONFLICT`
- `INVALID_TRANSITION`
- `FORBIDDEN`
- `AUTH_REQUIRED`
- `SHIPMENT_NOT_FOUND`
- `IDEMPOTENCY_KEY_REUSE`
- `INVALID_INPUT`

### Idempotency and queue semantics
- `event_id` is the authoritative idempotency key and must be globally unique in shipment_events.
- `DUPLICATE_IGNORED` requires an exact match of the original request parameters: shipment_id, authenticated actor, event_type, expected version, client_sequence, client_created_at, and payload. Reusing the same event_id with any differing parameter returns `IDEMPOTENCY_KEY_REUSE`.
- Before returning current shipment status/version for a duplicate, the RPC must re-check that the caller is a participant in that shipment; idempotency lookup must not disclose shipment state.
- `client_sequence` is informational/order metadata within an owner/device/shipment queue; it is not globally unique and must not be used as the idempotency key.
- The current schema does not include a device/install identifier. Do not claim per-device sequence uniqueness until that contract is added.
- Queue ownership and actor identity are server-derived from the current authenticated session. Events queued by user A must never be submitted after user B logs in.
- Location data is used only for cargo discovery/filtering/search. Live driver or shipment tracking is out of Stage 1 scope; GPS must never trigger a shipment status transition or prove pickup/delivery.
- A version conflict is not automatically replayed against a newer state; the client must refresh the shipment and request user resolution.

## 4. Supporting RPCs required before restoring application workflows

These are required because the hardening draft revokes direct client writes:

| RPC | Proposed input | Core authorization / server controls |
|---|---|---|
| `create_cargo` | cargo business fields only | shipper role; shipper_id from auth.uid(); derive route/search metadata server-side; no commission fields; status forced to open |
| `update_cargo` | cargo_id, expected_version, allowlisted editable fields | cargo owner; lock row; reject edits once assigned; do not accept status, shipper_id, commission or route distance from client |
| `create_offer` | cargo_id, vehicle_id, price, message, pickup estimate | driver role; driver_id from auth.uid(); cargo must be open; vehicle belongs to driver and is eligible; status forced pending |
| `create_driver_profile` / `update_driver_profile` | allowlisted identity/licence fields | user_id from auth.uid(); verification fields/counters server-only |
| `create_shipper_profile` / `update_shipper_profile` | allowlisted company fields | user_id from auth.uid(); verification fields/counters server-only |
| `register_vehicle` / `update_vehicle` | vehicle descriptive/registration fields | driver_id from auth.uid(); status server-controlled; no direct delete |
| `create_rating` | shipment_id, score, comment | only actual shipment participants; actor is rater; one rating per permitted rater/ratee/shipment; rating aggregates updated atomically |
| `mark_notification_read` | notification_id | only recipient may change is_read; no arbitrary content/recipient update |
| `create_return_cargo_suggestion` / `update_return_suggestion_status` | constrained cargo/shipment references and status action | driver_id from auth.uid(); matching/status rules validated server-side |
| wallet ledger RPCs | no MVP client-facing money mutation | wallet writes remain disabled until accounting, reconciliation and payment contracts are approved |

## 5. Error and transaction policy

- Use stable business result codes for expected conflicts; use database exceptions for unexpected infrastructure/constraint failures so the transaction rolls back.
- Never return `APPLIED` before all writes have completed.
- Never swallow foreign-key, check-constraint, permission, or unexpected unique violations.
- Do not expose whether another user's private offer/shipment exists when returning FORBIDDEN/NOT_FOUND.
- Avoid broad exception handlers. If an exception handler is necessary, match only the named constraint/error condition and re-raise everything else.
- The application must treat server status/version as authoritative; optimistic local state is provisional until RPC returns `APPLIED`.

## 6. Required tests before execution approval

The official business timezone is `Asia/Tehran`. All pickup-date validation and cargo-reopen eligibility checks must use `(now() AT TIME ZONE 'Asia/Tehran')::date`, independent of database/session timezone.

### Offer acceptance
1. Owner accepts a pending offer: exactly one shipment, one accepted offer, other pending offers rejected, cargo assigned, initial event present.
2. Non-owner attempts acceptance: denied and no rows changed.
3. Offer is not pending or cargo not open: rejected and no rows changed.
4. Two concurrent acceptances for the same cargo: at most one shipment and one accepted offer.
5. Driver not verified, vehicle missing/inactive/not owned/wrong capacity or incompatible type: denied and no rows changed.
6. Past pickup_date is rejected using Asia/Tehran business date; test immediately before/after Tehran midnight with session timezone UTC and another non-Tehran zone.
7. Failure injected between each write step: transaction leaves no partial state.
8. Repeated request after success: no second shipment.

### Shipment event
1. Valid transition by assigned actor: status, event and version change together.
2. Wrong actor: denied; no event and no version change.
3. Stale expected version: VERSION_CONFLICT; no event and no status change.
4. Same event_id with identical shipment, actor, event_type, expected_version, client_sequence, client_created_at and payload: DUPLICATE_IGNORED; no second version increment.
5. Same event_id reused with any different request parameter: IDEMPOTENCY_KEY_REUSE.
6. Two concurrent identical requests with one event_id: one APPLIED, one DUPLICATE_IGNORED, exactly one event/version increment and no raw 23505.
7. Two concurrent requests reusing one event_id with different parameters: one applies, the other returns IDEMPOTENCY_KEY_REUSE and no raw 23505.
8. Invalid transition, including ordinary cancellation after `picked_up` / `in_transit`, and terminal-state transition: rejected with no writes.
9. Concurrent distinct events with the same expected version: at most one applies; the other receives VERSION_CONFLICT.
10. Rollback test: inject failures after event insert, after shipment update, and during cargo reopen; no partial event, shipment status/version, or cargo status/version remains.
11. User A logs out and user B logs in: A's queued events are not submitted under B's session.
12. GPS/location input cannot cause a state change or delivery confirmation.

### Privilege and security tests
- `anon` cannot execute either RPC.
- `authenticated` can execute only the intended signatures.
- No PUBLIC EXECUTE remains.
- Caller cannot forge actor/owner/shipper/driver IDs or status fields.
- Definer function owner and effective privileges are inspected in the target database.
- RLS/GRANT/REVOKE tests cover direct table writes, including TRUNCATE, for all 13 tables.

## 7. Decisions confirmed for Stage 1

1. `offers.vehicle_id` is mandatory; the vehicle must be registered, eligible, and owned by the proposing driver.
2. The driver must have `driver_profiles.verification_status = 'verified'`; no implicit exception.
3. There is no freight commission in Stage 1. LOGIRAN's current revenue model is subscription-only. Subscription entitlement checks remain separate from freight-price calculation and are governed by the independently defined authorization/access-policy layer.
4. Ordinary cancellation is allowed only while shipment status is `accepted`. After `picked_up` or `in_transit`, cancellation requires a separate controlled admin exception workflow.
5. Location is used only for cargo search/filtering. Live tracking and GPS-driven state changes or delivery proof are out of scope.
6. Reusing an `event_id` is a duplicate only when shipment, actor, event type, expected version, client_sequence, client_created_at, and payload match exactly; otherwise return `IDEMPOTENCY_KEY_REUSE`.
7. The official business timezone for pickup-date validity is `Asia/Tehran`; no session-dependent `current_date` is permitted in these workflows.

## 8. Follow-up design items (not blockers to these two RPC contracts)

1. Decide whether `accept_offer` needs a client request idempotency key and persistence mechanism.
2. Decide whether a separate append-only shipment note RPC is needed.
3. Decide whether queue sequence requires a `device_id` / installation identifier.
4. Specify the separate admin-only post-pickup cancellation exception RPC and its audit/reason requirements before implementing that exceptional workflow.

## 9. Execution boundary

This document is design-only. It does not create SQL functions, modify the database, run tests, create a migration history entry, or grant any new database privilege. The schema-hardening draft remains non-executable until RPC implementations, static review, local PostgreSQL tests, RLS/privilege tests, and explicit final approval are complete.

## 10. Independent multi-role membership and authorization contract

> **Current implementation gap:** the companion `20261216_stage1_schema_hardening_draft.sql` and `20261216_stage1_rpc_implementations_draft.sql` have not yet been revised to this multi-role contract. They still rely on the legacy `profiles.role` field. Until the role-membership schema, helpers, RLS policies, and every affected RPC are reconciled with this section and reviewed, those SQL drafts are inconsistent with the approved authorization design and must not be executed or treated as accepted.

### Source of truth

- `profiles` is an identity/contact/display profile only. Its legacy single-valued `role` column is not an authorization source and must not be used by any RLS policy, RPC, edge function, or client permission decision.
- The authoritative role source is a protected server-managed membership relation (proposed name: `public.user_role_memberships`). Each row represents one user's membership in exactly one role; a user may have both `driver` and `shipper` memberships without either implying the other.
- The membership relation must enforce one row per `(user_id, role)`, reference `auth.users(id)`, and constrain role values to the roles explicitly supported by the database contract. TypeScript-only values such as `carrier` must not silently become database roles.
- Membership state must be explicit (at minimum `active`, `pending`, `suspended`, `revoked`). Only `active` membership authorizes an operation. A pending driver verification or a shipper membership must not be treated as an active driver membership.
- Role grants, suspension, and revocation are server/admin-controlled. Clients must not be able to insert, delete, or change membership rows, role names, user IDs, grantor IDs, or membership state. A self-service request may create a pending request only through a separately specified, narrowly scoped workflow; it does not itself grant access.
- New-user creation must not derive roles from `raw_user_meta_data`, `user_metadata`, query parameters, local storage, or a client-selected active workspace. No business role is inferred from the presence of another role.
- Admin membership is separately protected and cannot be self-assigned. Administrative authorization must not be inferred from a client-visible workspace selector or a profile field editable by the user.

### Authorization rule

For every protected operation, the server must evaluate the exact required role membership for the authenticated `auth.uid()`, the caller's account status, resource ownership/relationship, resource state, and any operation-specific verification or eligibility conditions. These are cumulative checks, not alternatives.

- Possessing `driver` does not grant `shipper`; possessing `shipper` does not grant `driver`.
- Possessing either business role does not grant `admin`.
- An active UI workspace, client payload role, local state, route, or JWT `user_metadata` is never authorization evidence.
- Every RPC must check the role required by that RPC, even if the caller reached it through a UI that is normally hidden from other roles.
- Every RLS policy must use the exact membership required for the table operation plus ownership/relationship constraints. `TO authenticated` alone is not authorization.
- Where a privileged RPC must inspect another participant's membership, the check must be performed server-side without exposing arbitrary users' membership details through a general-purpose client-callable lookup.
- Role membership and driver verification are distinct gates: an active driver membership is necessary but does not replace `driver_profiles.verification_status = 'verified'` or vehicle eligibility.

### Operation-to-role matrix

| Operation | Required membership | Additional mandatory checks |
|---|---|---|
| Create cargo | Active `shipper` | Caller becomes `cargo.shipper_id`; server forces initial status and protected fields |
| Edit cargo | Active `shipper` | Caller owns cargo; cargo remains editable; expected version matches |
| Create offer | Active `driver` | Driver verified; selected vehicle belongs to caller and is eligible; cargo is open |
| Accept offer | Active `shipper` | Caller owns cargo; cargo/offer state valid; offer's driver has active `driver` membership, verified driver profile, and eligible vehicle |
| Pick up / start transit / mark delivered | Active `driver` | Caller is the assigned shipment driver; transition and expected version are valid |
| Complete delivery | Active `shipper` | Caller owns the shipment's cargo; shipment is delivered; transition and expected version are valid |
| Cancel before pickup | Active `shipper` or assigned active `driver` | Caller is the relevant participant; shipment is still accepted; transition and cargo reopen rules are valid |
| Exceptional cancellation after pickup | Active `admin` plus explicit exception permission | Separate controlled workflow, reason, audit record, and explicit authorization; not part of ordinary participant RPC |
| Read own role memberships | Authenticated account | Only rows for `auth.uid()`; no client mutation privileges |

This matrix is the minimum authorization contract. Any additional operation must be assigned its own explicit role and ownership rule before implementation.

### Client workspace behavior

- After authentication, the client loads the current user's role memberships from the protected server source and offers only active workspaces returned by that source.
- The workspace selector changes presentation/navigation only. It must not mint, cache, elevate, or imply authorization.
- If the membership query fails, is unavailable, or returns no active membership, the client fails closed and does not render a protected workspace as authorized.
- A user with both active business memberships may switch between driver and shipper workspaces without signing out, but each server operation is still authorized independently.
- The client must refresh or invalidate the displayed membership list after sign-in, sign-out, token/session changes, and an explicit membership-change response. UI cache freshness is not a security boundary.

### Migration and compatibility requirements

- The legacy `profiles.role` column may remain temporarily for compatibility/read-only display during a staged migration, but all authorization use must be removed before the new model is considered active.
- Existing single-role users must be backfilled into exactly the membership that is supported by trusted existing records and approved migration rules. Do not blindly convert untrusted profile metadata or assume every profile should receive both roles.
- Backfill must identify ambiguous, missing, suspended, and admin records for explicit reconciliation; no automatic privilege expansion is allowed.
- Replace `get_current_role()` with a server contract that returns the authenticated user's active memberships, not one scalar role. It must not accept an arbitrary user ID from the client.
- Update `is_admin()`, all RLS policies, and every RPC that currently reads `profiles.role` so they use the protected membership source and exact operation role.
- The frontend's `UserRole` and `Profile` types must not imply a single authorization role on the profile. Role memberships should be modeled separately from identity/profile data.

### Required review and tests before any database execution

1. A driver-only account cannot create or edit cargo, accept an offer as shipper, or complete a shipment as shipper.
2. A shipper-only account cannot create offers or perform driver-only shipment transitions.
3. An account with both active memberships can use both workspaces, but each operation still checks its own membership and ownership.
4. A pending, suspended, or revoked membership cannot authorize an operation.
5. A user cannot grant, revoke, activate, or change their own membership through direct table access or client-callable RPCs.
6. A client-supplied role, modified local storage, route manipulation, or forged `user_metadata` cannot change authorization.
7. An unverified driver with an active driver membership is still rejected from offer acceptance and driver operations that require verification.
8. An offer referencing a driver without active driver membership is rejected even if a legacy profile role or driver-profile row exists.
9. RLS and RPC tests cover each role/operation combination, including ownership failures and cross-account resource IDs.
10. Revocation/suspension takes effect at the server boundary; stale UI state or JWT metadata cannot preserve access.

This section is a design contract only. It does not create or execute the proposed membership table, functions, policies, or migrations.

