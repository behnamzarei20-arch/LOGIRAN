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
import { parseClientEvent } from "../_shared/event-contract.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return optionsResponse();
  if (request.method !== "POST") return jsonResponse(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const account = await authenticateAccount(request);
    const idempotencyKey = requireIdempotencyKey(request);
    const source = request.headers.get("x-logiran-source");
    const body = await readJsonObject(request, 8_192);
    const event = parseClientEvent(body, source);

    if (event.eventName === "driver.search_executed" && !accountHasRole(account, "driver")) {
      throw new HttpError(403, "DRIVER_ROLE_REQUIRED");
    }

    const requestHash = await sha256Hex(stableStringify({
      actor_user_id: account.userId,
      event_name: event.eventName,
      occurred_at: event.occurredAt,
      session_id: event.sessionId,
      interaction_type: event.interactionType,
      result_count: event.resultCount,
      city_key: event.cityKey,
      source: event.source,
    }));

    const { data, error } = await admin.rpc("record_client_event", {
      p_actor_user_id: account.userId,
      p_event_name: event.eventName,
      p_idempotency_key: idempotencyKey,
      p_request_sha256: requestHash,
      p_source: event.source,
      p_occurred_at: event.occurredAt,
      p_session_id: event.sessionId,
      p_interaction_type: event.interactionType,
      p_result_count: event.resultCount,
      p_city_key: event.cityKey,
    });

    if (error) {
      const message = error.message ?? "";
      if (message.includes("IDEMPOTENCY_KEY_REUSED")) throw new HttpError(409, "IDEMPOTENCY_KEY_REUSED");
      if (message.includes("CITY_KEY_NOT_FOUND")) throw new HttpError(400, "CITY_KEY_NOT_FOUND");
      if (message.includes("ACTIVE_ACCOUNT_REQUIRED")) throw new HttpError(403, "ACTIVE_ACCOUNT_REQUIRED");
      throw new HttpError(400, "EVENT_REJECTED");
    }

    const result = data as { duplicate?: boolean; event_id?: string } | null;
    return jsonResponse(result?.duplicate ? 200 : 201, {
      ok: true,
      duplicate: result?.duplicate === true,
      event_id: result?.event_id ?? null,
    });
  } catch (error) {
    return responseForError(error);
  }
});
