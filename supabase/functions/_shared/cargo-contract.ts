export type CargoAction =
  | "create_cargo"
  | "update_cargo"
  | "cancel_cargo"
  | "delete_cargo"
  | "create_offer"
  | "accept_offer";

export type CargoOperationInput = {
  action: CargoAction;
  payload: Record<string, unknown>;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CARGO_TYPES = new Set([
  "general", "construction", "food", "industrial", "agricultural",
  "hazardous", "refrigerated", "vehicles", "other",
]);
const VEHICLE_TYPES = new Set([
  "truck_light", "truck_medium", "truck_heavy", "trailer", "pickup", "van", "any",
]);
const LOADING_TYPES = new Set(["manual", "forklift", "crane", "ramp"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function checkKeys(payload: Record<string, unknown>, allowed: string[]) {
  if (Object.keys(payload).some((key) => !allowed.includes(key))) {
    throw new Error("CARGO_FIELDS_INVALID");
  }
}

function requireUuid(value: unknown, code: string): string {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) throw new Error(code);
  return value;
}

function requireText(value: unknown, max: number, code: string): string {
  if (typeof value !== "string" || value.trim().length < 1 || value.length > max) {
    throw new Error(code);
  }
  return value.trim();
}

function optionalText(value: unknown, max: number, code: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.length > max) throw new Error(code);
  return value;
}

function requireDate(value: unknown, code: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(code);
  const parsed = new Date(value + "T00:00:00.000Z");
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(code);
  }
  return value;
}

function optionalDate(value: unknown, code: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  return requireDate(value, code);
}

function optionalNumber(value: unknown, code: string, min = 0): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < min) throw new Error(code);
  return value;
}

function validateCargoFields(payload: Record<string, unknown>, creating: boolean) {
  if (payload.title !== undefined || creating) requireText(payload.title, 180, "CARGO_TITLE_INVALID");
  if (payload.origin_city_key !== undefined || creating) {
    requireText(payload.origin_city_key, 120, "CARGO_ORIGIN_CITY_INVALID");
  }
  if (payload.destination_city_key !== undefined || creating) {
    requireText(payload.destination_city_key, 120, "CARGO_DESTINATION_CITY_INVALID");
  }
  if (payload.cargo_type !== undefined || creating) {
    if (typeof payload.cargo_type !== "string" || !CARGO_TYPES.has(payload.cargo_type)) {
      throw new Error("CARGO_TYPE_INVALID");
    }
  }
  if (payload.loading_type !== undefined || creating) {
    if (typeof payload.loading_type !== "string" || !LOADING_TYPES.has(payload.loading_type)) {
      throw new Error("CARGO_LOADING_TYPE_INVALID");
    }
  }
  if (payload.pickup_date !== undefined || creating) requireDate(payload.pickup_date, "CARGO_PICKUP_DATE_INVALID");
  if (payload.delivery_date !== undefined) optionalDate(payload.delivery_date, "CARGO_DELIVERY_DATE_INVALID");
  if (payload.weight_kg !== undefined) {
    if (payload.weight_kg === null && !creating) throw new Error("CARGO_WEIGHT_INVALID");
    optionalNumber(payload.weight_kg, "CARGO_WEIGHT_INVALID");
  }
  if (payload.volume !== undefined) optionalNumber(payload.volume, "CARGO_VOLUME_INVALID");
  if (payload.price_toman !== undefined) {
    if (payload.price_toman === null && !creating) throw new Error("CARGO_PRICE_INVALID");
    optionalNumber(payload.price_toman, "CARGO_PRICE_INVALID");
  }
  if (payload.required_vehicle_type !== undefined && payload.required_vehicle_type !== null &&
    payload.required_vehicle_type !== "") {
    if (typeof payload.required_vehicle_type !== "string" || !VEHICLE_TYPES.has(payload.required_vehicle_type)) {
      throw new Error("CARGO_VEHICLE_TYPE_INVALID");
    }
  }
  if (payload.description !== undefined) optionalText(payload.description, 4000, "CARGO_DESCRIPTION_INVALID");
  if (payload.insurance_required !== undefined && typeof payload.insurance_required !== "boolean") {
    throw new Error("CARGO_INSURANCE_FLAG_INVALID");
  }
}

export function parseCargoOperation(value: unknown): CargoOperationInput {
  if (!isRecord(value) || typeof value.action !== "string") throw new Error("CARGO_OPERATION_INVALID");
  const { action, ...payload } = value;
  if (
    action !== "create_cargo" && action !== "update_cargo" &&
    action !== "cancel_cargo" && action !== "delete_cargo" &&
    action !== "create_offer" && action !== "accept_offer"
  ) {
    throw new Error("CARGO_ACTION_INVALID");
  }

  if (action === "create_cargo") {
    checkKeys(payload, [
      "title", "description", "origin_city_key", "destination_city_key", "cargo_type",
      "weight_kg", "volume", "required_vehicle_type", "loading_type", "pickup_date",
      "delivery_date", "price_toman", "insurance_required",
    ]);
    validateCargoFields(payload, true);
  } else if (action === "update_cargo") {
    checkKeys(payload, [
      "cargo_id", "title", "description", "origin_city_key", "destination_city_key", "cargo_type",
      "weight_kg", "volume", "required_vehicle_type", "loading_type", "pickup_date",
      "delivery_date", "price_toman", "insurance_required",
    ]);
    requireUuid(payload.cargo_id, "CARGO_ID_INVALID");
    if (Object.keys(payload).length < 2) throw new Error("CARGO_UPDATE_EMPTY");
    if (
      (payload.origin_city_key === undefined) !== (payload.destination_city_key === undefined)
    ) throw new Error("BOTH_ROUTE_CITIES_REQUIRED");
    validateCargoFields(payload, false);
  } else if (action === "cancel_cargo" || action === "delete_cargo") {
    checkKeys(payload, ["cargo_id"]);
    requireUuid(payload.cargo_id, "CARGO_ID_INVALID");
  } else if (action === "create_offer") {
    checkKeys(payload, ["cargo_id", "vehicle_id", "offered_price_toman", "message", "estimated_pickup_time"]);
    requireUuid(payload.cargo_id, "CARGO_ID_INVALID");
    if (optionalNumber(payload.offered_price_toman, "OFFER_PRICE_INVALID", Number.MIN_VALUE) === null) {
      throw new Error("OFFER_PRICE_INVALID");
    }
    if (payload.vehicle_id !== undefined && payload.vehicle_id !== null && payload.vehicle_id !== "") {
      requireUuid(payload.vehicle_id, "OFFER_VEHICLE_ID_INVALID");
    }
    optionalText(payload.message, 500, "OFFER_MESSAGE_INVALID");
    optionalText(payload.estimated_pickup_time, 120, "OFFER_PICKUP_TIME_INVALID");
  } else {
    checkKeys(payload, ["offer_id"]);
    requireUuid(payload.offer_id, "OFFER_ID_INVALID");
  }

  return { action, payload };
}
