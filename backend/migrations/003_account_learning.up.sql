-- Additive M5.2. Existing 001/002 remain unchanged. Run only via reviewed migration connection.
CREATE TABLE learning.invitations (
 id uuid PRIMARY KEY, tenant_id uuid NOT NULL, email_hash char(64) NOT NULL UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 revoked_at timestamptz, accepted_at timestamptz, user_id uuid, subject_hash char(64),
 created_by text NOT NULL CHECK(length(created_by) BETWEEN 1 AND 80),
 CHECK(expires_at>created_at), CHECK((accepted_at IS NULL)=(user_id IS NULL)),
 CHECK((user_id IS NULL)=(subject_hash IS NULL)), UNIQUE(tenant_id,user_id,id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id)
);
CREATE TABLE learning.app_sessions (
 token_hash char(64) PRIMARY KEY, tenant_id uuid NOT NULL, user_id uuid NOT NULL,
 invitation_id uuid NOT NULL,
 generation bigint NOT NULL CHECK(generation>=0), created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL, CHECK(expires_at>created_at),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
ALTER TABLE learning.app_sessions ADD CONSTRAINT session_invitation_owner FOREIGN KEY(tenant_id,user_id,invitation_id) REFERENCES learning.invitations(tenant_id,user_id,id);
CREATE INDEX app_sessions_owner ON learning.app_sessions(tenant_id,user_id);
CREATE INDEX app_sessions_expiry ON learning.app_sessions(expires_at);
CREATE TABLE learning.login_transactions (
 state_hash char(64) PRIMARY KEY, browser_hash char(64) NOT NULL, nonce_hash char(64) NOT NULL,
 verifier_encrypted text NOT NULL CHECK(length(verifier_encrypted)<512),
 return_path text NOT NULL CHECK(return_path IN ('/','/?view=my-learning')),
 created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 CHECK(expires_at>created_at)
);
CREATE INDEX login_transactions_expiry ON learning.login_transactions(expires_at);
CREATE TABLE learning.content_revisions (
 activity_id text NOT NULL, content_revision text NOT NULL, assessment_revision text NOT NULL,
 lesson_id text NOT NULL, release_id text NOT NULL,
 PRIMARY KEY(activity_id,content_revision,assessment_revision),
 UNIQUE(lesson_id,content_revision,assessment_revision)
);
INSERT INTO learning.content_revisions(activity_id,content_revision,assessment_revision,lesson_id,release_id) VALUES
 ('ml-attention','1','1','pro:lesson:ml-attention','m52-2026-11-23'),
 ('math-derivatives','1','1','pro:lesson:math-derivatives','m52-2026-11-23'),
 ('uniform-electric-field','1','1','pro:lesson:uniform-electric-field','m52-2026-11-23'),
 ('reverse-linked-list','1','1','pro:lesson:reverse-linked-list','m52-2026-11-23');
ALTER TABLE learning.learning_sessions DROP CONSTRAINT learning_sessions_schema_version_check;
ALTER TABLE learning.learning_sessions ADD CONSTRAINT session_schema_version CHECK(schema_version IN (1,2));
ALTER TABLE learning.learning_sessions ADD COLUMN content_revision text, ADD COLUMN assessment_revision text;
ALTER TABLE learning.learning_sessions ADD CONSTRAINT session_content_fk FOREIGN KEY(activity_id,content_revision,assessment_revision)
 REFERENCES learning.content_revisions(activity_id,content_revision,assessment_revision);
ALTER TABLE learning.learning_sessions ADD CONSTRAINT session_revision_shape CHECK
 ((schema_version=1 AND content_revision IS NULL AND assessment_revision IS NULL) OR
  (schema_version=2 AND content_revision IS NOT NULL AND assessment_revision IS NOT NULL));
ALTER TABLE learning.learning_events DROP CONSTRAINT learning_events_event_version_check,
 DROP CONSTRAINT learning_events_event_type_check, DROP CONSTRAINT learning_events_validated_payload_check;
ALTER TABLE learning.learning_events ADD CONSTRAINT event_version_shape CHECK
 ((event_version=1 AND event_type IN ('activity_opened','interaction_recorded','practice_attempted','completion_reported') AND validated_payload='{}'::jsonb) OR
  (event_version=2 AND event_type IN ('lesson_started','stage_completed','prediction_submitted','practice_submitted','exploration_observed','lesson_completed','learning_session_ended') AND jsonb_typeof(validated_payload)='object' AND octet_length(validated_payload::text)<=8192));
ALTER TABLE learning.assessment_attempts ADD COLUMN authority text NOT NULL DEFAULT 'client-observed-formative'
 CHECK(authority IN ('client-observed-formative','server-validated-formative'));
CREATE TABLE learning.lesson_progress (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,activity_id text NOT NULL,content_revision text NOT NULL,assessment_revision text NOT NULL,
 stage integer NOT NULL DEFAULT 0 CHECK(stage BETWEEN 0 AND 6),completed_stages integer[] NOT NULL DEFAULT '{}'
 CHECK(completed_stages <@ ARRAY[0,1,2,3,4,5,6]),
 prediction_attempts integer NOT NULL DEFAULT 0 CHECK(prediction_attempts>=0),practice_attempts integer NOT NULL DEFAULT 0 CHECK(practice_attempts>=0),
 prediction_correct boolean NOT NULL DEFAULT false,practice_correct boolean NOT NULL DEFAULT false,explored boolean NOT NULL DEFAULT false,
 completed boolean NOT NULL DEFAULT false,checkpoint jsonb NOT NULL DEFAULT '{}' CHECK(jsonb_typeof(checkpoint)='object' AND octet_length(checkpoint::text)<=4096),
 revision bigint NOT NULL DEFAULT 0 CHECK(revision>=0),last_activity_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,activity_id,content_revision,assessment_revision),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE,
 FOREIGN KEY(activity_id,content_revision,assessment_revision) REFERENCES learning.content_revisions(activity_id,content_revision,assessment_revision),
 CHECK(NOT completed OR (prediction_correct AND practice_correct AND explored))
);
CREATE INDEX lesson_progress_recent ON learning.lesson_progress(tenant_id,user_id,last_activity_at DESC,activity_id);
ALTER TABLE learning.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning.lesson_progress FORCE ROW LEVEL SECURITY;
CREATE POLICY owner_scope ON learning.lesson_progress USING
 (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid AND user_id=nullif(current_setting('app.user_id',true),'')::uuid)
 WITH CHECK (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid AND user_id=nullif(current_setting('app.user_id',true),'')::uuid);
INSERT INTO learning.schema_migrations(version,name) VALUES(3,'invite-only-account-learning');
