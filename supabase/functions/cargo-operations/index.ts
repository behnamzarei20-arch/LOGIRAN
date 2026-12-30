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
import { parseCargoOperation } from "../_shared/cargo-contract.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return optionsResponse();
  if (request.method !== "POST") return jsonResponse(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const account = await authenticateAccount(request);
    const idempotencyKey = requireIdempotencyKey(request);
    const body = await readJsonObject(request, 16_384);
    const operation = parseCargoOperation(body);

    const shipperActions = new Set([
      "create_cargo", "update_cargo", "cancel_cargo", "delete_cargo", "accept_offer",
    ]);
    if (shipperActions.has(operation.action) && !accountHasRole(account, "shipper")) {
      throw new HttpError(403, "SHIPPER_ROLE_REQUIRED");
    }
    if (operation.action === "create_offer" && !accountHasRole(account, "driver")) {
      throw new HttpError(403, "DRIVER_ROLE_REQUIRED");
    }

    const requestHash = await sha256Hex(stableStringify({
      actor_user_id: account.userId,
      action: operation.action,
      payload: operation.payload,
    }));

    const { data, error } = await admin.rpc("execute_cargo_operation", {
      p_actor_user_id: account.userId,
      p_action: operation.action,
      p_idempotency_key: idempotencyKey,
      p_request_sha256: requestHash,
      p_payload: operation.payload,
    });

    if (error) {
      const message = error.message ?? "";
      const conflictCodes = [
        "IDEMPOTENCY_KEY_REUSED", "CARGO_NOT_EDITABLE", "CARGO_NOT_OPEN",
        "CARGO_HAS_SHIPMENT", "CARGO_ALREADY_HAS_SHIPMENT", "OFFER_NOT_PENDING",
      ];
      if (conflictCodes.some((code) => message.includes(code))) {
        throw new HttpError(409, conflictCodes.find((code) => message.includes(code))!);
      }
      const forbiddenCodes = ["SHIPPER_ROLE_REQUIRED", "DRIVER_ROLE_REQUIRED", "ACTIVE_ACCOUNT_REQUIRED"];
      if (forbiddenCodes.some((code) => message.includes(code))) {
        throw new HttpError(403, forbiddenCodes.find((code) => message.includes(code))!);
      }
      const notFoundCodes = ["CARGO_NOT_FOUND", "OFFER_NOT_FOUND", "ORIGIN_CITY_NOT_FOUND",
        "DESTINATION_CITY_NOT_FOUND", "DRIVER_VEHICLE_NOT_FOUND"];
      if (notFoundCodes.some((code) => message.includes(code))) {
        throw new HttpError(404, notFoundCodes.find((code) => message.includes(code))!);
      }
      const validationCodes = [
        "CARGO_OPERATION_INVALID", "CARGO_FIELDS_INVALID", "CARGO_NOT_AVAILABLE",
        "OFFER_FIELDS_INVALID", "OFFER_PRICE_INVALID", "CANNOT_OFFER_OWN_CARGO",
        "BOTH_ROUTE_CITIES_REQUIRED",
      ];
      if (validationCodes.some((code) => message.includes(code))) {
        throw new HttpError(400, validationCodes.find((code) => message.includes(code))!);
      }
      throw new HttpError(400, "CARGO_OPERATION_REJECTED");
    }

    const result = data as {
      duplicate?: boolean;
      action?: string;
      entity_type?: string;
      entity_id?: string;
    } | null;

    return jsonResponse(result?.duplicate ? 200 : 201, {
      ok: true,
      duplicate: result?.duplicate === true,
      action: result?.action ?? operation.action,
      entity_type: result?.entity_type ?? null,
      entity_id: result?.entity_id ?? null,
    });
  } catch (error) {
    return responseForError(error);
  }
});
