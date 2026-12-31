import {
  admin,
  authenticateActiveUser,
  HttpError,
  jsonResponse,
  optionsResponse,
  readJsonObject,
  requireIdempotencyKey,
  responseForError,
  sha256Hex,
  stableStringify,
} from "../_shared/runtime.ts";
import { parseShipmentTransition } from "../_shared/shipment-contract.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return optionsResponse();
  if (request.method !== "POST") return jsonResponse(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const account = await authenticateActiveUser(request);
    const idempotencyKey = requireIdempotencyKey(request);
    const operation = parseShipmentTransition(await readJsonObject(request, 8_192));

    const requestHash = await sha256Hex(stableStringify({
      actor_user_id: account.userId,
      shipment_id: operation.shipmentId,
      action: operation.action,
      reason: operation.reason,
    }));

    const { data, error } = await admin.rpc("execute_shipment_transition", {
      p_actor_user_id: account.userId,
      p_shipment_id: operation.shipmentId,
      p_action: operation.action,
      p_idempotency_key: idempotencyKey,
      p_request_sha256: requestHash,
      p_reason: operation.reason,
    });

    if (error) {
      const message = error.message ?? "";
      const conflictCodes = ["IDEMPOTENCY_KEY_REUSED", "SHIPMENT_TRANSITION_CONFLICT"];
      if (conflictCodes.some((code) => message.includes(code))) {
        throw new HttpError(409, conflictCodes.find((code) => message.includes(code))!);
      }
      const forbiddenCodes = [
        "ACTIVE_ACCOUNT_REQUIRED", "DRIVER_ROLE_REQUIRED", "SHIPPER_ROLE_REQUIRED",
        "SHIPMENT_PARTICIPANT_REQUIRED", "OPERATIONS_MANAGE_REQUIRED",
      ];
      if (forbiddenCodes.some((code) => message.includes(code))) {
        throw new HttpError(403, forbiddenCodes.find((code) => message.includes(code))!);
      }
      if (message.includes("SHIPMENT_NOT_FOUND") || message.includes("CARGO_NOT_FOUND")) {
        throw new HttpError(404, "SHIPMENT_NOT_FOUND");
      }
      const validationCodes = [
        "SHIPMENT_TRANSITION_INVALID", "SHIPMENT_ID_INVALID", "SHIPMENT_ACTION_INVALID",
        "SHIPMENT_REASON_INVALID", "CANCELLATION_REASON_INVALID",
        "CANCELLATION_REASON_REQUIRED",
      ];
      if (validationCodes.some((code) => message.includes(code))) {
        throw new HttpError(400, validationCodes.find((code) => message.includes(code))!);
      }
      throw new HttpError(400, "SHIPMENT_TRANSITION_REJECTED");
    }

    const result = data as {
      duplicate?: boolean;
      action?: string;
      entity_type?: string;
      entity_id?: string;
      status?: string;
    } | null;

    return jsonResponse(200, {
      ok: true,
      duplicate: result?.duplicate === true,
      action: result?.action ?? operation.action,
      entity_type: result?.entity_type ?? "shipment",
      entity_id: result?.entity_id ?? operation.shipmentId,
      status: result?.status ?? null,
    });
  } catch (error) {
    return responseForError(error);
  }
});
