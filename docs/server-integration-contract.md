# LOGIRAN server write boundary

This stage adds server-side contracts only. It does not wire the current web or Android
client to these endpoints, deploy Edge Functions, or apply SQL to Supabase Production.

## Edge Function authentication

Both user-facing functions require a Supabase user JWT in the Authorization header.
The Edge Functions authenticate the token through Supabase Auth, then read the current
active profile role from the database. The request body cannot choose the actor ID or role.
The service-role key exists only in Edge Function environment variables.

- POST /functions/v1/event-ingest
- POST /functions/v1/cargo-operations

Both functions keep verify_jwt enabled. Browser CORS is limited to the required request
headers and methods; no cookie credentials are used.

## Event ingestion

Every request requires Idempotency-Key and x-logiran-source (web, android or ios).

Allowed event names:
- app.opened
- app.session_started
- app.session_ended
- driver.search_executed

For driver.search_executed, interaction_type must be search or refresh and result_count
must be an integer from 0 to 10,000. city_key is optional, but when supplied it must
resolve to an active canonical entry in private.geo_places.

The endpoint deliberately rejects unknown fields, metadata, raw search strings, names,
phone numbers, addresses, tokens, document paths, IPs, and GPS fields. It accepts a
search event only when the caller's current account role is driver. The app must invoke
this endpoint only after an explicit Search or Pull-to-Refresh action. Do not call it
when a filter is typed or selected, on page open, or from background polling.

Client event timestamps are limited to the last seven days and five minutes in the future.
recorded_at is assigned by PostgreSQL. Reusing an idempotency key with a different
canonical request hash is rejected.

## Cargo operations

Every request requires Idempotency-Key. The server derives the actor and checks the
active profile role. The database RPC rechecks ownership, status, field allowlists,
city catalogue references, and the operation idempotency key inside one transaction.

Supported actions:
- create_cargo: shipper only; requires canonical origin and destination city keys.
- update_cargo: shipper owner only; only open cargo may be edited. A route change requires
  both city keys and writes a new immutable route snapshot.
- cancel_cargo: shipper owner only; only open cargo without a shipment may be cancelled.
- delete_cargo: shipper owner only; only open cargo without a shipment may be deleted.
  The route snapshot and event history survive.
- create_offer: driver only; the cargo must be open and any vehicle must belong to the driver.
- accept_offer: shipper owner only; offer acceptance, rejection of competing pending offers,
  shipment creation, cargo status update, shipment event, analytics events, and idempotency
  result are committed in one database transaction.

A cargo may have no more than one shipment for its entire lifetime. The existing unique
index remains the final database-level guard, including cancelled shipments. Reposting
requires a new cargo record.

The client must not bypass these RPCs for the supported state transitions once integration
is enabled. Existing direct client writes are not silently redirected by this change.

## Subscription payment boundary

The provider-independent database flow is:
1. A trusted server creates a purchase intent with buyer, role, plan, exact amount, provider,
   idempotency key, and expiry.
2. The selected provider adapter creates checkout and the trusted server attaches the
   provider checkout reference to that intent.
3. The provider adapter verifies its documented webhook signature and independently
   confirms settlement with the provider's server-to-server verification API.
4. The adapter supplies only purchase intent ID, provider ID, provider checkout reference,
   and provider-confirmed time to the restricted record RPC.
5. The database reads buyer, role, plan, and amount from the server-created intent, records
   the successful purchase once, and marks the intent consumed.

No client-supplied buyer ID, plan, amount, or claimed payment status is accepted at the
confirmation boundary. The purchase table has no failed-payment or refund state.

No concrete provider is configured because the provider name and API/signature contract
have not been supplied. There is intentionally no public webhook endpoint yet. See
payment-provider-adapter.md.

## Current integration status

- SQL RPCs and Edge Function source are in the repository.
- Deno contract tests and PostgreSQL migration tests run in CI.
- The current web and Android apps are not yet calling these functions.
- The city catalogue must be seeded from the existing Iran locations data before cargo
  create/update and city-specific search analytics can accept canonical city keys.
- No Supabase Production migration or Edge Function deployment is performed by this stage.
