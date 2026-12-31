import {
  admin,
  authenticateAccount,
  accountHasRole,
  HttpError,
  jsonResponse,
  optionsResponse,
  readJsonObject,
  requireIdempotencyKey,
  responseForError,
  sha256Hex,
  stableStringify,
} from "../_shared/runtime.ts";
import { parseCargoAdsRequest } from "../_shared/cargo-ads-contract.ts";

function mapDatabaseError(message: string): HttpError {
  const mappings: Array<[string, number]> = [
    ["SHIPPER_ROLE_REQUIRED", 403],
    ["SHIPPER_IDENTITY_VERIFICATION_REQUIRED", 403],
    ["DRIVER_ROLE_REQUIRED", 403],
    ["ACTIVE_ACCOUNT_REQUIRED", 403],
    ["CARGO_AD_NOT_FOUND", 404],
    ["ORIGIN_CITY_NOT_FOUND", 400],
    ["DESTINATION_CITY_NOT_FOUND", 400],
    ["CARGO_AD_NOT_ACTIVE", 409],
    ["CARGO_AD_OFFERS_DISABLED", 409],
    ["CARGO_AD_DRIVER_ALREADY_OFFERED", 409],
    ["CARGO_AD_VEHICLE_TYPE_MISMATCH", 409],
    ["ACTIVE_OWN_VEHICLE_REQUIRED", 403],
    ["CANNOT_OFFER_OWN_CARGO_AD", 403],
    ["IDEMPOTENCY_KEY_REUSED", 409],
    ["CARGO_AD_PAGE_INVALID", 400],
    ["CARGO_AD_FIELDS_INVALID", 400],
    ["CARGO_AD_OFFER_INVALID", 400],
    ["CARGO_AD_ROUTE_INVALID", 400],
    ["CARGO_AD_RATE_LIMITED", 429],
  ];
  for (const [code, status] of mappings) {
    if (message.includes(code)) return new HttpError(status, code);
  }
  return new HttpError(400, "CARGO_AD_OPERATION_REJECTED");
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return optionsResponse();
  if (request.method !== "POST") return jsonResponse(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const account = await authenticateAccount(request);
    const body = await readJsonObject(request, 16_384);
    const operation = parseCargoAdsRequest(body);
    const shipperActions = new Set(["create_ad", "list_my_ads", "list_offers"]);
    const driverActions = new Set(["list_ads", "submit_offer", "record_view"]);

    if (shipperActions.has(operation.action) && !accountHasRole(account, "shipper")) {
      throw new HttpError(403, "SHIPPER_ROLE_REQUIRED");
    }
    if (driverActions.has(operation.action) && !accountHasRole(account, "driver")) {
      throw new HttpError(403, "DRIVER_ROLE_REQUIRED");
    }

    if (operation.action === "create_ad") {
      const idempotencyKey = requireIdempotencyKey(request);
      const requestHash = await sha256Hex(stableStringify({
        actor_user_id: account.userId, action: operation.action, payload: operation.payload,
      }));
      const { data, error } = await admin.rpc("create_cargo_ad", {
        p_actor_user_id: account.userId,
        p_idempotency_key: idempotencyKey,
        p_request_sha256: requestHash,
        p_payload: operation.payload,
      });
      if (error) throw mapDatabaseError(error.message ?? "");
      const result = data as Record<string, unknown>;
      return jsonResponse(result?.duplicate === true ? 200 : 201, { ok: true, ...result });
    }

    if (operation.action === "list_ads") {
      const { data, error } = await admin.rpc("list_driver_cargo_ads", {
        p_actor_user_id: account.userId,
        p_limit: operation.payload.limit ?? 30,
        p_before_published_at: operation.payload.before_published_at ?? null,
        p_before_id: operation.payload.before_id ?? null,
        p_origin_city_key: operation.payload.origin_city_key ?? null,
        p_destination_city_key: operation.payload.destination_city_key ?? null,
      });
      if (error) throw mapDatabaseError(error.message ?? "");
      return jsonResponse(200, { ok: true, items: data ?? [] });
    }

    if (operation.action === "list_my_ads") {
      const { data, error } = await admin.rpc("list_owner_cargo_ads", {
        p_actor_user_id: account.userId,
      });
      if (error) throw mapDatabaseError(error.message ?? "");
      return jsonResponse(200, { ok: true, items: data ?? [] });
    }

    if (operation.action === "list_offers") {
      const { data, error } = await admin.rpc("list_owner_cargo_ad_offers", {
        p_actor_user_id: account.userId,
        p_cargo_ad_id: operation.payload.cargo_ad_id,
      });
      if (error) throw mapDatabaseError(error.message ?? "");
      return jsonResponse(200, { ok: true, items: data ?? [] });
    }

    if (operation.action === "submit_offer") {
      const idempotencyKey = requireIdempotencyKey(request);
      const requestHash = await sha256Hex(stableStringify({
        actor_user_id: account.userId, action: operation.action, payload: operation.payload,
      }));
      const { data, error } = await admin.rpc("submit_cargo_ad_offer", {
        p_actor_user_id: account.userId,
        p_idempotency_key: idempotencyKey,
        p_request_sha256: requestHash,
        p_cargo_ad_id: operation.payload.cargo_ad_id,
        p_vehicle_id: operation.payload.vehicle_id,
        p_offered_price_toman: operation.payload.offered_price_toman,
        p_message: operation.payload.message ?? null,
      });
      if (error) throw mapDatabaseError(error.message ?? "");
      const result = data as Record<string, unknown>;
      return jsonResponse(result?.duplicate === true ? 200 : 201, { ok: true, ...result });
    }

    if (operation.action === "record_view") {
      const { data, error } = await admin.rpc("record_cargo_ad_view", {
        p_actor_user_id: account.userId,
        p_cargo_ad_id: operation.payload.cargo_ad_id,
      });
      if (error) throw mapDatabaseError(error.message ?? "");
      return jsonResponse(200, { ok: true, recorded: data === true });
    }

    throw new HttpError(400, "CARGO_AD_ACTION_INVALID");
  } catch (error) {
    return responseForError(error);
  }
});
