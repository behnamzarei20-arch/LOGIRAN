const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ACTIONS = new Set(["accept", "picked_up", "in_transit", "delivered", "completed", "cancel"]);

export type ShipmentTransitionAction =
  | "accept"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "completed"
  | "cancel";

export type ShipmentTransition = {
  shipmentId: string;
  action: ShipmentTransitionAction;
  reason: string | null;
};

export function parseShipmentTransition(value: Record<string, unknown>): ShipmentTransition {
  const allowed = new Set(["shipment_id", "action", "reason"]);
  if (Object.keys(value).some((key) => !allowed.has(key))) {
    throw new Error("SHIPMENT_TRANSITION_FIELDS_INVALID");
  }

  const shipmentId = value.shipment_id;
  if (typeof shipmentId !== "string" || !UUID_PATTERN.test(shipmentId)) {
    throw new Error("SHIPMENT_ID_INVALID");
  }

  const action = value.action;
  if (typeof action !== "string" || !ACTIONS.has(action)) {
    throw new Error("SHIPMENT_ACTION_INVALID");
  }

  let reason: string | null = null;
  if (value.reason !== undefined && value.reason !== null) {
    if (typeof value.reason !== "string" || value.reason.length > 500) {
      throw new Error("SHIPMENT_REASON_INVALID");
    }
    reason = value.reason.trim();
  }

  if (action === "cancel" && reason !== null && reason.length === 0) {
    throw new Error("SHIPMENT_REASON_INVALID");
  }

  return { shipmentId, action: action as ShipmentTransitionAction, reason };
}
