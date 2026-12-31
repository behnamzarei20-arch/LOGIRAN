import { isValidIranianNationalId, normalizeIranianDigits } from "../_shared/iran-national-id.ts";
import { projectOwnerRoleRequest, projectOwnerSubmission } from "../_shared/shipper-onboarding-contract.ts";
import {
  admin,
  CORS_HEADERS,
  HttpError,
  jsonResponse,
  optionsResponse,
  readJsonObject,
  requireIdempotencyKey,
} from "../_shared/runtime.ts";

const BUCKET = "shipper-identity-evidence";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);
const VIDEO_EXTENSIONS = new Set(["mp4", "webm"]);
const IMAGE_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
const VIDEO_MIME: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
};
const EVIDENCE_KINDS = ["national_id_front", "national_id_back", "face_video"] as const;
type EvidenceKind = typeof EVIDENCE_KINDS[number];
type Actor = { userId: string };

function response(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "Vary": "Authorization",
    },
  });
}

function assertKeys(body: Record<string, unknown>, allowed: string[]) {
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    throw new HttpError(400, "SHIPPER_ONBOARDING_FIELDS_INVALID");
  }
}

function uuid(value: unknown, code: string): string {
  if (typeof value !== "string" || !UUID_RE.test(value)) throw new HttpError(400, code);
  return value;
}

function text(value: unknown, code: string, max: number): string {
  if (typeof value !== "string" || value.length === 0 || value.length > max) {
    throw new HttpError(400, code);
  }
  return value;
}

function parseExtensions(value: unknown): Record<EvidenceKind, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "EVIDENCE_EXTENSIONS_INVALID");
  }
  const input = value as Record<string, unknown>;
  if (Object.keys(input).length !== 3 || EVIDENCE_KINDS.some((kind) => !(kind in input))) {
    throw new HttpError(400, "EVIDENCE_EXTENSIONS_INVALID");
  }
  const front = text(input.national_id_front, "EVIDENCE_EXTENSION_INVALID", 5).toLowerCase();
  const back = text(input.national_id_back, "EVIDENCE_EXTENSION_INVALID", 5).toLowerCase();
  const video = text(input.face_video, "EVIDENCE_EXTENSION_INVALID", 5).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(front) || !IMAGE_EXTENSIONS.has(back) || !VIDEO_EXTENSIONS.has(video)) {
    throw new HttpError(400, "EVIDENCE_EXTENSION_INVALID");
  }
  return { national_id_front: front, national_id_back: back, face_video: video };
}

async function nationalIdFingerprint(nationalId: string): Promise<string> {
  const secret = Deno.env.get("SHIPPER_NATIONAL_ID_HMAC_SECRET") ?? "";
  if (secret.length < 32) throw new HttpError(503, "IDENTITY_FINGERPRINT_SECRET_NOT_CONFIGURED");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(nationalId));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function authenticateActor(request: Request): Promise<Actor> {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new HttpError(401, "AUTHENTICATION_REQUIRED");
  const token = match[1].trim();
  if (!token || token.length > 8_192) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "AUTHENTICATION_REQUIRED");
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id,status")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) throw new HttpError(503, "ACCOUNT_CHECK_UNAVAILABLE");
  if (!profile || profile.status !== "active") throw new HttpError(403, "ACTIVE_ACCOUNT_REQUIRED");
  return { userId: data.user.id };
}

const RATE_LIMITS: Record<string, number> = {
  status: 60,
  create_submission: 8,
  submit_submission: 5,
  request_role: 5,
  admin_queue: 60,
  admin_file_url: 120,
  admin_review: 30,
  admin_role_queue: 60,
  admin_role_decision: 30,
};

async function enforceRateLimit(actorId: string, action: string) {
  const maximum = RATE_LIMITS[action];
  if (!maximum) throw new HttpError(400, "SHIPPER_ONBOARDING_ACTION_INVALID");
  const { error } = await admin.rpc("enforce_shipper_onboarding_rate_limit", {
    p_actor_user_id: actorId,
    p_operation_name: action,
    p_max_requests: maximum,
  });
  if (error) {
    if (error.message?.includes("SHIPPER_ONBOARDING_RATE_LIMITED")) {
      throw new HttpError(429, "SHIPPER_ONBOARDING_RATE_LIMITED");
    }
    throw new HttpError(503, "SHIPPER_ONBOARDING_RATE_LIMIT_UNAVAILABLE");
  }
}

async function requireIdentityPermission(actorId: string, permission: "identity.read" | "identity.review") {
  const { data, error } = await admin.rpc("shipper_identity_admin_has_permission", {
    p_user_id: actorId,
    p_permission: permission,
  });
  if (error) throw new HttpError(503, "IDENTITY_PERMISSION_CHECK_UNAVAILABLE");
  if (data !== true) throw new HttpError(403, "IDENTITY_PERMISSION_REQUIRED");
}

async function verifyEvidenceMagic(objectPath: string, contentType: string): Promise<void> {
  const { data, error } = await admin.storage.from(BUCKET).createSignedUrl(objectPath, 60);
  if (error || !data?.signedUrl) throw new HttpError(503, "IDENTITY_EVIDENCE_READ_UNAVAILABLE");
  const fileResponse = await fetch(data.signedUrl, { headers: { Range: "bytes=0-15" } });
  if (!fileResponse.ok) throw new HttpError(400, "IDENTITY_EVIDENCE_READ_FAILED");
  let bytes: Uint8Array;
  if (fileResponse.status === 206) {
    bytes = new Uint8Array(await fileResponse.arrayBuffer());
  } else {
    const reader = fileResponse.body?.getReader();
    if (!reader) throw new HttpError(400, "IDENTITY_EVIDENCE_READ_FAILED");
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (length < 16) {
      const part = await reader.read();
      if (part.done) break;
      chunks.push(part.value);
      length += part.value.length;
    }
    await reader.cancel();
    bytes = new Uint8Array(Math.min(16, length));
    let offset = 0;
    for (const chunk of chunks) {
      const take = Math.min(chunk.length, bytes.length - offset);
      bytes.set(chunk.subarray(0, take), offset);
      offset += take;
      if (offset >= bytes.length) break;
    }
  }
  const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value);
  let valid = false;
  if (contentType === "image/jpeg") valid = starts(0xff, 0xd8, 0xff);
  if (contentType === "image/png") valid = starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
  if (contentType === "image/webp") {
    valid = starts(0x52, 0x49, 0x46, 0x46) &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  }
  if (contentType === "video/mp4") {
    valid = bytes.length >= 8 && bytes[4] === 0x66 && bytes[5] === 0x74 &&
      bytes[6] === 0x79 && bytes[7] === 0x70;
  }
  if (contentType === "video/webm") valid = starts(0x1a, 0x45, 0xdf, 0xa3);
  if (!valid) throw new HttpError(400, "IDENTITY_EVIDENCE_CONTENT_INVALID");
}

async function readEvidenceFiles(actorId: string, submissionId: string) {
  const prefix = actorId + "/" + submissionId;
  const { data, error } = await admin.storage.from(BUCKET).list(prefix, {
    limit: 10,
    sortBy: { column: "name", order: "asc" },
  });
  if (error) throw new HttpError(503, "IDENTITY_STORAGE_READ_UNAVAILABLE");
  const files = data ?? [];
  if (files.length !== 3) throw new HttpError(400, "SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE");

  const rows: Array<{
    submission_id: string;
    user_id: string;
    evidence_kind: EvidenceKind;
    object_path: string;
    content_type: string;
    size_bytes: number;
  }> = [];

  for (const kind of EVIDENCE_KINDS) {
    const file = files.find((item) => item.name.startsWith(kind + "."));
    if (!file) throw new HttpError(400, "SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE");
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const contentType = kind === "face_video" ? VIDEO_MIME[extension] : IMAGE_MIME[extension];
    if (!contentType) throw new HttpError(400, "IDENTITY_EVIDENCE_MIME_INVALID");
    const sizeBytes = Number(file.metadata?.size ?? 0);
    const maxBytes = kind === "face_video" ? 52_428_800 : 10_485_760;
    if (!Number.isSafeInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxBytes) {
      throw new HttpError(400, "IDENTITY_EVIDENCE_SIZE_INVALID");
    }
    const objectPath = prefix + "/" + file.name;
    await verifyEvidenceMagic(objectPath, contentType);
    rows.push({
      submission_id: submissionId,
      user_id: actorId,
      evidence_kind: kind,
      object_path: objectPath,
      content_type: contentType,
      size_bytes: sizeBytes,
    });
  }
  return rows;
}

async function handle(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") return optionsResponse();
  if (request.method !== "POST") return response(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const actor = await authenticateActor(request);
    const body = await readJsonObject(request, 8_192);
    const action = text(body.action, "SHIPPER_ONBOARDING_ACTION_INVALID", 40);
    await enforceRateLimit(actor.userId, action);

    if (action === "status") {
      assertKeys(body, ["action"]);
      const [submissions, requests, memberships] = await Promise.all([
        admin.from("shipper_identity_submissions")
          .select("id,status,national_id_last4,submitted_at,reviewed_at")
          .eq("user_id", actor.userId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        admin.from("shipper_role_requests")
          .select("id,status,requested_at,decided_at")
          .eq("user_id", actor.userId).order("requested_at", { ascending: false }).limit(1).maybeSingle(),
        admin.from("user_role_memberships")
          .select("role,status").eq("user_id", actor.userId).eq("status", "active"),
      ]);
      if (submissions.error || requests.error || memberships.error) {
        throw new HttpError(503, "SHIPPER_ONBOARDING_STATUS_UNAVAILABLE");
      }
      let evidence: string[] = [];
      if (submissions.data?.id) {
        const { data, error } = await admin.from("shipper_identity_evidence")
          .select("evidence_kind").eq("submission_id", submissions.data.id);
        if (error) throw new HttpError(503, "SHIPPER_ONBOARDING_STATUS_UNAVAILABLE");
        evidence = (data ?? []).map((item) => item.evidence_kind);
      }
      return response(200, {
        ok: true,
        submission: projectOwnerSubmission(submissions.data as Record<string, unknown> | null),
        evidence_kinds: evidence,
        role_request: projectOwnerRoleRequest(requests.data as Record<string, unknown> | null),
        active_roles: (memberships.data ?? []).map((item) => item.role),
      });
    }

    if (action === "create_submission") {
      assertKeys(body, ["action", "file_extensions"]);
      const extensions = parseExtensions(body.file_extensions);
      const idempotencyKey = requireIdempotencyKey(request);
      const { data, error } = await admin.rpc("create_shipper_identity_submission", {
        p_actor_user_id: actor.userId,
        p_idempotency_key: idempotencyKey,
      });
      if (error) throw new HttpError(400, error.message?.match(/^[A-Z0-9_]+$/)?.[0] ?? "SHIPPER_IDENTITY_CREATE_FAILED");
      const submissionId = uuid(data, "SHIPPER_IDENTITY_CREATE_FAILED");

      const { data: existing, error: evidenceError } = await admin
        .from("shipper_identity_evidence").select("evidence_kind,object_path")
        .eq("submission_id", submissionId);
      if (evidenceError) throw new HttpError(503, "SHIPPER_IDENTITY_STATUS_UNAVAILABLE");
      const existingPaths = new Map((existing ?? []).map((item) => [item.evidence_kind, item.object_path]));
      const prefix = actor.userId + "/" + submissionId;
      const { data: uploaded, error: storageListError } = await admin.storage.from(BUCKET).list(prefix, {
        limit: 20,
        sortBy: { column: "name", order: "asc" },
      });
      if (storageListError) throw new HttpError(503, "IDENTITY_STORAGE_READ_UNAVAILABLE");
      const stalePaths = (uploaded ?? [])
        .map((file) => prefix + "/" + file.name)
        .filter((objectPath) => ![...existingPaths.values()].includes(objectPath));
      if (stalePaths.length) {
        const { error: cleanupError } = await admin.storage.from(BUCKET).remove(stalePaths);
        if (cleanupError) throw new HttpError(503, "IDENTITY_STORAGE_CLEANUP_FAILED");
      }
      const uploadPaths: Record<string, string> = {};
      for (const kind of EVIDENCE_KINDS) {
        uploadPaths[kind] = existingPaths.get(kind) ??
          prefix + "/" + kind + "." + extensions[kind];
      }
      return response(200, { ok: true, submission_id: submissionId, upload_paths: uploadPaths });
    }

    if (action === "submit_submission") {
      assertKeys(body, ["action", "submission_id", "national_id"]);
      const submissionId = uuid(body.submission_id, "SHIPPER_IDENTITY_ID_INVALID");
      const nationalId = normalizeIranianDigits(text(body.national_id, "NATIONAL_ID_INVALID", 32)).replace(/\s+/g, "");
      if (!isValidIranianNationalId(nationalId)) throw new HttpError(400, "NATIONAL_ID_INVALID");

      const { data: submission, error: submissionError } = await admin
        .from("shipper_identity_submissions").select("id,status")
        .eq("id", submissionId).eq("user_id", actor.userId).maybeSingle();
      if (submissionError) throw new HttpError(503, "SHIPPER_IDENTITY_READ_UNAVAILABLE");
      if (!submission || !["draft", "needs_correction", "pending"].includes(submission.status)) {
        throw new HttpError(404, "SHIPPER_IDENTITY_NOT_FOUND");
      }
      if (submission.status === "pending") {
        return response(200, { ok: true, duplicate: true, submission_id: submissionId });
      }

      const evidence = await readEvidenceFiles(actor.userId, submissionId);
      const { error: evidenceWriteError } = await admin.from("shipper_identity_evidence")
        .upsert(evidence, { onConflict: "submission_id,evidence_kind" });
      if (evidenceWriteError) throw new HttpError(503, "SHIPPER_IDENTITY_EVIDENCE_SAVE_FAILED");

      const fingerprint = await nationalIdFingerprint(nationalId);
      const { data, error } = await admin.rpc("submit_shipper_identity_submission", {
        p_actor_user_id: actor.userId,
        p_submission_id: submissionId,
        p_national_id_fingerprint: fingerprint,
        p_national_id_last4: nationalId.slice(-4),
      });
      if (error) throw new HttpError(400, error.message?.match(/^[A-Z0-9_]+$/)?.[0] ?? "SHIPPER_IDENTITY_SUBMIT_FAILED");
      return response(200, data && typeof data === "object" ? data as Record<string, unknown> : {
        ok: true, submission_id: submissionId,
      });
    }

    if (action === "request_role") {
      assertKeys(body, ["action"]);
      const idempotencyKey = requireIdempotencyKey(request);
      const { data, error } = await admin.rpc("request_shipper_role", {
        p_actor_user_id: actor.userId,
        p_idempotency_key: idempotencyKey,
      });
      if (error) throw new HttpError(400, error.message?.match(/^[A-Z0-9_]+$/)?.[0] ?? "SHIPPER_ROLE_REQUEST_FAILED");
      return response(200, { ok: true, request_id: uuid(data, "SHIPPER_ROLE_REQUEST_FAILED") });
    }

    if (action === "admin_queue") {
      assertKeys(body, ["action", "limit"]);
      await requireIdentityPermission(actor.userId, "identity.read");
      const limit = body.limit === undefined ? 30 : Number(body.limit);
      if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new HttpError(400, "QUEUE_LIMIT_INVALID");
      const { data, error } = await admin.from("shipper_identity_submissions")
        .select("id,user_id,status,national_id_last4,submitted_at,created_at,reviewer_note")
        .eq("status", "pending").order("submitted_at", { ascending: true }).limit(limit);
      if (error) throw new HttpError(503, "IDENTITY_QUEUE_UNAVAILABLE");
      const ids = (data ?? []).map((item) => item.id);
      const { data: evidence, error: evidenceError } = ids.length
        ? await admin.from("shipper_identity_evidence")
          .select("submission_id,evidence_kind,content_type,size_bytes")
          .in("submission_id", ids)
        : { data: [], error: null };
      if (evidenceError) throw new HttpError(503, "IDENTITY_QUEUE_UNAVAILABLE");
      return response(200, { ok: true, items: (data ?? []).map((item) => ({
        ...item,
        evidence: (evidence ?? []).filter((row) => row.submission_id === item.id),
      })) });
    }

    if (action === "admin_file_url") {
      assertKeys(body, ["action", "submission_id", "evidence_kind"]);
      await requireIdentityPermission(actor.userId, "identity.read");
      const submissionId = uuid(body.submission_id, "SHIPPER_IDENTITY_ID_INVALID");
      const kind = text(body.evidence_kind, "EVIDENCE_KIND_INVALID", 32);
      if (!EVIDENCE_KINDS.includes(kind as EvidenceKind)) throw new HttpError(400, "EVIDENCE_KIND_INVALID");
      const { data: evidence, error } = await admin.from("shipper_identity_evidence")
        .select("object_path").eq("submission_id", submissionId).eq("evidence_kind", kind).maybeSingle();
      if (error) throw new HttpError(503, "IDENTITY_FILE_LOOKUP_UNAVAILABLE");
      if (!evidence) throw new HttpError(404, "IDENTITY_FILE_NOT_FOUND");
      const { data: signed, error: signedError } = await admin.storage.from(BUCKET)
        .createSignedUrl(evidence.object_path, 60);
      if (signedError || !signed?.signedUrl) throw new HttpError(503, "IDENTITY_FILE_URL_UNAVAILABLE");
      return response(200, { ok: true, signed_url: signed.signedUrl, expires_in: 60 });
    }

    if (action === "admin_review") {
      assertKeys(body, ["action", "submission_id", "decision", "note"]);
      await requireIdentityPermission(actor.userId, "identity.review");
      const submissionId = uuid(body.submission_id, "SHIPPER_IDENTITY_ID_INVALID");
      const decision = text(body.decision, "IDENTITY_DECISION_INVALID", 32);
      if (!["verified", "rejected", "needs_correction"].includes(decision)) {
        throw new HttpError(400, "IDENTITY_DECISION_INVALID");
      }
      const note = body.note === undefined || body.note === null ? null : text(body.note, "IDENTITY_NOTE_INVALID", 2000);
      const { data, error } = await admin.rpc("review_shipper_identity_submission", {
        p_actor_user_id: actor.userId,
        p_submission_id: submissionId,
        p_decision: decision,
        p_reviewer_note: note,
      });
      if (error) throw new HttpError(400, error.message?.match(/^[A-Z0-9_]+$/)?.[0] ?? "IDENTITY_REVIEW_FAILED");
      return response(200, data && typeof data === "object" ? data as Record<string, unknown> : { ok: true });
    }

    if (action === "admin_role_queue") {
      assertKeys(body, ["action", "limit"]);
      await requireIdentityPermission(actor.userId, "identity.read");
      const limit = body.limit === undefined ? 30 : Number(body.limit);
      if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new HttpError(400, "QUEUE_LIMIT_INVALID");
      const { data, error } = await admin.from("shipper_role_requests")
        .select("id,user_id,status,requested_at,decision_note")
        .eq("status", "pending").order("requested_at", { ascending: true }).limit(limit);
      if (error) throw new HttpError(503, "SHIPPER_ROLE_QUEUE_UNAVAILABLE");
      return response(200, { ok: true, items: data ?? [] });
    }

    if (action === "admin_role_decision") {
      assertKeys(body, ["action", "request_id", "decision", "note"]);
      await requireIdentityPermission(actor.userId, "identity.review");
      const requestId = uuid(body.request_id, "SHIPPER_ROLE_REQUEST_ID_INVALID");
      const decision = text(body.decision, "SHIPPER_ROLE_DECISION_INVALID", 16);
      if (!["approved", "rejected"].includes(decision)) throw new HttpError(400, "SHIPPER_ROLE_DECISION_INVALID");
      const note = body.note === undefined || body.note === null ? null : text(body.note, "SHIPPER_ROLE_NOTE_INVALID", 2000);
      const { data, error } = await admin.rpc("decide_shipper_role_request", {
        p_actor_user_id: actor.userId,
        p_request_id: requestId,
        p_decision: decision,
        p_decision_note: note,
      });
      if (error) throw new HttpError(400, error.message?.match(/^[A-Z0-9_]+$/)?.[0] ?? "SHIPPER_ROLE_DECISION_FAILED");
      return response(200, data && typeof data === "object" ? data as Record<string, unknown> : { ok: true });
    }

    throw new HttpError(400, "SHIPPER_ONBOARDING_ACTION_INVALID");
  } catch (error) {
    if (error instanceof HttpError) return response(error.status, { error: error.code });
    return response(500, { error: "INTERNAL_ERROR" });
  }
}

Deno.serve(handle);
