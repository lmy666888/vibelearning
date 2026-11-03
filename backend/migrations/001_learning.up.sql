-- Reviewed SQL foundation, not a configured Python production repository.
BEGIN;
SELECT pg_advisory_xact_lock(460001);
CREATE SCHEMA IF NOT EXISTS learning;
CREATE TABLE IF NOT EXISTS learning.schema_migrations (
 version integer PRIMARY KEY, name text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS learning.users (
 tenant_id uuid NOT NULL, id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended')),
 generation bigint NOT NULL DEFAULT 0 CHECK(generation >= 0), PRIMARY KEY(tenant_id,id)
);
CREATE TABLE IF NOT EXISTS learning.learning_sessions (
 tenant_id uuid NOT NULL, user_id uuid NOT NULL, id uuid NOT NULL, concept_id text NOT NULL,
 activity_id text NOT NULL, topic_id text NOT NULL, started_at timestamptz NOT NULL DEFAULT now(), ended_at timestamptz,
 schema_version integer NOT NULL CHECK(schema_version=1), state_version bigint NOT NULL DEFAULT 0 CHECK(state_version>=0),
 generation bigint NOT NULL CHECK(generation>=0), state text NOT NULL DEFAULT 'not-started'
 CHECK(state IN ('not-started','activity-opened','practice-attempted','user-reported-completion')),
 PRIMARY KEY(tenant_id,user_id,id), FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.learning_events (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,session_id uuid NOT NULL,concept_id text NOT NULL,
 event_type text NOT NULL CHECK(event_type IN ('activity_opened','interaction_recorded','practice_attempted','completion_reported')),
 event_version integer NOT NULL CHECK(event_version=1),idempotency_key uuid NOT NULL,content_digest char(64) NOT NULL,
 occurred_at timestamptz NOT NULL,received_at timestamptz NOT NULL DEFAULT now(),sequence bigint NOT NULL CHECK(sequence>0),
 validated_payload jsonb NOT NULL CHECK(validated_payload='{}'::jsonb),
 PRIMARY KEY(tenant_id,user_id,id),UNIQUE(tenant_id,user_id,idempotency_key),UNIQUE(tenant_id,user_id,session_id,sequence),
 FOREIGN KEY(tenant_id,user_id,session_id) REFERENCES learning.learning_sessions(tenant_id,user_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.assessment_attempts (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,concept_id text NOT NULL,
 assessment_id text NOT NULL,assessment_version integer NOT NULL CHECK(assessment_version>0),
 evidence_reference uuid NOT NULL,result text NOT NULL CHECK(result IN ('correct','incorrect')),created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,id),FOREIGN KEY(tenant_id,user_id,evidence_reference) REFERENCES learning.learning_events(tenant_id,user_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.learning_progress (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,concept_id text NOT NULL,progress_version bigint NOT NULL CHECK(progress_version>=0),
 last_activity_at timestamptz NOT NULL DEFAULT now(),derived_state text NOT NULL
 CHECK(derived_state IN ('not-started','activity-opened','practice-attempted','user-reported-completion')),
 PRIMARY KEY(tenant_id,user_id,concept_id),FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.user_preferences (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,language text NOT NULL CHECK(language IN ('en','zh-CN')),
 updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(tenant_id,user_id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.feedback (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,
 understanding text NOT NULL CHECK(understanding IN ('clear','mixed','unclear')),
 confusing text NOT NULL CHECK(confusing IN ('none','graph','controls','explanation','practice')),
 reuse text NOT NULL CHECK(reuse IN ('yes','maybe','no')),created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,id),FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.ai_usage_ledger (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,provider text NOT NULL,model text NOT NULL,
 request_count bigint NOT NULL CHECK(request_count>=0),input_tokens bigint NOT NULL CHECK(input_tokens>=0),
 output_tokens bigint NOT NULL CHECK(output_tokens>=0),estimated_cost numeric(14,6) NOT NULL CHECK(estimated_cost>=0),
 created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(tenant_id,user_id,id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning.deletion_receipts (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,request_id uuid NOT NULL,prior_generation bigint NOT NULL,
 generation bigint NOT NULL CHECK(generation>prior_generation),created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,request_id),FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS learning_events_received ON learning.learning_events(tenant_id,user_id,received_at);
CREATE INDEX IF NOT EXISTS sessions_concept ON learning.learning_sessions(tenant_id,user_id,concept_id);
-- FORCE does not constrain superusers/BYPASSRLS. API roles must have neither.
DO $policy$
DECLARE tab text; owner_column text;
BEGIN
 FOREACH tab IN ARRAY ARRAY['users','learning_sessions','learning_events','assessment_attempts','learning_progress','user_preferences','feedback','ai_usage_ledger','deletion_receipts'] LOOP
  owner_column := CASE WHEN tab='users' THEN 'id' ELSE 'user_id' END;
  EXECUTE format('ALTER TABLE learning.%I ENABLE ROW LEVEL SECURITY',tab);
  EXECUTE format('ALTER TABLE learning.%I FORCE ROW LEVEL SECURITY',tab);
  IF NOT EXISTS(SELECT FROM pg_policies WHERE schemaname='learning' AND tablename=tab AND policyname='owner_scope') THEN
   EXECUTE format('CREATE POLICY owner_scope ON learning.%I USING (tenant_id=nullif(current_setting(''app.tenant_id'',true),'''')::uuid AND %I=nullif(current_setting(''app.user_id'',true),'''')::uuid) WITH CHECK (tenant_id=nullif(current_setting(''app.tenant_id'',true),'''')::uuid AND %I=nullif(current_setting(''app.user_id'',true),'''')::uuid)',tab,owner_column,owner_column);
  END IF;
 END LOOP;
END $policy$;
INSERT INTO learning.schema_migrations(version,name) VALUES(1,'learning-foundation') ON CONFLICT(version) DO NOTHING;
COMMIT;
