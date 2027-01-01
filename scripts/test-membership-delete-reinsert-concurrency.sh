#!/usr/bin/env bash
# CON-03B probes: disposable PostgreSQL only.
set -euo pipefail
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=postgres PGPASSWORD=postgres PGDATABASE=logiran
U=40000000-0000-4000-8000-000000000031
G=40000000-0000-4000-8000-000000000032
D=$(mktemp -d); A=; B=; L=; I=
trap 'for p in "$A" "$B" "$L" "$I"; do [ -z "$p" ] || kill "$p" 2>/dev/null || true; done; psql -X -qAt -c "DROP TABLE IF EXISTS public.test_con03b_guard" >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
psql -X -v ON_ERROR_STOP=1 <<SQL
INSERT INTO auth.users(id,raw_app_meta_data,raw_user_meta_data,phone)
VALUES ('$U','{"role":"driver"}','{"full_name":"CON-03B"}','+989000000032') ON CONFLICT(id) DO NOTHING;
CREATE TABLE public.test_con03b_guard(id uuid PRIMARY KEY,writes int NOT NULL DEFAULT 0);
INSERT INTO public.test_con03b_guard(id) VALUES('$G');
SQL
for ISO in "READ COMMITTED" "REPEATABLE READ" "SERIALIZABLE"; do
  TAG=$(echo "$ISO" | tr '[:upper:] ' '[:lower:]-')
  psql -X -qAt -c "UPDATE public.test_con03b_guard SET writes=0 WHERE id='$G'" >/dev/null
  PGAPPNAME="con03b-a-$TAG" psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "BEGIN ISOLATION LEVEL $ISO; SELECT private.has_active_user_role('$U','driver'); SELECT pg_sleep(2); UPDATE public.test_con03b_guard SET writes=writes+1 WHERE id='$G'; COMMIT;" >"$D/a-$TAG" 2>&1 &
  A=$!; READY=0
  for n in $(seq 1 100); do N=$(psql -X -qAt -c "SELECT count(*) FROM pg_stat_activity WHERE application_name='con03b-a-$TAG' AND wait_event='PgSleep'"); [ "$N" = 1 ] && READY=1 && break; sleep .05; done
  [ "$READY" = 1 ] || { cat "$D/a-$TAG"; exit 1; }
  PGAPPNAME="con03b-b-$TAG" psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "BEGIN ISOLATION LEVEL $ISO; SELECT writes FROM public.test_con03b_guard WHERE id='$G'; DELETE FROM public.user_role_memberships WHERE user_id='$U' AND role='driver'; INSERT INTO public.user_role_memberships(user_id,role,status) VALUES('$U','driver','active'); COMMIT;" >"$D/b-$TAG" 2>&1 &
  B=$!; set +e; wait "$B"; BR=$?; B=; wait "$A"; AR=$?; A=; set -e
  AS=$(grep -Eo 'ERROR:[[:space:]]*[0-9A-Z]{5}' "$D/a-$TAG" | head -1 | awk '{print $2}' || true)
  BS=$(grep -Eo 'ERROR:[[:space:]]*[0-9A-Z]{5}' "$D/b-$TAG" | head -1 | awk '{print $2}' || true)
  [ -n "$AS" ] || AS=00000; [ -n "$BS" ] || BS=00000
  ACTIVE=$(psql -X -qAt -c "SELECT count(*) FROM public.user_role_memberships WHERE user_id='$U' AND role='driver' AND status='active'")
  WRITES=$(psql -X -qAt -c "SELECT writes FROM public.test_con03b_guard WHERE id='$G'")
  echo "CON-03B isolation=$ISO checker_exit=$AR checker_sqlstate=$AS replace_exit=$BR replace_sqlstate=$BS active_memberships=$ACTIVE protected_writes=$WRITES"
  [ "$ACTIVE" = 1 ] || { cat "$D/a-$TAG" "$D/b-$TAG"; exit 1; }
  if [ "$ISO" = SERIALIZABLE ]; then
    [ "$AS" = 40001 ] || [ "$BS" = 40001 ] || { cat "$D/a-$TAG" "$D/b-$TAG"; echo "SSI 40001 not observed"; exit 1; }
  else
    [ "$AR" = 0 ] && [ "$BR" = 0 ] && [ "$WRITES" = 1 ] || { cat "$D/a-$TAG" "$D/b-$TAG"; exit 1; }
    echo "CON-03B stale authorization window reproduced at $ISO."
  fi
done
psql -X -qAt -c "DELETE FROM public.user_role_memberships WHERE user_id='$U' AND role='driver'" >/dev/null
PGAPPNAME=con03b-gap-lock psql -X -v ON_ERROR_STOP=1 -c "BEGIN; SELECT 1 FROM public.user_role_memberships WHERE user_id='$U' AND role='driver' FOR UPDATE; SELECT pg_sleep(2); COMMIT;" >"$D/gap-a" 2>&1 &
L=$!; READY=0
for n in $(seq 1 100); do N=$(psql -X -qAt -c "SELECT count(*) FROM pg_stat_activity WHERE application_name='con03b-gap-lock' AND wait_event='PgSleep'"); [ "$N" = 1 ] && READY=1 && break; sleep .05; done
[ "$READY" = 1 ] || { cat "$D/gap-a"; exit 1; }
PGAPPNAME=con03b-gap-insert psql -X -v ON_ERROR_STOP=1 -c "INSERT INTO public.user_role_memberships(user_id,role,status) VALUES('$U','driver','active');" >"$D/gap-b" 2>&1 &
I=$!; set +e; wait "$I"; IR=$?; I=; wait "$L"; LR=$?; L=; set -e
[ "$IR" = 0 ] && [ "$LR" = 0 ] || { cat "$D/gap-a" "$D/gap-b"; exit 1; }
DUP=$(psql -X -qAt -v ON_ERROR_STOP=1 <<SQL 2>&1 | grep -Eo 'duplicate_sqlstate=[0-9A-Z]{5}' | tail -1 | cut -d= -f2
DO \$x\$ DECLARE s text; BEGIN BEGIN INSERT INTO public.user_role_memberships(user_id,role,status) VALUES('$U','driver','active'); EXCEPTION WHEN unique_violation THEN GET STACKED DIAGNOSTICS s=RETURNED_SQLSTATE; RAISE NOTICE 'duplicate_sqlstate=%',s; END; END; \$x\$;
SQL
)
[ "$DUP" = 23505 ] || { echo "Expected 23505, got $DUP"; exit 1; }
ACTIVE=$(psql -X -qAt -c "SELECT count(*) FROM public.user_role_memberships WHERE user_id='$U' AND role='driver' AND status='active'")
[ "$ACTIVE" = 1 ] || exit 1
echo "CON-03B absent-row FOR UPDATE did not block concurrent INSERT."
echo "CON-03B duplicate composite-key SQLSTATE=$DUP; final active_memberships=$ACTIVE."
echo "CON-03B probes passed."
