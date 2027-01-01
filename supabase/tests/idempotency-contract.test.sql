-- Isolated contract fixture for disposable CI PostgreSQL only; NOT a product migration.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
DROP SCHEMA IF EXISTS idempotency_contract CASCADE;
CREATE SCHEMA idempotency_contract;
CREATE TABLE idempotency_contract.requests(
 actor_id uuid NOT NULL, operation_name text NOT NULL, idempotency_key text NOT NULL,
 payload_hash text NOT NULL, state text NOT NULL CHECK(state IN('processing','completed')),
 lease_until timestamptz NOT NULL, owner_id uuid NOT NULL, fencing_version bigint NOT NULL CHECK(fencing_version>0),
 result_value text, created_at timestamptz NOT NULL DEFAULT clock_timestamp(), completed_at timestamptz,
 PRIMARY KEY(actor_id,operation_name,idempotency_key),
 CHECK((state='processing' AND result_value IS NULL AND completed_at IS NULL) OR
       (state='completed' AND result_value IS NOT NULL AND completed_at IS NOT NULL))
);
CREATE TABLE idempotency_contract.effects(
 actor_id uuid NOT NULL,operation_name text NOT NULL,idempotency_key text NOT NULL,
 owner_id uuid NOT NULL,fencing_version bigint NOT NULL,effect_value text NOT NULL,
 PRIMARY KEY(actor_id,operation_name,idempotency_key)
);
CREATE OR REPLACE FUNCTION idempotency_contract.canonical_payload_hash(p jsonb)
RETURNS text LANGUAGE sql IMMUTABLE STRICT AS $$
 SELECT encode(digest(convert_to(p::text,'UTF8'),'sha256'),'hex');
$$;
CREATE OR REPLACE FUNCTION idempotency_contract.claim_request(
 a uuid,op text,k text,p jsonb,owner uuid,lease_s integer DEFAULT 60
) RETURNS TABLE(outcome text,fencing_version bigint,result_value text)
LANGUAGE plpgsql AS $$
DECLARE r idempotency_contract.requests%ROWTYPE; h text; n integer;
BEGIN
 h:=idempotency_contract.canonical_payload_hash(p);
 INSERT INTO idempotency_contract.requests(actor_id,operation_name,idempotency_key,payload_hash,state,lease_until,owner_id,fencing_version)
 VALUES(a,op,k,h,'processing',clock_timestamp()+make_interval(secs=>lease_s),owner,1)
 ON CONFLICT(actor_id,operation_name,idempotency_key) DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n=1 THEN RETURN QUERY SELECT 'acquired'::text,1::bigint,NULL::text; RETURN; END IF;
 SELECT * INTO STRICT r FROM idempotency_contract.requests x
 WHERE x.actor_id=a AND x.operation_name=op AND x.idempotency_key=k FOR UPDATE;
 IF r.payload_hash IS DISTINCT FROM h THEN RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING ERRCODE='P0001'; END IF;
 IF r.state='completed' THEN RETURN QUERY SELECT 'replay'::text,r.fencing_version,r.result_value; RETURN; END IF;
 IF r.lease_until>clock_timestamp() THEN RETURN QUERY SELECT 'processing'::text,r.fencing_version,NULL::text; RETURN; END IF;
 UPDATE idempotency_contract.requests x SET lease_until=clock_timestamp()+make_interval(secs=>lease_s),
 owner_id=owner,fencing_version=x.fencing_version+1
 WHERE x.actor_id=a AND x.operation_name=op AND x.idempotency_key=k
 RETURNING x.fencing_version INTO r.fencing_version;
 RETURN QUERY SELECT 'reclaimed'::text,r.fencing_version,NULL::text;
END $$;
CREATE OR REPLACE FUNCTION idempotency_contract.extend_lease(a uuid,op text,k text,owner uuid,v bigint,lease_s integer DEFAULT 60)
RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
 UPDATE idempotency_contract.requests x SET lease_until=clock_timestamp()+make_interval(secs=>lease_s)
 WHERE x.actor_id=a AND x.operation_name=op AND x.idempotency_key=k AND x.state='processing'
 AND x.owner_id=owner AND x.fencing_version=v AND x.lease_until>clock_timestamp();
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n=1;
END $$;
CREATE OR REPLACE FUNCTION idempotency_contract.apply_effect(a uuid,op text,k text,owner uuid,v bigint,effect text)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 PERFORM 1 FROM idempotency_contract.requests x WHERE x.actor_id=a AND x.operation_name=op
 AND x.idempotency_key=k AND x.state='processing' AND x.owner_id=owner
 AND x.fencing_version=v AND x.lease_until>clock_timestamp() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'STALE_OWNER_FENCED' USING ERRCODE='P0001'; END IF;
 INSERT INTO idempotency_contract.effects VALUES(a,op,k,owner,v,effect);
END $$;
CREATE OR REPLACE FUNCTION idempotency_contract.complete_request(a uuid,op text,k text,owner uuid,v bigint,result text)
RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
 UPDATE idempotency_contract.requests x SET state='completed',result_value=result,completed_at=clock_timestamp()
 WHERE x.actor_id=a AND x.operation_name=op AND x.idempotency_key=k AND x.state='processing'
 AND x.owner_id=owner AND x.fencing_version=v AND x.lease_until>clock_timestamp();
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n=1;
END $$;
DO $$
DECLARE
 a constant uuid:='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 oa constant uuid:='aaaaaaaa-0000-4000-8000-000000000001';
 ob constant uuid:='bbbbbbbb-0000-4000-8000-000000000002';
 v bigint; h1 text; h2 text; h3 text; rejected boolean; s text;
BEGIN
 -- IDEM-02: JSONB recursively canonicalizes object keys, preserves array order, then SHA-256.
 h1:=idempotency_contract.canonical_payload_hash('{"z":1,"n":{"b":2,"a":3},"items":[{"y":8,"x":7},4]}'::jsonb);
 h2:=idempotency_contract.canonical_payload_hash('{"items":[{"x":7,"y":8},4],"n":{"a":3,"b":2},"z":1}'::jsonb);
 h3:=idempotency_contract.canonical_payload_hash('{"items":[4,{"x":7,"y":8}],"n":{"a":3,"b":2},"z":1}'::jsonb);
 IF h1<>h2 OR h1=h3 OR length(h1)<>64 THEN RAISE EXCEPTION 'IDEM-02 canonical SHA-256 failed'; END IF;
 PERFORM * FROM idempotency_contract.claim_request(a,'idem02','key','{"x":1}'::jsonb,oa);
 rejected:=false;
 BEGIN PERFORM * FROM idempotency_contract.claim_request(a,'idem02','key','{"x":2}'::jsonb,oa);
 EXCEPTION WHEN SQLSTATE 'P0001' THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'IDEM-02 processing mismatch accepted'; END IF;
 IF NOT idempotency_contract.complete_request(a,'idem02','key',oa,1,'stable') THEN RAISE EXCEPTION 'IDEM-02 setup failed'; END IF;
 rejected:=false;
 BEGIN PERFORM * FROM idempotency_contract.claim_request(a,'idem02','key','{"x":2}'::jsonb,oa);
 EXCEPTION WHEN SQLSTATE 'P0001' THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'IDEM-02 completed mismatch accepted'; END IF;
 -- IDEM-03: atomic rollback and durable processing claim without false completion.
 BEGIN
  INSERT INTO idempotency_contract.requests(actor_id,operation_name,idempotency_key,payload_hash,state,lease_until,owner_id,fencing_version)
  VALUES(a,'idem03_atomic','k','h','processing',clock_timestamp()+interval '1 min',oa,1);
  INSERT INTO idempotency_contract.effects VALUES(a,'idem03_atomic','k',oa,1,'rollback');
  RAISE EXCEPTION 'INJECTED_FAILURE';
 EXCEPTION WHEN raise_exception THEN NULL; END;
 IF EXISTS(SELECT 1 FROM idempotency_contract.requests WHERE operation_name='idem03_atomic')
 OR EXISTS(SELECT 1 FROM idempotency_contract.effects WHERE operation_name='idem03_atomic') THEN
  RAISE EXCEPTION 'IDEM-03 atomic rollback failed';
 END IF;
 INSERT INTO idempotency_contract.requests(actor_id,operation_name,idempotency_key,payload_hash,state,lease_until,owner_id,fencing_version)
 VALUES(a,'idem03_separate','k','h','processing',clock_timestamp()+interval '1 min',oa,1);
 BEGIN
  INSERT INTO idempotency_contract.effects VALUES(a,'idem03_separate','k',oa,1,'rollback');
  RAISE EXCEPTION 'INJECTED_FAILURE';
 EXCEPTION WHEN raise_exception THEN NULL; END;
 SELECT state INTO s FROM idempotency_contract.requests WHERE operation_name='idem03_separate';
 IF s<>'processing' OR EXISTS(SELECT 1 FROM idempotency_contract.effects WHERE operation_name='idem03_separate') THEN
  RAISE EXCEPTION 'IDEM-03 false completion/partial effect';
 END IF;
 -- IDEM-04: expiry takeover increments fencing; old owner cannot renew, complete or write.
 PERFORM * FROM idempotency_contract.claim_request(a,'idem04','lease','{"op":"x"}'::jsonb,oa);
 UPDATE idempotency_contract.requests SET lease_until=clock_timestamp()-interval '1 sec'
 WHERE actor_id=a AND operation_name='idem04' AND idempotency_key='lease';
 SELECT fencing_version INTO v FROM idempotency_contract.claim_request(a,'idem04','lease','{"op":"x"}'::jsonb,ob);
 IF v<>2 THEN RAISE EXCEPTION 'IDEM-04 fencing version not incremented'; END IF;
 IF idempotency_contract.extend_lease(a,'idem04','lease',oa,1,60) THEN RAISE EXCEPTION 'IDEM-04 stale renewal accepted'; END IF;
 IF idempotency_contract.complete_request(a,'idem04','lease',oa,1,'stale') THEN RAISE EXCEPTION 'IDEM-04 stale completion accepted'; END IF;
 rejected:=false;
 BEGIN PERFORM idempotency_contract.apply_effect(a,'idem04','lease',oa,1,'stale-effect');
 EXCEPTION WHEN SQLSTATE 'P0001' THEN rejected:=true; END;
 IF NOT rejected OR EXISTS(SELECT 1 FROM idempotency_contract.effects WHERE operation_name='idem04') THEN
  RAISE EXCEPTION 'IDEM-04 stale domain effect accepted';
 END IF;
 PERFORM idempotency_contract.apply_effect(a,'idem04','lease',ob,2,'current-effect');
 IF NOT idempotency_contract.complete_request(a,'idem04','lease',ob,2,'B-result') THEN RAISE EXCEPTION 'IDEM-04 current owner failed'; END IF;
 IF (SELECT effect_value FROM idempotency_contract.effects WHERE operation_name='idem04')<>'current-effect' THEN
  RAISE EXCEPTION 'IDEM-04 current effect missing';
 END IF;
END $$;
SELECT 'IDEM-02 canonical JSON SHA-256 + mismatch processing/completed: PASS';
SELECT 'IDEM-03 rollback atomicity + no false completion: PASS';
SELECT 'IDEM-04 monotonic fencing + stale renew/complete/effect rejection: PASS';
