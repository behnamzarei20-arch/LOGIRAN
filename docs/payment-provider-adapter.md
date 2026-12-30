# LOGIRAN payment-provider adapter contract

No payment provider has been selected for this integration stage. Therefore there is
intentionally no public payment webhook endpoint and no payment-provider secret is
configured by this change.

A provider adapter must implement PaymentProviderAdapter.createCheckout(intent) and
PaymentProviderAdapter.verifyWebhook(request). Checkout creation must be idempotent by
the server-generated intent ID so a retry after a network interruption returns the same
provider checkout reference. The adapter must return a normalized VerifiedSubscriptionPayment
only after it has:

1. Validated the provider's authentic webhook signature using the provider's documented
   algorithm and the server-side secret.
2. Independently verified the transaction with the provider's server-to-server verification
   API, including settlement/success state.
3. Matched the provider reference, exact amount, and the original LOGIRAN purchase intent.
4. Resolved the buyer from a server-created purchase intent; never trust a buyer user ID
   supplied by a browser or unverified webhook body.
5. Rejected replay, amount mismatch, unknown references, and a provider reference already
   attached to another purchase.

The trusted server first creates a private purchase intent using the buyer's explicitly
selected `driver` or `shipper` role. The database requires an active profile and an active
membership for that exact role; `profiles.role` is not an authorization source. It then asks
the adapter to create checkout and attaches the provider checkout reference to that intent. Only then may the
adapter call recordVerifiedPayment, which invokes the restricted
record_verified_subscription_purchase database RPC. The database compares the provider ID
and checkout reference to the stored intent and reads buyer, role, plan and amount from that
intent; webhook-supplied values cannot change them. A successful purchase is immutable.
This contract has no failed-payment or refund state.

Before implementing a concrete adapter, the provider name, official API documentation,
signature scheme, verification endpoint, amount currency/unit, and purchase-intent storage
must be established. Do not guess these values or create a fake success path.
