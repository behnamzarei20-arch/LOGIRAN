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

Deno.test("identity CORS only reflects configured exact origins", () => {
  const allowed = parseAllowedOrigins(
    "https://app.logiran.ir, https://admin.logiran.ir, http://localhost:5173, https://bad.example/path",
  );
  const allowedRequest = new Request("https://edge.example", {
    headers: { origin: "https://app.logiran.ir" },
  });
  const blockedRequest = new Request("https://edge.example", {
    headers: { origin: "https://attacker.example" },
  });
  const serverRequest = new Request("https://edge.example");

  if (!isAllowedOrigin(allowedRequest, allowed)) throw new Error("configured origin was rejected");
  if (isAllowedOrigin(blockedRequest, allowed)) throw new Error("unconfigured origin was allowed");
  if (!isAllowedOrigin(serverRequest, allowed)) throw new Error("server-to-server request was rejected");
  if (corsHeadersFor(allowedRequest, allowed).get("Access-Control-Allow-Origin") !== "https://app.logiran.ir") {
    throw new Error("allowed origin was not reflected exactly");
  }
  if (corsHeadersFor(blockedRequest, allowed).has("Access-Control-Allow-Origin")) {
    throw new Error("blocked origin received an allow-origin header");
  }
  if (parseAllowedOrigins("https://example.com/path").size !== 0) {
    throw new Error("origin with a path was accepted");
  }
});

Deno.test("Iranian national ID normalization and checksum validation", () => {
  const normalized = normalizeDigits("۱۲۳۴۵۶۷۸۹۱");
  if (normalized !== "1234567891") throw new Error("Persian digits were not normalized");
  if (!isValidIranianNationalId(normalized)) throw new Error("valid checksum was rejected");
  if (isValidIranianNationalId("1234567890")) throw new Error("invalid checksum was accepted");
  if (isValidIranianNationalId("0000000000")) throw new Error("repeated digits were accepted");
});

Deno.test("identity file MIME is determined by file signature", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const webp = new TextEncoder().encode("RIFF0000WEBP");
  const pdf = new TextEncoder().encode("%PDF-1.7");
  const fake = new TextEncoder().encode("image/jpeg");

  if (detectMime(jpeg) !== "image/jpeg") throw new Error("JPEG signature not detected");
  if (detectMime(png) !== "image/png") throw new Error("PNG signature not detected");
  if (detectMime(webp) !== "image/webp") throw new Error("WebP signature not detected");
  if (detectMime(pdf) !== "application/pdf") throw new Error("PDF signature not detected");
  if (detectMime(fake) !== null) throw new Error("MIME string without file signature was trusted");
});

Deno.test("owner status projection excludes reviewer notes and storage paths", () => {
  const projected = projectIdentityStatus(
    { verification_status: "rejected", verification_note: "Please upload a clearer document." },
    [{
      id: "submission-1",
      status: "needs_correction",
      national_id_last4: " 5946",
      submitted_at: "2027-01-01T00:00:00Z",
      reviewed_at: "2027-01-01T00:01:00Z",
      reviewer_note: "internal reviewer note",
      identity_document_path: "private/path/document.jpg",
    } as never],
    [{
      status_from: "pending",
      status_to: "needs_correction",
      created_at: "2027-01-01T00:01:00Z",
      actor_id: "internal-reviewer-id",
    } as never],
  );
  const serialized = JSON.stringify(projected);
  if (projected.submissions[0].national_id_last4 !== "5946") {
    throw new Error("national ID last four digits were not normalized");
  }
  for (const privateField of ["reviewer_note", "identity_document_path", "face_photo_path", "actor_id"]) {
    if (serialized.includes(privateField)) throw new Error(`private field leaked: ${privateField}`);
  }
});

Deno.test("identity error mapping includes authorization, conflict and rate limit", () => {
  if (statusForIdentityError("AUTHENTICATION_REQUIRED") !== 401) throw new Error("auth status mapping failed");
  if (statusForIdentityError("ADMIN_REQUIRED") !== 403) throw new Error("admin status mapping failed");
  if (statusForIdentityError("IDENTITY_SUBMISSION_ALREADY_PENDING") !== 409) throw new Error("conflict status mapping failed");
  if (statusForIdentityError("RATE_LIMIT_EXCEEDED") !== 429) throw new Error("rate-limit status mapping failed");
});
