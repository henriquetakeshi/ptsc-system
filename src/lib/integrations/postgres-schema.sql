CREATE SCHEMA IF NOT EXISTS ptsc_coord;
-- ptsc-statement
CREATE TABLE IF NOT EXISTS ptsc_coord.transient (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  expires_at timestamptz NOT NULL
);
-- ptsc-statement
CREATE INDEX IF NOT EXISTS ptsc_transient_expiry ON ptsc_coord.transient (expires_at);
-- ptsc-statement
CREATE TABLE IF NOT EXISTS ptsc_coord.write_locks (
  key text PRIMARY KEY,
  token text NOT NULL,
  acquired_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
-- ptsc-statement
CREATE OR REPLACE FUNCTION ptsc_coord.acquire_locks(resources text[], owner_token text)
RETURNS boolean LANGUAGE plpgsql AS $$
BEGIN
  IF cardinality(resources) < 1 OR cardinality(resources) > 64 OR owner_token IS NULL THEN
    RAISE EXCEPTION 'Invalid coordination resources';
  END IF;
  INSERT INTO ptsc_coord.write_locks (key, token)
    SELECT DISTINCT unnest(resources), owner_token ORDER BY 1;
  RETURN true;
EXCEPTION WHEN unique_violation THEN
  -- This exception block rolls back every insert, including resources acquired before the conflict.
  RETURN false;
END;
$$;
-- ptsc-statement
CREATE OR REPLACE FUNCTION ptsc_coord.claim_otp(otp_key text, expected_digest text, now_ms bigint, max_attempts integer)
RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  record_value jsonb;
  expiry timestamptz;
BEGIN
  SELECT value, expires_at INTO record_value, expiry FROM ptsc_coord.transient WHERE key = otp_key FOR UPDATE;
  IF NOT FOUND OR expiry <= clock_timestamp() OR (record_value->>'expires')::bigint <= now_ms OR (record_value->>'attempts')::integer >= max_attempts THEN
    RETURN NULL;
  END IF;
  IF record_value->>'digest' IS DISTINCT FROM expected_digest THEN
    UPDATE ptsc_coord.transient SET value = jsonb_set(record_value, '{attempts}', to_jsonb((record_value->>'attempts')::integer + 1)) WHERE key = otp_key;
    RETURN NULL;
  END IF;
  DELETE FROM ptsc_coord.transient WHERE key = otp_key;
  RETURN record_value;
END;
$$;
-- ptsc-statement
CREATE OR REPLACE FUNCTION ptsc_coord.reserve_otp_send(quota_key text, now_ms bigint, window_ms bigint, cooldown_ms bigint, max_sends integer)
RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  record_value jsonb;
  expiry timestamptz;
  recent bigint[];
  next_allowed bigint := now_ms;
  next_send bigint;
BEGIN
  INSERT INTO ptsc_coord.transient (key, value, expires_at) VALUES (quota_key, '[]'::jsonb, clock_timestamp() + window_ms * interval '1 millisecond') ON CONFLICT DO NOTHING;
  SELECT value, expires_at INTO record_value, expiry FROM ptsc_coord.transient WHERE key = quota_key FOR UPDATE;
  IF expiry <= clock_timestamp() THEN record_value := '[]'::jsonb; END IF;
  SELECT coalesce(array_agg(t::bigint ORDER BY position), '{}'::bigint[]) INTO recent
    FROM jsonb_array_elements_text(record_value) WITH ORDINALITY AS entries(t, position)
    WHERE t::bigint > now_ms - window_ms;
  IF cardinality(recent) > 0 THEN next_allowed := greatest(next_allowed, recent[cardinality(recent)] + cooldown_ms); END IF;
  IF cardinality(recent) >= max_sends THEN next_allowed := greatest(next_allowed, recent[1] + window_ms); END IF;
  IF next_allowed > now_ms THEN RETURN jsonb_build_object('allowed', false, 'retryAfter', ceil((next_allowed - now_ms)::numeric / 1000)::integer); END IF;
  recent := array_append(recent, now_ms);
  UPDATE ptsc_coord.transient SET value = to_jsonb(recent), expires_at = clock_timestamp() + window_ms * interval '1 millisecond' WHERE key = quota_key;
  next_send := now_ms + cooldown_ms;
  IF cardinality(recent) >= max_sends THEN next_send := greatest(next_send, recent[1] + window_ms); END IF;
  RETURN jsonb_build_object('allowed', true, 'retryAfter', ceil((next_send - now_ms)::numeric / 1000)::integer);
END;
$$;
