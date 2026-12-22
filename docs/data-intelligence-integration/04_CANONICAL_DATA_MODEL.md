# Canonical product data model — proposed, not migrated

## Existing operational schema inventory

Static CREATE statements in migrations001–003 define **21 tables**: 18 in learning (including schema_migrations) and three in ai_operations. Alembic additionally owns public.alembic_version; it is migration infrastructure, not a learner domain entity. No current server catalog was queried. Base definitions and every inline PK/FK/UNIQUE/CHECK are reproduced in AppendixA; the post-003 ALTER delta is explicitly summarized below.

- learning: schema_migrations, users, learning_sessions, learning_events, assessment_attempts, learning_progress, user_preferences, feedback, ai_usage_ledger, deletion_receipts; 002 adds identity_bindings, revoked_tokens, rate_counters; 003 adds invitations, app_sessions, login_transactions, content_revisions, lesson_progress.
- ai_operations: control, counters, reservations. Operational accounting is separate from product learning analytics.
- Explicit indexes in source: learning_events_received, sessions_concept, ai_operations.reservations_active; 003 app_sessions_owner, app_sessions_expiry, login_transactions_expiry, lesson_progress_recent. PK/UNIQUE-generated indexes are additional; no live index total is claimed.
- 001 FORCE RLS on users, learning_sessions, learning_events, assessment_attempts, learning_progress, user_preferences, feedback, ai_usage_ledger, deletion_receipts. 002 adds revoked_tokens/rate_counters and 003 lesson_progress: **12 owner-scoped tables**. USING and WITH CHECK require app.tenant_id and app.user_id. Lookup/control tables are deliberately not all owner-RLS; trusted BFF, explicit least-privilege grants and fixed lookup paths remain security boundaries. RLS alone is not safe if arbitrary SQL may set a different owner.

003 broadens session schema versions1/2, adds nullable content_revision and assessment_revision with an exact v1-null/v2-nonnull CHECK and composite content FK. It broadens learning_event's event_version_shape to v1 empty payload or v2 seven bounded object payloads; database shape is intentionally weaker than per-event Pydantic/checkpoint semantics. It adds assessment authority default client-observed-formative and permits server-validated-formative. No table-level CHECK independently proves science, mastery or real code execution.

## Identity and ownership policy

Reuse `(tenant_id,user_id)` everywhere user-owned; identity_bindings remains the existing subject-hash authority. Do not add academic UUIDs or a parallel user table. Provider issuer/subject binding and current invitation semantics are preserved; global email_hash/subject_hash uniqueness is a deliberate single-admission limitation today, not arbitrary multi-organization membership support. A future many-tenant membership redesign requires separate identity/security review and explicit mapping, not an email-based join.

Shared authored content is a versioned publication projection of repository catalogs. Private facts always carry tenant/user/generation and full content/assessment keys. Operational rows are authoritative; lake exports, analytics, features and model outputs are derived and deletable. Never allow a Gold file to overwrite progress or identity.

## Current-to-target ownership matrix

| Domain / source of truth | Reuse / extension | Academic disposition |
|---|---|---|
| Identity: learning.users + identity_bindings + BFF | Existing IDs/generation; no new external identity owner | Adapt USER; research.student remains fixture-only |
| Content: authored JSON/TS catalog publication | Project releases, courses/modules/lessons/concepts/activity bindings to DB with hash-pinned release | Adapt course/module/lesson/concept/association ideas; do not turn stale academic extracts into authority |
| Behavior: learning.learning_events | Extend existing discriminated log, refer to revision-scoped activity/assessment | Adapt academic session/event/source-history patterns, not a parallel attempt log |
| Assessment: server validators + assessment_attempts | Add immutable item and engine revisions, event-backed attempt evidence | Adapt problem/test/result constraints; no untrusted verdict promotion |
| Progress: learning_progress / lesson_progress | Named derivation version and replay cursor; rebuild from facts | Academic progress/GOLD remain read models |
| Personal goals/plans: proposed owner tables | Versioned plan/item with explicit user acceptance; no automatic enrollment | Adapt academic goal/plan/item with tenant keys |
| Assets: proposed dataset_releases / data_assets | Immutable metadata, restricted storage objects; source membership + erasure index | Adapt DATASET_CATALOG/ASSET; not original path uniqueness across all providers |
| Features/predictions: proposed model governance tables | Schema/version/cutoff/provenance and minimum justified persisted values | Reuse trust/feature contracts; frozen models research-only |
| Operational AI usage: ai_operations + existing ledger | Keep budgets/reservations purpose-specific; no raw prompt lake | Preserve existing governance; avoid duplicate spend counters |

## Proposed additive entities and keys

Names below are design candidates, not assigned migration numbers or deployed tables. All owner tables require FORCE RLS and no SUPERUSER/BYPASSRLS application role.

| Entity / key | Required fields / relations | Integrity and lifecycle |
|---|---|---|
| catalog_releases (release_id) | content_schema_version, artifact_sha, published_at, status; immutable repository commit/artifact provenance | Publish once under advisory release lock; release DAG/alias/placement validation before activation |
| course_revisions (course_id,revision,release_id) | Title/lab/status, locale metadata; module and lesson associations with composite FKs | No rewrite of old release on rename; deprecated rows retained while referenced |
| lesson_activity_revisions (lesson_id,content_revision,assessment_revision,release_id,activity_id) | Extend/reference existing content_revisions; explicit course/module positions and concept links | Preserve four M5.2 keys and the existing 1:1 lesson/activity mapping; do not assume forever one activity per lesson |
| concept_revisions / concept_edges | Concept ID, revision, release; edge kind prerequisite/related/suggested-next | Self-loop CHECK; serialized full prerequisite-DAG validator; hard vs advisory relations distinct |
| assessment_items (item_id,assessment_revision,engine_revision) | Activity/content reference, scoring semantics, answer bounds, authority class, rubric/review state | M5.2 activity:prediction_submitted labels mapped, not overwritten; server oracle version immutable |
| Existing sessions/events/attempts | Add revision/event authority/provenance references, accepted_at/time bounds; explicit ALTER checks | Version1/2 readers and exports remain compatible; no silent v1 payload enrichment |
| programming_problem_revisions / test_suite_revisions | (problem_id,problem_revision,suite_revision); hidden payload reference restricted | Public metadata may project into catalog; hidden content never in event/GOLD/client |
| submissions / evaluation_results | Tenant/user/ID + problem_revision + executor/authority; result FK shares same problem/suite/revision | Synthetic/mock/browser/official authorities disjoint; source code excluded by default, opt-in encrypted artifact only |
| learning_goals / plan_versions / plan_items | Tenant/user keys, structured goal, status, version, provenance/reason; optional lesson or reflection | FK owner agreement; plan positions unique; explicit accept/dismiss/edit; no automatic state mutation |
| event_outbox / export_runs / export_objects | Transactional fact/delete intent, aggregate partition, leases/checkpoints, object publication receipts | Outbox unique source fact + destination/version; exactly-once effect via deterministic keys, not exactly-once delivery |
| dataset_catalog / dataset_releases / data_assets / asset_membership | Provider-neutral dataset/release/asset keys; sha256/size/media/schema/classification/license/retention; per-subject generation membership | Namespace-safe object uniqueness scoped by provider/container/key; deletion index does not expose identities publicly |
| model_versions / model_evaluations | Artifact SHA, environment fingerprint, feature_schema, target/labels, corpus, model status, owner approval and acceptance IDs | Quarantined→research→shadow→approved→retired explicit transitions; no auto-promotion |
| feature_snapshots / predictions / prediction_labels | Tenant/user/generation, as_of and available_before, input/source digests, model/version, request purpose, optional observed outcome FK | Target must be after cutoff; labels attach only after actual observed evidence; no invented label |
| recommendation_decisions / recommendation_feedback | Owner, content/reason/policy version, optional prediction ref, accepted/dismissed state | Advice cannot assert mastery or grant executor/identity access; events append feedback |
| analytics projections / erasure_jobs | Rebuildable cohort/batch version; authorized scoped reads; tombstone propagation status | Small-cell suppression; derived rows removed or regenerated after erasure, including backups by expiry policy |

```mermaid
erDiagram
  OPERATIONAL_USER ||--o{ LEARNING_SESSION : owns
  OPERATIONAL_USER ||--o{ LEARNING_GOAL : sets
  CONTENT_RELEASE ||--o{ LESSON_ACTIVITY_REVISION : publishes
  LESSON_ACTIVITY_REVISION ||--o{ LEARNING_SESSION : anchors
  LEARNING_SESSION ||--o{ LEARNING_EVENT : accepts
  LEARNING_EVENT ||--o| ASSESSMENT_ATTEMPT : supports
  LEARNING_EVENT ||--o{ EVENT_OUTBOX : exports
  LEARNING_EVENT ||--o{ FEATURE_SNAPSHOT : derives
  ASSESSMENT_ITEM_REVISION ||--o{ ASSESSMENT_ATTEMPT : defines
  OPERATIONAL_USER ||--o{ LESSON_PROGRESS : projects
  LEARNING_GOAL ||--o{ PLAN_VERSION : motivates
  PLAN_VERSION ||--o{ PLAN_ITEM : orders
  MODEL_VERSION ||--o{ PREDICTION : computes
  FEATURE_SNAPSHOT ||--o{ PREDICTION : supplies
  PREDICTION ||--o{ RECOMMENDATION_DECISION : informs
  RECOMMENDATION_DECISION ||--o{ RECOMMENDATION_FEEDBACK : receives
  DATASET_RELEASE ||--o{ DATA_ASSET : registers
  DATA_ASSET ||--o{ ASSET_MEMBERSHIP : traces
```

This is the **proposed target**, not current schema. EER: accepted evidence has total disjoint authority variants (client-observed, browser-practice, server-validated-formative, approved-executor); a discriminator plus typed constraints/API validators is preferable to duplicating four user or event stores. Future rubric judgments remain advisory. Do not infer an ISA hierarchy from the original Part I drawing. Every owner FK in implementation must include tenant/user (and appropriate generation/version); the diagram abbreviates those attributes for readability.

## Migration dependency and compatibility boundaries

1. Complete separately approved Gate DB v2 to exactly003 and verify its original hashes/role profile. Phase0 authorizes none of that.
2. Reconcile hardcoded head checks, exact four-row registry equality, explicit INSERT/COPY columns, EXPORT_COLUMNS/session revision omission, grants and local receipts **before** any004 proposal. Preserve fail-closed behavior with an explicit tested compatibility matrix, not unbounded acceptance of future heads.
3. Publish a small backward-compatible catalog/assessment projection first. Backfill only a reviewed deterministic mapping of existing four content anchors, not browser histories or academic users. New constraints initially validate in isolated fixtures; lock/statement timeouts and FK/index build strategy documented before persistent approval.
4. Extend existing event/attempt formats and exports under new versioned contracts; keep v1 and v2 replay. Backfill unobserved hint/time fields with unknown/not-collected status, never false zero.
5. Add derived analytics, then outbox/asset lineage, then feature/prediction policy tables. Each consumes existing owner keys and extends erase/export/ACL tests. Separate releases and feature switches enable stop/replay without dropping raw events.
6. Forward-fix default; migration003 has intentionally blocked destructive downgrade. Before any approved persistent migration: verified backup/isolated restore, exact target, manifest, transaction/lock plan, explicit acceptance-before-commit where possible and data-preserving rollback guide. Never drop columns/tables or restore over the current production store automatically.

## Appendix A — all current product CREATE definitions

### learning.schema_migrations — backend/migrations/001_learning.up.sql

```sql
version integer PRIMARY KEY, name text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now()
```

### learning.users — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL, id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended')),
 generation bigint NOT NULL DEFAULT 0 CHECK(generation >= 0), PRIMARY KEY(tenant_id,id)
```

### learning.learning_sessions — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL, user_id uuid NOT NULL, id uuid NOT NULL, concept_id text NOT NULL,
 activity_id text NOT NULL, topic_id text NOT NULL, started_at timestamptz NOT NULL DEFAULT now(), ended_at timestamptz,
 schema_version integer NOT NULL CHECK(schema_version=1), state_version bigint NOT NULL DEFAULT 0 CHECK(state_version>=0),
 generation bigint NOT NULL CHECK(generation>=0), state text NOT NULL DEFAULT 'not-started'
 CHECK(state IN ('not-started','activity-opened','practice-attempted','user-reported-completion')),
 PRIMARY KEY(tenant_id,user_id,id), FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.learning_events — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,session_id uuid NOT NULL,concept_id text NOT NULL,
 event_type text NOT NULL CHECK(event_type IN ('activity_opened','interaction_recorded','practice_attempted','completion_reported')),
 event_version integer NOT NULL CHECK(event_version=1),idempotency_key uuid NOT NULL,content_digest char(64) NOT NULL,
 occurred_at timestamptz NOT NULL,received_at timestamptz NOT NULL DEFAULT now(),sequence bigint NOT NULL CHECK(sequence>0),
 validated_payload jsonb NOT NULL CHECK(validated_payload='{}'::jsonb),
 PRIMARY KEY(tenant_id,user_id,id),UNIQUE(tenant_id,user_id,idempotency_key),UNIQUE(tenant_id,user_id,session_id,sequence),
 FOREIGN KEY(tenant_id,user_id,session_id) REFERENCES learning.learning_sessions(tenant_id,user_id,id) ON DELETE CASCADE
```

### learning.assessment_attempts — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,concept_id text NOT NULL,
 assessment_id text NOT NULL,assessment_version integer NOT NULL CHECK(assessment_version>0),
 evidence_reference uuid NOT NULL,result text NOT NULL CHECK(result IN ('correct','incorrect')),created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,id),FOREIGN KEY(tenant_id,user_id,evidence_reference) REFERENCES learning.learning_events(tenant_id,user_id,id) ON DELETE CASCADE
```

### learning.learning_progress — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,concept_id text NOT NULL,progress_version bigint NOT NULL CHECK(progress_version>=0),
 last_activity_at timestamptz NOT NULL DEFAULT now(),derived_state text NOT NULL
 CHECK(derived_state IN ('not-started','activity-opened','practice-attempted','user-reported-completion')),
 PRIMARY KEY(tenant_id,user_id,concept_id),FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.user_preferences — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,language text NOT NULL CHECK(language IN ('en','zh-CN')),
 updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(tenant_id,user_id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.feedback — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,
 understanding text NOT NULL CHECK(understanding IN ('clear','mixed','unclear')),
 confusing text NOT NULL CHECK(confusing IN ('none','graph','controls','explanation','practice')),
 reuse text NOT NULL CHECK(reuse IN ('yes','maybe','no')),created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,id),FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.ai_usage_ledger — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,id uuid NOT NULL,provider text NOT NULL,model text NOT NULL,
 request_count bigint NOT NULL CHECK(request_count>=0),input_tokens bigint NOT NULL CHECK(input_tokens>=0),
 output_tokens bigint NOT NULL CHECK(output_tokens>=0),estimated_cost numeric(14,6) NOT NULL CHECK(estimated_cost>=0),
 created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(tenant_id,user_id,id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.deletion_receipts — backend/migrations/001_learning.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,request_id uuid NOT NULL,prior_generation bigint NOT NULL,
 generation bigint NOT NULL CHECK(generation>prior_generation),created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id,request_id),FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.identity_bindings — backend/migrations/002_operations.up.sql

```sql
subject_hash char(64) PRIMARY KEY, tenant_id uuid NOT NULL, user_id uuid NOT NULL,
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.revoked_tokens — backend/migrations/002_operations.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,token_hash char(64) NOT NULL,
 expires_at timestamptz NOT NULL,PRIMARY KEY(tenant_id,user_id,token_hash),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.rate_counters — backend/migrations/002_operations.up.sql

```sql
tenant_id uuid NOT NULL,user_id uuid NOT NULL,bucket bigint NOT NULL,count integer NOT NULL CHECK(count>0),
 PRIMARY KEY(tenant_id,user_id,bucket),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### ai_operations.control — backend/migrations/002_operations.up.sql

```sql
id integer PRIMARY KEY CHECK(id=1),killed boolean NOT NULL DEFAULT false
```

### ai_operations.counters — backend/migrations/002_operations.up.sql

```sql
bucket text PRIMARY KEY,used bigint NOT NULL CHECK(used>=0)
```

### ai_operations.reservations — backend/migrations/002_operations.up.sql

```sql
user_key char(64) NOT NULL,request_id uuid NOT NULL,day text NOT NULL,month text NOT NULL,
 reserved bigint NOT NULL CHECK(reserved>=0),settled bigint CHECK(settled>=0),
 active boolean NOT NULL DEFAULT true,lease_until timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(user_key,request_id)
```

### learning.invitations — backend/migrations/003_account_learning.up.sql

```sql
id uuid PRIMARY KEY, tenant_id uuid NOT NULL, email_hash char(64) NOT NULL UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 revoked_at timestamptz, accepted_at timestamptz, user_id uuid, subject_hash char(64),
 created_by text NOT NULL CHECK(length(created_by) BETWEEN 1 AND 80),
 CHECK(expires_at>created_at), CHECK((accepted_at IS NULL)=(user_id IS NULL)),
 CHECK((user_id IS NULL)=(subject_hash IS NULL)), UNIQUE(tenant_id,user_id,id),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id)
```

### learning.app_sessions — backend/migrations/003_account_learning.up.sql

```sql
token_hash char(64) PRIMARY KEY, tenant_id uuid NOT NULL, user_id uuid NOT NULL,
 invitation_id uuid NOT NULL,
 generation bigint NOT NULL CHECK(generation>=0), created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL, CHECK(expires_at>created_at),
 FOREIGN KEY(tenant_id,user_id) REFERENCES learning.users(tenant_id,id) ON DELETE CASCADE
```

### learning.login_transactions — backend/migrations/003_account_learning.up.sql

```sql
state_hash char(64) PRIMARY KEY, browser_hash char(64) NOT NULL, nonce_hash char(64) NOT NULL,
 verifier_encrypted text NOT NULL CHECK(length(verifier_encrypted)<512),
 return_path text NOT NULL CHECK(return_path IN ('/','/?view=my-learning')),
 created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 CHECK(expires_at>created_at)
```

### learning.content_revisions — backend/migrations/003_account_learning.up.sql

```sql
activity_id text NOT NULL, content_revision text NOT NULL, assessment_revision text NOT NULL,
 lesson_id text NOT NULL, release_id text NOT NULL,
 PRIMARY KEY(activity_id,content_revision,assessment_revision),
 UNIQUE(lesson_id,content_revision,assessment_revision)
```

### learning.lesson_progress — backend/migrations/003_account_learning.up.sql

```sql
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
```

## Appendix B — post-003 ALTER and RLS source

The exact changes are in backend/migrations/003_account_learning.up.sql; no SQL was executed. Owner context is set transaction-locally by PostgresDatabase.transaction. Readiness and grant scripts themselves remain unchanged. For an independent reviewer, the full additive ALTER statements are included below:

```sql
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
```
