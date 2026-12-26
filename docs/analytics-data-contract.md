# LOGIRAN analytics and operations data contract

This document describes the source-controlled foundation for future server integration.
The migrations in this change are **not applied to Supabase Production** and do not connect
the current app, admin UI, payment provider, CDN, or crash-reporting service.

## Security boundary

- New operational and analytics tables live in the non-exposed private schema.
- RLS is enabled on every new table. anon and authenticated receive no table privileges.
- Trusted Edge Functions or backend services authenticate the caller, validate the request,
  enforce business rules, then write with a server-only service role.
- Never put a service-role key in a browser, mobile app, or public environment variable.
- Staff authorization is stored separately from account/profile role fields. The
  private.has_admin_permission(permission) predicate checks the authenticated UID against
  server-managed memberships; client-editable user metadata is not an authorization source.
- Root authority is independent from staff permissions. Recovery trustees are a separate
  list and receive no operational or reporting permissions.
- The legacy profiles.role self-promotion path is blocked by a database trigger. Existing
  legacy policies are otherwise not rewritten by this foundation.
- Private support text and admin audit data must only be returned through a future,
  permission-checked server endpoint. Do not expose the private schema through PostgREST.

## Event envelope

Every event written to private.analytics_events must include:

| Field | Contract |
|---|---|
| event_name | One of the enumerated domain events in the migration |
| event_version | Version of the event payload contract |
| actor_user_id / actor_role | Identity and role established by the trusted server, never copied from an untrusted request |
| session_id | Optional opaque app-session identifier; not a device fingerprint |
| entity_type / entity_id | Optional business entity reference |
| correlation_id | Shared identifier across a multi-step operation |
| idempotency_key | Unique per logical event; retries reuse the same key |
| source | Validated app/backend source |
| occurred_at | Validated event time; recorded_at is server/database time |
| schema_version | Envelope schema version |
| metadata | Small, structured, non-sensitive event-specific attributes |

Do not place names, phone numbers, national IDs, addresses, document paths, credentials,
free-text search terms, message bodies, IP addresses, GPS coordinates, or precise location
in event metadata. The database recursively rejects common sensitive key names and caps
metadata size. This deny-list is a safety net, not a substitute for server-side schema
validation and data minimization.

Events are append-only. A correction is represented by a compensating event, not an update.
Use a stable idempotency_key for retries. Reusing a key with a different request hash must
be rejected by the backend.

## Event semantics

- Registration: emit account.registered once after the account/profile transaction commits.
- App visits: emit app.opened for a foreground app open and app.session_started /
  app.session_ended for session lifecycle. A visit, a session, and a distinct account are
  different metrics and must never be conflated.
- Identity: emit identity.submitted after the trusted server accepts a submission and
  identity.reviewed after a persisted reviewer decision. Do not copy document data or
  internal reviewer notes into analytics metadata.
- Cargo lifecycle: emit cargo.created, cargo.updated, cargo.cancelled, and cargo.deleted
  from committed server-side state changes. A deleted or cancelled cargo remains represented
  in the event history.
- Offers and shipment: emit cargo.offer_created, cargo.offer_accepted, shipment.created,
  and shipment.status_changed only after the authoritative transaction.
  private.operation_idempotency is the retry guard for state-changing operations.
- Driver search: emit driver.search_executed only after the driver explicitly presses
  Search or Pull-to-Refresh. Do not emit for typing, selecting a filter, opening the page,
  background polling, or a new cargo arriving. Store only canonical city/province snapshot,
  interaction type, and result count; never store the raw query. Results must remain stable
  until explicit Search or refresh.
- Subscription: insert private.subscription_purchases only after verified provider success.
  A row means a successful purchase; the model intentionally has no failed-payment or
  refund state. The subscription duration is 1, 2, or 3 months, with amount_toman, buyer role,
  provider reference, purchase time, and idempotency key.
- Support: calls are immutable contact events. If follow-up is required, create a separate
  ticket and link it on the contact event. Reports do not require a direct reply to the
  reporter. Feedback-to-ticket conversion creates a new ticket and preserves the original
  feedback case.
- Admin: write an admin_audit_events row for permission changes, assignment, referral,
  decisions, status changes, and other security-relevant operations. Do not treat raw click
  counts as admin performance.

## Geographic model

private.geo_places is the canonical city catalogue. Its stable city_key must be managed
by a trusted adapter using the existing Iran location catalogue as the source of names and
province/county IDs. The current client catalogue has county IDs but does not define a
stable ID for every city; do not fabricate one from display text without a normalization
and collision policy.

private.cargo_route_snapshots stores immutable, versioned origin/destination snapshots
for each cargo. It intentionally has no cascading foreign key to public.cargo, so a
deleted cargo's route history can remain available for aggregate analysis. Do not store
latitude, longitude, GPS traces, live location, or device movement.

Search geography and cargo geography are different measures:
- Cargo origin/destination counts come from committed cargo route snapshots/events.
- Driver search geography comes only from explicit driver.search_executed events.
- Report distinct drivers, search executions, result counts, and zero-result searches
  separately. Deduplicate retries by idempotency key.
- Route supply/demand comparisons must use a documented common time window and city-key
  mapping version.

## Cargo and shipment invariant

A cargo can have at most one shipment for its entire lifetime, including if that shipment
is cancelled. The migration adds a unique index on public.shipments(cargo_id). It first
checks for historical duplicates and aborts rather than silently deleting or merging rows.
A repost is a new cargo record and can have its own shipment.

## Support case lifecycle

- Tickets: new, in_progress, waiting_user, waiting_root, closed.
- Reports: received, in_review, referred, action_taken, closed, rejected.
- Feedback: new, in_review, referred, accepted, in_progress, completed, archived.
- Closing/resolving requires a recorded resolved_at; the final result belongs in a case event
  and resolution_summary.
- Internal notes are never returned as reporter-visible messages.
- A referral does not replace the original case. A ticket referred to root remains open in
  waiting_root until a decision is recorded.
- Calls are stored separately and may link to a follow-up ticket.

## Reporting definitions to preserve

- Popular subscription duration is ranked by count of successful purchase rows, not sales value.
- Revenue is the sum of confirmed subscription purchase amounts, grouped by duration and buyer role.
- No refund or failed-transaction metric is part of this model.
- User visits, sessions, registered accounts, active users, and returning users are separate
  metrics. Retention cohorts require valid session/event history.
- Cargo creation/cancellation/deletion are event flows; current cargo status is a point-in-time
  snapshot. Do not mix the two.
- Average identity review wait uses reviewed_at - submitted_at for completed review records,
  with a stated date window and exclusion policy for still-open submissions.
- Infrastructure traffic, API latency/P95, error rate, and crash metrics require their actual
  hosting/CDN/API/crash telemetry source. Do not synthesize them from app events or Demo values.

## Future integration sequence

1. Seed and version the canonical city catalogue from the existing location data.
2. Implement trusted server adapters for event ingestion, idempotency, cargo route snapshots,
   and purchase confirmation.
3. Integrate identity/support/admin audit events at the transaction boundary.
4. Add permission-checked report RPCs/views; root authority sees the whole report, while each
   staff role sees only its authorized domain.
5. Connect infrastructure telemetry to its real provider.
6. Build the single-page admin reports UI only after the data sources, definitions, and
   access checks have been verified.

No dashboard chart should display live-looking values until its source is connected. If data
is absent, show “داده کافی موجود نیست”; Demo data must remain clearly isolated and removable.


## Admin analytics read model

private.get_admin_analytics_report(verified_actor_id, from, to) is a private, service-role-only read function.
A future trusted server adapter must validate the Supabase access token first and pass the verified
user id; the browser must never call this function with a service-role key. The function checks
the server-managed root authority or staff membership for each analytics domain and returns
only the scopes the actor is allowed to read.

Available report scopes:
- operations: cargo/shipment lifecycle events, explicit driver searches,
  canonical origin/destination aggregates, and popular route counts.
- identity: identity submission/review event timeline. Review duration is not
  calculated until a trustworthy submitted timestamp is part of the persisted contract.
- finance: successful subscription purchases and revenue by plan duration
  and buyer role only.
- support and technical currently return an explicit unavailable marker.
  Infrastructure traffic, API latency/P95, error and crash reporting must come from provider telemetry.

The single-page admin reports UI uses shared date-range controls and responsive, intentionally
asymmetric chart panels. Empty sources display “داده کافی موجود نیست”; no Demo values are
substituted into production reports. This migration is source-controlled only and has not been
applied to Supabase Production.
