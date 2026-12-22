-- M6.5 learning loop. Additive only: 001–003 are untouched.
-- learning.event_outbox  : owner-scoped events v3 written by the API (RLS, like every learning table).
-- bronze / silver / gold : derived layers written only by the ETL job (backend/app/learning_loop/etl.py).
-- The ETL role needs BYPASSRLS (it reads every learner); the API role only ever reads gold, through RLS.
CREATE TABLE learning.event_outbox (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, id uuid NOT NULL, generation bigint NOT NULL CHECK(generation>=0),
 event_type text NOT NULL CHECK(event_type IN ('step_completed','prediction_made','answer_submitted','experiment_check_passed','time_segment')),
 event_version integer NOT NULL CHECK(event_version=3), content_digest char(64) NOT NULL,
 occurred_at timestamptz NOT NULL, received_at timestamptz NOT NULL DEFAULT clock_timestamp(), processed_at timestamptz,
 payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object' AND octet_length(payload::text)<=1024),
 PRIMARY KEY(tenant_id,user_id,id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE INDEX event_outbox_pending ON learning.event_outbox(received_at) WHERE processed_at IS NULL;
CREATE INDEX event_outbox_owner ON learning.event_outbox(tenant_id,user_id,occurred_at);
ALTER TABLE learning.event_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning.event_outbox FORCE ROW LEVEL SECURITY;
CREATE POLICY owner_scope ON learning.event_outbox USING
 (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid AND user_id=nullif(current_setting('app.user_id',true),'')::uuid)
 WITH CHECK (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid AND user_id=nullif(current_setting('app.user_id',true),'')::uuid);

CREATE SCHEMA bronze;
CREATE SCHEMA silver;
CREATE SCHEMA gold;

-- Bronze: append-only copy of every source event. Rows are removed only when the learner's data is erased.
CREATE TABLE bronze.raw_events (
 source text NOT NULL CHECK(source IN ('outbox_v3','learning_events_v2')), tenant_id uuid NOT NULL, user_id uuid NOT NULL,
 event_id uuid NOT NULL, generation bigint NOT NULL, event_type text NOT NULL, event_version integer NOT NULL,
 concept_id text, occurred_at timestamptz NOT NULL, received_at timestamptz NOT NULL,
 payload jsonb NOT NULL CHECK(octet_length(payload::text)<=8192), ingested_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(source,tenant_id,user_id,event_id)
);
CREATE INDEX raw_events_owner ON bronze.raw_events(tenant_id,user_id,occurred_at);
CREATE FUNCTION bronze.append_only() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'bronze.raw_events is append-only'; END$$;
CREATE TRIGGER raw_events_append_only BEFORE UPDATE ON bronze.raw_events FOR EACH ROW EXECUTE FUNCTION bronze.append_only();
CREATE TABLE bronze.watermarks (source text PRIMARY KEY CHECK(source IN ('outbox_v3','learning_events_v2')), position timestamptz NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE bronze.etl_runs (
 id bigserial PRIMARY KEY, started_at timestamptz NOT NULL, finished_at timestamptz NOT NULL,
 ingested integer NOT NULL CHECK(ingested>=0), users integer NOT NULL CHECK(users>=0), purged integer NOT NULL CHECK(purged>=0),
 model_version text NOT NULL, shadow text NOT NULL CHECK(shadow IN ('recorded','model_unavailable','disabled'))
);

-- Silver: cleaned, deduplicated, joined to concepts (one concept per catalog content id).
CREATE TABLE silver.attempts (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, event_id uuid NOT NULL, generation bigint NOT NULL, source text NOT NULL,
 concept_id text NOT NULL, kind text NOT NULL CHECK(kind IN ('answer','prediction','check')), correct boolean NOT NULL,
 attempts integer NOT NULL CHECK(attempts BETWEEN 1 AND 20), hint_used boolean NOT NULL, occurred_at timestamptz NOT NULL,
 PRIMARY KEY(tenant_id,user_id,event_id)
);
CREATE INDEX attempts_concept ON silver.attempts(tenant_id,user_id,concept_id,occurred_at);
CREATE TABLE silver.time_segments (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, segment_id uuid NOT NULL, generation bigint NOT NULL, day date NOT NULL,
 concept_id text, subject_id text NOT NULL, kind text NOT NULL, started_at timestamptz NOT NULL,
 active_ms integer NOT NULL CHECK(active_ms BETWEEN 1 AND 1800000), PRIMARY KEY(tenant_id,user_id,segment_id)
);
CREATE TABLE silver.sessions (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, generation bigint NOT NULL, concept_id text NOT NULL,
 started_at timestamptz NOT NULL, ended_at timestamptz NOT NULL CHECK(ended_at>=started_at), events integer NOT NULL CHECK(events>0),
 PRIMARY KEY(tenant_id,user_id,concept_id,started_at)
);

-- Gold: what the product reads. Owner-scoped through RLS for the API role.
CREATE TABLE gold.user_concept_features (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, generation bigint NOT NULL, concept_id text NOT NULL,
 attempts integer NOT NULL, correct integer NOT NULL, recent_failure_rate real NOT NULL, hints_last5 integer NOT NULL,
 first_at timestamptz NOT NULL, last_at timestamptz NOT NULL, active_ms bigint NOT NULL, sessions integer NOT NULL,
 PRIMARY KEY(tenant_id,user_id,concept_id)
);
CREATE TABLE gold.concept_mastery (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, generation bigint NOT NULL, concept_id text NOT NULL,
 p_known double precision NOT NULL CHECK(p_known BETWEEN 0 AND 1), half_life_hours double precision NOT NULL CHECK(half_life_hours>0),
 last_at timestamptz NOT NULL, attempts integer NOT NULL, correct integer NOT NULL, last_correct boolean NOT NULL,
 model_version text NOT NULL, computed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(tenant_id,user_id,concept_id)
);
CREATE TABLE gold.daily_activity (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, generation bigint NOT NULL, day date NOT NULL,
 active_ms bigint NOT NULL, attempts integer NOT NULL, correct integer NOT NULL, PRIMARY KEY(tenant_id,user_id,day)
);
CREATE TABLE gold.ml_shadow_predictions (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, generation bigint NOT NULL, concept_id text NOT NULL, model_id text NOT NULL,
 failure_probability double precision NOT NULL CHECK(failure_probability BETWEEN 0 AND 1),
 bkt_failure_probability double precision NOT NULL CHECK(bkt_failure_probability BETWEEN 0 AND 1),
 features jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(tenant_id,user_id,concept_id,model_id)
);
DO $policy$
DECLARE tab text;
BEGIN
 FOREACH tab IN ARRAY ARRAY['user_concept_features','concept_mastery','daily_activity','ml_shadow_predictions'] LOOP
  EXECUTE format('ALTER TABLE gold.%I ENABLE ROW LEVEL SECURITY',tab);
  EXECUTE format('ALTER TABLE gold.%I FORCE ROW LEVEL SECURITY',tab);
  EXECUTE format('CREATE POLICY owner_scope ON gold.%I USING (tenant_id=nullif(current_setting(''app.tenant_id'',true),'''')::uuid AND user_id=nullif(current_setting(''app.user_id'',true),'''')::uuid)',tab);
 END LOOP;
END $policy$;
INSERT INTO learning.schema_migrations(version,name) VALUES(4,'learning-loop-medallion');
