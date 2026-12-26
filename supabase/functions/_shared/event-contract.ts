export type ClientEventName =
  | "app.opened"
  | "app.session_started"
  | "app.session_ended"
  | "driver.search_executed";

export type ClientEventInput = {
  eventName: ClientEventName;
  occurredAt: string;
  sessionId: string | null;
  interactionType: "search" | "refresh" | null;
  resultCount: number | null;
  cityKey: string | null;
  source: "web" | "android" | "ios";
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function parseClientEvent(
  value: unknown,
  sourceValue: string | null,
  nowMs = Date.now(),
): ClientEventInput {
  if (!isRecord(value)) throw new Error("EVENT_BODY_INVALID");
  const allowed = new Set([
    "event_name", "occurred_at", "session_id", "interaction_type", "result_count", "city_key",
  ]);
  if (Object.keys(value).some((key) => !allowed.has(key))) {
    throw new Error("EVENT_FIELDS_INVALID");
  }

  if (sourceValue !== "web" && sourceValue !== "android" && sourceValue !== "ios") {
    throw new Error("EVENT_SOURCE_INVALID");
  }
  const eventName = value.event_name;
  if (
    eventName !== "app.opened" &&
    eventName !== "app.session_started" &&
    eventName !== "app.session_ended" &&
    eventName !== "driver.search_executed"
  ) {
    throw new Error("EVENT_NAME_INVALID");
  }

  const occurredAt = value.occurred_at === undefined
    ? new Date(nowMs).toISOString()
    : value.occurred_at;
  if (typeof occurredAt !== "string" || !Number.isFinite(Date.parse(occurredAt))) {
    throw new Error("EVENT_TIME_INVALID");
  }
  const occurredMs = Date.parse(occurredAt);
  if (occurredMs < nowMs - 7 * 24 * 60 * 60 * 1000 || occurredMs > nowMs + 5 * 60 * 1000) {
    throw new Error("EVENT_TIME_OUT_OF_RANGE");
  }

  let sessionId: string | null = null;
  if (value.session_id !== undefined && value.session_id !== null) {
    if (typeof value.session_id !== "string" || !UUID_PATTERN.test(value.session_id)) {
      throw new Error("SESSION_ID_INVALID");
    }
    sessionId = value.session_id;
  }

  if (eventName === "driver.search_executed") {
    if (value.interaction_type !== "search" && value.interaction_type !== "refresh") {
      throw new Error("SEARCH_INTERACTION_INVALID");
    }
    if (typeof value.result_count !== "number" || !Number.isInteger(value.result_count) ||
      value.result_count < 0 || value.result_count > 10_000) {
      throw new Error("SEARCH_RESULT_COUNT_INVALID");
    }
    let cityKey: string | null = null;
    if (value.city_key !== undefined && value.city_key !== null) {
      if (typeof value.city_key !== "string" || value.city_key.length < 1 || value.city_key.length > 120) {
        throw new Error("SEARCH_CITY_INVALID");
      }
      cityKey = value.city_key;
    }
    return {
      eventName,
      occurredAt: new Date(occurredMs).toISOString(),
      sessionId,
      interactionType: value.interaction_type,
      resultCount: value.result_count as number,
      cityKey,
      source: sourceValue,
    };
  }

  if (
    value.interaction_type !== undefined || value.result_count !== undefined ||
    value.city_key !== undefined
  ) {
    throw new Error("APP_EVENT_FIELDS_INVALID");
  }

  return {
    eventName,
    occurredAt: new Date(occurredMs).toISOString(),
    sessionId,
    interactionType: null,
    resultCount: null,
    cityKey: null,
    source: sourceValue,
  };
}
