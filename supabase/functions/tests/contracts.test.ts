import { parseClientEvent } from "../_shared/event-contract.ts";
import { parseCargoOperation } from "../_shared/cargo-contract.ts";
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


import { parseCargoAdsRequest } from "../_shared/cargo-ads-contract.ts";
import { isValidIranianNationalId, normalizeIranianDigits } from "../_shared/iran-national-id.ts";
import { projectOwnerRoleRequest, projectOwnerSubmission } from "../_shared/shipper-onboarding-contract.ts";

Deno.test("Cargo Ads create contract enforces canonical fields and load-kind units", () => {
  const parsed = parseCargoAdsRequest({
    action: "create_ad",
    payload: {
      origin_city_key: "ir-city-00-01-1101",
      destination_city_key: "ir-city-00-01-2536",
      goods_type: "مصالح ساختمانی",
      load_kind: "partial",
      quantity: 8500,
      quantity_unit: "kg",
      required_vehicle_type: "trailer",
      price_amount: 75000000,
      price_basis: "total",
      route_distance_km: 340,
      accept_offers: true,
      description: "",
    },
  });
  assert(parsed.action === "create_ad" && parsed.payload.quantity_unit === "kg", "Cargo Ads create contract mismatch");

  assertThrows(() => parseCargoAdsRequest({
    action: "create_ad",
    payload: {
      origin_city_key: "ir-city-00-01-1101",
      destination_city_key: "ir-city-00-01-2536",
      goods_type: "بار",
      load_kind: "full",
      quantity: 8,
      quantity_unit: "kg",
      required_vehicle_type: "trailer",
      price_amount: 1,
      price_basis: "total",
      route_distance_km: 10,
      accept_offers: false,
    },
  }), "CARGO_AD_UNIT_MISMATCH");

  assertThrows(() => parseCargoAdsRequest({
    action: "create_ad",
    published_at: "2026-12-31T10:00:00Z",
    payload: {},
  }), "CARGO_AD_FIELDS_INVALID");

  assertThrows(() => parseCargoAdsRequest({
    action: "create_ad",
    payload: {
      origin_city_key: "ir-city-00-01-1101",
      destination_city_key: "ir-city-00-01-1101",
      goods_type: "بار",
      load_kind: "partial",
      quantity: 1,
      quantity_unit: "kg",
      required_vehicle_type: "trailer",
      price_amount: 1,
      price_basis: "total",
      route_distance_km: 10,
      accept_offers: false,
    },
  }), "CARGO_AD_ROUTE_INVALID");

  assertThrows(() => parseCargoAdsRequest({
    action: "create_ad",
    payload: {
      origin_city_key: "ir-city-00-01-1101",
      destination_city_key: "ir-city-00-01-2536",
      goods_type: "بار",
      load_kind: "partial",
      quantity: 0,
      quantity_unit: "kg",
      required_vehicle_type: "unknown",
      price_amount: 1,
      price_basis: "total",
      route_distance_km: 10,
      accept_offers: false,
    },
  }), "CARGO_AD_VEHICLE_TYPE_INVALID");
});

Deno.test("Cargo Ads cursor and offer contracts reject malformed or incomplete requests", () => {
  const list = parseCargoAdsRequest({
    action: "list_ads",
    payload: {
      limit: 50,
      before_published_at: "2026-12-31T12:00:00.000Z",
      before_id: "a3000000-0000-4000-8000-000000000001",
    },
  });
  assert(list.action === "list_ads" && list.payload.limit === 50, "Cargo Ads list contract mismatch");

  assertThrows(() => parseCargoAdsRequest({
    action: "list_ads",
    payload: { before_id: "a3000000-0000-4000-8000-000000000001" },
  }), "CARGO_AD_CURSOR_INVALID");

  assertThrows(() => parseCargoAdsRequest({
    action: "submit_offer",
    payload: {
      cargo_ad_id: "a3000000-0000-4000-8000-000000000001",
      vehicle_id: "not-a-uuid",
      offered_price_toman: 10,
    },
  }), "CARGO_AD_VEHICLE_ID_INVALID");

  assertThrows(() => parseCargoAdsRequest({
    action: "record_view",
    payload: {
      cargo_ad_id: "a3000000-0000-4000-8000-000000000001",
      viewed_at: "2026-12-31T12:00:00Z",
    },
  }), "CARGO_AD_FIELDS_INVALID");
});


Deno.test("Iranian national ID validation normalizes Persian and Arabic digits", () => {
  assert(isValidIranianNationalId("1234567891"), "valid national ID was rejected");
  assert(isValidIranianNationalId("۱۲۳۴۵۶۷۸۹۱"), "Persian digit national ID was rejected");
  assert(isValidIranianNationalId("١٢٣٤٥٦٧٨٩١"), "Arabic digit national ID was rejected");
  assert(!isValidIranianNationalId("1111111111"), "repeated digit national ID was accepted");
  assert(!isValidIranianNationalId("1234567890"), "invalid checksum was accepted");
  assert(normalizeIranianDigits("۰۱۲۳۴۵۶۷۸۹") === "0123456789", "Persian digit normalization mismatch");
});


Deno.test("owner KYC status projection never exposes internal reviewer or decision notes", () => {
  const submission = projectOwnerSubmission({
    id: "submission-1",
    status: "needs_correction",
    national_id_last4: "1234",
    submitted_at: "2026-12-31T10:00:00.000Z",
    reviewed_at: "2026-12-31T11:00:00.000Z",
    reviewer_note: "INTERNAL_REVIEWER_SECRET",
    internal_flag: "must-not-leak",
  });
  assert(submission !== null, "owner submission projection missing");
  assert(!("reviewer_note" in submission), "internal reviewer note leaked to owner projection");
  assert(!("internal_flag" in submission), "unapproved submission field leaked to owner projection");
  assert(submission.status === "needs_correction", "owner-facing status was not preserved");

  const roleRequest = projectOwnerRoleRequest({
    id: "role-request-1",
    status: "rejected",
    requested_at: "2026-12-31T10:00:00.000Z",
    decided_at: "2026-12-31T11:00:00.000Z",
    decision_note: "INTERNAL_DECISION_SECRET",
    internal_flag: "must-not-leak",
  });
  assert(roleRequest !== null, "owner role request projection missing");
  assert(!("decision_note" in roleRequest), "internal decision note leaked to owner projection");
  assert(!("internal_flag" in roleRequest), "unapproved role request field leaked to owner projection");
  assert(roleRequest.status === "rejected", "owner-facing role status was not preserved");
});
