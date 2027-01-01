export type IdentitySubmissionStatus = {
  id: string;
  status: string;
  national_id_last4?: string | null;
  submitted_at: string;
  reviewed_at?: string | null;
};

export type IdentityStatusEvent = {
  status_from: string | null;
  status_to: string;
  created_at: string;
};

export type IdentityProfileStatus = {
  verification_status?: string | null;
  verification_note?: string | null;
};

export function parseAllowedOrigins(value: string | null | undefined): Set<string> {
  const origins = new Set<string>();
  for (const candidate of (value ?? "").split(",")) {
    const trimmed = candidate.trim();
    if (!trimmed) continue;
    try {
      const url = new URL(trimmed);
      const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
      if ((url.protocol === "https:" || (isLocalhost && url.protocol === "http:")) &&
          url.origin === trimmed) {
        origins.add(url.origin);
      }
    } catch {
      // Invalid configured origins are ignored; never widen the allowlist.
    }
  }
  return origins;
}

export function isAllowedOrigin(request: Request, allowedOrigins: ReadonlySet<string>): boolean {
  const origin = request.headers.get("origin");
  return origin === null || allowedOrigins.has(origin);
}

export function corsHeadersFor(
  request: Request,
  allowedOrigins: ReadonlySet<string>,
): Headers {
  const headers = new Headers({
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type, x-request-id",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  });
  const origin = request.headers.get("origin");
  if (origin && allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }
  return headers;
}

export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\s+/g, "");
}

export function isValidIranianNationalId(value: string): boolean {
  if (!/^\d{10}$/.test(value) || /^([0-9])\1{9}$/.test(value)) return false;
  const digits = [...value].map(Number);
  const check = digits[9];
  const remainder = digits.slice(0, 9).reduce((sum, digit, index) => sum + digit * (10 - index), 0) % 11;
  return remainder < 2 ? check === remainder : check === 11 - remainder;
}

export function detectMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  if (bytes.length >= 5 && new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-") return "application/pdf";
  return null;
}

export function projectIdentityStatus(
  profile: IdentityProfileStatus | null,
  submissions: IdentitySubmissionStatus[],
  events: IdentityStatusEvent[],
) {
  return {
    verification_status: profile?.verification_status ?? "unverified",
    verification_note: profile?.verification_note ?? null,
    submissions: submissions.map((item) => ({
      id: item.id,
      status: item.status,
      national_id_last4: item.national_id_last4?.trim() ?? null,
      submitted_at: item.submitted_at,
      reviewed_at: item.reviewed_at ?? null,
    })),
    events: events.map((item) => ({
      status_from: item.status_from,
      status_to: item.status_to,
      created_at: item.created_at,
    })),
  };
}

export function statusForIdentityError(message: string): number {
  if (message === "AUTHENTICATION_REQUIRED") return 401;
  if (message === "ACTIVE_ROLE_REQUIRED" || message === "ADMIN_REQUIRED" ||
      message === "CORS_ORIGIN_NOT_ALLOWED") return 403;
  if (message === "IDENTITY_SUBMISSION_NOT_FOUND") return 404;
  if (message === "IDENTITY_SUBMISSION_ALREADY_PENDING" || message === "NATIONAL_ID_ALREADY_USED") return 409;
  if (message === "ACTION_INVALID") return 400;
  if (message === "RATE_LIMIT_EXCEEDED") return 429;
  if (message === "FILE_SIZE_INVALID" || message === "FILE_TYPE_NOT_ALLOWED" ||
      message === "NATIONAL_ID_INVALID" || message.endsWith("_INVALID")) return 400;
  if (message.includes("UPLOAD_FAILED") || message.includes("STORAGE_") ||
      message === "IDENTITY_FINGERPRINT_SERVICE_UNAVAILABLE") return 503;
  return 500;
}
