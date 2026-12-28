import {
  admin,
  CORS_HEADERS,
  HttpError,
  jsonResponse,
  optionsResponse,
} from "../_shared/runtime.ts";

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

async function readRange(request: Request): Promise<{ from: string | null; to: string | null }> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > 4_096) throw new HttpError(413, "REQUEST_TOO_LARGE");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 4_096) {
    throw new HttpError(413, "REQUEST_TOO_LARGE");
  }
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new HttpError(400, "JSON_INVALID");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "JSON_OBJECT_REQUIRED");
  }
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => key !== "from" && key !== "to")) {
    throw new HttpError(400, "REPORT_FIELDS_INVALID");
  }

  const parse = (input: unknown, field: string): string | null => {
    if (input === null || input === undefined) return null;
    if (typeof input !== "string" || input.length > 40 || !Number.isFinite(Date.parse(input))) {
      throw new HttpError(400, field + "_INVALID");
    }
    return new Date(input).toISOString();
  };

  const from = parse(body.from, "REPORT_FROM");
  const to = parse(body.to, "REPORT_TO");
  if (from && to && Date.parse(from) >= Date.parse(to)) {
    throw new HttpError(400, "REPORT_RANGE_INVALID");
  }
  if (from && to && Date.parse(to) - Date.parse(from) > 3660 * 24 * 60 * 60 * 1000) {
    throw new HttpError(400, "REPORT_RANGE_TOO_LARGE");
  }
  return { from, to };
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return optionsResponse();
  if (request.method !== "POST") return response(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const authorization = request.headers.get("authorization") ?? "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) throw new HttpError(401, "AUTHENTICATION_REQUIRED");
    const token = match[1].trim();
    if (!token || token.length > 8_192) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

    // Validate the actual Supabase access token against Auth; never trust client metadata.
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) throw new HttpError(401, "AUTHENTICATION_REQUIRED");

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, status")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (profileError) throw new HttpError(503, "ACCOUNT_CHECK_UNAVAILABLE");
    if (!profile || profile.status !== "active") {
      throw new HttpError(403, "ACTIVE_ACCOUNT_REQUIRED");
    }

    const range = await readRange(request);
    // Authorization is derived from the server-managed root_authorities and
    // admin_memberships tables inside the SQL read model. Do not gate this
    // endpoint on the legacy profiles.role column: it is not an authority source.
    // Only this server-side service client can execute the public wrapper; the
    // browser never receives its key.
    const { data, error } = await admin.rpc("get_admin_analytics_report", {
      p_actor_user_id: authData.user.id,
      p_from: range.from,
      p_to: range.to,
    });

    if (error) {
      if (error.code === "42501" || error.message?.includes("no analytics permission")) {
        throw new HttpError(403, "ANALYTICS_PERMISSION_REQUIRED");
      }
      if (error.code === "PGRST202" || error.code === "42883" ||
        error.code === "42P01" || error.code === "3F000") {
        throw new HttpError(503, "ANALYTICS_SCHEMA_NOT_READY");
      }
      throw new HttpError(503, "ANALYTICS_READ_UNAVAILABLE");
    }

    return response(200, data && typeof data === "object" ? data as Record<string, unknown> : {
      error: "ANALYTICS_RESPONSE_INVALID",
    });
  } catch (error) {
    if (error instanceof HttpError) return response(error.status, { error: error.message });
    return response(500, { error: "INTERNAL_ERROR" });
  }
});
