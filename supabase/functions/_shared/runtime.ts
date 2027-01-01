import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.116.0";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
if (!supabaseUrl) throw new Error("SUPABASE_URL_NOT_CONFIGURED");

function serviceKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  if (typeof keys.default === "string") return keys.default;
  throw new Error("SERVER_SECRET_KEY_NOT_CONFIGURED");
}

function publishableKey(): string {
  const legacy = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacy) return legacy;
  const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
  if (typeof keys.default === "string") return keys.default;
  throw new Error("PUBLISHABLE_KEY_NOT_CONFIGURED");
}

export const admin: SupabaseClient = createClient(supabaseUrl, serviceKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type, idempotency-key, x-logiran-source",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

export class HttpError extends Error {
  constructor(public readonly status: number, public readonly code: string) {
    super(code);
    this.name = "HttpError";
  }
}

export function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
  });
}

export function optionsResponse(): Response {
  return new Response("ok", { status: 200, headers: CORS_HEADERS });
}

export async function readJsonObject(request: Request, maxBytes = 16_384): Promise<Record<string, unknown>> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > maxBytes) throw new HttpError(413, "REQUEST_TOO_LARGE");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    throw new HttpError(413, "REQUEST_TOO_LARGE");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new HttpError(400, "JSON_INVALID");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new HttpError(400, "JSON_OBJECT_REQUIRED");
  }
  return parsed as Record<string, unknown>;
}

export function requireIdempotencyKey(request: Request): string {
  const value = request.headers.get("idempotency-key")?.trim() ?? "";
  if (!/^[A-Za-z0-9._:-]{1,120}$/.test(value)) {
    throw new HttpError(400, "IDEMPOTENCY_KEY_REQUIRED");
  }
  return value;
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  const object = value as Record<string, unknown>;
  return "{" + Object.keys(object).sort().map((key) =>
    JSON.stringify(key) + ":" + stableStringify(object[key])
  ).join(",") + "}";
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type AccountRole = "driver" | "shipper";
export type AuthenticatedAccount = { userId: string; roles: AccountRole[] };
export function accountHasRole(account: AuthenticatedAccount, role: AccountRole): boolean {
  return account.roles.includes(role);
}

export async function authenticateAccount(request: Request): Promise<AuthenticatedAccount> {
  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) throw new HttpError(401, "AUTHENTICATION_REQUIRED");
  const token = authorization.slice(7).trim();
  if (!token) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

  const userClient = createClient(supabaseUrl!, publishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id,status")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError) throw new HttpError(503, "ACCOUNT_CHECK_UNAVAILABLE");
  if (!profile || profile.status !== "active") throw new HttpError(403, "ACTIVE_ACCOUNT_REQUIRED");

  const { data: memberships, error: membershipError } = await admin
    .from("user_role_memberships")
    .select("role")
    .eq("user_id", authData.user.id)
    .eq("status", "active");

  if (membershipError) throw new HttpError(503, "ROLE_MEMBERSHIP_CHECK_UNAVAILABLE");
  const roles = [...new Set((memberships ?? [])
    .map((membership) => membership.role)
    .filter((role): role is AccountRole => role === "driver" || role === "shipper"))];
  if (roles.length === 0) throw new HttpError(403, "SUPPORTED_ACCOUNT_ROLE_REQUIRED");
  return { userId: authData.user.id, roles };
}


export type AuthenticatedUser = { userId: string };

/** Authenticates a JWT and verifies an active profile without requiring a driver/shipper role.
 *  This is used by server-authorized admin workflows; admin authority is checked in the RPC.
 */
export async function authenticateActiveUser(request: Request): Promise<AuthenticatedUser> {
  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) throw new HttpError(401, "AUTHENTICATION_REQUIRED");
  const token = authorization.slice(7).trim();
  if (!token) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

  const userClient = createClient(supabaseUrl!, publishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id,status")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError) throw new HttpError(503, "ACCOUNT_CHECK_UNAVAILABLE");
  if (!profile || profile.status !== "active") throw new HttpError(403, "ACTIVE_ACCOUNT_REQUIRED");
  return { userId: authData.user.id };
}

export function responseForError(error: unknown): Response {
  if (error instanceof HttpError) return jsonResponse(error.status, { error: error.code });
  const message = error instanceof Error ? error.message : "";
  const safe = /^[A-Z0-9_]+$/.test(message) ? message : "INTERNAL_ERROR";
  const validation = new Set([
    "EVENT_BODY_INVALID","EVENT_FIELDS_INVALID","EVENT_SOURCE_INVALID","EVENT_NAME_INVALID",
    "EVENT_TIME_INVALID","EVENT_TIME_OUT_OF_RANGE","SESSION_ID_INVALID",
    "SEARCH_INTERACTION_INVALID","SEARCH_RESULT_COUNT_INVALID","SEARCH_CITY_INVALID",
    "APP_EVENT_FIELDS_INVALID","CARGO_OPERATION_INVALID","CARGO_ACTION_INVALID",
    "CARGO_FIELDS_INVALID","CARGO_TITLE_INVALID","CARGO_ORIGIN_CITY_INVALID",
    "CARGO_DESTINATION_CITY_INVALID","CARGO_TYPE_INVALID","CARGO_LOADING_TYPE_INVALID",
    "CARGO_PICKUP_DATE_INVALID","CARGO_DELIVERY_DATE_INVALID","CARGO_WEIGHT_INVALID",
    "CARGO_VOLUME_INVALID","CARGO_PRICE_INVALID","CARGO_VEHICLE_TYPE_INVALID",
    "CARGO_DESCRIPTION_INVALID","CARGO_INSURANCE_FLAG_INVALID","CARGO_ID_INVALID",
    "CARGO_UPDATE_EMPTY","BOTH_ROUTE_CITIES_REQUIRED","OFFER_PRICE_INVALID",
    "OFFER_VEHICLE_ID_INVALID","OFFER_MESSAGE_INVALID","OFFER_PICKUP_TIME_INVALID",
    "OFFER_ID_INVALID","IDEMPOTENCY_KEY_REQUIRED","JSON_INVALID","JSON_OBJECT_REQUIRED",
    "SHIPMENT_TRANSITION_FIELDS_INVALID","SHIPMENT_ID_INVALID","SHIPMENT_ACTION_INVALID","SHIPMENT_REASON_INVALID",
  ]);
  return jsonResponse(validation.has(safe) ? 400 : 500, { error: safe });
}
