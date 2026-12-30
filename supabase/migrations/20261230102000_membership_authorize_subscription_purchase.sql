-- INF-01 stage B2b: make subscription purchase role explicit and membership-authorized.
-- Keep the compatibility profile.role column, but never use it to authorize purchases.
BEGIN;

DROP FUNCTION IF EXISTS public.create_subscription_purchase_intent(
  uuid, smallint, numeric, text, text, timestamptz
);

CREATE OR REPLACE FUNCTION public.create_subscription_purchase_intent(
  p_actor_user_id uuid,
  p_buyer_role text,
  p_subscription_months smallint,
  p_amount_toman numeric,
  p_payment_provider text,
  p_idempotency_key text,
  p_expires_at timestamptz DEFAULT (now() + interval '30 minutes')
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_profile_status text;
  v_intent private.subscription_purchase_intents%ROWTYPE;
  v_inserted_id uuid;
BEGIN
  IF p_actor_user_id IS NULL
    OR p_buyer_role IS NULL OR p_buyer_role NOT IN ('driver', 'shipper')
    OR p_subscription_months NOT IN (1,2,3)
    OR p_amount_toman IS NULL OR p_amount_toman <= 0
    OR p_payment_provider IS NULL OR length(p_payment_provider) NOT BETWEEN 1 AND 80
    OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 1 AND 120
    OR p_expires_at IS NULL OR p_expires_at <= now()
    OR p_expires_at > now() + interval '2 hours'
  THEN
    RAISE EXCEPTION 'SUBSCRIPTION_INTENT_INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT profile.status INTO v_profile_status
  FROM public.profiles AS profile
  WHERE profile.id = p_actor_user_id;

  IF v_profile_status IS DISTINCT FROM 'active' THEN
    RAISE EXCEPTION 'ACTIVE_ACCOUNT_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  IF NOT private.has_active_user_role(p_actor_user_id, p_buyer_role) THEN
    RAISE EXCEPTION 'ACTIVE_ROLE_MEMBERSHIP_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO private.subscription_purchase_intents (
    buyer_user_id, buyer_role, subscription_months, amount_toman,
    payment_provider, idempotency_key, expires_at
  ) VALUES (
    p_actor_user_id, p_buyer_role, p_subscription_months, p_amount_toman,
    p_payment_provider, p_idempotency_key, p_expires_at
  )
  ON CONFLICT (idempotency_key) DO NOTHING
  RETURNING id INTO v_inserted_id;

  SELECT intent.* INTO v_intent
  FROM private.subscription_purchase_intents AS intent
  WHERE intent.idempotency_key = p_idempotency_key
  FOR UPDATE;

  IF v_intent.buyer_user_id IS DISTINCT FROM p_actor_user_id
    OR v_intent.buyer_role IS DISTINCT FROM p_buyer_role
    OR v_intent.subscription_months IS DISTINCT FROM p_subscription_months
    OR v_intent.amount_toman IS DISTINCT FROM p_amount_toman
    OR v_intent.payment_provider IS DISTINCT FROM p_payment_provider
  THEN
    RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE = 'P0001';
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'duplicate', v_inserted_id IS NULL,
    'intent_id', v_intent.id,
    'expires_at', v_intent.expires_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_subscription_purchase_intent(
  uuid, text, smallint, numeric, text, text, timestamptz
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_subscription_purchase_intent(
  uuid, text, smallint, numeric, text, text, timestamptz
) TO service_role;

COMMIT;
