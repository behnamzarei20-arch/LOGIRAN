#!/usr/bin/env bash
set -Eeuo pipefail

: "${API_URL:?API_URL is required}"
: "${ANON_KEY:?ANON_KEY is required}"
: "${SERVICE_ROLE_KEY:?SERVICE_ROLE_KEY is required}"
: "${DB_URL:?DB_URL is required}"

tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

run_id="${GITHUB_RUN_ID:-local}-$$"
password="Local-KYC-E2E-${run_id}-Aa9!"
owner_email="kyc-owner-${run_id}@example.test"
other_email="kyc-other-${run_id}@example.test"
admin_email="kyc-reviewer-${run_id}@example.test"

api() {
  curl --fail-with-body --silent --show-error "$@"
}

create_auth_user() {
  local email="$1"
  api "$API_URL/auth/v1/admin/users" \
    -H "apikey: $SERVICE_ROLE_KEY" \
    -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
    -H "Content-Type: application/json" \
    -d "$(jq -nc --arg email "$email" --arg password "$password" \
      '{email:$email,password:$password,email_confirm:true,user_metadata:{full_name:"LOGIRAN disposable KYC test"}}')"
}

login_auth_user() {
  local email="$1"
  api "$API_URL/auth/v1/token?grant_type=password" \
    -H "apikey: $ANON_KEY" \
    -H "Content-Type: application/json" \
    -d "$(jq -nc --arg email "$email" --arg password "$password" '{email:$email,password:$password}')"
}

owner_json="$(create_auth_user "$owner_email")"
other_json="$(create_auth_user "$other_email")"
admin_json="$(create_auth_user "$admin_email")"
owner_id="$(jq -er '.id' <<<"$owner_json")"
other_id="$(jq -er '.id' <<<"$other_json")"
admin_id="$(jq -er '.id' <<<"$admin_json")"
owner_token="$(login_auth_user "$owner_email" | jq -er '.access_token')"
other_token="$(login_auth_user "$other_email" | jq -er '.access_token')"
admin_token="$(login_auth_user "$admin_email" | jq -er '.access_token')"

# The admin authority and test users exist only in this disposable local database.
psql "$DB_URL" -v ON_ERROR_STOP=1 -v admin_id="$admin_id" <<'SQL'
INSERT INTO private.root_authorities(user_id,is_active,reason)
VALUES (:'admin_id'::uuid,true,'Disposable local KYC E2E reviewer')
ON CONFLICT (user_id) DO UPDATE SET is_active=true;
SQL

call_function() {
  local token="$1"
  local payload="$2"
  local idempotency_key="${3:-}"
  local args=(
    "$API_URL/functions/v1/shipper-onboarding"
    -H "apikey: $ANON_KEY"
    -H "Authorization: Bearer $token"
    -H "Content-Type: application/json"
    -d "$payload"
  )
  if [[ -n "$idempotency_key" ]]; then
    args+=(-H "Idempotency-Key: $idempotency_key")
  fi
  api "${args[@]}"
}

# Confirm the Auth trigger provisioned active profiles before any KYC operation.
owner_profile_active="$(psql "$DB_URL" -v ON_ERROR_STOP=1 -Atc "SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id='$owner_id'::uuid AND status='active')")"
other_profile_active="$(psql "$DB_URL" -v ON_ERROR_STOP=1 -Atc "SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id='$other_id'::uuid AND status='active')")"
[[ "$owner_profile_active" == "t" && "$other_profile_active" == "t" ]] || {
  echo "FAIL: Auth signup did not provision both active profiles" >&2
  exit 1
}

created="$(call_function "$owner_token" \
  '{"action":"create_submission","file_extensions":{"national_id_front":"png","national_id_back":"png","face_video":"mp4"}}' \
  "kyc-create-$run_id")"
submission_id="$(jq -er '.submission_id' <<<"$created")"
front_path="$(jq -er '.upload_paths.national_id_front' <<<"$created")"
back_path="$(jq -er '.upload_paths.national_id_back' <<<"$created")"
video_path="$(jq -er '.upload_paths.face_video' <<<"$created")"

# Minimal binary fixtures carry the exact signatures checked by the Edge Function.
printf '\x89PNG\r\n\x1a\n' > "$tmpdir/front.png"
printf '\x89PNG\r\n\x1a\n' > "$tmpdir/back.png"
printf '\x00\x00\x00\x18ftypmp42' > "$tmpdir/face.mp4"

upload_evidence() {
  local token="$1"
  local object_path="$2"
  local mime="$3"
  local file="$4"
  api "$API_URL/storage/v1/object/shipper-identity-evidence/$object_path" \
    -X POST \
    -H "apikey: $ANON_KEY" \
    -H "Authorization: Bearer $token" \
    -H "Content-Type: $mime" \
    -H "x-upsert: true" \
    --data-binary "@$file" >/dev/null
}

upload_evidence "$owner_token" "$front_path" "image/png" "$tmpdir/front.png"
upload_evidence "$owner_token" "$back_path" "image/png" "$tmpdir/back.png"
upload_evidence "$owner_token" "$video_path" "video/mp4" "$tmpdir/face.mp4"

# A different authenticated owner must not be able to read another owner's evidence.
cross_owner_status="$(curl --silent --show-error -o "$tmpdir/cross-owner.json" -w '%{http_code}' \
  "$API_URL/storage/v1/object/shipper-identity-evidence/$front_path" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $other_token")"
if [[ "$cross_owner_status" -ge 200 && "$cross_owner_status" -lt 300 ]]; then
  echo "FAIL: another owner read private KYC evidence" >&2
  exit 1
fi

submitted="$(call_function "$owner_token" \
  "$(jq -nc --arg id "$submission_id" '{action:"submit_submission",submission_id:$id,national_id:"1234567891"}')")"
[[ "$(jq -r '.ok' <<<"$submitted")" == "true" ]]

role_request="$(call_function "$owner_token" '{"action":"request_role"}' "kyc-role-$run_id")"
request_id="$(jq -er '.request_id' <<<"$role_request")"

# Insert sentinel notes only in the isolated test database. Verify they stay in admin scope.
psql "$DB_URL" -v ON_ERROR_STOP=1 -v submission_id="$submission_id" -v request_id="$request_id" <<'SQL'
UPDATE public.shipper_identity_submissions
SET reviewer_note='INTERNAL_REVIEWER_NOTE_E2E'
WHERE id=:'submission_id'::uuid;
UPDATE public.shipper_role_requests
SET decision_note='INTERNAL_ROLE_NOTE_E2E'
WHERE id=:'request_id'::uuid;
SQL

owner_status="$(call_function "$owner_token" '{"action":"status"}')"
jq -e '
  .submission.status == "pending"
  and (.submission | has("reviewer_note") | not)
  and (.role_request | has("decision_note") | not)
' <<<"$owner_status" >/dev/null

# PostgREST must not bypass the allow-listed owner status projection.
for table in shipper_identity_submissions shipper_identity_evidence shipper_identity_events shipper_role_requests shipper_role_request_events; do
  direct_status="$(curl --silent --show-error -o "$tmpdir/direct-$table.json" -w '%{http_code}' \
    "$API_URL/rest/v1/$table?select=*" \
    -H "apikey: $ANON_KEY" -H "Authorization: Bearer $owner_token")"
  if [[ "$direct_status" -ge 200 && "$direct_status" -lt 300 ]]; then
    echo "FAIL: authenticated owner read $table directly through PostgREST (HTTP $direct_status)" >&2
    exit 1
  fi
done

admin_queue="$(call_function "$admin_token" '{"action":"admin_queue","limit":50}')"
jq -e --arg id "$submission_id" '
  .items[] | select(.id == $id) | .reviewer_note == "INTERNAL_REVIEWER_NOTE_E2E"
' <<<"$admin_queue" >/dev/null

admin_role_queue="$(call_function "$admin_token" '{"action":"admin_role_queue","limit":50}')"
jq -e --arg id "$request_id" '
  .items[] | select(.id == $id) | .decision_note == "INTERNAL_ROLE_NOTE_E2E"
' <<<"$admin_role_queue" >/dev/null

# An ordinary owner must not access identity reviewer queues.
owner_admin_status="$(curl --silent --show-error -o "$tmpdir/owner-admin.json" -w '%{http_code}' \
  "$API_URL/functions/v1/shipper-onboarding" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $owner_token" \
  -H "Content-Type: application/json" -d '{"action":"admin_queue","limit":10}')"
[[ "$owner_admin_status" == "403" ]]

file_url="$(call_function "$admin_token" \
  "$(jq -nc --arg id "$submission_id" '{action:"admin_file_url",submission_id:$id,evidence_kind:"national_id_front"}')")"
jq -e '.expires_in == 60 and (.signed_url | type == "string" and length > 0)' <<<"$file_url" >/dev/null
signed_url="$(jq -er '.signed_url' <<<"$file_url")"
case "$signed_url" in
  http://kong:8000/*) signed_url="$API_URL${signed_url#http://kong:8000}" ;;
  http://127.0.0.1:54321/*) ;;
  *) echo "FAIL: unexpected local signed URL origin" >&2; exit 1 ;;
esac
api "$signed_url" -o "$tmpdir/reviewer-download.png"
cmp "$tmpdir/front.png" "$tmpdir/reviewer-download.png"

reviewed="$(call_function "$admin_token" \
  "$(jq -nc --arg id "$submission_id" '{action:"admin_review",submission_id:$id,decision:"verified",note:"INTERNAL_REVIEWER_NOTE_E2E"}')")"
[[ "$(jq -r '.status' <<<"$reviewed")" == "verified" ]]

approved="$(call_function "$admin_token" \
  "$(jq -nc --arg id "$request_id" '{action:"admin_role_decision",request_id:$id,decision:"approved",note:"INTERNAL_ROLE_NOTE_E2E"}')")"
[[ "$(jq -r '.status' <<<"$approved")" == "approved" ]]

final_status="$(call_function "$owner_token" '{"action":"status"}')"
jq -e '
  .submission.status == "verified"
  and .role_request.status == "approved"
  and (.active_roles | index("shipper") != null)
  and (.submission | has("reviewer_note") | not)
  and (.role_request | has("decision_note") | not)
' <<<"$final_status" >/dev/null

echo "PASS: local Supabase Auth, profile provisioning, owner-scoped Storage, KYC uploads/submission, private reviewer queues, signed URLs, manual review, role approval and owner-note isolation."
