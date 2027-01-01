import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.116.0";
import {
  corsHeadersFor,
  detectMime,
  isAllowedOrigin,
  isValidIranianNationalId,
  normalizeDigits,
  parseAllowedOrigins,
  projectIdentityStatus,
  statusForIdentityError,
} from "../_shared/identity-verification-security.ts";

const BUCKET = "identity-documents";
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const SIGNED_URL_SECONDS = 60;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_DOCUMENT_TYPES = new Set([...ALLOWED_IMAGE_TYPES, "application/pdf"]);
const allowedOrigins = parseAllowedOrigins(Deno.env.get("IDENTITY_VERIFICATION_ALLOWED_ORIGINS"));

function response(request: Request, status: number, body: Record<string, unknown>) {
  const headers = corsHeadersFor(request, allowedOrigins);
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

function extensionForMime(mime: string) {
  switch (mime) {
    case "image/jpeg": return "jpg";
    case "image/png": return "png";
    case "image/webp": return "webp";
    case "application/pdf": return "pdf";
    default: throw new Error("FILE_TYPE_NOT_ALLOWED");
  }
}

async function readFile(value: FormDataEntryValue | null, kind: "identity_document" | "face_photo") {
  if (!(value instanceof File) || value.size < 1 || value.size > MAX_FILE_BYTES) {
    throw new Error("FILE_SIZE_INVALID");
  }
  const bytes = new Uint8Array(await value.arrayBuffer());
  const mime = detectMime(bytes);
  const allowed = kind === "face_photo" ? ALLOWED_IMAGE_TYPES : ALLOWED_DOCUMENT_TYPES;
  if (!mime || !allowed.has(mime)) throw new Error("FILE_TYPE_NOT_ALLOWED");
  return { bytes, mime, extension: extensionForMime(mime) };
}

function getServiceKey() {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  if (typeof secretKeys.default === "string") return secretKeys.default;
  throw new Error("SERVER_SECRET_KEY_NOT_CONFIGURED");
}

function getPublicKey() {
  const legacy = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacy) return legacy;
  const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
  if (typeof publishableKeys.default === "string") return publishableKeys.default;
  throw new Error("PUBLISHABLE_KEY_NOT_CONFIGURED");
}

const supabaseUrl = Deno.env.get("SUPABASE_URL");
if (!supabaseUrl) throw new Error("SUPABASE_URL_NOT_CONFIGURED");

const admin = createClient(supabaseUrl, getServiceKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

function userClientFor(token: string): SupabaseClient {
  return createClient(supabaseUrl!, getPublicKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

async function authenticate(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) throw new Error("AUTHENTICATION_REQUIRED");
  const token = authorization.slice(7).trim();
  if (!token) throw new Error("AUTHENTICATION_REQUIRED");
  const userClient = userClientFor(token);
  const { data, error } = await userClient.auth.getUser(token);
  if (error || !data.user) throw new Error("AUTHENTICATION_REQUIRED");
  return { userId: data.user.id, token, userClient };
}

async function assertActiveRole(userId: string, role: "driver" | "shipper") {
  const [{ data: membership, error: membershipError }, { data: profile, error: profileError }] = await Promise.all([
    admin.from("user_role_memberships").select("id").eq("user_id", userId).eq("role", role).eq("status", "active").maybeSingle(),
    admin.from("profiles").select("id").eq("id", userId).eq("status", "active").maybeSingle(),
  ]);
  if (membershipError || profileError) throw new Error("ROLE_CHECK_FAILED");
  if (!membership || !profile) throw new Error("ACTIVE_ROLE_REQUIRED");
}

async function assertAdmin(auth: Awaited<ReturnType<typeof authenticate>>) {
  const { data, error } = await auth.userClient.rpc("identity_verification_admin_authorized");
  if (error) throw new Error("ADMIN_CHECK_FAILED");
  if (data !== true) throw new Error("ADMIN_REQUIRED");
}

async function enforceRateLimit(
  userId: string,
  action: "submit" | "status" | "review_queue" | "signed_file" | "review",
  limit: number,
  windowSeconds: number,
) {
  const { data, error } = await admin.rpc("consume_identity_verification_rate_limit", {
    p_user_id: userId,
    p_action: action,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error("RATE_LIMIT_CHECK_FAILED");
  if (data !== true) throw new Error("RATE_LIMIT_EXCEEDED");
}

async function verifyPrivateBucket() {
  const { data: bucket, error } = await admin.storage.getBucket(BUCKET);
  if (error || !bucket) throw new Error("STORAGE_BUCKET_UNAVAILABLE");
  const allowedTypes = Array.isArray(bucket.allowed_mime_types) ? bucket.allowed_mime_types : [];
  const configuredTypes = [...ALLOWED_DOCUMENT_TYPES];
  if (bucket.public || Number(bucket.file_size_limit) !== MAX_FILE_BYTES ||
      allowedTypes.length !== configuredTypes.length ||
      configuredTypes.some((mime) => !allowedTypes.includes(mime))) {
    throw new Error("STORAGE_BUCKET_MISCONFIGURED");
  }
}

async function fingerprintNationalId(nationalId: string) {
  const { data, error } = await admin.rpc("logiran_identity_hmac_secret");
  if (error || typeof data !== "string" || data.length < 64) {
    throw new Error("IDENTITY_FINGERPRINT_SERVICE_UNAVAILABLE");
  }
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(data),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`LOGIRAN:IR-NATIONAL-ID:v1:${nationalId}`),
  );
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function submitVerification(request: Request, auth: Awaited<ReturnType<typeof authenticate>>) {
  const form = await request.formData();
  const roleValue = form.get("role");
  if (roleValue !== "driver" && roleValue !== "shipper") throw new Error("IDENTITY_ROLE_INVALID");
  const role = roleValue;
  await assertActiveRole(auth.userId, role);
  await enforceRateLimit(auth.userId, "submit", 3, 3600);

  const nationalId = normalizeDigits(String(form.get("national_id") ?? ""));
  if (!isValidIranianNationalId(nationalId)) throw new Error("NATIONAL_ID_INVALID");

  const identityFile = await readFile(form.get("identity_document"), "identity_document");
  const faceFile = await readFile(form.get("face_photo"), "face_photo");

  const { data: pending, error: pendingError } = await admin
    .from("identity_verification_submissions")
    .select("id")
    .eq("user_id", auth.userId)
    .eq("status", "pending")
    .limit(1)
    .maybeSingle();
  if (pendingError) throw new Error("IDENTITY_STATUS_CHECK_FAILED");
  if (pending) throw new Error("IDENTITY_SUBMISSION_ALREADY_PENDING");

  await verifyPrivateBucket();
  const identityPath = `${auth.userId}/identity/${crypto.randomUUID()}.${identityFile.extension}`;
  const facePath = `${auth.userId}/face/${crypto.randomUUID()}.${faceFile.extension}`;
  const uploadedPaths: string[] = [];

  try {
    const identityUpload = await admin.storage.from(BUCKET).upload(identityPath, identityFile.bytes, {
      contentType: identityFile.mime,
      cacheControl: "0",
      upsert: false,
    });
    if (identityUpload.error) throw new Error("IDENTITY_DOCUMENT_UPLOAD_FAILED");
    uploadedPaths.push(identityPath);

    const faceUpload = await admin.storage.from(BUCKET).upload(facePath, faceFile.bytes, {
      contentType: faceFile.mime,
      cacheControl: "0",
      upsert: false,
    });
    if (faceUpload.error) throw new Error("FACE_PHOTO_UPLOAD_FAILED");
    uploadedPaths.push(facePath);

    const fingerprint = await fingerprintNationalId(nationalId);
    const { data: submissionId, error: submitError } = await admin.rpc("submit_identity_verification", {
      p_user_id: auth.userId,
      p_user_role: role,
      p_national_id_fingerprint: fingerprint,
      p_national_id_last4: nationalId.slice(-4),
      p_identity_document_path: identityPath,
      p_face_photo_path: facePath,
    });
    if (submitError || !submissionId) {
      const rpcMessage = submitError?.message ?? "";
      if (rpcMessage.includes("IDENTITY_SUBMISSION_ALREADY_PENDING")) {
        throw new Error("IDENTITY_SUBMISSION_ALREADY_PENDING");
      }
      if (rpcMessage.includes("NATIONAL_ID_ALREADY_USED")) throw new Error("NATIONAL_ID_ALREADY_USED");
      if (rpcMessage.includes("ACTIVE_ROLE_REQUIRED")) throw new Error("ACTIVE_ROLE_REQUIRED");
      if (rpcMessage.includes("IDENTITY_SUBMISSION_INVALID")) throw new Error("IDENTITY_SUBMISSION_INVALID");
      throw new Error("IDENTITY_SUBMISSION_FAILED");
    }

    return response(request, 201, { ok: true, submission_id: submissionId, status: "pending" });
  } catch (error) {
    if (uploadedPaths.length) await admin.storage.from(BUCKET).remove(uploadedPaths);
    throw error;
  }
}

async function identityStatus(
  auth: Awaited<ReturnType<typeof authenticate>>,
  body: Record<string, unknown>,
  request: Request,
) {
  const roleValue = body.role;
  if (roleValue !== "driver" && roleValue !== "shipper") {
    throw new Error("IDENTITY_ROLE_INVALID");
  }
  const role = roleValue;
  await assertActiveRole(auth.userId, role);
  await enforceRateLimit(auth.userId, "status", 60, 60);

  const profileTable = role === "driver" ? "driver_profiles" : "shipper_profiles";
  const [
    { data: submissions, error: submissionsError },
    { data: profile, error: profileError },
    { data: events, error: eventsError },
  ] = await Promise.all([
    admin.from("identity_verification_submissions")
      .select("id,status,national_id_last4,submitted_at,reviewed_at")
      .eq("user_id", auth.userId)
      .eq("user_role", role)
      .order("submitted_at", { ascending: false })
      .limit(5),
    admin.from(profileTable)
      .select("verification_status,verification_note")
      .eq("user_id", auth.userId)
      .maybeSingle(),
    admin.from("identity_verification_events")
      .select("status_from,status_to,created_at")
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (submissionsError || profileError || eventsError) {
    throw new Error("IDENTITY_STATUS_LOAD_FAILED");
  }
  return response(request, 200, {
    ok: true,
    ...projectIdentityStatus(profile, submissions ?? [], events ?? []),
  });
}

async function reviewQueue(auth: Awaited<ReturnType<typeof authenticate>>, request: Request) {
  await assertAdmin(auth);
  await enforceRateLimit(auth.userId, "review_queue", 60, 60);
  const { data: submissions, error } = await admin
    .from("identity_verification_submissions")
    .select("id,user_id,user_role,status,national_id_last4,submitted_at,reviewer_note")
    .in("status", ["pending", "needs_correction"])
    .order("submitted_at", { ascending: true })
    .limit(100);
  if (error) throw new Error("IDENTITY_QUEUE_LOAD_FAILED");
  const userIds = [...new Set((submissions ?? []).map((item) => item.user_id))];
  const { data: profiles, error: profileError } = userIds.length
    ? await admin.from("profiles").select("id,full_name,city").in("id", userIds)
    : { data: [], error: null };
  if (profileError) throw new Error("IDENTITY_QUEUE_PROFILE_LOAD_FAILED");
  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  return response(request, 200, {
    ok: true,
    submissions: (submissions ?? []).map((item) => ({
      ...item,
      national_id_last4: item.national_id_last4?.trim() ?? null,
      profile: profileById.get(item.user_id) ?? null,
    })),
  });
}

async function signedFile(auth: Awaited<ReturnType<typeof authenticate>>, body: Record<string, unknown>, request: Request) {
  await assertAdmin(auth);
  await enforceRateLimit(auth.userId, "signed_file", 20, 60);
  const submissionId = String(body.submission_id ?? "");
  const fileKind = body.file_kind;
  if (!/^[0-9a-f-]{36}$/i.test(submissionId) ||
      (fileKind !== "identity_document" && fileKind !== "face_photo")) {
    throw new Error("IDENTITY_FILE_REQUEST_INVALID");
  }
  const { data: submission, error } = await admin
    .from("identity_verification_submissions")
    .select("id,identity_document_path,face_photo_path")
    .eq("id", submissionId)
    .maybeSingle();
  if (error || !submission) throw new Error("IDENTITY_SUBMISSION_NOT_FOUND");

  const path = fileKind === "identity_document" ? submission.identity_document_path : submission.face_photo_path;
  const { error: auditError } = await admin.from("identity_verification_access_events").insert({
    submission_id: submissionId,
    actor_id: auth.userId,
    file_kind: fileKind,
    request_id: request.headers.get("x-request-id")?.slice(0, 128) ?? null,
  });
  if (auditError) throw new Error("IDENTITY_FILE_ACCESS_AUDIT_FAILED");

  const { data: signed, error: signedError } = await admin.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  if (signedError || !signed?.signedUrl) throw new Error("IDENTITY_FILE_URL_FAILED");
  return response(request, 200, { ok: true, signed_url: signed.signedUrl, expires_in: SIGNED_URL_SECONDS });
}

async function reviewSubmission(
  auth: Awaited<ReturnType<typeof authenticate>>,
  body: Record<string, unknown>,
  request: Request,
) {
  await assertAdmin(auth);
  await enforceRateLimit(auth.userId, "review", 30, 60);
  const submissionId = String(body.submission_id ?? "");
  const status = body.status;
  const note = typeof body.reviewer_note === "string" ? body.reviewer_note.slice(0, 1000) : null;
  if (!/^[0-9a-f-]{36}$/i.test(submissionId) ||
      (status !== "verified" && status !== "needs_correction" && status !== "rejected")) {
    throw new Error("IDENTITY_REVIEW_REQUEST_INVALID");
  }
  const { error } = await auth.userClient.rpc("review_identity_verification", {
    p_submission_id: submissionId,
    p_status: status,
    p_reviewer_note: note,
  });
  if (error) {
    if (error.message.includes("SUBMISSION_NOT_FOUND")) throw new Error("IDENTITY_SUBMISSION_NOT_FOUND");
    if (error.message.includes("ADMIN_REQUIRED")) throw new Error("ADMIN_REQUIRED");
    if (error.message.includes("INVALID_REVIEW_STATUS") || error.message.includes("REVIEWER_NOTE_TOO_LONG")) {
      throw new Error("IDENTITY_REVIEW_REQUEST_INVALID");
    }
    throw new Error("IDENTITY_REVIEW_FAILED");
  }
  return response(request, 200, { ok: true, submission_id: submissionId, status });
}

if (import.meta.main) {
  Deno.serve(async (request: Request) => {
    if (!isAllowedOrigin(request, allowedOrigins)) {
      return response(request, 403, { error: "CORS_ORIGIN_NOT_ALLOWED" });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeadersFor(request, allowedOrigins) });
    }
    if (request.method !== "POST") {
      return response(request, 405, { error: "METHOD_NOT_ALLOWED" });
    }

    try {
      const auth = await authenticate(request);
      const contentType = request.headers.get("content-type") ?? "";

      if (contentType.includes("multipart/form-data")) {
        return await submitVerification(request, auth);
      }

      const body = await request.json() as Record<string, unknown>;
      switch (body.action) {
        case "status":
          return await identityStatus(auth, body, request);
        case "review_queue":
          return await reviewQueue(auth, request);
        case "signed_file":
          return await signedFile(auth, body, request);
        case "review":
          return await reviewSubmission(auth, body, request);
        default:
          return response(request, 400, { error: "ACTION_INVALID" });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
      const safeMessage = /^[A-Z0-9_]+$/.test(message) ? message : "INTERNAL_ERROR";
      return response(request, statusForIdentityError(safeMessage), { error: safeMessage });
    }
  });
}
