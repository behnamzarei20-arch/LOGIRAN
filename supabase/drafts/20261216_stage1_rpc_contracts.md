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
- Payload is descriptive data only. It must not override status, owner, actor, commission, price agreement, or other server-controlled fields.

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
Atomically accept one driver's pending offer for a cargo owned by the authenticated shipper, create exactly one active shipment, reject competing pending offers, assign the cargo, and create the initial shipment event.

### Inputs
- `p_offer_id uuid` — required offer identifier.
- No caller ID, cargo ID, shipper ID, driver ID, vehicle ID, commission, agreed price, or status is accepted as trusted input. These values are read from locked database rows.

### Authorization and validation
1. Require non-NULL `auth.uid()`.
2. Read the offer's cargo identifier, then acquire locks in the canonical order: cargo row first, offer row second. Re-read/revalidate the offer after locking. All workflows touching both rows must use the same lock order.
3. Require `cargo.shipper_id = auth.uid()` and the caller's permitted shipper role. Admin impersonation is not part of this MVP contract.
4. Require cargo status = `open`.
5. Require offer status = `pending` and that the offer still belongs to the locked cargo.
6. Require the driver profile to satisfy the product's verified-driver rule and the selected vehicle to belong to that driver and have an eligible status. The baseline vehicle FK is nullable; the product must decide whether an offer without a vehicle is ever eligible. MVP proposal: reject offers with NULL vehicle_id.
7. Validate vehicle capacity/type against cargo requirements using authoritative database values.
8. Require no existing active shipment for the cargo. The partial unique index on shipments is the final concurrency guard, not the primary validation mechanism.
9. Read agreed price and commission values from the accepted offer/cargo and the active commission configuration according to one documented pricing rule. Do not accept these values from the client.

### Atomic write sequence
Within the same transaction:
1. Set selected offer to `accepted`.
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
- `OFFER_NOT_PENDING`
- `DRIVER_NOT_ELIGIBLE`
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
3. Check whether event_id already exists before attempting a new state change:
   - If it exists for the same shipment and same authenticated actor, return `DUPLICATE_IGNORED` with the current shipment status/version.
   - If it exists for another shipment or actor, return `IDEMPOTENCY_KEY_REUSE`; do not disclose the other event's private details.
4. Lock the shipment row `FOR UPDATE`.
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

- This is a proposed MVP state machine, not yet a user-approved business rule.
- Cancellation after pickup is deliberately excluded from the initial matrix. It needs a separately approved operational policy and may require admin review.
- `created` is retained in the baseline enum but is not emitted by this function; `accept_offer` creates the shipment directly in `accepted` state with its initial event.
- `note` is not a state transition and should use a separate append-only note RPC if the product needs it. It must not increment shipment version unless the shipment row itself changes.
- No transition out of `completed` or `cancelled` is allowed.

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
- `client_sequence` is informational/order metadata within an owner/device/shipment queue; it is not globally unique and must not be used as the idempotency key.
- The current schema does not include a device/install identifier. Do not claim per-device sequence uniqueness until that contract is added.
- Queue ownership and actor identity are server-derived from the current authenticated session. Events queued by user A must never be submitted after user B logs in.
- A version conflict is not automatically replayed against a newer state; the client must refresh the shipment and request user resolution.

## 4. Supporting RPCs required before restoring application workflows

These are required because the hardening draft revokes direct client writes:

| RPC | Proposed input | Core authorization / server controls |
|---|---|---|
| `create_cargo` | cargo business fields only | shipper role; shipper_id from auth.uid(); derive route metadata and commission server-side; status forced to open |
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

### Offer acceptance
1. Owner accepts a pending offer: exactly one shipment, one accepted offer, other pending offers rejected, cargo assigned, initial event present.
2. Non-owner attempts acceptance: denied and no rows changed.
3. Offer is not pending or cargo not open: rejected and no rows changed.
4. Two concurrent acceptances for the same cargo: at most one shipment and one accepted offer.
5. Driver unverified, vehicle inactive/not owned/wrong capacity: denied and no rows changed.
6. Failure injected between each write step: transaction leaves no partial state.
7. Repeated request after success: no second shipment.

### Shipment event
1. Valid transition by assigned actor: status, event and version change together.
2. Wrong actor: denied; no event and no version change.
3. Stale expected version: VERSION_CONFLICT; no event and no status change.
4. Same event_id repeated by same actor: DUPLICATE_IGNORED; no second version increment.
5. Same event_id reused for another shipment/actor: IDEMPOTENCY_KEY_REUSE.
6. Invalid transition and terminal-state transition: rejected with no writes.
7. Concurrent distinct events with the same expected version: at most one applies; the other receives VERSION_CONFLICT.
8. Rollback test: forced event insert/update failure leaves neither half persisted.
9. User A logs out and user B logs in: A's queued events are not submitted under B's session.

### Privilege and security tests
- `anon` cannot execute either RPC.
- `authenticated` can execute only the intended signatures.
- No PUBLIC EXECUTE remains.
- Caller cannot forge actor/owner/shipper/driver IDs or status fields.
- Definer function owner and effective privileges are inspected in the target database.
- RLS/GRANT/REVOKE tests cover direct table writes, including TRUNCATE, for all 13 tables.

## 7. Decisions still required before SQL implementation

1. Confirm whether an offer without `vehicle_id` is always ineligible (MVP proposal: yes).
2. Confirm driver eligibility requirements and whether profile verification is mandatory before offer acceptance.
3. Confirm commission snapshot rule at acceptance (offer snapshot vs current active commission setting).
4. Approve or revise the proposed shipment transition/actor matrix, especially cancellation policy.
5. Decide whether acceptance needs a client request idempotency key and a small idempotency table.
6. Decide whether a separate append-only shipment note RPC is needed.
7. Decide whether queue sequence requires a `device_id` / installation identifier.

## 8. Execution boundary

This document is design-only. It does not create SQL functions, modify the database, run tests, create a migration history entry, or grant any new database privilege. The schema-hardening draft remains non-executable until RPC implementations, static review, local PostgreSQL tests, RLS/privilege tests, and explicit final approval are complete.
