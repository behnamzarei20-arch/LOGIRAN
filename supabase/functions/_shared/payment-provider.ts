export type PurchaseIntent = {
  intentId: string;
  buyerUserId: string;
  buyerRole: "driver" | "shipper";
  subscriptionMonths: 1 | 2 | 3;
  amountToman: number;
  paymentProvider: string;
  idempotencyKey: string;
  expiresAt: string;
};

export type CheckoutSession = {
  providerCheckoutReference: string;
  checkoutUrl: string;
};

export type VerifiedSubscriptionPayment = {
  purchaseIntentId: string;
  providerCheckoutReference: string;
  providerConfirmedAt: string;
};

export interface PaymentProviderAdapter {
  readonly providerId: string;
  createCheckout(intent: PurchaseIntent): Promise<CheckoutSession>;
  verifyWebhook(request: Request): Promise<VerifiedSubscriptionPayment>;
}

export interface SubscriptionPurchaseRpcClient {
  rpc(
    name: string,
    args: Record<string, unknown>,
  ): Promise<{ data: unknown; error: { message: string } | null }>;
}

function requireSuccess<T>(data: unknown, error: { message: string } | null, code: string): T {
  if (error || !data || typeof data !== "object") throw new Error(code);
  return data as T;
}

export async function createPurchaseIntent(
  client: SubscriptionPurchaseRpcClient,
  input: {
    actorUserId: string;
    buyerRole: "driver" | "shipper";
    subscriptionMonths: 1 | 2 | 3;
    amountToman: number;
    paymentProvider: string;
    idempotencyKey: string;
    expiresAt: string;
  },
): Promise<{ intentId: string; expiresAt: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(input.actorUserId)) throw new Error("PAYMENT_BUYER_INVALID");
  if (input.buyerRole !== "driver" && input.buyerRole !== "shipper") {
    throw new Error("PAYMENT_ROLE_INVALID");
  }
  if (![1, 2, 3].includes(input.subscriptionMonths)) throw new Error("PAYMENT_PLAN_INVALID");
  if (!Number.isSafeInteger(input.amountToman) || input.amountToman <= 0) {
    throw new Error("PAYMENT_AMOUNT_INVALID");
  }
  if (!/^[a-z0-9_-]{1,80}$/i.test(input.paymentProvider)) throw new Error("PAYMENT_PROVIDER_INVALID");
  if (!/^[A-Za-z0-9._:-]{1,120}$/.test(input.idempotencyKey)) {
    throw new Error("IDEMPOTENCY_KEY_INVALID");
  }
  if (!Number.isFinite(Date.parse(input.expiresAt))) throw new Error("PAYMENT_EXPIRY_INVALID");

  const { data, error } = await client.rpc("create_subscription_purchase_intent", {
    p_actor_user_id: input.actorUserId,
    p_buyer_role: input.buyerRole,
    p_subscription_months: input.subscriptionMonths,
    p_amount_toman: input.amountToman,
    p_payment_provider: input.paymentProvider,
    p_idempotency_key: input.idempotencyKey,
    p_expires_at: input.expiresAt,
  });
  const result = requireSuccess<{ intent_id?: string; expires_at?: string }>(
    data,
    error,
    "SUBSCRIPTION_INTENT_CREATE_FAILED",
  );
  if (typeof result.intent_id !== "string" || typeof result.expires_at !== "string") {
    throw new Error("SUBSCRIPTION_INTENT_CREATE_FAILED");
  }
  return { intentId: result.intent_id, expiresAt: result.expires_at };
}

export async function attachProviderCheckoutReference(
  client: SubscriptionPurchaseRpcClient,
  actorUserId: string,
  intentId: string,
  paymentProvider: string,
  providerCheckoutReference: string,
) {
  if (!/^[0-9a-f-]{36}$/i.test(actorUserId) || !/^[0-9a-f-]{36}$/i.test(intentId)) {
    throw new Error("PAYMENT_INTENT_INVALID");
  }
  if (!/^[a-z0-9_-]{1,80}$/i.test(paymentProvider)) throw new Error("PAYMENT_PROVIDER_INVALID");
  if (typeof providerCheckoutReference !== "string" ||
    providerCheckoutReference.length < 1 || providerCheckoutReference.length > 180) {
    throw new Error("PAYMENT_REFERENCE_INVALID");
  }
  const { data, error } = await client.rpc("attach_subscription_checkout_reference", {
    p_actor_user_id: actorUserId,
    p_intent_id: intentId,
    p_payment_provider: paymentProvider,
    p_provider_checkout_reference: providerCheckoutReference,
  });
  return requireSuccess(data, error, "SUBSCRIPTION_REFERENCE_ATTACH_FAILED");
}

export async function startProviderCheckout(
  client: SubscriptionPurchaseRpcClient,
  adapter: PaymentProviderAdapter,
  input: {
    actorUserId: string;
    buyerRole: "driver" | "shipper";
    subscriptionMonths: 1 | 2 | 3;
    amountToman: number;
    idempotencyKey: string;
    expiresAt: string;
  },
): Promise<{ intentId: string; checkoutUrl: string }> {
  const intent = await createPurchaseIntent(client, {
    ...input,
    paymentProvider: adapter.providerId,
  });
  const session = await adapter.createCheckout({
    ...intent,
    buyerUserId: input.actorUserId,
    buyerRole: input.buyerRole,
    subscriptionMonths: input.subscriptionMonths,
    amountToman: input.amountToman,
    paymentProvider: adapter.providerId,
    idempotencyKey: input.idempotencyKey,
  });
  let checkoutUrl: URL;
  try {
    checkoutUrl = new URL(session.checkoutUrl);
  } catch {
    throw new Error("PAYMENT_CHECKOUT_URL_INVALID");
  }
  if (checkoutUrl.protocol !== "https:" ||
    typeof session.providerCheckoutReference !== "string" ||
    session.providerCheckoutReference.length < 1 ||
    session.providerCheckoutReference.length > 180) {
    throw new Error("PAYMENT_CHECKOUT_SESSION_INVALID");
  }
  await attachProviderCheckoutReference(
    client,
    input.actorUserId,
    intent.intentId,
    adapter.providerId,
    session.providerCheckoutReference,
  );
  return { intentId: intent.intentId, checkoutUrl: checkoutUrl.toString() };
}

export function validateVerifiedPayment(payment: VerifiedSubscriptionPayment): void {
  if (!payment || !/^[0-9a-f-]{36}$/i.test(payment.purchaseIntentId)) {
    throw new Error("PAYMENT_INTENT_INVALID");
  }
  if (typeof payment.providerCheckoutReference !== "string" ||
    payment.providerCheckoutReference.length < 1 ||
    payment.providerCheckoutReference.length > 180) {
    throw new Error("PAYMENT_REFERENCE_INVALID");
  }
  if (!Number.isFinite(Date.parse(payment.providerConfirmedAt))) {
    throw new Error("PAYMENT_TIME_INVALID");
  }
}

export async function recordVerifiedPayment(
  client: SubscriptionPurchaseRpcClient,
  adapter: Pick<PaymentProviderAdapter, "providerId">,
  payment: VerifiedSubscriptionPayment,
) {
  validateVerifiedPayment(payment);
  if (!/^[a-z0-9_-]{1,80}$/i.test(adapter.providerId)) throw new Error("PAYMENT_PROVIDER_INVALID");
  const { data, error } = await client.rpc("record_verified_subscription_purchase", {
    p_intent_id: payment.purchaseIntentId,
    p_payment_provider: adapter.providerId,
    p_provider_checkout_reference: payment.providerCheckoutReference,
    p_provider_confirmed_at: payment.providerConfirmedAt,
  });
  return requireSuccess(data, error, "SUBSCRIPTION_PURCHASE_RECORD_FAILED");
}
