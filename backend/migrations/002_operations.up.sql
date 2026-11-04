-- M4.8. Applied inside Alembic's transaction; application roles cannot migrate.
CREATE TABLE learning.identity_bindings (
 subject_hash char(64) PRIMARY KEY, tenant_id uuid NOT NULL, user_id uuid NOT NULL,
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE learning.revoked_tokens (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,token_hash char(64) NOT NULL,
 expires_at timestamptz NOT NULL,PRIMARY KEY(tenant_id,user_id,token_hash),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE learning.rate_counters (
 tenant_id uuid NOT NULL,user_id uuid NOT NULL,bucket bigint NOT NULL,count integer NOT NULL CHECK(count>0),
 PRIMARY KEY(tenant_id,user_id,bucket),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
);
DO $policy$
DECLARE tab text;
BEGIN
 FOREACH tab IN ARRAY ARRAY['revoked_tokens','rate_counters'] LOOP
  EXECUTE format('ALTER TABLE learning.%I ENABLE ROW LEVEL SECURITY',tab);
  EXECUTE format('ALTER TABLE learning.%I FORCE ROW LEVEL SECURITY',tab);
  EXECUTE format('CREATE POLICY owner_scope ON learning.%I USING (tenant_id=nullif(current_setting(''app.tenant_id'',true),'''')::uuid AND user_id=nullif(current_setting(''app.user_id'',true),'''')::uuid) WITH CHECK (tenant_id=nullif(current_setting(''app.tenant_id'',true),'''')::uuid AND user_id=nullif(current_setting(''app.user_id'',true),'''')::uuid)',tab);
 END LOOP;
END $policy$;
-- Separate least-privilege budget role. Never grant these tables to anonymous callers.
CREATE SCHEMA ai_operations;
CREATE TABLE ai_operations.control(id integer PRIMARY KEY CHECK(id=1),killed boolean NOT NULL DEFAULT false);
INSERT INTO ai_operations.control VALUES(1,false);
CREATE TABLE ai_operations.counters(bucket text PRIMARY KEY,used bigint NOT NULL CHECK(used>=0));
CREATE TABLE ai_operations.reservations (
 user_key char(64) NOT NULL,request_id uuid NOT NULL,day text NOT NULL,month text NOT NULL,
 reserved bigint NOT NULL CHECK(reserved>=0),settled bigint CHECK(settled>=0),
 active boolean NOT NULL DEFAULT true,lease_until timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(user_key,request_id)
);
CREATE INDEX reservations_active ON ai_operations.reservations(lease_until) WHERE active;
INSERT INTO learning.schema_migrations(version,name) VALUES(2,'identity-and-durable-admission');
