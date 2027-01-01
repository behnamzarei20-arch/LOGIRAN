#!/usr/bin/env bash
# CON-03A: concurrent duplicate provisioning through the real handle_new_user trigger function.
# Runs only on the disposable PostgreSQL service created by GitHub Actions.
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
: "${PGDATABASE:=logiran}"
export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

user_id="30000000-0000-4000-8000-000000000031"
key="auth-signup-v1:${user_id}:driver"
pid_a=""
pid_b=""
tmp_dir="$(mktemp -d)"
cleanup() {
  [[ -n "$pid_a" ]] && kill "$pid_a" 2>/dev/null || true
  [[ -n "$pid_b" ]] && kill "$pid_b" 2>/dev/null || true
  psql -X -qAt -c "
    DROP TRIGGER IF EXISTS test_con03a_after_signup ON public.test_con03a_signup_fixture;
    DROP TRIGGER IF EXISTS test_con03a_signup_barrier ON public.test_con03a_signup_fixture;
    DROP FUNCTION IF EXISTS public.test_con03a_signup_barrier();
    DROP TABLE IF EXISTS public.test_con03a_signup_fixture;
  " >/dev/null 2>&1 || true
  rm -rf "$tmp_dir"
}
trap cleanup EXIT

# Seed auth.users without firing the production signup trigger. The fixture
# table below then invokes the exact same trigger function from two sessions.
psql -X -v ON_ERROR_STOP=1 <<SQL
DO \$seed_auth_user\$
DECLARE
  v_trigger_name text;
BEGIN
  SELECT trigger_row.tgname INTO v_trigger_name
  FROM pg_trigger AS trigger_row
  WHERE trigger_row.tgrelid = 'auth.users'::regclass
    AND trigger_row.tgfoid = 'public.handle_new_user()'::regprocedure
    AND NOT trigger_row.tgisinternal;
  IF v_trigger_name IS NULL THEN
    RAISE EXCEPTION 'Expected handle_new_user trigger was not found on auth.users';
  END IF;
  EXECUTE format('ALTER TABLE auth.users DISABLE TRIGGER %I', v_trigger_name);
  INSERT INTO auth.users (id, raw_app_meta_data, raw_user_meta_data, phone)
  VALUES ('$user_id','{"role":"driver"}'::jsonb,'{"full_name":"CON-03A race"}'::jsonb,'+989000000031');
  EXECUTE format('ALTER TABLE auth.users ENABLE TRIGGER %I', v_trigger_name);
END;
\$seed_auth_user\$;

CREATE TABLE public.test_con03a_signup_fixture (
  id uuid NOT NULL,
  raw_app_meta_data jsonb NOT NULL,
  raw_user_meta_data jsonb NOT NULL,
  phone text
);
CREATE OR REPLACE FUNCTION public.test_con03a_signup_barrier()
RETURNS trigger LANGUAGE plpgsql AS \$\$
BEGIN
  IF current_setting('application_name',true) IN ('con03a-a','con03a-b') THEN
    PERFORM pg_sleep(1);
  END IF;
  RETURN NEW;
END;
\$\$;
CREATE TRIGGER test_con03a_signup_barrier
BEFORE INSERT ON public.test_con03a_signup_fixture
FOR EACH ROW EXECUTE FUNCTION public.test_con03a_signup_barrier();
CREATE TRIGGER test_con03a_after_signup
AFTER INSERT ON public.test_con03a_signup_fixture
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
SQL

insert_sql="INSERT INTO public.test_con03a_signup_fixture
  (id, raw_app_meta_data, raw_user_meta_data, phone)
VALUES ('$user_id','{\"role\":\"driver\"}'::jsonb,
  '{\"full_name\":\"CON-03A race\"}'::jsonb,'+989000000031');"

PGAPPNAME=con03a-a psql -X -v ON_ERROR_STOP=1 -c "$insert_sql" >"$tmp_dir/a.log" 2>&1 &
pid_a=$!
PGAPPNAME=con03a-b psql -X -v ON_ERROR_STOP=1 -c "$insert_sql" >"$tmp_dir/b.log" 2>&1 &
pid_b=$!

# Require both sessions to overlap inside the test barrier before accepting the run.
overlap=0
for _ in $(seq 1 80); do
  overlap="$(psql -X -qAt -c "
    SELECT count(*) FROM pg_stat_activity
    WHERE application_name IN ('con03a-a','con03a-b') AND wait_event='PgSleep';
  ")"
  [[ "$overlap" == "2" ]] && break
  sleep 0.05
done
if [[ "$overlap" != "2" ]]; then
  echo "CON-03A did not establish the required two-session overlap (observed=$overlap)" >&2
  cat "$tmp_dir/a.log" "$tmp_dir/b.log" >&2
  exit 1
fi

wait "$pid_a"; pid_a=""
wait "$pid_b"; pid_b=""

state="$(psql -X -qAt -F '|' -c "
  SELECT
    (SELECT count(*) FROM public.profiles WHERE id='$user_id'),
    (SELECT count(*) FROM public.user_role_memberships WHERE user_id='$user_id' AND role='driver'),
    (SELECT count(*) FROM public.user_role_membership_events WHERE user_id='$user_id' AND idempotency_key='$key'),
    (SELECT status FROM public.user_role_memberships WHERE user_id='$user_id' AND role='driver');
")"
if [[ "$state" != "1|1|1|active" ]]; then
  echo "CON-03A final state mismatch: profiles|membership|event|status=$state" >&2
  exit 1
fi

echo "CON-03A two-session overlap confirmed."
echo "CON-03A final state: profiles=1 membership=1 event=1 membership_status=active."
echo "CON-03A concurrent handle_new_user provisioning test passed."
