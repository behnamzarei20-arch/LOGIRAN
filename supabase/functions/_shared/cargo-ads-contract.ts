export type CargoAdAction =
  | "create_ad"
  | "list_ads"
  | "list_my_ads"
  | "list_offers"
  | "submit_offer"
  | "record_view";

type JsonObject = Record<string, unknown>;
type CreatePayload = {
  origin_city_key: string;
  destination_city_key: string;
  goods_type: string;
  load_kind: "partial" | "full";
  quantity: number;
  quantity_unit: "kg" | "ton";
  required_vehicle_type: "truck_light" | "truck_medium" | "truck_heavy" | "trailer" | "pickup" | "van" | "any";
  price_amount: number;
  price_basis: "total" | "per_ton";
  description?: string | null;
  route_distance_km: number;
  accept_offers: boolean;
};

export type CargoAdsRequest =
  | { action: "create_ad"; payload: CreatePayload }
  | { action: "list_ads"; payload: { limit?: number; before_published_at?: string | null; before_id?: string | null; origin_city_key?: string | null; destination_city_key?: string | null } }
  | { action: "list_my_ads"; payload: Record<string, never> }
  | { action: "list_offers"; payload: { cargo_ad_id: string } }
  | { action: "submit_offer"; payload: { cargo_ad_id: string; vehicle_id: string; offered_price_toman: number; message?: string | null } }
  | { action: "record_view"; payload: { cargo_ad_id: string } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CITY_KEY = /^[A-Za-z0-9:_-]{1,120}$/;
const VEHICLES = new Set(["truck_light", "truck_medium", "truck_heavy", "trailer", "pickup", "van", "any"]);

function isObject(value: unknown): value is JsonObject {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function keysOnly(value: JsonObject, allowed: string[]) {
  if (Object.keys(value).some((key) => !allowed.includes(key))) throw new Error("CARGO_AD_FIELDS_INVALID");
}
function text(value: unknown, min: number, max: number, code: string): string {
  if (typeof value !== "string" || value.trim().length < min || value.length > max) throw new Error(code);
  return value.trim();
}
function cityKey(value: unknown, code: string): string {
  if (typeof value !== "string" || !CITY_KEY.test(value)) throw new Error(code);
  return value;
}
function uuid(value: unknown, code: string): string {
  if (typeof value !== "string" || !UUID.test(value)) throw new Error(code);
  return value;
}
function positive(value: unknown, max: number, code: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > max) throw new Error(code);
  return value;
}
function optionalText(value: unknown, max: number, code: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  return text(value, 0, max, code);
}
function parseCreate(value: unknown): CreatePayload {
  if (!isObject(value)) throw new Error("CARGO_AD_FIELDS_INVALID");
  keysOnly(value, [
    "origin_city_key", "destination_city_key", "goods_type", "load_kind", "quantity",
    "quantity_unit", "required_vehicle_type", "price_amount", "price_basis",
    "description", "route_distance_km", "accept_offers",
  ]);
  const origin_city_key = cityKey(value.origin_city_key, "CARGO_AD_ORIGIN_INVALID");
  const destination_city_key = cityKey(value.destination_city_key, "CARGO_AD_DESTINATION_INVALID");
  if (origin_city_key === destination_city_key) throw new Error("CARGO_AD_ROUTE_INVALID");
  if (value.load_kind !== "partial" && value.load_kind !== "full") throw new Error("CARGO_AD_KIND_INVALID");
  const quantity_unit = value.quantity_unit;
  if (quantity_unit !== "kg" && quantity_unit !== "ton") throw new Error("CARGO_AD_UNIT_INVALID");
  if ((value.load_kind === "partial" && quantity_unit !== "kg") ||
    (value.load_kind === "full" && quantity_unit !== "ton")) throw new Error("CARGO_AD_UNIT_MISMATCH");
  if (typeof value.required_vehicle_type !== "string" || !VEHICLES.has(value.required_vehicle_type)) {
    throw new Error("CARGO_AD_VEHICLE_TYPE_INVALID");
  }
  if (value.price_basis !== "total" && value.price_basis !== "per_ton") throw new Error("CARGO_AD_PRICE_BASIS_INVALID");
  if (typeof value.accept_offers !== "boolean") throw new Error("CARGO_AD_OFFERS_FLAG_INVALID");
  const route_distance_km = value.route_distance_km;
  if (typeof route_distance_km !== "number" || !Number.isFinite(route_distance_km) ||
    route_distance_km < 0 || route_distance_km > 10000) throw new Error("CARGO_AD_DISTANCE_INVALID");
  return {
    origin_city_key,
    destination_city_key,
    goods_type: text(value.goods_type, 1, 120, "CARGO_AD_GOODS_INVALID"),
    load_kind: value.load_kind,
    quantity: positive(value.quantity, value.load_kind === "partial" ? 100000000 : 100000, "CARGO_AD_QUANTITY_INVALID"),
    quantity_unit,
    required_vehicle_type: value.required_vehicle_type as CreatePayload["required_vehicle_type"],
    price_amount: positive(value.price_amount, 1000000000000000000, "CARGO_AD_PRICE_INVALID"),
    price_basis: value.price_basis,
    description: optionalText(value.description, 4000, "CARGO_AD_DESCRIPTION_INVALID"),
    route_distance_km,
    accept_offers: value.accept_offers,
  };
}

export function parseCargoAdsRequest(value: unknown): CargoAdsRequest {
  if (!isObject(value) || typeof value.action !== "string") throw new Error("CARGO_AD_REQUEST_INVALID");
  keysOnly(value, ["action", "payload"]);
  const action = value.action;
  const payload = value.payload === undefined ? {} : value.payload;
  if (!isObject(payload)) throw new Error("CARGO_AD_FIELDS_INVALID");

  switch (action) {
    case "create_ad":
      return { action, payload: parseCreate(payload) };
    case "list_ads": {
      keysOnly(payload, ["limit", "before_published_at", "before_id", "origin_city_key", "destination_city_key"]);
      const limit = payload.limit === undefined ? 30 : payload.limit;
      if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw new Error("CARGO_AD_PAGE_INVALID");
      }
      const before_published_at = payload.before_published_at == null ? null : text(payload.before_published_at, 1, 40, "CARGO_AD_CURSOR_INVALID");
      if (before_published_at && !Number.isFinite(Date.parse(before_published_at))) throw new Error("CARGO_AD_CURSOR_INVALID");
      const before_id = payload.before_id == null ? null : uuid(payload.before_id, "CARGO_AD_CURSOR_INVALID");
      if ((before_published_at === null) !== (before_id === null)) throw new Error("CARGO_AD_CURSOR_INVALID");
      return {
        action,
        payload: {
          limit,
          before_published_at,
          before_id,
          origin_city_key: payload.origin_city_key == null ? null : cityKey(payload.origin_city_key, "CARGO_AD_ORIGIN_INVALID"),
          destination_city_key: payload.destination_city_key == null ? null : cityKey(payload.destination_city_key, "CARGO_AD_DESTINATION_INVALID"),
        },
      };
    }
    case "list_my_ads":
      keysOnly(payload, []);
      return { action, payload: {} };
    case "list_offers":
    case "record_view":
      keysOnly(payload, ["cargo_ad_id"]);
      return { action, payload: { cargo_ad_id: uuid(payload.cargo_ad_id, "CARGO_AD_ID_INVALID") } };
    case "submit_offer":
      keysOnly(payload, ["cargo_ad_id", "vehicle_id", "offered_price_toman", "message"]);
      return {
        action,
        payload: {
          cargo_ad_id: uuid(payload.cargo_ad_id, "CARGO_AD_ID_INVALID"),
          vehicle_id: uuid(payload.vehicle_id, "CARGO_AD_VEHICLE_ID_INVALID"),
          offered_price_toman: positive(payload.offered_price_toman, 1000000000000000000, "CARGO_AD_OFFER_PRICE_INVALID"),
          message: optionalText(payload.message, 500, "CARGO_AD_OFFER_MESSAGE_INVALID"),
        },
      };
    default:
      throw new Error("CARGO_AD_ACTION_INVALID");
  }
}
