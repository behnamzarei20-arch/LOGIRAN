import { parseClientEvent } from "../_shared/event-contract.ts";
import { parseCargoOperation } from "../_shared/cargo-contract.ts";
import { parseShipmentTransition } from "../_shared/shipment-contract.ts";
import { createPurchaseIntent, validateVerifiedPayment } from "../_shared/payment-provider.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function assertThrows(run: () => unknown, expected: string) {
  try {
    run();
  } catch (error) {
    assert(error instanceof Error && error.message === expected, "unexpected error: " + String(error));
    return;
  }
  throw new Error("expected error " + expected);
}

Deno.test("only explicit driver search and refresh events are accepted", () => {
  const now = Date.parse("2026-12-26T10:00:00.000Z");
  const parsed = parseClientEvent({
    event_name: "driver.search_executed",
    interaction_type: "refresh",
    result_count: 0,
    city_key: "ir:test:city",
  }, "android", now);
  assert(parsed.eventName === "driver.search_executed", "event name mismatch");
  assert(parsed.interactionType === "refresh" && parsed.resultCount === 0, "search fields mismatch");
  assertThrows(() => parseClientEvent({
    event_name: "driver.search_executed",
    interaction_type: "search",
    result_count: 2,
    user_initiated: false,
  }, "android", now), "EVENT_FIELDS_INVALID");
  assertThrows(() => parseClientEvent({
    event_name: "driver.search_executed",
    interaction_type: "typing",
    result_count: 2,
  }, "android", now), "SEARCH_INTERACTION_INVALID");
  assertThrows(() => parseClientEvent({
    event_name: "driver.search_executed",
    interaction_type: "search",
    result_count: -1,
  }, "android", now), "SEARCH_RESULT_COUNT_INVALID");
});

Deno.test("app events cannot carry search or location fields", () => {
  assertThrows(() => parseClientEvent({
    event_name: "app.opened",
    city_key: "ir:test:city",
  }, "web"), "APP_EVENT_FIELDS_INVALID");
});

Deno.test("create_offer never accepts a client-selected vehicle", () => {
  const offer = parseCargoOperation({
    action: "create_offer",
    cargo_id: "00000000-0000-4000-8000-000000000021",
    offered_price_toman: 4500000,
    message: "ready",
  });
  assert(offer.action === "create_offer", "create offer action mismatch");
  assertThrows(() => parseCargoOperation({
    action: "create_offer",
    cargo_id: "00000000-0000-4000-8000-000000000021",
    vehicle_id: "10000000-0000-4000-8000-000000000012",
    offered_price_toman: 4500000,
  }), "CARGO_FIELDS_INVALID");
});

Deno.test("cargo payload rejects unknown fields and requires canonical route keys", () => {
  const create = parseCargoOperation({
    action: "create_cargo",
    title: "Test",
    origin_city_key: "ir:origin",
    destination_city_key: "ir:destination",
    cargo_type: "general",
    loading_type: "manual",
    pickup_date: "2026-12-27",
  });
  assert(create.action === "create_cargo", "create action mismatch");
  assertThrows(() => parseCargoOperation({
    action: "create_cargo",
    title: "Test",
    origin_city_key: "ir:origin",
    destination_city_key: "ir:destination",
    cargo_type: "general",
    loading_type: "manual",
    pickup_date: "2026-12-27",
    shipper_id: "00000000-0000-4000-8000-000000000001",
  }), "CARGO_FIELDS_INVALID");
  assertThrows(() => parseCargoOperation({
    action: "update_cargo",
    cargo_id: "00000000-0000-4000-8000-000000000001",
    origin_city_key: "ir:origin",
  }), "BOTH_ROUTE_CITIES_REQUIRED");
});

Deno.test("only provider-verified intent references pass the payment contract", () => {
  validateVerifiedPayment({
    purchaseIntentId: "00000000-0000-4000-8000-000000000001",
    providerCheckoutReference: "ref-123",
    providerConfirmedAt: "2026-12-26T10:00:05.000Z",
  });
  assertThrows(() => validateVerifiedPayment({
    purchaseIntentId: "not-a-uuid",
    providerCheckoutReference: "ref-123",
    providerConfirmedAt: "2026-12-26T10:00:05.000Z",
  }), "PAYMENT_INTENT_INVALID");
  assertThrows(() => validateVerifiedPayment({
    purchaseIntentId: "00000000-0000-4000-8000-000000000001",
    providerCheckoutReference: "",
    providerConfirmedAt: "2026-12-26T10:00:05.000Z",
  }), "PAYMENT_REFERENCE_INVALID");
});


Deno.test("subscription purchase intent sends the explicitly selected account role", async () => {
  let rpcName = "";
  let rpcArgs: Record<string, unknown> = {};
  const client = {
    async rpc(name: string, args: Record<string, unknown>) {
      rpcName = name;
      rpcArgs = args;
      return {
        data: {
          ok: true,
          intent_id: "00000000-0000-4000-8000-000000000010",
          expires_at: "2026-12-30T10:30:00.000Z",
        },
        error: null,
      };
    },
  };

  const result = await createPurchaseIntent(client, {
    actorUserId: "00000000-0000-4000-8000-000000000001",
    buyerRole: "shipper",
    subscriptionMonths: 1,
    amountToman: 50000,
    paymentProvider: "test-provider",
    idempotencyKey: "purchase-role-test",
    expiresAt: "2026-12-30T10:30:00.000Z",
  });

  assert(rpcName === "create_subscription_purchase_intent", "purchase RPC name mismatch");
  assert(rpcArgs.p_buyer_role === "shipper", "selected account role was not sent to the purchase RPC");
  assert(result.intentId === "00000000-0000-4000-8000-000000000010", "purchase intent response mismatch");
});

Deno.test("shipment transition contract accepts only known actions and bounded fields", () => {
  const parsed = parseShipmentTransition({
    shipment_id: "00000000-0000-4000-8000-000000000101",
    action: "picked_up",
  });
  assert(parsed.action === "picked_up", "shipment action mismatch");
  assert(parsed.reason === null, "optional reason should default to null");
  assertThrows(() => parseShipmentTransition({
    shipment_id: "not-a-uuid",
    action: "accept",
  }), "SHIPMENT_ID_INVALID");
  assertThrows(() => parseShipmentTransition({
    shipment_id: "00000000-0000-4000-8000-000000000101",
    action: "reopen",
  }), "SHIPMENT_ACTION_INVALID");
  assertThrows(() => parseShipmentTransition({
    shipment_id: "00000000-0000-4000-8000-000000000101",
    action: "cancel",
    reason: "x".repeat(501),
  }), "SHIPMENT_REASON_INVALID");
  assertThrows(() => parseShipmentTransition({
    shipment_id: "00000000-0000-4000-8000-000000000101",
    action: "accept",
    actor_user_id: "00000000-0000-4000-8000-000000000102",
  }), "SHIPMENT_TRANSITION_FIELDS_INVALID");
});
