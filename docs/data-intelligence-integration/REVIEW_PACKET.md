# VibeLearning AI — self-contained architecture review packet

Phase0 only · 2026-12-07 · No implementation authorization conveyed.

This packet embeds the complete fifteen numbered planning documents, including the full99-row capability matrix, actual schema definitions, model contracts and metrics, architecture diagrams, milestone plans, approval gates and source evidence index. Absolute source paths identify provenance; access to those files is not needed to read the assessment. Academic test receipts are historical unless explicitly marked reverified. No raw learner records or credential values are included.

## Contents

- 00_EXECUTIVE_SUMMARY.md
- 01_ACADEMIC_CAPABILITY_INVENTORY.md
- 02_CURRENT_PRODUCT_ARCHITECTURE.md
- 03_ACADEMIC_PRODUCT_TRACEABILITY.md
- 04_CANONICAL_DATA_MODEL.md
- 05_EVENT_AND_ANALYTICS_ARCHITECTURE.md
- 06_DATA_LAKE_ETL_ARCHITECTURE.md
- 07_ML_INTEGRATION_ARCHITECTURE.md
- 08_ADAPTIVE_LEARNING_DESIGN.md
- 09_SIMULATION_AND_VALIDATION_PLAN.md
- 10_CLOUD_INTEGRATION_PLAN.md
- 11_IMPLEMENTATION_ROADMAP.md
- 12_SECURITY_PRIVACY_AND_GATES.md
- 13_SOURCE_EVIDENCE_INDEX.md
- 14_NEXT_MILESTONE_CODEX_PROMPT.md


---

<!-- Embedded document: 00_EXECUTIVE_SUMMARY.md -->

# Executive summary — Phase 0 architecture review

**Verdict: READY FOR ARCHITECTURE REVIEW.** This is approval readiness for a design discussion, not database activation, production readiness or authorization to implement M5.3.

Review date: 2026-12-07. Product branch `feat/release-hardening-scientific-qa`, HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f`. Existing dirty tracked and untracked owner work is preserved. Only this new documentation directory is written. No database, cloud, service, credential, migration, model deserialization or runtime test operation occurred.

## Actual academic authority

- Part I: owner confirms `/Users/mingyi/Documents/Codex/academic-deliverables/li_p2_su26/inputs/part1_original.drawio` is the final conceptual diagram. It contains18 entities and22 drawn relationship edges. No explicit ISA hierarchy or weak-entity notation was found; do not invent them.
- Part II: receipt-resolved final payload `/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26`. All134 payload checksum entries matched.20 relational tables,2 views,13 explicit additional indexes;5 datasets/63 registered assets and69 approved cloud content files. Historical64 positive/25 negative relational checks and10 injected fake-client storage tests are distinct from historical actual CLI-to-Azure integration. The receipt's final ZIP is currently absent at its named path; older ZIPs are not substituted. This custody issue does not prevent review of the verified final payload.
- Part III: frozen research root `/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3`, accepted raw-evidence V2 supplement `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2`, and actual cloud result supplement `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-cloud-analytics-execution-v2`. Latest reviewed report package `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-final-revised-review-v1/li_p3_final_revised_review.zip`: archive hash/CRC and260 embedded checksum entries verified.33 academic tables include20 baseline and13 research tables. Ten current model hashes and supporting source pins match. Real cloud analytical receipts exist; they do not establish an active product integration.

## Capability accounting

| Academic Part | Traceability records |
|---|---:|
| I |20|
| II |34|
| III |45|
| Total |99|

| Explicit disposition | Count |
|---|---:|
| ALREADY INTEGRATED |3|
| ADAPT |71|
| REUSE DIRECTLY |3|
| REIMPLEMENT |1|
| RESEARCH ONLY |17|
| DEFERRED |3|
| NOT APPLICABLE |1|

These are scoped entities, tables, artifacts and independently testable capabilities, with intentional lineage overlap. They are **not99 distinct shipped features**. The3 integrated records are protected developer ML inspection/serving capabilities, not a student-data intelligence loop. The1 REIMPLEMENT record identifies a new product dashboard instead of copying the academic dashboard; many ADAPT records also require new modules. There are **zero verified end-to-end real-learner interaction→ML→feedback loops**. Deferred and non-applicable total4; research-only17 remain separate.

## Current product boundary

Static catalog inspection identifies50 declared academic course records,21 with activity placements and29 planned;47 activity placements (Math11, Physics7, CS19, ML10). A placement is not a distinct complete course. Seven-stage curated learning, deterministic simulations, formative assessment, browser Python practice, local feedback and owner-scoped account/sync source are present. Official Judge remains fail-closed; local browser practice is not a verified official verdict. Default public AI gateway is disabled; separate legacy/developer providers are not proof of current real-provider availability.

PostgreSQL migration source001–003 defines21 tables across `learning` and `ai_operations`, including the schema migration registry; Alembic's own version table is additional framework metadata. Conditional BFF/PostgreSQL wiring exists, but this phase did not inspect private configuration or connect to confirm activation. Persistent55432 activation remains independently gated. Academic55433 is never an application target. LocalStorage/React/Zustand and account-scoped caches are implemented; a real authenticated persistent session is not established by their presence.

## Main reconciliation findings

1. **Schema compatibility before expansion:** BFF requires exact head003 and an exact four-content registry. Other runtime paths recognize002/003. Adding004 or extra content without coordinated contracts fails closed. Migration-head, content version, export, grants and positional SQL writers must be reviewed together.
2. **Content and evidence identity:**50 course records/47 placements, generated lesson IDs, five legacy sync scopes and four M5.2 authoritative activities have different scopes. Preserve aliases and immutable revisions; do not silently rename or imply all47 have trusted server scoring.
3. **Export/privacy completeness:** current fixed export projections omit some v2 content/assessment revision fields. Any new catalog, events, predictions, plans or assets must extend owner/generation isolation, export, consent and deletion together.
4. **Research is not product inference:** synthetic-only next-assessment-failure models cover narrow CS tasks. Developer `prior_attempts` validation max14 conflicts with accepted future scenarios using15. Preserve both artifacts and explicitly decide supported domain/fallback; never silently clamp or relax a guard.
5. **Batch evidence is not a pipeline:** academic immutable releases and cloud SELECT receipts are verified historical demonstrations. Product outbox, incremental ETL, real-user feature service, learning-effectiveness analytics and adaptive feedback loop remain proposed.

## Recommended architecture and reusable foundations

Reuse existing users/identity bindings/app sessions, account repository, owner RLS, sync ACK/idempotency/generation, curated content registry, deterministic assessment oracles and teaching rules. Reuse academic asset metadata/checksum/lineage concepts and frozen model registry principles. Do not import synthetic identities, copy the entire academic schema or create parallel users/progress.

Introduce additive reviewed content projections, bounded versioned learning evidence, transactional outbox, local immutable Bronze/Silver/Gold publication, precise dashboards and deterministic recommendations in small stages. Keep optional Azure and model promotion separately gated. Do not require Synapse, Parquet engines or heavy infrastructure for a local-first beginning. Recommendations remain optional, explainable and distinct from prediction or certified mastery.

## Immediate next milestone and owner decisions

Recommend **M5.2-A: source/fixture and compatibility reconciliation**, after owner approval for that code slice. Keep pure static/unit contract work separate from any approved disposable database test, persistent Gate DB, real Google use or invitation. Do not activate persistent storage or begin M5.3 automatically.

Owner review decisions: accept canonical authority/ID mapping and event semantics; approve M5.2-A scope; separately choose persistent activation timing; review optional analytics consent/retention and owner-admin access; decide future raw-hint evidence semantics and model-domain support; retain/defer Azure and official Judge activation. Part I finality is resolved. Part II final ZIP location remains an archival question, not a new technical integration prerequisite.

## Verification and limits

Actual Phase0 checks: source/DDL/JSON/XML inspection, catalog cross-reference, ten model hashes and source pins, Part II134 checksum entries, Part III260 embedded entries plus archive SHA/CRC, documentation structure and preservation hashing. Exact final counts/results are in `VERIFICATION_LOG.json` and `PRESERVATION_ACCEPTANCE.json`.

No Vitest/Pytest/Playwright, build, live SQL, model inference, fresh rebuild, load test, cloud call or service activation was performed. Historical results are labeled as historical and are not current pass claims. Source test inventory is91 frontend unit files,42 backend test files and52 E2E files, not executed test counts. The proposed10/100/1,000/10,000 synthetic-user workloads are acceptance plans, not demonstrated capacity.

## Reading order

`REVIEW_PACKET.md` embeds all fifteen numbered documents for review without local file access. `03_ACADEMIC_PRODUCT_TRACEABILITY.md` and `CAPABILITY_TRACEABILITY.json` contain all99 records with explicit dispositions. `04` defines canonical ownership and additive boundaries; `05`–`10` cover evidence, ETL, ML, adaptive policy, verification and cloud. `11` provides every milestone's13 planning dimensions. `12` contains approval boundaries. `13` supplies113 source paths, hashes and line anchors. `14` is a proposed next-task prompt, not authorization to execute it.


---

<!-- Embedded document: 01_ACADEMIC_CAPABILITY_INVENTORY.md -->

# Academic capability inventory

## Located authority and evidence levels

Part I final diagram, owner confirmed in this chat: `/Users/mingyi/Documents/Codex/academic-deliverables/li_p2_su26/inputs/part1_original.drawio`. Its SHA matches the preserved inventory source. Part II final staged payload: `/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26`, located from `li_p2_su26.receipt.json`, 134/134 embedded file checksums currently matched. Its named final ZIP is absent at the receipt path; do not substitute the older local-stage/pre-e2e archives or claim archive revalidation. Part III latest report-review package: `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-final-revised-review-v1/li_p3_su26`, archive SHA/CRC and 260/260 embedded checksums currently matched. Latest report revision is not proof of Brightspace submission. Underlying experimental authority remains P3 + accepted V2 repair + successful Cloud V2, not older blocked-cloud drafts.

Current static rechecks inspect bytes/schema/records; they do not recertify a running database/cloud service or deserialize models. Historical execution receipts are identified as historical throughout.

## Part I: all entities and attributes

| Entity | Actual original attributes |
|---|---|
| USER | USER  /  PK user_id  /  status  /  created_at  /    /   |
| ENROLLMENT | ENROLLMENT  /  PK enrollment_id  /  FK user_id  /  FK course_id  /  status  /    /   |
| COURSE | COURSE  /  PK course_id  /  title  /  subject  /  status  /    /   |
| MODULE | MODULE  /  PK module_id  /  FK course_id  /  title  /  position  /    /   |
| LESSON | LESSON  /  PK lesson_id  /  FK module_id  /  title  /  content_ref  /    /   |
| KNOWLEDGE_CONCEPT | KNOWLEDGE_CONCEPT  /  PK concept_id  /  name  /  subject  /    /   |
| LESSON_CONCEPT | LESSON_CONCEPT  /  PK/FK lesson_id  /  PK/FK concept_id  /    /   |
| CONCEPT_PREREQUISITE | CONCEPT_PREREQUISITE  /  PK/FK concept_id  /  PK/FK prerequisite_id  /    /   |
| LEARNING_SESSION | LEARNING_SESSION  /  PK session_id  /  FK user_id  /  FK concept_id  /  started_at  /    /   |
| LEARNING_EVENT | LEARNING_EVENT  /  PK event_id  /  FK session_id  /  event_type  /  sequence  /    /   |
| LEARNING_PROGRESS | LEARNING_PROGRESS  /  PK/FK user_id  /  PK/FK concept_id  /  state  /    /   |
| PROGRAMMING_PROBLEM | PROGRAMMING_PROBLEM  /  PK problem_id  /  FK lesson_id  /  title  /    /   |
| TEST_CASE | TEST_CASE  /  PK test_case_id  /  FK problem_id  /  visibility  /    /   |
| SUBMISSION | SUBMISSION  /  PK submission_id  /  FK user_id  /  FK problem_id  /  submitted_at  /    /   |
| SUBMISSION_RESULT | SUBMISSION_RESULT  /  PK/FK submission_id  /  PK/FK test_case_id  /  status  /    /   |
| LEARNING_GOAL | LEARNING_GOAL  /  PK goal_id  /  FK user_id  /  description  /    /   |
| LEARNING_PLAN | LEARNING_PLAN  /  PK plan_id  /  FK goal_id  /  version  /    /   |
| PLAN_ITEM | PLAN_ITEM  /  PK plan_item_id  /  FK plan_id  /  FK lesson_id (nullable)  /  position  /    /   |

## Part I: all 22 drawn relationships

| Parent | Child | Drawn cardinality |
|---|---|---|
| USER | ENROLLMENT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| USER | LEARNING_SESSION | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| USER | LEARNING_PROGRESS | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| USER | SUBMISSION | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| USER | LEARNING_GOAL | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| COURSE | ENROLLMENT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| COURSE | MODULE | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| MODULE | LESSON | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| LESSON | LESSON_CONCEPT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| LESSON | PROGRAMMING_PROBLEM | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| LESSON | PLAN_ITEM | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| KNOWLEDGE_CONCEPT | LESSON_CONCEPT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| KNOWLEDGE_CONCEPT | CONCEPT_PREREQUISITE | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| KNOWLEDGE_CONCEPT | LEARNING_SESSION | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| KNOWLEDGE_CONCEPT | LEARNING_PROGRESS | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| LEARNING_SESSION | LEARNING_EVENT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| PROGRAMMING_PROBLEM | TEST_CASE | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| PROGRAMMING_PROBLEM | SUBMISSION | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| TEST_CASE | SUBMISSION_RESULT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| SUBMISSION | SUBMISSION_RESULT | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| LEARNING_GOAL | LEARNING_PLAN | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |
| LEARNING_PLAN | PLAN_ITEM | Exactly one parent → zero/many children (ERmandOne / ERzeroToMany) |

The two concept-prerequisite FK roles are declared in attributes but only one concept-to-association edge is drawn. PLAN_ITEM.lesson_id is labelled nullable although its lesson edge uses mandatory-one notation. Use the refined Part II item_kind CHECK as the operational interpretation; record the original mismatch rather than inventing consistency. No explicit ISA, disjoint/total specialization, inheritance or double-bordered weak-entity notation exists. Lesson-concept, prerequisite and submission-result associations are identification-dependent via composite keys; that is not proof of an explicit Chen weak-entity construct.

## Part II: exact relational definitions

The schema is an academic single-namespace store with synthetic-only user facts, ON DELETE RESTRICT, no tenant RLS, no general authentication service and no full assessment catalog. It must not replace the product schema. All 20 CREATE TABLE blocks below are verbatim nonsecret DDL definitions; CREATE VIEW/index and business queries are summarized next.

### "user"

```sql
user_id uuid PRIMARY KEY,
 status text NOT NULL CHECK (status IN ('active','suspended')),
 created_at timestamptz NOT NULL,
 is_synthetic boolean NOT NULL CHECK (is_synthetic)
```

### course

```sql
course_id text PRIMARY KEY CHECK (length(course_id) BETWEEN 1 AND 120),
 title text NOT NULL CHECK (length(trim(title))>0),
 subject text NOT NULL CHECK (subject IN ('math','physics','cs','ml')),
 status text NOT NULL CHECK (status IN ('implemented','declared')),
 content_version integer NOT NULL CHECK (content_version>0),
 source_commit char(40) NOT NULL CHECK (source_commit ~ '^[0-9a-f]{40}$')
```

### enrollment

```sql
enrollment_id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES "user"(user_id) ON DELETE RESTRICT,
 course_id text NOT NULL REFERENCES course(course_id) ON DELETE RESTRICT,
 status text NOT NULL CHECK (status IN ('enrolled','completed','withdrawn')),
 enrolled_at timestamptz NOT NULL,
 is_synthetic boolean NOT NULL CHECK (is_synthetic),
 CONSTRAINT enrollment_one_per_user_course UNIQUE(user_id,course_id)
```

### module

```sql
module_id text PRIMARY KEY,
 course_id text NOT NULL REFERENCES course(course_id) ON DELETE RESTRICT,
 title text NOT NULL CHECK (length(trim(title))>0),
 position integer NOT NULL CHECK (position>0),
 CONSTRAINT module_course_position UNIQUE(course_id,position)
```

### lesson

```sql
lesson_id text PRIMARY KEY,
 module_id text NOT NULL REFERENCES module(module_id) ON DELETE RESTRICT,
 title text NOT NULL CHECK (length(trim(title))>0),
 content_ref text NOT NULL CHECK (length(trim(content_ref))>0),
 position integer NOT NULL CHECK (position>0),
 activity_id text NOT NULL UNIQUE,
 content_version integer NOT NULL CHECK (content_version>0),
 CONSTRAINT lesson_module_position UNIQUE(module_id,position)
```

### knowledge_concept

```sql
concept_id text PRIMARY KEY,
 name text NOT NULL CHECK (length(trim(name))>0),
 subject text NOT NULL CHECK (subject IN ('math','physics','cs','ml'))
```

### lesson_concept

```sql
lesson_id text NOT NULL REFERENCES lesson(lesson_id) ON DELETE RESTRICT,
 concept_id text NOT NULL REFERENCES knowledge_concept(concept_id) ON DELETE RESTRICT,
 PRIMARY KEY(lesson_id,concept_id)
```

### concept_prerequisite

```sql
concept_id text NOT NULL REFERENCES knowledge_concept(concept_id) ON DELETE RESTRICT,
 prerequisite_id text NOT NULL REFERENCES knowledge_concept(concept_id) ON DELETE RESTRICT,
 PRIMARY KEY(concept_id,prerequisite_id),
 CONSTRAINT prerequisite_not_self CHECK (concept_id<>prerequisite_id)
 -- Longer cycles require the recursive publication validator; not a false row-level DAG guarantee.
```

### learning_session

```sql
session_id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES "user"(user_id) ON DELETE RESTRICT,
 concept_id text NOT NULL REFERENCES knowledge_concept(concept_id) ON DELETE RESTRICT,
 lesson_id text NOT NULL,
 started_at timestamptz NOT NULL,
 ended_at timestamptz,
 is_synthetic boolean NOT NULL CHECK (is_synthetic),
 CONSTRAINT session_lesson_covers_concept FOREIGN KEY(lesson_id,concept_id)
   REFERENCES lesson_concept(lesson_id,concept_id) ON DELETE RESTRICT,
 CHECK (ended_at IS NULL OR ended_at>=started_at)
```

### learning_event

```sql
event_id uuid PRIMARY KEY,
 session_id uuid NOT NULL REFERENCES learning_session(session_id) ON DELETE RESTRICT,
 event_type text NOT NULL CHECK(event_type IN ('activity_opened','interaction_recorded','practice_attempted','completion_reported')),
 sequence integer NOT NULL CHECK (sequence>0),
 occurred_at timestamptz NOT NULL,
 event_version integer NOT NULL CHECK (event_version=1),
 idempotency_key uuid NOT NULL UNIQUE,
 outcome text CHECK (outcome IN ('correct','incorrect')),
 assessment_item_id text,
 evidence_authority text NOT NULL CHECK (evidence_authority='synthetic-client-report'),
 is_synthetic boolean NOT NULL CHECK (is_synthetic),
 UNIQUE(session_id,sequence),
 CHECK ((event_type='practice_attempted' AND outcome IS NOT NULL AND assessment_item_id IS NOT NULL)
     OR (event_type<>'practice_attempted' AND outcome IS NULL AND assessment_item_id IS NULL))
```

### learning_progress

```sql
user_id uuid NOT NULL REFERENCES "user"(user_id) ON DELETE RESTRICT,
 concept_id text NOT NULL REFERENCES knowledge_concept(concept_id) ON DELETE RESTRICT,
 state text NOT NULL CHECK(state IN ('not-started','activity-opened','practice-attempted','user-reported-completion')),
 last_event_at timestamptz NOT NULL,
 projection_version integer NOT NULL CHECK(projection_version>0),
 is_synthetic boolean NOT NULL CHECK(is_synthetic),
 PRIMARY KEY(user_id,concept_id)
```

### programming_problem

```sql
problem_id text PRIMARY KEY,
 lesson_id text NOT NULL REFERENCES lesson(lesson_id) ON DELETE RESTRICT,
 title text NOT NULL CHECK(length(trim(title))>0),
 problem_version text NOT NULL CHECK(problem_version='1'),
 algorithm_id text NOT NULL,
 language text NOT NULL CHECK(language='python3'),
 description text NOT NULL,
 signature text NOT NULL
```

### test_case

```sql
test_case_id text PRIMARY KEY,
 problem_id text NOT NULL REFERENCES programming_problem(problem_id) ON DELETE RESTRICT,
 visibility text NOT NULL CHECK(visibility IN ('public','hidden')),
 position integer NOT NULL CHECK(position>0),
 input_data jsonb NOT NULL CHECK(jsonb_typeof(input_data)='array'),
 expected_output jsonb NOT NULL CHECK(jsonb_typeof(expected_output)='array'),
 UNIQUE(problem_id,position),
 UNIQUE(test_case_id,problem_id)
```

### submission

```sql
submission_id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES "user"(user_id) ON DELETE RESTRICT,
 problem_id text NOT NULL REFERENCES programming_problem(problem_id) ON DELETE RESTRICT,
 submitted_at timestamptz NOT NULL,
 status text NOT NULL CHECK(status IN ('QUEUED','RUNNING','COMPLETED','CANCELLED')),
 language text NOT NULL CHECK(language='python3'),
 source_code text NOT NULL CHECK(octet_length(source_code) BETWEEN 1 AND 20000),
 evidence_authority text NOT NULL CHECK(evidence_authority='synthetic-no-execution'),
 is_synthetic boolean NOT NULL CHECK(is_synthetic),
 UNIQUE(submission_id,problem_id)
```

### submission_result

```sql
submission_id uuid NOT NULL,
 test_case_id text NOT NULL,
 problem_id text NOT NULL,
 status text NOT NULL CHECK(status IN ('ACCEPTED','WRONG_ANSWER','TIME_LIMIT_EXCEEDED','MEMORY_LIMIT_EXCEEDED','RUNTIME_ERROR','COMPILATION_ERROR','INTERNAL_ERROR')),
 duration_ms numeric(10,3) NOT NULL CHECK(duration_ms>=0),
 is_synthetic boolean NOT NULL CHECK(is_synthetic),
 PRIMARY KEY(submission_id,test_case_id),
 CONSTRAINT result_submission_problem FOREIGN KEY(submission_id,problem_id)
   REFERENCES submission(submission_id,problem_id) ON DELETE RESTRICT,
 CONSTRAINT result_case_problem FOREIGN KEY(test_case_id,problem_id)
   REFERENCES test_case(test_case_id,problem_id) ON DELETE RESTRICT
```

### learning_goal

```sql
goal_id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES "user"(user_id) ON DELETE RESTRICT,
 description text NOT NULL CHECK(length(trim(description))>0),
 is_synthetic boolean NOT NULL CHECK(is_synthetic)
```

### learning_plan

```sql
plan_id uuid PRIMARY KEY,
 goal_id uuid NOT NULL REFERENCES learning_goal(goal_id) ON DELETE RESTRICT,
 version integer NOT NULL CHECK(version>0),
 created_at timestamptz NOT NULL,
 origin text NOT NULL CHECK(origin='synthetic-authored-not-ai'),
 is_synthetic boolean NOT NULL CHECK(is_synthetic),
 UNIQUE(goal_id,version)
```

### plan_item

```sql
plan_item_id uuid PRIMARY KEY,
 plan_id uuid NOT NULL REFERENCES learning_plan(plan_id) ON DELETE RESTRICT,
 lesson_id text REFERENCES lesson(lesson_id) ON DELETE RESTRICT,
 position integer NOT NULL CHECK(position>0),
 item_kind text NOT NULL CHECK(item_kind IN ('lesson','reflection')),
 instruction text NOT NULL CHECK(length(trim(instruction))>0),
 is_synthetic boolean NOT NULL CHECK(is_synthetic),
 UNIQUE(plan_id,position),
 CHECK((item_kind='lesson' AND lesson_id IS NOT NULL) OR (item_kind='reflection' AND lesson_id IS NULL))
```

### dataset_catalog

```sql
dataset_id text PRIMARY KEY,
 name text NOT NULL,
 layer text NOT NULL CHECK(layer IN ('bronze','silver','gold')),
 schema_version integer NOT NULL CHECK(schema_version>0),
 privacy_classification text NOT NULL CHECK(privacy_classification IN ('public-metadata','synthetic-only','mixed-nonsensitive')),
 provenance_kind text NOT NULL CHECK(provenance_kind IN ('repository-extract','synthetic','derived')),
 license_note text NOT NULL,
 retention_days integer NOT NULL CHECK(retention_days BETWEEN 1 AND 3650),
 metadata jsonb NOT NULL CHECK(jsonb_typeof(metadata)='object')
```

### data_asset

```sql
asset_id text PRIMARY KEY,
 dataset_id text NOT NULL REFERENCES dataset_catalog(dataset_id) ON DELETE RESTRICT,
 object_path text NOT NULL UNIQUE CHECK(object_path ~ '^(bronze|silver|gold)/' AND object_path !~ '(^|/)\.\.(/|$)' AND position('://' IN object_path)=0 AND position('?' IN object_path)=0),
 media_type text NOT NULL,
 size_bytes bigint NOT NULL CHECK(size_bytes>=0),
 sha256 char(64) NOT NULL CHECK(sha256 ~ '^[0-9a-f]{64}$'),
 schema_version integer NOT NULL CHECK(schema_version>0),
 privacy_classification text NOT NULL CHECK(privacy_classification IN ('public-metadata','synthetic-only','mixed-nonsensitive')),
 provenance jsonb NOT NULL CHECK(jsonb_typeof(provenance)='object'),
 created_at timestamptz NOT NULL,
 lesson_id text REFERENCES lesson(lesson_id) ON DELETE RESTRICT,
 problem_id text REFERENCES programming_problem(problem_id) ON DELETE RESTRICT,
 concept_id text REFERENCES knowledge_concept(concept_id) ON DELETE RESTRICT
 -- Nullable semantic anchors: asset may describe a whole dataset, one lesson, one problem, or one concept.
```

## Integrity, normalization, queries and storage

PKs/business UNIQUE keys, all named CHECKs and references are included above. The academic result.problem_id is intentionally redundant to enforce two composite cross-problem FKs; it is not uniformly strict 2NF/3NF. JSONB test arrays/metadata are opaque domains, not normalized scalar-element relations. Longer prerequisite cycles need recursive publication validation; a row CHECK only prevents self-links. Derived learning_progress and Gold are rebuildable, not parallel authorities.

13 explicit indexes cover reverse lesson/concept and prerequisite lookups, sessions, problems, submissions, cases, goals, plans and assets; do not duplicate PK/UNIQUE indexes mechanically. Views v_expected_progress and v_learning_funnel are historical report-state and concept participation projections, not mastery or causal engagement. sql/03_validation.sql includes ten validation families and seven joins for browsing, owner/session evidence, mock submission outcomes, progress, ordered plans and prerequisites. BEGIN/COMMIT makes academic load atomic; production erasure needs different policies from RESTRICT.

Five dataset manifests register 63 assets; six manifest/catalog files explain the 69-file approved upload, not 69 registered content assets. Historical evidence: 64 relational checks, 25 negative constraints and 10 reference storage tests; real CLI Entra publication/download of 69 files (1,399,472 bytes), database-resolved document/Gold consumption and 47 aggregate comparisons. The injected Azure SDK-shaped adapter was fake-client-tested; real Azure CLI success must not be attributed to that adapter. No continuous incremental pipeline was tested. Original manifest cloud_status may retain NOT_UPLOADED; later immutable verification receipts report subsequent execution.

## Part III: actual capabilities and limitations

| Group | Actual scope |
|---|---|
| Physical store | 20 preserved baseline + 13 research tables; 44 FKs, 70 indexes, two views, two materialized views. RLS/role design differs from product tenant model. |
| Data generation | Fixed-seed latent ability/mastery/forgetting simulator, three CS activities/five problem variants. S2 500 students, 7,500 sessions, 75,000 events, 22,500 attempts; S1 100 students/4,500 attempts is a subset, not a new population. |
| ETL / quality | Event timestamp sorting/resequencing, UTC/schema metadata; attempts retain hints/source events/history/text_ref; ID uniqueness, pre-prediction cutoffs and latent exclusion. Current dataset field/row inventory is in DATASET_SCHEMA_INVENTORY.json. |
| Gold | Three concept risk rows, 6,750 held-out predictions, 150 future recommendations; additional publication CSV representations. Future outcomes NOT_GENERATED. |
| Optimization | S0 baseline, S1/S2 warmed ten-repeat EXPLAIN/BUFFERS, relation sizes, build/refresh times. Selective S2 .4245→.0040ms and .622→.0080ms; warm single-host microbenchmarks, not user-scale SLA. Candidate event index rejected; partitioning/CLUSTER/S3 not implemented. |
| ML | Ten named frozen models, grouped/time splits, baseline comparisons, calibration arrays, coefficients, permutation importance, two ablations, altered-seed/mechanism sensitivity and error examples. Every model mapped individually in 03 / 07. |
| Raw evidence repair | 27k attempts/324k shared cells preserved, 162k new values and 70,200 ordered history edges reconciled; 28 negative constraint / 15 authorization / 12 policy cases recorded. Historical 45×7 inference; 150 DB-only future probabilities max error0 and 3,300 policy fields matched. |
| Rebuild / backup | Versioned loader/S1 modules with 13 accepted tests, not a clean rebuild; real isolated backup restore and restored forecast acceptance recorded. Original twelve-field loader is stale for repaired schema. |
| Cloud | 44 immutable objects / 82,362,183 bytes; successful Central US V2 Synapse five-SELECT workload, exact integers/categories and max float delta1.1102230246251565e-16 (tolerance1e-12), observed95MB. Earlier region/network failures resolved for this run only. |
| Remaining limits | No actual invoice/server-side SQL IDs, UTF-8 warning beyond current ASCII identifiers, no real learner model validity, no automatic cloud export, no production adaptive intervention. |
| Other artifacts | Read-only DBeaver access, model inspection, static academic dashboard, editable models, diagrams, reproducibility packaging and preservation evidence. All are explicitly disposed in traceability JSON. |

## Classification and scope count

| Part | Capability records |
|---|---|
| I | 20 |
| II | 34 |
| III | 45 |
| Disposition | Records |
|---|---|
| ADAPT | 71 |
| NOT APPLICABLE | 1 |
| REUSE DIRECTLY | 3 |
| RESEARCH ONLY | 17 |
| DEFERRED | 3 |
| REIMPLEMENT | 1 |
| ALREADY INTEGRATED | 3 |

Capabilities may be both synthetic-demonstrated and cloud-verified; tags are not mutually exclusive. Only public teaching content is real source data. No real student cohort or educational outcome study was discovered. Counts intentionally preserve entity/table lineage across Parts rather than implying this many product features.


---

<!-- Embedded document: 02_CURRENT_PRODUCT_ARCHITECTURE.md -->

# Current product architecture — source reconciliation

Review date: December 7, 2026. Branch `feat/release-hardening-scientific-qa`; HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f`. Existing dirty work includes M5.2, the developer ML Lab and technical showcase; source was inspected as present, not assumed committed. SOURCE_PRESERVATION_BASELINE.json records the exact initial working tree and non-secret file hashes. No service, database, credential file or network provider was accessed in Phase 0.

## Actual structure and composition

```text
frontend/src/
  app/                 App/ProductApp and subject navigation
  curriculum/          academic course/module/lesson projections
  learning/courses/    47 local activity courses and seven-stage workflow
  account/ + sync/     gated BFF account UX, scoped storage, persisted ACK queues
  platform/domain/     language-neutral shared learning contracts
  experiments/ math/ cs/ machineLearning/ computerTwin/
                       model owners, simulations, trace visualizers and teaching UI
  assistant/ learningContext/ learningLoop/ intelligence/ teaching/
                       contextual local assistance, diagnosis, curated resources
  analytics/           bounded taxonomy, noop transport, local time/funnel functions
  developer/           DEV-only ML inspection and architecture showcase
backend/
  app/main.py          FastAPI route/middleware/lifespan composition
  app/learning_sync/   identity, BFF, PostgreSQL repositories, local Gate DB v2
  migrations/          001 learning; 002 identity/operations; 003 account learning
  alembic/             injected-connection migration graph
  app/cs/              API, limits, I/O, comparisons, blocked Judge0 adapter
  app/governance/      AI context/privacy/admission/provider boundaries
  app/ml_lab/          separate opt-in local trusted-model worker
  tests/               42 test_*.py files found statically
shared/                curriculum/context/science/Judge/versioned sync JSON
scripts/ml_lab/        separate loopback launcher (not main app lifespan)
deploy/                Docker/Nginx/Redis and gated infrastructure templates
```

React 19.3, TypeScript 7, Vite 8, Zustand 5, Tailwind 4, i18next, Monaco, Pyodide and Three.js are existing frontend dependencies. Backend targets Python 3.13 and uses FastAPI/Pydantic/HTTPX, psycopg and Alembic; Redis supports governed admission when configured. No Parquet engine (pyarrow/polars/duckdb/fastparquet) was found in the inspected product dependency declarations/lock. No new package is proposed as already installed.

```mermaid
flowchart LR
  JSON[Authored JSON and TS catalogs] --> APP[React lazy lab workspaces]
  APP --> ENG[Deterministic simulation or reference trace]
  APP --> LOCAL[Validated localStorage / scoped cache]
  APP --> CTX[LearningContext / snapshot contracts]
  CTX --> AI[FastAPI governed assistance routes]
  APP --> BFF[Account BFF routes registered]
  BFF -. explicit M52 gate .-> RT[LearningRuntime]
  RT --> REPO[Existing PostgreSQL repositories / FORCE RLS]
  REPO -. configured and owner-approved only .-> DB[(Dedicated operational PostgreSQL)]
  APP --> PRACTICE[Opaque iframe / Worker / Pyodide]
  APP --> JUDGE[Judge capability and API]
  JUDGE -. blocked .-> SANDBOX[Unverified external Judge0 runtime]
  DEV[Separate protected developer ML launcher] --> MODELS[Frozen academic models]
  MODELS -. no learner ingestion path .-> FUTURE[Proposed product shadow inference]
```

Dashed paths are gates or missing integration, not a claim of active services. Default backend startup calls configured_runtime; absent M52_ENABLED returns None. A failure is caught and leaves account runtime unavailable. No implicit migration or SQLite fallback occurs. Default analytics uses noop and cannot supply server-side product intelligence.

## Current curriculum / identifier reconciliation

Static re-read of the actual course assembler, `shared/pro-curriculum.json` activityPlacement and shared context policy confirms 47 placed activities (Math11/Physics7/CS19/ML10), 50 declared academic course objects and 21 course IDs with placements. The computed catalog maps each activity to `pro:lesson:<activity-id>` and `<course-id>:core`; its exported validation requires one compatible lesson per activity. This is a static registry check, not a new rendered-course acceptance run. Twenty-nine declared courses have no placed activity. Foundations remains reserved. The 47 activity cards are not 47 complete accredited university courses.

M5.2's immutable release `m52-2026-11-23` currently allows only ml-attention, math-derivatives, uniform-electric-field and reverse-linked-list, with contentRevision/assessmentRevision both string '1'. v1 sync instead uses five legacy scopes, including mathDerivatives, physics and cs activity aliases. Preserve a versioned alias bridge rather than changing past rows in place. Multiple current concept/pedagogical edge owners must be reconciled without treating related-to as a prerequisite.

Stages are exactly Objectives, Concepts, Prediction, Exploration, Practice, Summary, Completion (0–6). Local UnifiedJourney records snapshot-based numerical checks and a changed-model observation. AccountJourney submits checkpoints and attempts; the server validates the four scientific/reference oracles. Local correct ≠ server ACK; completion ≠ verified mastery. The current account progress model uses ever-correct flags; that is not an exam score or latent ability estimate.

## Component integration status

| Component | Source / default wiring | Flag or boundary | Verification evidence; deployment |
|---|---|---|---|
| Lab workspace and engines | App → LabWorkspace → allowlisted lazy subject owner | Most activity interactions local; context=v1 preserves legacy path | Colocated unit/E2E files exist; no new runtime execution; production deployment unverified |
| Course completion | UnifiedJourney and local courseProgress, ActivityRecords | Bounded validated storage; malformed data preserved | Historical frontend checks, not real-user effect |
| CS trace / twin | List/tree/heap plus expanded algorithm/system teaching modules | Reference source, not student solution execution | Core trace engines independent from Monaco/Pyodide |
| Python browser practice | PracticePanel → opaque iframe → fresh Worker / local Pyodide | Local HTTP, reviewed CSP, source/stdin/output bounds and deadline | Local practice only; no hard RAM or production sandbox guarantee |
| Official Judge | Judge API, governance, comparison, job map registered | JUDGE_ENABLED / sandbox attestation plus result verification; adapter result_extraction_verified=False | Mock contracts exist; real runtime still Blocked; no enabling action |
| AI Tutor and actions | Local contextual tutor plus governed backend routes | Public gateway Gemini descriptor disabled; separate dev live launcher and legacy provider settings | Historical local live receipts are not current provider readiness; no new generation |
| Resource discovery | CuratedResourceProvider and deterministic exercise variants | External search provider IDs are types only, no authorized runtime registration | Metadata verification, playback observation and instructional human review remain distinct |
| Anonymous persistence | React/Zustand + validated localStorage | Local only; no import upon account login | Not server-authoritative or cross-device |
| Account persistence | AccountPanel → /auth/me; AccountJourney only four activities | M52_ENABLED, exact 55432 profile, private receipt/passfile and approved Google setup | Source/default branch exists; activation and real credentials deliberately unprobed |
| Identity | BFF + GoogleOIDC; existing identity_bindings and generation | state/nonce/PKCE/signature/issuer/audience, invitation, HttpOnly cookie, CSRF/Origin | Historical synthetic IdP + disposable PG browser verification; no live Google verification |
| PostgreSQL | PostgresDatabase transactions + AccountLearningService | Non-superuser/NOBYPASSRLS, owner context, timeout, user-row lock | Actual source, migrations and guards exist; no persistent instance queried |
| Offline queues | createAccountQueue, useAccountLearning | Owner/generation/activity keys, ACK only, bounded retries and explicit conflict review | Not a generic event lake or cross-device merge engine |
| My Learning dashboard | DEV-independent lazy account dashboard and existing API | Requires authenticated account; recent20 rows/history pagination | Started/completed/attempt counts and resume/export/delete; no admin metrics or model monitoring |
| Product analytics | track taxonomy, local session ledger and measurement helpers | ANALYTICS_MODE=disabled; PostHog preparation has no SDK/transport | No collected retention/search demand or remote owner dashboard |
| Research ML Lab | Separate serve.py + API/worker; DEV frontend query route | Loopback process-local capability, hash/dependency checks before Joblib | Historical real model tests exist; no product learner feature pipeline |
| Deployment | deploy/compose.yaml, Dockerfiles, Nginx, Redis templates | Secrets injection, read-only backend, local host publishing; no implicit account DB service | Templates are not evidence of successful public or managed-PG deployment |

## Persistence and authority

`learning.users` and bindings are the future activated operational identity authority, not p0_academic.user or research.student. `learning.learning_events` is the operational append-only fact owner; concept and lesson progress are distinct derived projections. Anonymous browser data remain on device; authenticated cache prefixes include owner/generation; signout cancels requests and epoch guards reject stale responses. Unknown data are preserved instead of automatically rewritten. The protocol needs an initial server state before authenticated offline writes; it is not unlimited fully offline enrollment.

JudgeService.records is an in-memory dict pruned after 600 seconds for inactive entries, with capacity128; restart is not durable submission history. SQLite appears in the test/reference repository and guarded developer AI budget ledger; the configured account composition never substitutes it for PostgreSQL. No IndexedDB/sessionStorage implementation was found by static search in frontend/src; analytics/session is per-document memory. Only a future explicitly approved runtime probe can establish active persistence.

## Current quality evidence, not current test execution

Static file inventory found 91 frontend *.test.ts/tsx files, 42 backend test_*.py files and 52 E2E *.spec.ts files; these are files, not passed test counts. The December3 showcase receipt records 1,303 frontend passes, 254 focused backend passes/4 skips, four showcase and20 existing Chromium passes. The November30 ML report preserves two M5.2 fixture/security-gate failures and explains standalone audit-hook isolation. The November23 M5.2 mock-identity/disposable-PG receipt predates v2's exact-target hardening; it cannot certify v2 activation. No suites, builds, browser tests, real-model checks, DB commands or live-provider tests were rerun during Phase0. Historical counts overlap and must not be summed into a single unique coverage number.

## Concrete compatibility risks

1. LearningRuntime.readiness permits only head002/003; BFF requires exactly003 and exact equality with four content revision rows. A new004 or extra release row will fail closed until a reviewed compatibility contract and updated owner-approved grants are installed. Do not replace checks with 'any head'.
2. Legacy IdentityService.signout uses positional INSERT INTO revoked_tokens VALUES; the fixed control seed also uses positional VALUES. New columns can break those writers. All future INSERT/COPY/SELECT-star dependencies require inventory and explicit-column migration tests.
3. PostgresLearningService.session and EXPORT_COLUMNS omit v2 session content_revision/assessment_revision; AccountLearningService adds lesson_progress and authority but not those session fields. A future export/replay format must include immutable revision anchors without silently changing version1 exports.
4. Migration003 has no automatic destructive downgrade; existing RESTRICT/invitation/session links and generation-based erasure cannot be replaced by a naive global CASCADE. New outbox/lake/ML stores must join the erasure contract.
5. App route/feature code is present in a dirty working tree; deploy templates do not establish a reviewed deployable release. Current scope is architecture review only.


---

<!-- Embedded document: 03_ACADEMIC_PRODUCT_TRACEABILITY.md -->

# Complete academic → product traceability

Every row has one explicit disposition; JSON is the canonical machine-readable counterpart. Counts are capability records, not independent deployed features. RESEARCH ONLY and DEFERRED are intentional scope decisions, not omissions. Existing developer ML integration is not product-user data integration. All verification/acceptance procedures are future work unless explicitly described as a historical receipt.

Aliases: P2 = final Part II payload; P3 = original frozen Part III experiment; V2 = accepted raw-evidence repair supplement; Cloud V2 = successful Central US cloud supplement. Exact roots and hashes are in 13_SOURCE_EVIDENCE_INDEX.md and REVIEW_PACKET.md.

| ID | Part | Academic feature | Academic source | Existing evidence | Product component | Product status | Gap | Proposed integration | Reuse disposition | Dependencies | Privacy/security | Verification | Acceptance | Milestone |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| I-E01 | I | USER conceptual entity | Part I final draw.io: USER | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | learning.users + identity_bindings | Source exists; operational activation not verified | Existing admitted product identity; no academic user import | Preserve composite tenant/user keys and external subject binding | ADAPT | M5.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.2 |
| I-E02 | I | ENROLLMENT conceptual entity | Part I final draw.io: ENROLLMENT | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | No operational enrollment table | Source exists; operational activation not verified | Course browsing is not enrollment | Add optional explicit enrollment with revision/tenant keys after product decision | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E03 | I | COURSE conceptual entity | Part I final draw.io: COURSE | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | shared/pro-curriculum.json; curriculum/catalog.ts | Source exists; operational activation not verified | Static catalog; not a DB course authority | Publish immutable catalog release projections; keep code catalog authoritative | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E04 | I | MODULE conceptual entity | Part I final draw.io: MODULE | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | curriculum/catalog.ts modules | Source exists; operational activation not verified | Computed core module IDs | Versioned course/module association with stable IDs | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E05 | I | LESSON conceptual entity | Part I final draw.io: LESSON | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | pro:lesson:<activity>; content_revisions | Source exists; operational activation not verified | Only four persisted M5.2 revision mappings | Extend release mapping without renaming activity IDs | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E06 | I | KNOWLEDGE_CONCEPT conceptual entity | Part I final draw.io: KNOWLEDGE_CONCEPT | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | shared/learning-context-policy.json; platform/domain | Source exists; operational activation not verified | String IDs lack full operational FK registry | One versioned concept registry and aliases, not two taxonomies | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E07 | I | LESSON_CONCEPT conceptual entity | Part I final draw.io: LESSON_CONCEPT | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | CourseDefinition.conceptIds | Source exists; operational activation not verified | Array association in declarations only | Project release-scoped M:N association and validate every event anchor | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E08 | I | CONCEPT_PREREQUISITE conceptual entity | Part I final draw.io: CONCEPT_PREREQUISITE | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | curriculum/catalog.ts conceptEdges | Source exists; operational activation not verified | Related/suggested links are not all hard prerequisites | Persist typed edges; DAG-check only prerequisite subgraph at release publication | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E09 | I | LEARNING_SESSION conceptual entity | Part I final draw.io: LEARNING_SESSION | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | learning.learning_sessions | Source exists; operational activation not verified | v1/v2 semantics coexist | Reuse existing session identity, revisions and generation; extend additively | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.4 |
| I-E10 | I | LEARNING_EVENT conceptual entity | Part I final draw.io: LEARNING_EVENT | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | learning.learning_events | Source exists; operational activation not verified | v1 empty payload; v2 four activities | Extend discriminated event schema, not a second event log | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.4 |
| I-E11 | I | LEARNING_PROGRESS conceptual entity | Part I final draw.io: LEARNING_PROGRESS | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | learning.learning_progress + lesson_progress | Source exists; operational activation not verified | Concept report projection differs from lesson formative completion | Keep named separate projections under one event authority; no mastery conversion | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E12 | I | PROGRAMMING_PROBLEM conceptual entity | Part I final draw.io: PROGRAMMING_PROBLEM | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | shared/cs/problems.json; cs/registry.py | Source exists; operational activation not verified | Five version-1 variants; no durable problem revisions | Register versioned public problem metadata without moving hidden tests to clients | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E13 | I | TEST_CASE conceptual entity | Part I final draw.io: TEST_CASE | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | backend/app/cs/registry.py | Source exists; operational activation not verified | Server-only hidden cases and public examples; no DB case registry | Immutable problem/test-suite revision metadata; secure payload stays server-side | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.3 |
| I-E14 | I | SUBMISSION conceptual entity | Part I final draw.io: SUBMISSION | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | backend/app/cs/judge.py in-memory records | Source exists; operational activation not verified | Official execution blocked; not durable history | Plan tenant-owned submission intent and provenance; no executor activation | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.4 |
| I-E15 | I | SUBMISSION_RESULT conceptual entity | Part I final draw.io: SUBMISSION_RESULT | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | cs/comparator.py and contracts | Source exists; operational activation not verified | Browser result is untrusted; mock result is not sandbox proof | Owner-qualified composite problem/version references plus typed authority | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M5.4 |
| I-E16 | I | LEARNING_GOAL conceptual entity | Part I final draw.io: LEARNING_GOAL | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | No persistent goal repository | Source exists; operational activation not verified | UI objectives are content, not personal goals | Explicit structured learner goals, bounded optional private description | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M6.2 |
| I-E17 | I | LEARNING_PLAN conceptual entity | Part I final draw.io: LEARNING_PLAN | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | Authored guided lesson / local next-course suggestions | Source exists; operational activation not verified | No durable personal versioned plan authority | Advisory plan versions owned by user; preserve curated courses | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M6.2 |
| I-E18 | I | PLAN_ITEM conceptual entity | Part I final draw.io: PLAN_ITEM | Owner-confirmed final diagram; actual cell/attribute/edge XML inspected | courseStages and relatedPro navigation | Source exists; operational activation not verified | Ordered stage is not a personal plan item | Typed lesson/reflection steps, immutable plan version and explicit acceptance | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Stable identity/relationship is preserved without copying academic users; typed FK and deletion tests pass. | M6.2 |
| I-R01 | I | 22 drawn relationship edges and cardinality notation | Part I draw.io edge style / part1_inventory.json | 22 actual ERmandOne→ERzeroToMany edges | Canonical curriculum/evidence/assessment joins | Static conceptual counterpart | Optional PLAN_ITEM.lesson_id conflicts with mandatory edge notation; second prerequisite role not separately drawn | Use explicit optionality and two named recursive FK roles; do not invent an EER specialization | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Every relationship has explicit 0/1/N and nullable FK rationale. | M5.3 |
| I-R02 | I | No explicit specialization/generalization or double-bordered weak entity | Part I final diagram cells and legend | No ISA/disjoint/covering constraint present | Canonical EER proposal only | Not implemented as academic EER | Do not assert a specialization the original does not contain | Propose evidence subtypes by discriminator; additive future design, not historical fact | NOT APPLICABLE | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Original is described as logical ER; proposed total/disjoint rules separately labelled. | M5.3 |
| II-T01 | II | USER relational definition | P2 sql/01_schema.sql CREATE TABLE "user" | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | learning.users + identity_bindings | Academic-only DDL; no product migration executed | Existing admitted product identity; no academic user import | Preserve composite tenant/user keys and external subject binding | ADAPT | M5.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.2 |
| II-T02 | II | COURSE relational definition | P2 sql/01_schema.sql CREATE TABLE course | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | shared/pro-curriculum.json; curriculum/catalog.ts | Academic-only DDL; no product migration executed | Static catalog; not a DB course authority | Publish immutable catalog release projections; keep code catalog authoritative | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T03 | II | ENROLLMENT relational definition | P2 sql/01_schema.sql CREATE TABLE enrollment | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | No operational enrollment table | Academic-only DDL; no product migration executed | Course browsing is not enrollment | Add optional explicit enrollment with revision/tenant keys after product decision | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T04 | II | MODULE relational definition | P2 sql/01_schema.sql CREATE TABLE module | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | curriculum/catalog.ts modules | Academic-only DDL; no product migration executed | Computed core module IDs | Versioned course/module association with stable IDs | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T05 | II | LESSON relational definition | P2 sql/01_schema.sql CREATE TABLE lesson | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | pro:lesson:<activity>; content_revisions | Academic-only DDL; no product migration executed | Only four persisted M5.2 revision mappings | Extend release mapping without renaming activity IDs | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T06 | II | KNOWLEDGE_CONCEPT relational definition | P2 sql/01_schema.sql CREATE TABLE knowledge_concept | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | shared/learning-context-policy.json; platform/domain | Academic-only DDL; no product migration executed | String IDs lack full operational FK registry | One versioned concept registry and aliases, not two taxonomies | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T07 | II | LESSON_CONCEPT relational definition | P2 sql/01_schema.sql CREATE TABLE lesson_concept | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | CourseDefinition.conceptIds | Academic-only DDL; no product migration executed | Array association in declarations only | Project release-scoped M:N association and validate every event anchor | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T08 | II | CONCEPT_PREREQUISITE relational definition | P2 sql/01_schema.sql CREATE TABLE concept_prerequisite | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | curriculum/catalog.ts conceptEdges | Academic-only DDL; no product migration executed | Related/suggested links are not all hard prerequisites | Persist typed edges; DAG-check only prerequisite subgraph at release publication | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T09 | II | LEARNING_SESSION relational definition | P2 sql/01_schema.sql CREATE TABLE learning_session | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | learning.learning_sessions | Academic-only DDL; no product migration executed | v1/v2 semantics coexist | Reuse existing session identity, revisions and generation; extend additively | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.4 |
| II-T10 | II | LEARNING_EVENT relational definition | P2 sql/01_schema.sql CREATE TABLE learning_event | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | learning.learning_events | Academic-only DDL; no product migration executed | v1 empty payload; v2 four activities | Extend discriminated event schema, not a second event log | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.4 |
| II-T11 | II | LEARNING_PROGRESS relational definition | P2 sql/01_schema.sql CREATE TABLE learning_progress | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | learning.learning_progress + lesson_progress | Academic-only DDL; no product migration executed | Concept report projection differs from lesson formative completion | Keep named separate projections under one event authority; no mastery conversion | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T12 | II | PROGRAMMING_PROBLEM relational definition | P2 sql/01_schema.sql CREATE TABLE programming_problem | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | shared/cs/problems.json; cs/registry.py | Academic-only DDL; no product migration executed | Five version-1 variants; no durable problem revisions | Register versioned public problem metadata without moving hidden tests to clients | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T13 | II | TEST_CASE relational definition | P2 sql/01_schema.sql CREATE TABLE test_case | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | backend/app/cs/registry.py | Academic-only DDL; no product migration executed | Server-only hidden cases and public examples; no DB case registry | Immutable problem/test-suite revision metadata; secure payload stays server-side | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.3 |
| II-T14 | II | SUBMISSION relational definition | P2 sql/01_schema.sql CREATE TABLE submission | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | backend/app/cs/judge.py in-memory records | Academic-only DDL; no product migration executed | Official execution blocked; not durable history | Plan tenant-owned submission intent and provenance; no executor activation | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.4 |
| II-T15 | II | SUBMISSION_RESULT relational definition | P2 sql/01_schema.sql CREATE TABLE submission_result | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | cs/comparator.py and contracts | Academic-only DDL; no product migration executed | Browser result is untrusted; mock result is not sandbox proof | Owner-qualified composite problem/version references plus typed authority | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M5.4 |
| II-T16 | II | LEARNING_GOAL relational definition | P2 sql/01_schema.sql CREATE TABLE learning_goal | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | No persistent goal repository | Academic-only DDL; no product migration executed | UI objectives are content, not personal goals | Explicit structured learner goals, bounded optional private description | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M6.2 |
| II-T17 | II | LEARNING_PLAN relational definition | P2 sql/01_schema.sql CREATE TABLE learning_plan | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | Authored guided lesson / local next-course suggestions | Academic-only DDL; no product migration executed | No durable personal versioned plan authority | Advisory plan versions owned by user; preserve curated courses | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M6.2 |
| II-T18 | II | PLAN_ITEM relational definition | P2 sql/01_schema.sql CREATE TABLE plan_item | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | courseStages and relatedPro navigation | Academic-only DDL; no product migration executed | Ordered stage is not a personal plan item | Typed lesson/reflection steps, immutable plan version and explicit acceptance | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M6.2 |
| II-T19 | II | DATASET_CATALOG relational definition | P2 sql/01_schema.sql CREATE TABLE dataset_catalog | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | Proposed asset registry | Academic-only DDL; no product migration executed | No product dataset catalog | Dataset families and immutable releases; provider-neutral scope | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M6.0 |
| II-T20 | II | DATA_ASSET relational definition | P2 sql/01_schema.sql CREATE TABLE data_asset | DDL re-read; 64-check historical PostgreSQL receipt; final payload checksums verified | Proposed assets table | Academic-only DDL; no product migration executed | No product asset authority | Content-addressed keys, size/hash/provenance and deletion membership | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Composite tenant/version FKs, nullability, checks and indexes reviewed; additive isolated migration verified. | M6.0 |
| II-N01 | II | Normalization and intentional problem_id redundancy | P2 docs/03_NORMALIZATION_AND_INTEGRITY.md | Documented FDs; SUBMISSION_RESULT explicitly not strict 2NF/3NF | Canonical constraint design | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Retain cross-problem integrity; do not describe the whole academic schema as strict 3NF. | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Retain cross-problem integrity; do not describe the whole academic schema as strict 3NF. | M5.3 |
| II-N02 | II | Recursive prerequisite cycle validator | P2 sql/03_validation.sql V06 | Historical injected cycle detected; row CHECK alone permits longer cycles | Catalog publication validator | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Serialize release publication; detect cycles and accept valid optional links. | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Serialize release publication; detect cycles and accept valid optional links. | M5.3 |
| II-Q01 | II | Two views: expected progress and concept funnel | P2 sql/01_schema.sql CREATE VIEW | Historical SQL/Python Gold reconciliation | Product projection/metrics services | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Rebuild from deduplicated authority-scoped facts; report denominators and null empty cohorts. | ADAPT | M5.5 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Rebuild from deduplicated authority-scoped facts; report denominators and null empty cohorts. | M5.5 |
| II-Q02 | II | 13 explicit retrieval/FK indexes | P2 sql/01_schema.sql CREATE INDEX | Definitions exist; no production capacity proof | Operational query plans | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Keep only workload-justified indexes; measure writes and plan regressions. | ADAPT | M6.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Keep only workload-justified indexes; measure writes and plan regressions. | M6.3 |
| II-Q03 | II | 10 validation queries and seven use-case joins | P2 sql/03_validation.sql | Historical 64 checks and 25 negative constraints | Integration test fixtures | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Port named invariants with new keys and no raw student data. | REUSE DIRECTLY | M5.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Port named invariants with new keys and no raw student data. | M5.3 |
| II-D01 | II | Five datasets / 63 registered assets | P2 lake/manifests/catalog.json | Manifest read; schema/layer/classification and hashes recorded | Product dataset/asset registry | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Separate tenant/purpose/release; reject traversal, hash mismatch and unknown registry IDs. | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Separate tenant/purpose/release; reject traversal, hash mismatch and unknown registry IDs. | M6.0 |
| II-D02 | II | Synthetic users/events/submissions and Gold demo | P2 sql/02_seed.sql; lake/bronze, silver, gold | Synthetic-only fixtures; not real Judge execution | Isolated product simulator | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Never seed a real tenant or import generated assessment outcomes into user progress. | RESEARCH ONLY | M6.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Never seed a real tenant or import generated assessment outcomes into user progress. | M6.3 |
| II-D03 | II | Instructional document and public problem extraction | P2 lake/bronze/documents; lake/bronze/problems.json | Public/repository-extract provenance; source hashes | Curated content metadata | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Reuse IDs/licensing/provenance; no hidden-case distribution. | ADAPT | M5.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Reuse IDs/licensing/provenance; no hidden-case distribution. | M5.3 |
| II-S01 | II | Provider-neutral AssetStore and LocalAssetStore | P2 scripts/storage_reference.py | 10 historical storage reference tests | Future backend storage port | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Atomic durable publication, bounds and path/identity guards pass failure tests. | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Atomic durable publication, bounds and path/identity guards pass failure tests. | M6.0 |
| II-S02 | II | Injected-client AzureBlobAssetStore | P2 scripts/storage_reference.py AzureBlobAssetStore | Fake-client tests only; SDK adapter not independently live verified | Optional Azure provider | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | New credential/RBAC/dependency approval and real SDK negative tests; no key fallback. | DEFERRED | M6.4 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | New credential/RBAC/dependency approval and real SDK negative tests; no key fallback. | M6.4 |
| II-S03 | II | Real Azure CLI publication / 69 files | P2 scripts/azure_cli_store.py; evidence/azure_cloud_verification.json | Historical Entra upload/download/hash verification; 1,399,472 bytes | Optional publication connector | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | New product prefix/identity/cost approval; do not overwrite academic namespace. | ADAPT | M6.4 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | New product prefix/identity/cost approval; do not overwrite academic namespace. | M6.4 |
| II-S04 | II | PostgreSQL registry → Azure bytes → SHA → document / Gold consumption | P2 scripts/verify_postgres_azure.py; scripts/verify_end_to_end.py | Historical real CLI integration; 47 Gold aggregates reconciled | Future analytics storage consumer | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Resolve from SQL metadata, verify before parse, fail missing/hash-invalid safely. | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Resolve from SQL metadata, verify before parse, fail missing/hash-invalid safely. | M6.0 |
| II-S05 | II | Controlled restart persistence / read-only DBeaver access | P2 scripts/verify_end_to_end.py; evidence/dbeaver_reader_verification.json | Historical private academic lifecycle/reader checks | Approved operational lifecycle acceptance | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Use proposed 55432 only after Gate DB approval; not academic ports/credentials. | ADAPT | M5.2 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Use proposed 55432 only after Gate DB approval; not academic ports/credentials. | M5.2 |
| II-A01 | II | Editable ER / hybrid diagrams, DIKW and requirement packaging | P2 diagrams; docs/10_REPORT_OUTLINE_AND_RUBRIC.md | Final academic payload 134 hashes matched | Architecture documentation | Reference implementation; no default product connector | Academic single-tenant/static assumptions differ from operational contracts | Preserve evidence vs proposal labels; no claim that diagrams deploy services. | REUSE DIRECTLY | M5.3 prerequisites; separately approved tests and persistent operations | No live academic namespace or synthetic identity reuse. Storage SDK and cloud writes need separate approval. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Preserve evidence vs proposal labels; no claim that diagrams deploy services. | M5.3 |
| III-T01 | III | research.asset_publication | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.0 |
| III-T02 | III | research.attempt | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M5.4 |
| III-T03 | III | research.attempt_history_ref | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M5.4 |
| III-T04 | III | research.authorization_probe | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | RESEARCH ONLY | M6.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.3 |
| III-T05 | III | research.data_asset | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.0 |
| III-T06 | III | research.dataset_release | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.0 |
| III-T07 | III | research.event | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M5.4 |
| III-T08 | III | research.s1_attempt | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | RESEARCH ONLY | M6.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.3 |
| III-T09 | III | research.s1_attempt_history_ref | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | RESEARCH ONLY | M6.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.3 |
| III-T10 | III | research.s1_event | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | RESEARCH ONLY | M6.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.3 |
| III-T11 | III | research.s1_session | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | RESEARCH ONLY | M6.3 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M6.3 |
| III-T12 | III | research.session | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M5.4 |
| III-T13 | III | research.student | V2 UPDATED_PHYSICAL_SCHEMA.sql; CURRENT_PHYSICAL_CATALOG.json | Accepted repair 33-table / 44-FK catalog, static export inspected | Existing learning schema / proposed asset lineage | Academic-only table | Synthetic identity, epoch seconds and experiment-specific schema cannot be copied as runtime | Use behavioral evidence/provenance concepts in the existing log; keep S1 mirrors and authorization probes only in test environments | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Carry tenant/user/generation; no anonymous-history or academic-user import; preserve erasure and evidence authority. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No new competing users/events; source/history linkage and tenant isolation verified in approved fixtures. | M5.4 |
| III-M01 | III | future_time-dummy | P3 models/future_time-dummy.joblib | Registry SHA matches now; saved future_time metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M02 | III | future_time-lr_behavior | P3 models/future_time-lr_behavior.joblib | Registry SHA matches now; saved future_time metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M03 | III | future_time-lr_hybrid | P3 models/future_time-lr_hybrid.joblib | Registry SHA matches now; saved future_time metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M04 | III | future_time-rf_behavior | P3 models/future_time-rf_behavior.joblib | Registry SHA matches now; saved future_time metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M05 | III | future_time-rf_hybrid | P3 models/future_time-rf_hybrid.joblib | Registry SHA matches now; saved future_time metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M06 | III | student_grouped-dummy | P3 models/student_grouped-dummy.joblib | Registry SHA matches now; saved student_grouped metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M07 | III | student_grouped-lr_behavior | P3 models/student_grouped-lr_behavior.joblib | Registry SHA matches now; saved student_grouped metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M08 | III | student_grouped-lr_hybrid | P3 models/student_grouped-lr_hybrid.joblib | Registry SHA matches now; saved student_grouped metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M09 | III | student_grouped-rf_behavior | P3 models/student_grouped-rf_behavior.joblib | Registry SHA matches now; saved student_grouped metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-M10 | III | student_grouped-rf_hybrid | P3 models/student_grouped-rf_hybrid.joblib | Registry SHA matches now; saved student_grouped metrics; no model loaded this phase | Protected developer ML Lab; future shadow registry | Local developer inspection exists; no learner evidence binding | Synthetic target/feature distribution has no product validity | Retain frozen artifact as research baseline; do not promote to real-learner recommendation | RESEARCH ONLY | M6.1 prerequisites; separately approved tests and persistent operations | Do not expose risk as mastery; trusted Joblib bytes only; no synthetic learner import. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Exact hash/dependency/feature order retained; model remains research-only until real-data evaluation approval. | M6.1 |
| III-G01 | III | Deterministic student/forgetting simulator | src/experiment.py generate | 500 students / 7,500 sessions / 75,000 events / 22,500 attempts | Product synthetic workload generator | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Use isolated namespace, configurable fault injections; no capacity claim before benchmarks. | ADAPT | M6.3 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Use isolated namespace, configurable fault injections; no capacity claim before benchmarks. | M6.3 |
| III-G02 | III | Bronze→Silver sorting/resequencing and UTC metadata | src/experiment.py prepare | Existing 75k Silver events; source schemas inspected | Product incremental validation | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Preserve raw reception and client times; do not reorder operational ACK sequences by timestamp. | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Preserve raw reception and client times; do not reorder operational ACK sequences by timestamp. | M6.0 |
| III-G03 | III | Data quality and leakage checks | evidence/data_quality.json; src/train.py | Unique IDs, latent exclusion and pre-prediction ordering recorded | Ingestion/ETL feature gates | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Cross-user/source/clock/outcome leakage rejected before derived output publication. | REUSE DIRECTLY | M5.4 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Cross-user/source/clock/outcome leakage rejected before derived output publication. | M5.4 |
| III-G04 | III | S0 / S1 / S2 warm physical experiments | src/benchmark.py; evidence/benchmarks.json | Ten-repeat server EXPLAIN medians; no OS cache clearing | Future operational benchmarks | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Measure own workload; preserve non-improvements and p95/resource costs. | ADAPT | M6.3 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Measure own workload; preserve non-improvements and p95/resource costs. | M6.3 |
| III-G05 | III | Two materialized concept views and measured refresh | evidence/benchmarks.json | Three rows each; refresh/independent SQL equality recorded | Product Gold projections | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Transactional/read-model freshness contract, authorized refresh and plan tests. | ADAPT | M5.5 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Transactional/read-model freshness contract, authorized refresh and plan tests. | M5.5 |
| III-G06 | III | Partitioning, CLUSTER and optional S3 | evidence/benchmarks.json | Explicitly not implemented | Capacity roadmap | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Only consider with real volume/maintenance evidence; avoid unjustified table rewrites. | DEFERRED | M6.3 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Only consider with real volume/maintenance evidence; avoid unjustified table rewrites. | M6.3 |
| III-F01 | III | Six numeric + frozen-text feature contract | src/experiment.py NUMERIC; src/train.py matrix | All ten 7-column pipelines; static code and contract agree | Future point-in-time features | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Use received/available time and validated hints; zero fake missing hints; preserve feature versions. | ADAPT | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Use received/available time and validated hints; zero fake missing hints; preserve feature versions. | M6.1 |
| III-F02 | III | Grouped and chronological evaluation | src/train.py main | Student-disjoint 70/30; chronological cutoff with 1-hour gap | Product model acceptance | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Subject/time leakage tests and explicit baseline/calibration protocol before shadow approval. | ADAPT | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Subject/time leakage tests and explicit baseline/calibration protocol before shadow approval. | M6.1 |
| III-F03 | III | Ablation, sensitivity, coefficients, permutation importance | evidence/ml_evaluation.json | Two ablations; alternate seed/mechanism; descriptive explanation arrays | Model review reports | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Preserve limits; permutation scores are not RF impurity importance or causality. | ADAPT | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Preserve limits; permutation scores are not RF impurity importance or causality. | M6.1 |
| III-F04 | III | Synthetic future risk thresholds and cyclic next activity | src/train.py demo; V2 scripts/inference.py policy | 150 outputs; Foundation0 / Visualization130 / Mastery20; 12 boundary cases | Deterministic product advice | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Typed reason codes and user feedback; not a strict prerequisite or mastery policy. | ADAPT | M6.2 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Typed reason codes and user feedback; not a strict prerequisite or mastery policy. | M6.2 |
| III-F05 | III | Static research dashboard | dashboard.html | Saved forecasts and history; not live database inference | Student / owner dashboards | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Reuse metric meaning, build owner-scoped API/UI; do not ship embedded synthetic student history. | REIMPLEMENT | M5.5 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Reuse metric meaning, build owner-scoped API/UI; do not ship embedded synthetic student history. | M5.5 |
| III-F06 | III | Raw hint/provenance additive repair and ordered history | V2 EXECUTED_MIGRATION.sql; SOURCE_DATABASE_RECONCILIATION.json | 27k attempts, 324k old / 162k new values, 70,200 links; accepted | Product hint/attempt event provenance | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Capture raw evidence at origin with valid event relationships; never invert aggregates. | ADAPT | M5.4 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Capture raw evidence at origin with valid event relationships; never invert aggregates. | M5.4 |
| III-F07 | III | Database-only forecast and historical inference | V2 scripts/inference.py; DATABASE_ONLY_FORECAST_ACCEPTANCE.json | 150 future max delta0, 3,300 fields; historical 45×7 ten-model inference | Product feature replay acceptance | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Independent DB history source, no Silver behavior reads; compare frozen features/probabilities in fixture. | ADAPT | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Independent DB history source, no Silver behavior reads; compare frozen features/probabilities in fixture. | M6.1 |
| III-F08 | III | Versioned loader / S1 construction | V2 source_v2/experiment.py; source_v2/benchmark.py | 13 accepted guarded tests; clean rebuild NOT EXECUTED | Fixture / migration rehearsal | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Explicit columns/constraints; approve isolated exact target before future rebuild. | ADAPT | M6.3 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Explicit columns/constraints; approve isolated exact target before future rebuild. | M6.3 |
| III-F09 | III | Backups, isolated restore and negative security tests | V2 BACKUP_RESTORE_EVIDENCE.json; SECURITY_ACCEPTANCE.json | Actual restored 150 forecasts; 28 negative constraints / 15 auth cases | Operational recovery acceptance | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | RPO/RTO and restored RLS/catalog/facts verified in approved target, not academic database. | ADAPT | M5.2 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | RPO/RTO and restored RLS/catalog/facts verified in approved target, not academic database. | M5.2 |
| III-F10 | III | Frozen publication / manifests / provenance / integrity | evidence/cloud_publication_metadata.json; final package mapping | 44 original objects / 82,362,183 bytes; immutable accepted release | Product assets/releases | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Separate product path and restricted identity; tombstones/retention apply to real-data publications. | ADAPT | M6.0 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Separate product path and restricted identity; tombstones/retention apply to real-data publications. | M6.0 |
| III-F11 | III | Real Synapse analytics and reconciliation | Cloud V2 CLOUD_QUERY_RESULTS.json; LOCAL_CLOUD_RECONCILIATION.json | Five actual SELECTs, 95MB; float max1.1102230246251565e-16 | Optional batch SQL analytics | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Local first; no requirement for Synapse solely for academic continuity. | DEFERRED | M6.4 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Local first; no requirement for Synapse solely for academic continuity. | M6.4 |
| III-F12 | III | Region / network provisioning failures and eventual correction | Cloud V2 FINAL_CLOUD_ACCEPTANCE_REPORT.md | East US/East US2 historical blockers; Central US V2 actual success | Cloud approval preflight | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Historical failure is resolved for that academic run, not proof of new subscription availability. | RESEARCH ONLY | M6.4 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Historical failure is resolved for that academic run, not proof of new subscription availability. | M6.4 |
| III-F13 | III | Cloud cost / execution-identity limitations / UTF-8 warnings | Cloud V2 CLOUD_QUERY_RESULTS.json; cost report | 95MB observed, retail estimate not invoice; no server query IDs; ASCII reconciliation | Operational budgets and Unicode gates | Academic reference only; no product pipeline | No canonical product evidence/consent lineage or runtime integration | Currency/billing/transfer separately priced; UTF-8 and per-query evidence verified before real workload. | ADAPT | M6.4 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Currency/billing/transfer separately priced; UTF-8 and per-query evidence verified before real workload. | M6.4 |
| III-F14 | III | Protected ten-model inventory and LR/RF comparison | Product app/ml_lab/api.py; worker.py; docs/ML_LAB_TEST_RESULTS.md | Historical 34 focused backend / 4 browser acceptance; developer scope only | Existing developer ML Lab | Developer-only integration | No canonical product evidence/consent lineage or runtime integration | Keep local capability, no-store, input bounds; zero automatic product-user inference. | ALREADY INTEGRATED | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Keep local capability, no-store, input bounds; zero automatic product-user inference. | M6.1 |
| III-F15 | III | Trusted hash / dependency check before Joblib deserialize | Product app/ml_lab/worker.py verify; contract.json | Current 10 model / pinned source hashes match; exact versions pinned | Existing isolated model worker | Developer-only integration | No canonical product evidence/consent lineage or runtime integration | No untrusted uploads; schema/provenance/version errors fail closed. | ALREADY INTEGRATED | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | No untrusted uploads; schema/provenance/version errors fail closed. | M6.1 |
| III-F16 | III | Model feature/pipeline/forest/calibration inspection | Product app/ml_lab/worker.py run; frontend/src/developer/MLLab.tsx | Actual worker exposes names, scaler, trees, coefficients and saved metrics | Existing developer inspection frontend | Developer-only integration | No canonical product evidence/consent lineage or runtime integration | Retain scientific limitations; live learner registry/monitoring still requires new work. | ALREADY INTEGRATED | M6.1 prerequisites; separately approved tests and persistent operations | Keep synthetic cohorts isolated; no academic cloud/model/data mutation. Real learners require purpose/consent/tenant and deletion review. | Static contract diff first; later approved isolated fixture and owner/tenant negative tests. | Retain scientific limitations; live learner registry/monitoring still requires new work. | M6.1 |


---

<!-- Embedded document: 04_CANONICAL_DATA_MODEL.md -->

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


---

<!-- Embedded document: 05_EVENT_AND_ANALYTICS_ARCHITECTURE.md -->

# Unified events and learning analytics — proposed contract

## Existing taxonomy and authority

There are distinct current contracts, not one universal event stream:

1. `shared/learning-sync-contract.json` v1: activity_opened, interaction_recorded, practice_attempted, completion_reported; empty payload; client-reported-only; five legacy scope tuples; maxBatch20.
2. `shared/learning-sync-v2.json`, account_contracts.py and AccountLearningService: lesson_started, stage_completed, prediction_submitted, practice_submitted, exploration_observed, lesson_completed, learning_session_ended; maxBatch10; four activities and content/assessment revision '1'. Checkpoints are bounded scientific/model input. Server recomputes formative answers; neither trustedExam nor masteryAuthority becomes true.
3. `frontend/src/analytics/events.ts`: 14 typed product events (landing_viewed, lab_opened, concept_opened, experiment_started, experiment_interacted, tutor_prompt_submitted, tutor_response_received, resource_recommended, resource_opened, practice_started, practice_submitted, learning_loop_completed, feedback_submitted, session_activity_summary). `analytics/index.ts` uses noop, not a server transport. A local debug ring is not retained cross-device analytics. No durable search demand event exists.
4. `activityRecords`, legacy evidence/reassessment and teaching hints are local owners with different schema/authority. HintPanel changes hint stage but does not persist a raw product hint fact. Academic hint_used cannot be backfilled from these generic click records.

Reuse v1/v2 envelopes and owner transactions; do not silently enrich older accepted rows. Add v3 as a discriminated contract only after review, source adapters, Pydantic/TS/schema tests and migration/export compatibility. Transport API naming may remain /api/v1/learning/events with explicit body version; do not conflate URL prefix with fact schema version.

## Proposed minimum envelope

Server derives tenant_id, user_id, admitted generation, authorization, received_at and server sequence. Client may never select another tenant, assert trusted authority or supply an arbitrary URL/source path. Required client fields: random event_id and idempotency_key, envelope/event/schema versions, activity/lesson/content/assessment identifiers, session_id, client-session sequence, occurred_at UTC epoch milliseconds, event_type and a small strictly validated variant payload. Server stores original event time plus received/validated times, content digest, producer kind, authority/review state, consent purpose/version and traceable model/engine revision. No raw question/code/free-text by default. Code artifacts, if ever approved, use a separate encrypted payload store and retention, never generic event JSON.

Use versioned artifact references and bounded numeric/categorical values. Server resolves course/module/concept/assessment association from immutable catalog revisions; it does not trust submitted concept labels to join a user's assessment to another course. Snapshot hashes are provenance references, not proof that the client ran a valid scientific experiment.

## Event families and semantics

| Family / proposed type | Minimum fact and identifiers | Authority / exclusion | Metric use |
|---|---|---|---|
| catalog_discovered / lesson_accessed | Catalog release, course/lesson/activity ID, source enum; no URL query | Navigation evidence only, opt-in analytics | Demand denominator, never progress or active time |
| stage_completed | Lesson/session revision, stage0–6, prerequisites and causal prior event refs | Existing server ordering and scientific checks preserved | Reached-stage funnel; not mastery |
| experiment_interaction_committed | Parameter category/engine revision, before/after digest, bounded checkpoint or step | Model change, not every pointermove/frame; event is client-observed unless independently replayed | Meaningful interaction count; eligible active interval |
| assessment_attempted / assessment_evaluated | Attempt/item/engine/revision, bounded answer or response code, later evaluated outcome/ref | Separate intent/outcome; server recomputes where supported; rubric advisory | First-attempt correctness and retry rate with authority strata |
| hint_revealed | Hint ID/content revision, level, linked assessment/session and prior hint ref | Revealed ≠ read/understood; not academic hint_used equivalence | Hint exposure, not inferred mastery |
| code_practice_completed | Problem/revision, execution mode, status, duration bucket/output-size bucket | browser-practice/untrusted; no source/stdout/stderr payload, no official ACCEPTED | Practice reliability only |
| code_judge_evaluated | Submission/suite/runtime/review IDs and trusted result ref | Emit only from separately approved executor service; current official Judge remains blocked | Official evaluation metrics only after trust acceptance |
| search_demand_reported | Finite selected concept IDs, resource type, language, result_count bucket and unmet category | No raw query by default; explicit separate optional free-text review if later needed | Unmet content demand; not scraping or live search activation |
| session_started / active_interval / ended | Valid session, interval start/end/duration, visibility/interaction criterion | Active is capped estimated foreground effort, not verified attention | Estimated active time; page open duration separate |
| recommendation_presented / accepted / dismissed | Decision/policy/content version, reason code, optional prediction ID | One exposure per decision; explicit user control, no auto-state changes | Acceptance/exposure, never causal effectiveness |
| plan_item_started / completed / overridden | Owner plan/version/item and source-evidence reference | Completion of item ≠ mastery; explain manual override | Plan adherence descriptively, not ability |
| consent_changed / deletion_requested | Server policy/generation/request reference; no raw identity in export | Operational audit; not optional marketing stream | Eligibility and erasure propagation |

## Idempotency, ordering and offline recovery

Preserve existing per-owner user-row transaction lock, generation fence, event/idempotency uniqueness, content digest and session revision. Repeated identical request returns the original receipt without recounting; same ID/key with different payload fails409. A mixed-conflict batch is atomic. accepted sequence is authoritative ingestion order; occurred_at is an observation time and may be out of order. Never replace sequence by timestamp sorting in the operational log. A later Silver view may derive event-time ordering with the original ACK order still retained.

Preserve bounded queues: owner/generation/activity namespace, current finite batch/queue limits, full event validation before enqueue, ACK then remove exact sent IDs, exponential bounded jitter/backoff, network reconnect, and 401/403/410/422 terminal pause. 409 requires reload/rebase/review, not silently overwriting another device's progress. Server commit + lost ACK is handled by replaying IDs; a retry does not duplicate outbox events. Offline session creation requires an established authorized base and supported revision. Clock window currently ±5min future /30days old; future interval semantics must not bypass that bound. Invalid/backdated/future/unavailable records produce explicit rejected/dead-letter diagnostics, not guessed timestamps.

Separate `captured_at`, `occurred_at`, `received_at` and `validated_at`. Attach data_quality flags for stale clock, incomplete session and unsupported revision; quarantine by metadata only where policy permits. A process failure must not make an ACK appear before database commit. The proposed event fact and its outbox row commit in one transaction; downstream retry is independent of frontend ACK.

## Consent, minimization, retention and deletion

Anonymous data remain local. Login is not permission to import them. Do not turn noop analytics into a collector implicitly. Account-required progress retention, optional product analytics and optional research/model development are separate purposes. Record policy version and withdrawal time; do not assume analytics consent grants model training rights. Proposed defaults for review: raw optional interaction intervals30days, owner-visible assessment/event evidence90days, minimum justified projections until account deletion, derived analytical batches90days; immutable curriculum/public documents follow license/version policy. These are **proposals**, not current enforced retention settings. Academic experiment retention cannot be inherited automatically.

Generation invalidation blocks stale queues after erase; remove or rederive owner data from events, lesson/concept projections, outbox payloads, lake partitions, membership indexes, features, predictions, labels, recommendations and admin caches. Retain only a reviewed minimal deletion tombstone/operational accounting record. A deletion receipt is not proof that every downstream copy disappeared: expose separate pending/completed/error propagation status and deadline. Backup restoration must replay erasure tombstones before user reads/export. Define backup-expiry residual access window explicitly; do not promise instantaneous erasure of immutable backups.

## Student dashboard metric dictionary

| Metric | Precise definition / denominator / time | Current reliability |
|---|---|---|
| Learning history | Current-generation accepted events owned by user, ordered by received_at plus deterministic event ID | Four-activity server-history source exists behind M5.2; not active verified |
| Course progress | Distinct lesson/assessment revisions completed / eligible lesson revisions in the selected pinned release | Existing lesson_progress is a stage/projection; 21 catalog groups are not automatically enrollments |
| Study time | Union of non-overlapping bounded active intervals in foreground with meaningful interaction in the preceding30s; cap session4h; sum in requested UTC window | Current per-document clock is local/noop and not durably measurable; cannot reconstruct from page views |
| Assessment performance | Correct server-validated first attempts / scored first attempts for same item/engine revision; show total/retry strata and unknown when0 | Existing counters include attempts/ever-correct; first-attempt event query is needed; never mix browser/mock/official authorities |
| Weak concept | At least3 comparable server-validated attempts in last30days and >=2 incorrect; show sample size and possible need for practice | Proposed heuristic requiring owner pedagogy review; sparse/missing data → insufficient evidence |
| Mastery indicator | No current validated latent-mastery metric. Display formative evidence coverage / uncertainty, never certified mastery | Unavailable; completed course / 'Mastery' mode is not mastery |
| Goals/plans | Explicit active goals and user-accepted plan items; completed items / active version items | No current persistent goal/plan store; proposed M6.2 |
| Next step | Finite reviewed catalog candidate with prerequisite evidence, policy version and reason | Existing curated links/resource ranker reusable; research cyclic next activity not authoritative |

## Owner/admin metric dictionary

All below require separate admin authorization and a distinct purpose-limited aggregate endpoint, not bypass-RLS browser SQL. Proposed suppression threshold k=10 eligible distinct users per cell, with complementary suppression, coarse time bins and bounded allowed dimensions to avoid differencing attacks; threshold and roles need owner/privacy approval. No individually identifiable histories by default.

| Metric | Definition | Missing instrumentation / limitations |
|---|---|---|
| Course demand | Distinct consented principals (or separately labelled ephemeral sessions) with discovery/access event per course/release over7/30days | No current collection; do not add anonymous and account units |
| Search/unmet demand | Count deduplicated finite-concept demand facts with zero reviewed results / all eligible demand facts; resource/language buckets | New purpose-gated event needed; do not store raw search text |
| Missing content | Eligible demanded concept/language pairs with no available reviewed activity/resource; include catalog coverage | Planned catalog+event join; clicks are not proof of instructional need |
| Learning funnel | Sequential per-session reached objectives→prediction→exploration→practice→completion; denominator entered eligible session with same revision | Existing offline measurement helper has a different marketing funnel; do not relabel without definition |
| Engagement | Meaningful-interaction sessions / started sessions; and median estimated-active seconds | Not page views; current clock is neither durable nor validated attention |
| D1/D7/D30 retention | Eligible first-learning UTC-day cohort returning with meaningful accepted interaction on day+1/+7/+30 / cohort users observable through that day | Requires stable consented identity and censoring/withdrawal rule; unavailable now |
| Data quality | Rejected/quarantined/duplicate/late/unknown-revision counts divided by eligible received intents or batches; denominators separate | Preserve no raw payload logging; dedup is successful processing not a learning event |
| ETL health | Last committed source watermark age, pending outbox age/count, retries, reconciliation delta and erasure lag | No product ETL yet |
| Model performance | Labelled approved shadow cohort metrics and interval estimates relative to baseline; label coverage = matured labelled / eligible matured predictions | Academic metrics cannot fill this panel; real learner estimates unavailable |
| Prediction coverage | Supported valid feature snapshots with completed shadow inference / eligible target assessments, with abstention reasons | Distinguish no consent, cold-start, OOD and failure; not a global count of students |
| Recommendation feedback | Accepted/dismissed decision count / distinct presented decision IDs for same policy/window | Descriptive preference; effects require a separately reviewed intervention study |

For all rates show N, timezone/window, release/version, authority and last successful materialization. Zero denominator → null/not enough evidence, never0% success. Empty dashboard states must not contain fabricated demo users or academic scores. Metric SQL/tests must reconcile against independent fixture calculations before any admin transport is activated.


---

<!-- Embedded document: 06_DATA_LAKE_ETL_ARCHITECTURE.md -->

# Local-first Data Lake and ETL — architecture only

## Existing academic assets to reuse carefully

Part II implements AssetStore, LocalAssetStore and a fake-client AzureBlobAssetStore, plus a separately live-verified Azure CLI implementation. Its dataset/catalog metadata connects SQL IDs to bytes and checks SHA before parsing. Part III adds versioned publication, sorted/validated Silver events, three-row concept Gold, held-out predictions, future recommendations and model manifests. Source assets are JSON/JSONL/CSV/Markdown and Joblib, not an existing Parquet/Spark pipeline. Some Part II Bronze/Silver inputs are byte-identical preservation, not transformations. Product backend has no operational outbox/ETL/lake exporter.

Do not import fixed academic roots, accounts, user IDs, synthetic authority flags, cloud prefixes or frozen manifests into application configuration. The academic LocalAssetStore handles bounded trusted demonstration inputs; production must add durable transaction/publication recovery, ancestor/symlink hardening and purpose/subject deletion semantics. Real Azure CLI proof does not validate an SDK-shaped fake-client adapter.

```mermaid
flowchart LR
  E[Authorized validated product facts] --> TX[Existing owner transaction]
  TX --> DB[(Operational event/progress tables)]
  TX --> O[(Proposed transactional outbox)]
  O --> B[Local batch exporter / manifest staging]
  B --> BR[Bronze immutable publication]
  BR --> SI[Silver validated deduplicated records]
  SI --> GO[Gold approved aggregates / features]
  GO --> MET[Owner-scoped analytics]
  GO --> SH[Shadow ML only after approval]
  DEL[Deletion generation/tombstone] --> O
  DEL --> ER[Restricted subject-asset membership / rebuild]
  ER --> BR
  ER --> SI
  ER --> GO
  BR -. future approved provider .-> AZ[Separate product Azure namespace]
```

All components after the current operational tables are **proposed**, not running services. A batch job is adequate initially; no Kafka/Spark/Airflow/Kubernetes requirement is demonstrated.

## Transactional export protocol

1. On a new accepted event/erasure command, insert outbox intent in the same DB transaction as the authoritative fact. Fixed unique `(tenant_id,user_id,generation,source_id,destination,export_schema_version)` prevents duplicate logical exports. Facts and outbox rollback together; old identical ingest replay returns original receipt and no extra intent. Never dual-write a file inside the web transaction.
2. A bounded single local worker leases eligible intents under a reviewed service role, SKIP LOCKED or equivalent, with max lease/attempts and statement timeouts. Across owners use scoped partitions and explicit allowed aggregate authority; a normal learner role cannot enumerate all tenants. Do not grant BYPASSRLS just to simplify export. Design the worker/service authorization separately from an ordinary BFF user context.
3. Extract repeatable, bounded source batches with deterministic ordering. **Do not treat max(bigserial/event UUID) as a safe global commit watermark**: transactions may allocate IDs and commit out of order. Pending committed outbox rows are the delivery authority; retain per-partition processed IDs/leases. An optimization watermark requires an overlap scan plus dedup and tests for late commits; never advance past invisible uncommitted lower IDs by assumption.
4. Write manifest+bytes to a private new staging path, verify schema/counts/hash/bytes, fsync, then atomically publish an immutable commit marker or no-overwrite object. Deterministic batch/object IDs derive from source membership and exporter/schema version. A partial file is not visible to consumers; manifest alone does not assert a completed publication.
5. Record registered dataset release/asset/member rows and outbox ACK only after verified publication; a crash after object publication but before ACK must detect and verify the same object and safely reconcile metadata, not overwrite/delete blindly. Crash before publication leaves retriable staged work; cleanup has its own retention and approval policy.
6. Checkpoints include worker/exporter version, source membership digest, counts and last committed publication ID, not merely wall time. Retries are bounded with backoff; poison records record sanitized code/reference and block only their appropriate partition while surfacing health. An unavailable destination never loses the authoritative DB fact.

Delivery is at least once; unique keys/digests provide exactly-once **effects**, not exactly-once network delivery. Export should not block foreground lesson completion. Reconciliation compares accepted eligible facts = published distinct members + committed pending/quarantined exclusions under the same scope/cutoff; duplicate/revoked/unknown authority totals are explicit, not silently dropped.

## Layer and manifest contracts

- Bronze: minimal accepted immutable fact envelope, original client and server receipt times, schema/consent/generation/authority. 'Raw' means minimized authoritative data, not raw prompts, source code, hidden cases or arbitrary client JSON.
- Silver: validate versioned catalog/assessment/owner references, deduplicate by canonical event identity, preserve rejected/late counts, derive UTC event-time ordering without changing operational ACK sequence, normalize units and attach source memberships. No guessed hints, imputed outcomes, synthetic users or forced mastery. Corrections produce a new derived release with supersession lineage.
- Gold: release-scoped aggregates with metric version/window/denominator/freshness and minimum-cell suppression; separately purpose-scoped point-in-time feature datasets and approved prediction-label joins. No self-fulfilling labels from recommendation outcomes or copied academic forecasts.

Dataset family ID is stable; release ID is immutable. Asset ID is stable per content/versioned object, not a URL containing credentials. Manifest fields: schema_version, dataset/release ID, layer, producer/code hash, schema fingerprint, ordered source refs and hash/cutoff, record count, byte count, SHA-256, media/codec, safe provider/container/object key, created/published times, data classification, purpose/consent policy, license, retention deadline, subject-membership index reference, status and superseded_by. Operational identity mapping and membership remain restricted; public or owner aggregate manifests contain no real subject IDs. Use explicit publication status separate from historically immutable cloud_status strings.

Storage port proposal: `put_if_absent(key, bytes_or_bounded_stream, expected_hash)`, `get_verified(asset_id, max_bytes)`, `stat`, `publish_manifest_if_absent`, plus separately authorized erasure/tombstone operations. SQL metadata resolves asset→provider/key; callers cannot bypass registry with arbitrary filesystem paths, fetch URLs or containers. Validate ancestors/no symlinks, no traversal, maximum bytes, MIME/schema and immutable hashes. Local filesystem first; Azure implementation later uses Entra/managed identity, restricted product prefix and conditional operations. Do not fetch account keys or reuse academic writer grants.

## Format and dependency decision

JSONL is the initial local append/batch interchange using existing Python json/csv/hashlib and strict schemas. It is human-reviewable and adequate at current bounded volumes. CSV suits small Gold tables but needs exact null/quote/Unicode/numeric policy. Parquet may later reduce repeated scan cost and support typed column pruning; it requires a separately approved pinned library (none found in current product dependencies), interoperability/Unicode/precision tests and dictionary/cardinality/resource measurements. Do not install pyarrow or migrate frozen academic assets in Phase0. Keep schema/version interfaces format-neutral.

## Deletion, consent, rollback and operational tests

Never put real learner data into the immutable academic release. Product raw exports need their own retention and erasure model: restricted membership index maps owner/generation to every Bronze/Silver/Gold/feature/prediction asset. A consent withdrawal stops future optional exports; erasure writes an atomic tombstone/outbox command, revokes reads and schedules deletion or safe batch rewrite. Shared partition rewrites publish a new manifest, suppress old read access, delete expired objects under an approved policy and invalidate cached aggregates. Hashes alone are not anonymization. Compaction must preserve delete state so late retries cannot resurrect old generations.

Restore tests apply deletion/consent ledger before worker resume or user reads. Retain minimum tombstones longer than permitted retries/backup recovery window, with approved purpose and expiry; backups are private/encrypted with tested restore and documented residual retention. Cloud old-generation removal requires its own approval because current authorization does not permit any cloud writes/deletes. No existing Azure object is changed.

Rollback disables exporter and consumer promotion, preserves DB outbox/facts, keeps published integrity evidence, and replays to a new reviewed destination/version; it never rewrites user progress from a Gold file. Before release test crash before/after DB commit, lease expiry, disk full, partial object, wrong hash/size, duplicate publication, late commit behind a watermark, consumer restart, quarantine, schema evolution, cross-tenant keys, deletion during export, consent withdrawal during lease and restore after erase. All are acceptance plans, not newly executed checks.


---

<!-- Embedded document: 07_ML_INTEGRATION_ARCHITECTURE.md -->

# ML integration and shadow inference — proposed

## Actual model/target inventory

All ten original artifact hashes and all product ML Lab source pins matched in Phase0. No Joblib deserialization, training, inference or full evaluation was executed. Existing protected ML Lab historically executes actual inference from the original Python environment; it is not a product-user feature service. Algorithms: DummyClassifier(strategy=prior), LogisticRegression(C=.5,max_iter1000,random_state2026), RandomForestClassifier(70 trees,max_depth8,min_samples_leaf15,n_jobs1,random_state2026). Two splits × five variants; behavior/hybrid share numeric processing and differ by text inclusion.

Target: `failure=1` for an exercise attempt generated by the synthetic mechanism; prior observables predict that attempt. Future next-exercise scenarios reuse the same pipeline after final history; their outcomes are NOT_GENERATED. They are not validated future real-user predictions. All target domains are three CS activities/five public problems, not arbitrary Math/Physics/ML learners.

## Every artifact and saved metrics

AP is average_precision_score (saved field pr_auc), not trapezoidal PR area. Classification threshold .5 is separate from recommendation thresholds .40/.65. Rows below are exact saved metrics, not newly evaluated outcomes.

| Artifact | Verified SHA-256 | N | AP | ROC-AUC | Precision | Recall | F1 | Brier |
|---|---|---|---|---|---|---|---|---|
| future_time-dummy | 2262cfa0707a8b3a2e775345bcc76c4d05a8d955b56e824b3cb8c35466aff50e | 6750 | 0.553037037037037 | 0.5 | 0.553037037037037 | 1.0 | 0.7122007059047982 | 0.2512252813103203 |
| future_time-lr_behavior | dd9d8a4b1371a84fff8ae100f7555dafb731792d5371bf3fbb7708abaf45c31f | 6750 | 0.7167665757642874 | 0.6846746905494279 | 0.6702441642071371 | 0.669166889900884 | 0.6697050938337802 | 0.22349594925094965 |
| future_time-lr_hybrid | 1c7b1c386418fb5ca64af6bd1a1817b317bcee072759dca677c1d2595ff9478e | 6750 | 0.7167161814905494 | 0.6846502731507793 | 0.6706263498920086 | 0.665416555049558 | 0.6680112948769665 | 0.22356913600207223 |
| future_time-rf_behavior | 25433c44b82bf3296d958f196b9b6d8ec8b3a6fafbae2eb24899f05961aa6270 | 6750 | 0.7167675580248392 | 0.68768273648184 | 0.6523419736243747 | 0.7685507634610234 | 0.70569425654901 | 0.22221729368898985 |
| future_time-rf_hybrid | 7809129d54b2df9a80aa48808f4e286f148eeca84d404816674e75ff57ee60bb | 6750 | 0.7149807060015229 | 0.681812882637285 | 0.6361908783783784 | 0.8071256362175194 | 0.7115361908135553 | 0.2260933563003219 |
| student_grouped-dummy | 4f7af966ecd5397e9d045239bdd998839c01a523a5dd2dc797e88401be7e4fa7 | 6750 | 0.6017777777777777 | 0.5 | 0.6017777777777777 | 1.0 | 0.7513873473917869 | 0.23968079415469887 |
| student_grouped-lr_behavior | d2fa7ea189e76d328588b3584c97856e6da65202419946f725726feed917309b | 6750 | 0.7446534131495278 | 0.6795378020884623 | 0.6737817156665324 | 0.8237321516494338 | 0.741249446167479 | 0.216788926843625 |
| student_grouped-lr_hybrid | 48b24c8eb356e67a3bc59debfc93a74788d1819ee171491d60bb1658e89997f5 | 6750 | 0.7447410985627178 | 0.6794780419861199 | 0.6737817156665324 | 0.8237321516494338 | 0.741249446167479 | 0.21679316528257536 |
| student_grouped-rf_behavior | cc1da49a64cf1f0646bb8118f34f9163f213555c0f14fe2f7fc8fc900baaab33 | 6750 | 0.7439876573327308 | 0.6813965473406249 | 0.6731987331749802 | 0.8372722796651896 | 0.7463243361860873 | 0.2162416493524169 |
| student_grouped-rf_hybrid | c77f695911761c2fcc88c5176509b2fdad004186614488f6b46d8b2bbf3d8526 | 6750 | 0.7372973914295102 | 0.6751078612605801 | 0.6660926138538079 | 0.8569670113244707 | 0.7495693367786391 | 0.21872912985381054 |

Original JSON also supplies log loss, confusion matrices, prevalence, fit/evaluate timing and five-bin descriptive calibration arrays for **each** model. It records two feature ablations, 100-student alternate-seed/base and high-forgetting sensitivity, selected-model coefficients/permutation importance and false-positive/negative examples. Do not call permutation importance RF impurity importance. The grouped hybrid LR was prespecified for an interpretable demonstration, not selected as a universally best model. Dummy grouped F1 exceeds it; behavioral/hybrid LR AP differ negligibly. No fitted probability calibrator, real-learner effectiveness or causal model explanation is established.

## Exact seven-column feature contract

| Order | Field / type / unit | Point-in-time construction | Cold-start / limitation |
|---|---|---|---|
| 0 | prior_attempts: integer / attempts | Count strictly prior concept attempts | 0 if none. Training/demo input range0–14; accepted future scenarios reach15. Do not silently clamp or drop future rows. |
| 1 | prior_accuracy: float [0,1] | Correct / prior concept attempts | Historical experiment default.5 with no history; not a population-calibrated prior. |
| 2 | recent_failure_rate: float [0,1] | Mean failures in last five prior concept attempts | Default.5 if no observations; unknown authority must not become valid labels. |
| 3 | gap_days: finite nonnegative days | (target prediction time − last observed concept outcome)/86400 | Training cold start7; future scenario fixed1.0, not a dynamically observed fact. |
| 4 | difficulty: ordinal numeric {.25,.5,.75} | Assigned target assessment difficulty available before prediction | Future scenario fixed.5; no assumption it equals recommended exercise difficulty. |
| 5 | prior_hints: integer0–5 | Sum observed hints in last five prior concept attempts | Cannot infer from aggregated features or generic clicks. Missing collection stays unknown; fallback instead. |
| 6 | educational_text: frozen string | Verified problem title/description + shared hash-table instructional extract | Five repeated texts, not independently rich matched lesson documents; remaining20 documents provenance-only. |

Preprocessing: numeric0–5 StandardScaler, optional TfidfVectorizer(unigram/bigram,max_features150) on column6, concatenate through ColumnTransformer. Text is still a seventh input column even when behavior/dummy drops it. Fit preprocessing on train only. GroupShuffleSplit is 70/30 by student (6,750 held-out attempts from150 unseen students). Chronological split uses 70% prediction-time quantile; training observed_at < cutoff−3600, test prediction_at ≥ cutoff. Same student can occur in chronological train/test; it tests a different generalization claim. Latent ability/mastery, current outcome/current hint and future observations are excluded. Repeated attempts are not independent texts or independent learners.

Exact original runtime: Python3.13.15, Joblib1.5.2, NumPy2.3.4, SciPy1.16.3, scikit-learn1.7.2, threadpoolctl3.6.0. Product developer contract pins exact versions, artifact/source/text/lock hashes and min/max input ranges. Model registry metadata alone is not a safe deserializer: read bytes once, verify allowlisted root/hash/environment before scientific imports, deserialize those same verified bytes, forbid arbitrary uploads/path selection and treat warning/version mismatch as failure.

**Compatibility conflict:** developer input validation caps prior_attempts at14 (observed training range), but accepted 150 future forecasts use15. The separate academic inference path accepts that scenario. Product shadow design must explicitly distinguish training-domain support from approved extrapolation; no flag flip, unreviewed range relaxation or silent feature coercion. Start with deterministic fallback and a reviewable unsupported-feature reason.

## Proposed registry / serving contract

Registry records model_id/version, artifact SHA/size/storage reference, code/environment/feature_schema hashes, training dataset release/source memberships, label definition, domain/content support, split protocol, baseline/calibration/drift results, signed owner review record, status and rollback pointer. Status transitions quarantine → research-only → shadow → reviewed limited advisory → retired are explicit, audited and reversible. Ten current models remain research-only; ML Lab developer availability is not promotion. A model can be retained for comparison without exposing risk to learners.

Feature snapshot must carry tenant/user/generation, feature_schema_version, target assessment/content/engine revisions, as_of_event_time, available_before_received_at, deterministic tie-break cursor, authorized source_event IDs/digest, missingness and permitted use. Observe both **event time and knowledge/ingestion time**: an offline event that occurred earlier but arrived after prediction may not enter the historical snapshot. Freeze original values; late corrections create a new version, not a rewrite of the earlier prediction.

Read strictly earlier validated concept attempts using (observed_at,event_id) tie-break and received_at cutoff. Only actually observed hint events count; generic interactions and missing values cannot supply zeros. Outcomes must be server-validated-formative or a separately reviewed executor result, never a model's own answer or a client claim promoted by convenience. Retention/deletion/generation applies to every join. Never select stored Gold probabilities as input features or use the held-out label/selection oracle in product serving.

Shadow request proposal: internal `POST /internal/learning-predictions/shadow` from an authenticated application service, no arbitrary feature array from a student. Input is owner/target/cutoff reference; service constructs and validates the features. Output is opaque prediction ID, model/feature/policy versions, support status and permitted-use scope. Learner UI initially sees no risk. Store only minimum justified feature values and evidence membership under RLS; avoid full teaching text or code duplication. Unknown model/insufficient prior history/out-of-domain/missing hint/expired consent returns deterministic fallback with reason, not a fabricated probability.

## Evaluation, labels and monitoring

Begin with rules and Dummy/last-observed descriptive baselines. A separately approved consented real-data study needs adequate label coverage and student-grouped/time cohorts, confidence intervals by learner, class-prevalence-aware AP, ROC, precision/recall/F1, Brier/log loss, calibration by bin/sample size and abstention coverage. Attach labels only via independently observed later assessment events matching target revision; report delayed/unlabelled predictions. Future recommendations have no labels and cannot be used to claim accuracy.

Monitor missingness/ranges by feature, population/content shift, prediction coverage, latency/errors, output/calibration drift once labels mature, baseline deltas and privacy-safe subgroup coverage. Thresholds and minimum cohort sizes are owner decisions, not proven academic constants. Concept-drift/quality failure disables promotion or shadow use; no automatic retraining/promotion. Retraining is an offline, separately approved activity with reproducible release/seed, leakage audit, trusted artifact signing and controlled rollback to rules or a prior approved model.

## Acceptance / rollback

Before any product shadow run: M5.2 approved persistent operation, complete event hints/authority, outbox/deletion lineage, deterministic replay tests, cross-tenant negatives, exact input order/dependency/hash failures and no new network dependency. Reproduce frozen research fixture probabilities within1e-12 without Silver behavior reads in a newly approved fixture; separately evaluate product validity rather than requiring new real-user outputs to equal synthetic references. Policy boundary unit tests remain distinct from actual model inference. Budget batch/concurrency and serialization failures are tested without enabling public model uploads. Rollback disables prediction scheduling/serving, preserves prior evidence/registry audit, and reverts user-facing recommendations to deterministic reviewed rules. No DB/model change occurred here.

## Saved aggregate evaluation details (not rerun)

Confusion matrix order is [[TN, FP], [FN, TP]]. Calibration vectors are saved descriptive bins, not fitted calibration. These aggregate values contain no student records.

### future_time-dummy

```json
{
  "failure_prevalence": 0.553037037037037,
  "log_loss": 0.6959011807126725,
  "confusion_matrix": [
    [
      0,
      3017
    ],
    [
      0,
      3733
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.6165839378896901
    ],
    "fraction_positive": [
      0.553037037037037
    ]
  }
}
```

### future_time-lr_behavior

```json
{
  "failure_prevalence": 0.553037037037037,
  "log_loss": 0.6379692811499768,
  "confusion_matrix": [
    [
      1788,
      1229
    ],
    [
      1235,
      2498
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.194060923744832,
      0.33755841486051924,
      0.501926475525236,
      0.6722357335308887,
      0.8091548297616917
    ],
    "fraction_positive": [
      0.0,
      0.3198867657466384,
      0.5416666666666666,
      0.7270531400966184,
      0.8076923076923077
    ]
  }
}
```

### future_time-lr_hybrid

```json
{
  "failure_prevalence": 0.553037037037037,
  "log_loss": 0.6381292273960674,
  "confusion_matrix": [
    [
      1797,
      1220
    ],
    [
      1249,
      2484
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.1954005250453345,
      0.33690981649119944,
      0.5013940470329886,
      0.6717637483136218,
      0.8090756454208837
    ],
    "fraction_positive": [
      0.0,
      0.31946403385049366,
      0.5414483821263483,
      0.7293889427740058,
      0.7916666666666666
    ]
  }
}
```

### future_time-rf_behavior

```json
{
  "failure_prevalence": 0.553037037037037,
  "log_loss": 0.6350897546219543,
  "confusion_matrix": [
    [
      1488,
      1529
    ],
    [
      864,
      2869
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.19327401490676735,
      0.33248154557039067,
      0.5066757947118774,
      0.6823163703587604,
      0.8140826703358054
    ],
    "fraction_positive": [
      0.0,
      0.27225806451612905,
      0.49210064365125805,
      0.7110187110187111,
      0.8666666666666667
    ]
  }
}
```

### future_time-rf_hybrid

```json
{
  "failure_prevalence": 0.553037037037037,
  "log_loss": 0.6437284684778467,
  "confusion_matrix": [
    [
      1294,
      1723
    ],
    [
      720,
      3013
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.3593830036737218,
      0.5163483143118736,
      0.6597758707049625,
      0.8087328072724417
    ],
    "fraction_positive": [
      0.28402366863905326,
      0.4932364729458918,
      0.7181899641577061,
      0.8947368421052632
    ]
  }
}
```

### student_grouped-dummy

```json
{
  "failure_prevalence": 0.6017777777777777,
  "log_loss": 0.6723664031384563,
  "confusion_matrix": [
    [
      0,
      2688
    ],
    [
      0,
      4062
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.5954920634921133
    ],
    "fraction_positive": [
      0.6017777777777777
    ]
  }
}
```

### student_grouped-lr_behavior

```json
{
  "failure_prevalence": 0.6017777777777777,
  "log_loss": 0.6233917218679719,
  "confusion_matrix": [
    [
      1068,
      1620
    ],
    [
      716,
      3346
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.3333117193464092,
      0.5091020632568073,
      0.6979819409071817,
      0.8412805767640035
    ],
    "fraction_positive": [
      0.2997076023391813,
      0.5186753946861764,
      0.7061736546715087,
      0.8431818181818181
    ]
  }
}
```

### student_grouped-lr_hybrid

```json
{
  "failure_prevalence": 0.6017777777777777,
  "log_loss": 0.6234019412813583,
  "confusion_matrix": [
    [
      1068,
      1620
    ],
    [
      716,
      3346
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.33324446422997356,
      0.509020297259856,
      0.6979836792659475,
      0.8413798578432161
    ],
    "fraction_positive": [
      0.3001464128843338,
      0.5196456086286595,
      0.7050478389970307,
      0.8431818181818181
    ]
  }
}
```

### student_grouped-rf_behavior

```json
{
  "failure_prevalence": 0.6017777777777777,
  "log_loss": 0.6222707304969863,
  "confusion_matrix": [
    [
      1037,
      1651
    ],
    [
      661,
      3401
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.1940421091987792,
      0.3360912248637295,
      0.518974291337071,
      0.6893199047287906,
      0.8249218137487936
    ],
    "fraction_positive": [
      0.0,
      0.3086253369272237,
      0.5325399776868724,
      0.697495183044316,
      0.8208333333333333
    ]
  }
}
```

### student_grouped-rf_hybrid

```json
{
  "failure_prevalence": 0.6017777777777777,
  "log_loss": 0.6278725226578129,
  "confusion_matrix": [
    [
      943,
      1745
    ],
    [
      581,
      3481
    ]
  ],
  "calibration": {
    "mean_predicted": [
      0.35634459672446644,
      0.517759421530312,
      0.6916982372495697,
      0.8134787534898653
    ],
    "fraction_positive": [
      0.2803234501347709,
      0.5094339622641509,
      0.7195121951219512,
      0.8504672897196262
    ]
  }
}
```



---

<!-- Embedded document: 08_ADAPTIVE_LEARNING_DESIGN.md -->

# Adaptive learning — deterministic first

## What exists

Curated course declarations, prerequisite/related/suggested concept edges, local formative progress, five misconception rules, source-linked targeted/transfer reassessment, curated resource ranking, deterministic exercise variants and next related-course links exist in the product. Academic recommendations use frozen failure probabilities, .40/.65 thresholds and a cyclic next CS activity. That cyclic link is an advisory demonstration, not a prerequisite planner. 'Mastery' is an exercise mode name, not certified mastery. Academic prediction and user plan execution remain separate authorities.

## Proposed decision contract

Decision = owner/generation + catalog release + policy version + cutoff + evidence references + candidate activity/plan-item + reason code + authority + limitation + expiry. A prediction reference is optional. The policy never creates courses, modifies source, activates an executor, grants access, certifies ability or changes a grade. Candidate IDs must resolve to available curated content and a reviewed language/level; never emit an arbitrary URL, generated curriculum or executable action.

Inputs: current revision-scoped progress, acknowledged comparable assessment facts, explicit goal/accepted plan, catalog prerequisite graph, reviewed misconception/teaching rules and, only later, an approved calibrated supported ML prediction. Resolve by authority and evidence availability; do not merge anonymous history automatically or infer uncollected hints.

Deterministic precedence:

1. Withdrawn consent/deleted generation/unsupported content → no personalized decision; offer public catalog with an explanation.
2. Incomplete current lesson → resume its last acknowledged stage/checkpoint. Unknown/corrupt cache → preserve and require reviewed recovery, not pretend completion.
3. Repeated observed errors in a supported comparable concept → reviewed targeted practice, then an optional transfer item. Sparse evidence → explain 'insufficient evidence' and let the user choose; do not invent a weakness.
4. Required prerequisite lacks evidence → offer prerequisite content as optional preparation unless a course explicitly declares a reviewed hard dependency. Related-to/suggested-next never become hard gates.
5. Completed formative steps → offer an available related/review activity consistent with explicit goals; explain that completion is participation evidence.
6. Only after real-data validation, an approved shadow prediction may contribute a limited review-priority signal. Preserve a deterministic fallback, abstain for cold start/OOD and keep classification threshold separate from policy thresholds. Do not transplant the academic .40/.65 without calibration/decision-cost review.

Reason codes: RESUME_ACKNOWLEDGED_LESSON, PRACTICE_REPEATED_OBSERVED_ERROR, REVIEW_POSSIBLE_MISCONCEPTION, OPTIONAL_PREREQUISITE_PREPARATION, FOLLOW_EXPLICIT_GOAL, RELATED_CURATED_ACTIVITY, INSUFFICIENT_EVIDENCE, UNSUPPORTED_MODEL_DOMAIN, MISSING_FEATURE_EVIDENCE, CONSENT_NOT_GRANTED, POLICY_FALLBACK. Each maps to a concise localized explanation and concrete evidence references, not raw private history in admin views.

## User control and measurable feedback

Offer Accept, Dismiss, Choose another, Resume later and Edit structured goal; each is an explicit user action. Recommendation presentation is a unique event per decision, not every render. Accepted plans create a new owner plan version; overrides retain minimal audit provenance rather than rewriting past decisions. Do not apply recommendations as automatic simulation parameter changes; existing preview/stale-context/human confirmation boundaries remain.

Feedback facts link decision/policy/content version: presented, accepted, dismissed with bounded reason, plan item started/completed. No private free-text explanation by default. Outcome = later independently observed comparable assessment, not 'accepted recommendation'. Report acceptance and participation descriptively. Any experiment claiming improved learning needs separately approved study design, consent, equivalence, confounding controls and enough samples; no academic synthetic result supplies this evidence.

## Verification and rollback

Fixtures cover no history, wrong/missing hints, unavailable language/content, contradictory prerequisites, retired releases, duplicate feedback, cross-user plan references, late ACKs, deleted generation, tie-breaking, no valid candidate, and policy boundaries .40/.65 in an explicitly labelled research comparison only. Verify exact deterministic outputs/reason codes and no invisible state mutations. Default UI handles no recommendation as normal. Roll back by disabling personalized decision creation, continuing public curated navigation and preserving acknowledged progress; no learner records or historical research results are deleted.


---

<!-- Embedded document: 09_SIMULATION_AND_VALIDATION_PLAN.md -->

# Isolated simulation and verification plan — not executed

## Simulator design and purpose

Adapt the academic fixed-seed generator to the **product's accepted event contracts**, not to direct SQL inserts or fake trusted grades. All synthetic owners belong to a separately approved isolated test tenant/database/root, with a durable namespace/prefix and immutable seed/run ID. No existing real account, anonymous local cache, invitation or academic DB may be selected. Do not reuse academic role names, startup scripts or original reconstruction.py/recover_research.py. Generate in memory/file fixtures before any database authorization; database/load execution needs a separate exact-target test gate.

Configuration: seed and generator version; number of learners; finite course/lesson release selection; sessions/person; events/session; assessment attempts and supported engine revision; hidden simulator ability/forgetting/effort/hint propensity; client clock skew; visibility/activity intervals; offline periods; reconnect cadence; duplicate/digest-conflict frequency; out-of-order times; concurrent sessions/devices; provider/service/disk/DB failure schedule. Latent 'mastery' is a simulator control only, never a product ground-truth mastery label or an input feature. Preserve expected causal graph and independently calculated output oracle.

Use product numerical/reference validators for supported assessment cases. Browser results remain browser-practice authority. Unavailable official Judge produces unavailable events/capabilities, never synthetic ACCEPTED represented as execution. Generator records include is_synthetic/run namespace at test boundaries; that flag never permits ordinary runtime callers to inject fake identity.

## Representative workload matrix

Planning convention: 15 sessions/user, 10 behavioral events/session and three attempts/session. Attempts are evidence objects/links **within** the events as the chosen v3 contract specifies; do not accidentally count them as independent extra learning events without changing the denominator. Four current authenticated activities first; other curated activities require the separately accepted contract extension. Course count is configurable up to actually available activity/release bindings, not all50 declared courses.

| Synthetic users | Sessions | Behavioral events | Attempt observations | Suggested concurrency sweep |
|---:|---:|---:|---:|---|
| 10 | 150 | 1,500 | 450 | 1 / 2 clients |
| 100 | 1,500 | 15,000 | 4,500 | 1 / 5 / 10 clients |
| 1,000 | 15,000 | 150,000 | 45,000 | 1 / 10 / 25 clients |
| 10,000 | 150,000 | 1,500,000 | 450,000 | 1 / 25 / 50 clients |

These are **unexecuted workload definitions**, not verified capacity. Preserve per-owner60/min and account/session/queue/event limits unless a separately reviewed governance change permits a larger test. Rate-limit rejection is an expected result, not a reason to disable a security boundary. 10k learners does not imply10k simultaneous connections. Repeated sweeps use new disposable identities/run namespaces and must not collide with immutable old fixtures.

## Required acceptance suites

| Suite | Inputs / fault / oracle | Required result |
|---|---|---|
| Relational/version integrity | Every FK, composite problem/suite/revision, nullability, CHECK and catalog release; deliberate wrong parent/version | Valid fixture accepted; invalid cases rejected with expected stable SQLSTATE/API code; no partial progress |
| RLS/account isolation | Two users × two tenants, forged owner fields/context, privileged-role denial, expired/revoked invite, pool reuse | No cross-owner read/write/export, missing context denies, runtime never SUPERUSER/BYPASSRLS |
| Ingest identity/order | Identical replay, conflicting IDs/digest, mixed batch, concurrent device revisions, clock skew | One fact/outbox effect;409 conflict atomic; ACK sequence stable; unknown producer authority denied |
| Client recovery | Offline reconnect, storage failure, logout/switch mid-request, browser refresh, stale generations | Pending owner data preserved but not sent as another user; no false saved state; erased facts not resurrected |
| ETL reconciliation | Crash before/after commit/publication/ACK, late commit behind watermark, lease expiry, disk full | Eligible committed facts partition into published/pending/quarantine exactly; no double-counted Gold |
| Feature correctness | Empty/short history, hints absent vs zero, same timestamp tie, future label, late offline event | Deterministic seven-field contract or explicit unsupported state; no post-cutoff/received-after leakage |
| Trusted ML loading | Model/source/text/environment hash mismatch, arbitrary path, version warning, nonfinite/range input | Fail closed before deserialization; no placeholder probabilities or retraining |
| Frozen inference regression | Newly approved isolated replay fixture, verified text/models, DB-only prior behavior | Match150 academic references within1e-12 and decisions exactly; explicitly not real-user predictive validation |
| Policy | Below/equal/above.40/.65, 0/1, NaN/Inf/out-of-range, insufficient content/prerequisites | Research boundaries correct; product policy has explicit unknown/fallback and user control |
| Metric correctness | Hand-calculated tiny cohort, repeated attempts, visibility overlap, incomplete/censored cohort, no denominator | Exact count/rate/window/authority; null unsupported; completion never mastery |
| Admin/privacy | k suppression, complementary suppression, differencing queries, missing admin grant, raw prompt/code injection | No small identifiable cohort or raw text exposure; unauthorized admin request denied |
| Restart/restore | Stop worker/app; approved isolated DB restart; backup restore to new exact target | Committed facts/ACKs/leases recover; restore catalog/RLS/projections/erasure state checked |
| Deletion | Erase during lease/export/inference, retry old generation, restore old backup | Access immediately fenced; downstream status tracked; no regeneration from stale batches |
| Query/resource | EXPLAIN, actual latency under load, pool saturation, RSS/CPU/disk, write amplification | Compare against measured baseline and owner-approved SLO; report p50/p95/p99/errors/resources, not just means |

Separate code/unit tests, fake-client tests, real disposable PostgreSQL tests, browser mocks, real provider and persistent activation results. The current v2 audit-hook unit module must run in its documented standalone process; do not import it into a suite that launches processes/network. Do not run outdated M5.2 temporary-target fixtures and weaken exact-target guards to make them pass. Reconcile fixture authorization in a separately scoped test proposal.

## Measurement protocol and release decision

Record exact code/contract/seed/hardware/runtime, dataset/run manifests, admitted workload, concurrency, warmup vs cold runs, sample count, latency distributions, actual query plans, throughput = committed accepted distinct events/sec, errors/rejections by reason, queue and erasure lag, RSS/CPU/disk/backup sizes and restart recovery time. Account for rate limits and incomplete runs. Never claim cold-cache behavior if caches were not cleared, end-to-end UI improvement from SQL microseconds, or 10k-user support from small academic S2.

Define proposed acceptance SLOs at a separately approved benchmark baseline; initially all integrity/isolation/reconciliation failures are hard stops. Latency/memory thresholds cannot be honestly certified from existing academic measurements. ML educational effectiveness is a different human study with consent, validated outcomes and causal controls; synthetic engineering tests only establish software consistency under simulated conditions.

Phase0 actually executed only static source/manifest/hash/shape checks listed in VERIFICATION_LOG.json. No workloads, new tests, SQL, restart, restore, training or cloud analytics were run.


---

<!-- Embedded document: 10_CLOUD_INTEGRATION_PLAN.md -->

# Local-first versus optional Azure integration

## Actual academic cloud findings

The Part II final evidence records Entra-authenticated 69-file publication and full hash readback with SQL registry retrieval. Part III published44 objects/82,362,183 bytes. Initial East US/East US2 provisioning and earlier network configuration blocked Synapse attempts; accepted Central US Cloud V2 subsequently provisioned successfully and executed five real analytical SELECTs. Results reconcile exactly on integers/categories and within1e-12 for floats (max1.1102230246251565e-16), with95MB observed cumulative processing. This is no longer an unresolved academic Section3.5 blocker.

The actual account invoice and server-side query IDs are not in captured evidence. JDBC connection IDs are not SQL execution IDs. UTF-8 VARCHAR/collation warnings remain a limitation beyond the tested ASCII identifiers. Old source manifests retain historical NOT_UPLOADED/blocked state while later receipts record success; do not rewrite them. No current subscription quota, service availability, live firewall/RBAC, active billing, new region or price was queried in Phase0. Academic cloud success is not a current product deployment or a blanket authorization to use its resources.

## Proposed staged architecture

| Capability | Local-first baseline | Optional Azure counterpart | Gate / avoid |
|---|---|---|---|
| Operational DB | Existing approved M5.2 dedicated PostgreSQL17/socket target after separate authorization | Managed PostgreSQL with reviewed version/extensions/TLS/private access, backup and least-privilege roles | Current local_gate intentionally rejects remote DSNs; build a separately reviewed cloud composition, never disable its checks or disguise cloud as loopback |
| Asset store | Private filesystem, conditional publication and SHA registry | Separate product Blob/ADLS namespace, Entra/managed identity, bounded verified streaming | No account keys/SAS in app, no academic prefix reuse, new RBAC/write/delete/cost approval |
| Batch ETL | One bounded local worker + outbox and deterministic manifests | A simple scheduled bounded job/container after demonstrated operation need | No default Spark/Airflow/Kafka/Kubernetes; do not add idle compute for an academic rubric |
| Analytics | Owner-scoped PostgreSQL projections and local Gold batches | Optional on-demand query engine over approved typed assets when scans/load justify it | Synapse is not mandatory. Cold starts, minimum scan rounding and Unicode semantics need independent evaluation |
| Model registry/inference | Trusted pinned model worker, research-only or later explicit shadow | Restricted artifact storage and bounded private inference job/service | No public arbitrary Joblib uploads, auto-training or automatic promotion |
| Scheduled training | Manual reviewed offline job first | Later approval-gated compute schedule with dataset policy and budget | No real-data training rights inferred from progress sync consent |
| Secrets and identity | Existing private runtime material, no logs/history/commits | Reviewed secret manager / managed identities and token rotation | Cloud identity is separate from the Google BFF's learner identity; do not grant subscription-wide permissions |
| Monitoring | Sanitized service counters, lag/error/backup/erasure checks | Restricted operational logs/alerts with reviewed retention/egress | No raw prompt, source, user history or JWT logging |
| Backup/recovery | Approved encrypted backups, isolated restore + deletion replay | Managed backup + retained private lake manifests and recovery rehearsal | Document RPO/RTO and delete residual windows; do not assume provider backup means application recovery passed |

No new resource, provider registration, network rule or permission is required for Phase0. A future Azure target may use a new dedicated product prefix/account/container as separately approved; it must not modify the academic release or inherit academic contributor access automatically.

## Cost model and scaling triggers

No current Azure rate quote or monthly dollar estimate is asserted. Use then-current official pricing and the exact owner subscription/region/availability at the future approval gate. Historical95MB and approximatelyUSD0.000537 academic retail meter estimate are not a product forecast or invoice.

Monthly estimate formula: DB compute-hours + provisioned/storage/IO/backup + object GB-month by tier/redundancy + read/write/list operations + batch CPU/RAM duration + analytics billed scan bytes including rounding/auto-statistics + model serving/training hours + outbound/inter-region transfer + logs/retention/alerts + secret operations + private endpoints/DNS/NAT/IPv4 where applicable + taxes/support. AI token/search costs remain a separately governed budget. Explicitly list resources with nonzero idle minimum charges. Dollar budget alarms are notifications, not enforced hard billing caps; define execution cutoffs in application jobs as well.

Trigger a cloud proposal only when measured requirements justify it: multiple real devices needing reliable uptime; local backup/restore operations no longer meet approved recovery targets; DB/ETL lag breaches measured SLO at a supported load; typed analytical scans materially burden foreground traffic; or operational staffing/availability needs exceed a local host. Trigger Parquet/query-engine work using measured scan volume/cost and predicate pruning, not a predetermined learner count. Do not promise10k concurrent users from the planned10k synthetic workload.

## Exact future approval package

Owner review must include named resources/regions, existing-resource inventory without secrets, quota and actual subscription feasibility, exact service identities/scopes, private network/access paths, data purposes/retention/deletion, target storage prefix, schema/model versions, dependency/license review, maximum concurrency/runtime/processed bytes, cost estimate plus stop conditions, backup/restore rehearsal and rollback. Distinguish public regional support from subscription-specific provisioning. Approvals separately cover resource creation, DB migrations, auth/invitations, data egress, optional cloud writes/deletes, paid AI/search, training and deployment. A read-only academic cloud receipt authorizes none of those future operations.

Rollback first disables workers/exports/inference and returns to local/public deterministic behavior while preserving the operational authority. No automatic resource deletion or overwritten academic objects. Credential revocation, resource cleanup and any data-destructive rollback require their own reviewed action.


---

<!-- Embedded document: 11_IMPLEMENTATION_ROADMAP.md -->

# Incremental implementation roadmap

All items below are proposals. Phase0 stops after documentation. No milestone or source-change approval is implied by this roadmap. Existing data/identity/event owners are extended, not replaced.

## Dependency order and parallelism

```mermaid
flowchart LR
  REVIEW[Owner architecture review] --> FIX[M5.2 test-contract reconciliation]
  FIX --> GATE[Separate Gate DB v2 + identity approvals]
  REVIEW --> CONTRACT[M5.3 offline catalog / assessment design]
  GATE --> DATA[M5.3 approved additive operational model]
  CONTRACT --> DATA
  DATA --> EVENTS[M5.4 validated events]
  EVENTS --> DASH[M5.5 scoped analytics]
  EVENTS --> LAKE[M6.0 local outbox / ETL]
  LAKE --> SHADOW[M6.1 registry / shadow]
  DASH --> RULES[M6.2 deterministic plans]
  SHADOW -. later validated optional signal .-> RULES
  LAKE --> REL[M6.3 fault/load/restore acceptance]
  RULES --> REL
  REL --> CLOUD[M6.4 separately approved optional Azure]
```

Can safely be proposed before persistent M5.2 activation: source-only compatibility fixes under a new code authorization, pure event/metric schemas, catalog consistency tests using existing dependencies, deterministic feature/policy fixtures, provider-neutral ports and failure-plan design. These do not authorize actual collection, schema application or service activation. Real PG integration tests themselves need an approved isolated profile/target; the old disposable fixtures must not silently bypass v2.

Requires persistent database authorization: cluster creation/lifecycle, role/grant/identity receipt,001–003 or later migrations, actual owner synchronization/backfill, operational outbox/projections, model prediction logging and recovery. Real Google/invitations, analytics/research purpose activation, cloud writes and deployment stay separate gates. No anonymous history or academic fixtures are ever bulk-imported by default.
## M5.2 — Account and persistence acceptance (separately governed)

**Scope:** Reconcile v2 exact-target guards and stale test assumptions; prepare and, only after explicit Gate DB approval, validate dedicated persistent003 runtime. Real Google/invitations are separate later gates.

**Dependencies:** Owner architecture decision; exact v2 source/grant review; approved isolated test profile and backup/restore procedures before DB integration.

**Existing code to reuse:** backend/app/learning_sync/{local_gate,account_config,runtime,postgres,bff,oidc,invite_admin}.py; docs/M52_*; existing account/sync frontend.

**Proposed files/modules (not created):** First proposed code slice: backend/tests/test_m52_activation_contracts.py and docs/test-fixture-target review; existing test_m52_account.py/test_m52_activation_grants.py only under approved scope. Later activation evidence remains separate from Phase0 docs.

**Database changes (not executed):** No new production schema beyond existing001→002→003; do not initialize or migrate until exact target and operations approved.

**API changes:** Existing /api/auth/* and /api/v1/learning/*; no mock login endpoints or credential bypass.

**Frontend changes:** Preserve account unavailable/offline/denied status and four model checkpoint owners; no false sign-in or ACK.

**Security requirements:** Keep runtime/inviter/migrator/bootstrap separation, no privileged runtime, no5432/5433/academic contact; no real OAuth before its gate.

**Test plan:** Standalone local_gate units; then separately approved synthetic IdP / disposable PG profile, current003 grants/RLS, restart/export/delete and four-activity browser flow.

**Acceptance criteria:** Written approval then actual exact-target identity/ACL/003/four-activity persistence evidence; real Google status explicitly separate. No fixture mismatch solved by weakening guards.

**Rollback strategy:** Disable account runtime, preserve local progress/queues; stop affected operation on partial state; use reviewed forward recovery/backup, no drop/reset.

**Owner approval gates:** Source/test work approval; exact disposable DB/process plan; Gate DB v2; independent real Google/account/invitation approval.

**Explicit non-goals:** No academic data import, cross-lab expansion, real user sessions by simulation, paid AI/Judge/cloud or new analytics collection.

## M5.3 — Canonical content, assessment and model ownership contracts

**Scope:** Versioned curriculum/assessment projections and explicit existing identity/progress mapping. Start with four current anchors; metadata coverage47 does not mean47 server scoring oracles.

**Dependencies:** M5.2 source/test reconciliation; persistent migration gate only for actual DB work. Offline design/fixtures may proceed first.

**Existing code to reuse:** shared/pro-curriculum.json, learning-context-policy.json, learning-sync-v2.json; curriculum/catalog.ts; learning_sync account contracts/repositories.

**Proposed files/modules (not created):** Proposed shared/content-release.schema.json; backend/app/learning_sync/catalog_repository.py; backend/tests/test_content_release_contracts.py; frontend/src/curriculum/releaseCompatibility.ts; reviewed edits runtime.py/export contracts.

**Database changes (not executed):** Propose additive catalog/assessment revisions and typed relations; preserve content_revisions keys. Explicit migration head/grant/lock/export compatibility plan before any candidate004.

**API changes:** Versioned catalog metadata/read compatibility; retain v1/v2 sync and exports. Future new revision support is explicit.

**Frontend changes:** Existing course IDs/URLs/stages; show unsupported sync separately from local availability.

**Security requirements:** Global public metadata separated from tenant-owned evidence; publication role cannot change user progress.

**Test plan:** All existing placements/aliases, no duplicate/dangling keys, prerequisite cycle validator, semantic scoring revisions, backward reader/export fixtures.

**Acceptance criteria:** 47 local activities remain local-compatible; every operationally supported activity has matching immutable server oracle and content/assessment revision; old exports replay unambiguously.

**Rollback strategy:** Deactivate new release projection/reader; keep old revision readers and underlying facts; no key renames or destructive downgrade.

**Owner approval gates:** New code scope; dependency changes if needed; exact schema/grants/revised head and catalog acceptance; no activation bundled.

**Explicit non-goals:** No wholesale academic schema copy, automatic enrollment, live content generation, broad tenant identity redesign or forced completion→mastery.

## M5.4 — Unified validated learning evidence

**Scope:** Discriminated v3 event vocabulary and origin adapters, raw hint exposure, typed assessment/execution authority, idempotency and deletion-aware export.

**Dependencies:** Published compatible catalog/assessment metadata and approved M5.2 runtime for durable execution; purpose/consent policy reviewed.

**Existing code to reuse:** learning.learning_events/assessment_attempts; owner locks/digests/revisions; sync/queue.ts and useLearning; validators and science engines.

**Proposed files/modules (not created):** Proposed shared/learning-events-v3.json; backend/app/learning_sync/event_contracts.py; event_repository.py adapter; frontend/src/sync/eventAdapters.ts; focused ingest/replay tests. Existing log remains authority.

**Database changes (not executed):** Add explicit event/authority/revision relations and constraints; extend current projection/export/erase lists; no parallel raw event DB.

**API changes:** Versioned batch union or narrowly versioned additional route; stable error/ACK semantics and no client-selected tenant/authority.

**Frontend changes:** Bounded instrumentation for lesson/attempt/hint/model changes; pending vs ACK shown; no automatic anonymous upload.

**Security requirements:** Data minimization, separate collection purposes, no raw prompt/source/hidden case, current owner/generation fences and caps preserved.

**Test plan:** Duplicate/conflict/order/clock/offline/concurrency, wrong owner/revision, partial batch rollback, missing-hint handling and correct vs incorrect attempts.

**Acceptance criteria:** Every accepted semantic fact has one source identity/revision/authority, deterministic replay and safe retry; no incomplete hint telemetry treated as zero.

**Rollback strategy:** Disable new adapters/version admission; retain old v1/v2 readers and accepted v3 facts for authorized forward replay.

**Owner approval gates:** Event semantics/privacy/retention; code; additive migration; explicitly approved data collection.

**Explicit non-goals:** No analytics transport by stealth, official Judge activation, auto-scoring arbitrary disciplines or dumping full model state every frame.

## M5.5 — Owner-scoped learning analytics and admin aggregates

**Scope:** Extend actual My Learning dashboard with well-defined history/progress/assessment evidence; independently authorized aggregate admin metrics. Use null/insufficient states honestly.

**Dependencies:** Versioned validated event sources; separate optional analytics consent and admin-role/privacy approval; M5.2 for persistent reads.

**Existing code to reuse:** account/Dashboard.tsx; AccountLearningService.dashboard; analytics/measurement.ts/session.ts; existing curated diagnosis.

**Proposed files/modules (not created):** Proposed backend/app/learning_analytics/{metrics,repository,api}.py; frontend/src/account/LearningAnalytics.tsx; separate admin route/module; SQL/TS fixture reconciliation tests.

**Database changes (not executed):** Rebuildable scoped projections/metric versions/refresh cursors; index only proven owner/window reads; preserve event authority.

**API changes:** Authenticated student metrics endpoint and separate restricted aggregate endpoint; no arbitrary filters/raw SQL.

**Frontend changes:** Sample sizes/window/release/authority/freshness, study-time unknown when uncollected; accessible empty states and current resume behavior.

**Security requirements:** No normal learner can read admin aggregates; k suppression/complementary suppression/bounded dimensions; no raw student timelines in owner analytics.

**Test plan:** Independent tiny-cohort expected metrics, first attempts vs retries, no denominator, delayed/censored retention, owner isolation and differencing suppression.

**Acceptance criteria:** Every exposed metric reconciles to authoritative fixtures and states its denominator; absent instrumentation stays unavailable; completion never mastery.

**Rollback strategy:** Disable new panels/aggregate reads and return to existing dashboard; preserve raw events and projection schema for forward repair.

**Owner approval gates:** Metric definitions/admin audience/consent/retention; code/schema/ACL; no production collection until approved.

**Explicit non-goals:** No fabricated retention/search demand, surveillance time tracking, mastery certification or causal intervention claims.

## M6.0 — Incremental local Data Lake and ETL

**Scope:** Transactional event/delete outbox, bounded local worker, manifest/asset registry and Bronze/Silver/Gold reconciliation.

**Dependencies:** Approved durable event model and deletion/consent semantics; local storage/service principal review; Parquet optional later.

**Existing code to reuse:** Existing DB owner transaction; academic AssetStore integrity concepts, metadata→verified bytes and JSONL/csv/hashlib patterns.

**Proposed files/modules (not created):** Proposed backend/app/data_pipeline/{outbox,exporter,manifests,storage,transforms}.py; scripts/data_pipeline/run_local_batch.py; new failure/replay/erase tests.

**Database changes (not executed):** Outbox/run/asset/release/membership/checkpoint metadata with unique effects and restricted worker authorization; no competing users or mutable progress.

**API changes:** Internal health/last-batch/erase-status only; no public arbitrary filesystem/cloud asset retrieval.

**Frontend changes:** Show acknowledged data freshness and export/erasure status; do not block ordinary lesson rendering.

**Security requirements:** Private local roots, bounded no-follow/hash reads, source membership, purpose/owner deletion ledger; no global RLS bypass.

**Test plan:** Commit-order watermark race, duplicate publication, lease/crash/disk/hash failures, restore/delete during export and exact reconciliation.

**Acceptance criteria:** At-least-once delivery yields exactly-once effects; all eligible facts accounted; no old-generation resurrection; immutable publication state explicit.

**Rollback strategy:** Stop exporter/promotions, keep committed facts/outbox; replay to new versioned output; no destructive cleanup without approval.

**Owner approval gates:** Code/schema/worker target and storage rights; persistent path approval; library approval for Parquet; cloud not included.

**Explicit non-goals:** No Kafka/Spark/Airflow/Kubernetes, cloud writes, academic release overwrite or raw prompt/code lake.

## M6.1 — Research-aware registry and shadow inference

**Scope:** Registry plus point-in-time feature snapshots and shadow-only predictions; keep frozen synthetic models as research comparisons until validated.

**Dependencies:** Validated hints/attempt authority, available-time history, asset/model trust and full deletion lineage; separate research purpose approval.

**Existing code to reuse:** Existing local ML Lab trusted-byte/version worker; NUMERIC/text contract and frozen evaluation/restore tests; no artifact mutation.

**Proposed files/modules (not created):** Proposed backend/app/learning_intelligence/{registry,features,shadow,monitoring}.py; feature and model contract schemas; readonly model review panel; synthetic replay tests.

**Database changes (not executed):** Model/version/evaluation, feature snapshot, prediction/label and membership metadata; user keys and minimum justified retained values.

**API changes:** Service-internal shadow request by target/cutoff, never arbitrary client feature trust; no user-facing risk by default.

**Frontend changes:** Developer/admin aggregate coverage/quality only; student deterministic fallback preserved.

**Security requirements:** Hash/environment/schema checks before load; reject arbitrary pickle; no real-data evaluation or training without consent/approval.

**Test plan:** Point-in-time/late-arrival/hint unknown vs zero, range15 mismatch, no target leakage, ten-model integrity, abstention, drift/baseline and rollback.

**Acceptance criteria:** Reproducible authorized fixture outputs; no invalid-domain probability; honest baseline/calibration/coverage; all real-user use remains unpromoted until independent validation.

**Rollback strategy:** Disable scheduling/serving or return to prior reviewed registry/rules; keep provenance, do not retrain automatically.

**Owner approval gates:** Real-data processing/retention; approved artifact/runtime; code/schema; any training/paid compute separately approved.

**Explicit non-goals:** No universal learner scoring, model promotion from synthetic AUC, new LLM coupling or default authoritative risk display.

## M6.2 — Deterministic adaptive plans and feedback

**Scope:** User-controlled structured goals, versioned advisory plans, reason codes and feedback using curated content; prediction optional only after approval.

**Dependencies:** Reliable scoped progress/assessment/catalog prerequisites; ML not mandatory; explicit plan privacy and feedback purpose.

**Existing code to reuse:** relatedPro/typed conceptEdges, local misconception/reassessment/resource rankers and preview/stale-action confirmation.

**Proposed files/modules (not created):** Proposed backend/app/learning_intelligence/{policy,plans,feedback}.py; frontend/src/learning/plans/; reason-code policy fixture tests.

**Database changes (not executed):** Owner goals/plan versions/items/recommendation decision/feedback relations, explicit source refs and deletion paths.

**API changes:** Advice/read/accept/dismiss/edit plan routes with idempotency/revision checking and current authorization.

**Frontend changes:** Explain why and limits; Accept/Dismiss/Choose another/Resume later; never automatically changes simulator or grade.

**Security requirements:** No mastery authority, arbitrary URL/executable plan or autonomous course/code deployment.

**Test plan:** Cold start, sparse/conflicting facts, unavailable content, typed prerequisites, exact rule decisions and cross-owner plan FK negatives.

**Acceptance criteria:** Every recommendation is feasible, versioned, explained and optional; deterministic fallback works without any model.

**Rollback strategy:** Disable personalization, preserve public catalog/resume and acknowledged evidence; retain minimal plan audit.

**Owner approval gates:** Policy/goal schema/consent; code/data changes; separate approval for any real-user intervention study.

**Explicit non-goals:** No new autonomous course generation, certified mastery or academic cyclic ordering as a hard prerequisite.

## M6.3 — Fault simulation, performance and recovery

**Scope:** Configurable isolated10/100/1,000/10,000-user workloads plus failure/restore/deletion validation.

**Dependencies:** Accepted deterministic contracts and exact approved disposable targets; owner SLO/cost/resource limits.

**Existing code to reuse:** Academic simulator mechanism, benchmark plan capture and guard/backup/restore invariants; product test infrastructure.

**Proposed files/modules (not created):** Proposed scripts/learning_simulator/{generate,run,oracle}.py; backend/tests/data_pipeline/ and security/performance fixtures; benchmark report schemas.

**Database changes (not executed):** Only separately approved disposable fixtures; do not place stress users in live tenant or academic DB.

**API changes:** Drive normal admission APIs; never add public test identity switches or bypass resource limits.

**Frontend changes:** Isolated fresh browser contexts; product profile/anonymous history untouched.

**Security requirements:** Explicit synthetic namespace/tenant and cleanup authorization, bounded concurrency/duration/disk and no hidden-case export.

**Test plan:** 09 full suites and independent metric/features oracles; report actual latency/throughput/RSS/rejections/cold-warm methodology.

**Acceptance criteria:** Correctness/security/reconciliation first; capacities and SLO only claimed at actually measured admitted workloads.

**Rollback strategy:** Stop load workers, preserve evidence; delete only named disposable data under separate cleanup authorization.

**Owner approval gates:** Each DB/process/load/resource scope; performance thresholds and runtime stop conditions; no implicit persistent or paid load.

**Explicit non-goals:** No inference of learning effectiveness,10k simultaneous support, or security-gate relaxation to meet throughput.

## M6.4 — Optional cloud migration

**Scope:** Only after local reliability, evaluate measured need for managed PostgreSQL, separate product object storage and bounded scheduled jobs; analytics engine optional.

**Dependencies:** M5.2–M6.3 accepted local contracts/security/deletion/recovery and named cloud cost/availability/permission plan.

**Existing code to reuse:** Provider-neutral storage contract and manifest verification; actual academic cloud lessons, not credentials/permissions.

**Proposed files/modules (not created):** Proposed backend/app/runtime/cloud_profile.py; separately gated storage provider; deploy/product-cloud/ reviewed templates; cloud conformance tests.

**Database changes (not executed):** Reviewed managed-PG migration path with explicit compatibility and backup/restore; current local_gate remains strict, not repurposed as remote bypass.

**API changes:** Stable product contracts and internal worker auth; no direct browser SQL/object credentials.

**Frontend changes:** Accurate environment/readiness/freshness errors, same catalog/learning semantics; no fake cloud status.

**Security requirements:** Least-privilege workload identities, restricted network/TLS/secret rotation, product namespace, no subscription-wide grants.

**Test plan:** Subscription-specific feasibility, Unicode/typed data, complete byte/SQL reconciliation, role isolation, erase/restore and actual cost telemetry.

**Acceptance criteria:** Owner-approved exact resources then actual cloud receipts + tested rollback, budgets and data lifecycle; no assumed regional/quota success.

**Rollback strategy:** Disable traffic/exports, restore reviewed local path/backup with erasure replay; resource deletes and credential changes individually approved.

**Owner approval gates:** Resource/network/RBAC/billing/schema/data-egress/production auth/deploy all explicit, not one blanket milestone flag.

**Explicit non-goals:** No mandatory Synapse, Spark or always-on ML; no academic object/resource deletion, paid API or public exposure by default.

## Migration sequencing rule

No actual migration004+ is authored or reserved here. Before any new persistent migration, reconcile runtime head checks, exact content registry readiness, column allowlists/positional writers, view/export versioning, erasure coverage and v2 grant/receipt hashes. Use an approved exact target, reversible feature admission, validated backup/isolated restore, transaction/lock budgets and positive/negative acceptance. Schema additions do not justify automatic downgrade/drop or turning off RLS. Stage catalog → event authority → metrics → outbox/assets → model/policy data in independently testable releases.


---

<!-- Embedded document: 12_SECURITY_PRIVACY_AND_GATES.md -->

# Security, privacy and owner gates

## This phase's hard boundary

Phase0 allows source inspection and planning documents only inside docs/data-intelligence-integration. It does not authorize any service start/stop, PostgreSQL connection (including5432/5433/55432/55433), initdb, migration, SQL write, credential file read, real Google request, invitation/session creation, anonymous-history import, official Judge execution, paid API/search, cloud operation, dependency installation, Git operation or deployment. No such action was performed. Original academic files/models/manifests and existing owner work remain untouched.

M5.2 Gate DB v2 remains the governing proposal, not an approved execution. Its exact proposed target is PostgreSQL major17, data `/Users/mingyi/.local/share/vibelearning-ai/postgres17`, private socket `/Users/mingyi/.local/run/vibelearning-ai`, port identifier55432 with **no TCP**, database vibelearning_beta, owner vl_migrator, runtime vl_beta_app, inviter vl_beta_inviter and dedicated bootstrap vl_bootstrap. Runtime roles are NOSUPERUSER/NOBYPASSRLS/NOCREATEDB/NOCREATEROLE/NOREPLICATION, no extra memberships. Existing5432/5433 and academic databases are not fallback targets.

Source-only local_gate review preserves: reject all inherited PG variables and ambiguous DSNs; exact explicit connection profile; no credential material in DSN/log/history; secure owner/mode/no-follow path checks; separate runtime/operator profiles; owner-verified identity receipt; actual socket/PID/start-time/SQL identity before permitted operations; stop for partial/unknown/preexisting state. Do not create a 'verified=true' escape hatch. Filesystem presence does not prove empty catalog or roles. This phase does not inspect current secret or cluster paths to claim activation readiness.

## Approval gates and exact boundaries

| Gate | What can be prepared now | What needs explicit later approval |
|---|---|---|
| Architecture | These documents, static schemas, feature/metric/event definitions, source hashes | Coding any proposed milestone; no implied execution permission from roadmap |
| M5.2 test reconciliation | Identify stale disposable fixtures and v2 mismatch | Source/test implementation scope; a separate exact disposable DB/service/credential plan before process/SQL integration tests |
| Gate DB | Exact-target plan, current code/grants review and stop conditions | Binary probes/preflight, private directories/credentials, cluster lifecycle, role/database creation, migration through003, ACL/RLS and backup/restore tests as an approved package |
| Identity | Read source and official setup documents | Real Google credential use, actual account admission, invitations, session creation, consent/privacy policy activation |
| M5.3+ schema | Proposed additive ER and dependency/lock/compatibility plan | Exact migration hash/target/backup/acceptance/rollback; revised grants/readiness/activation receipts must be re-reviewed |
| Analytics/events | Contract/fixture/metric design preserving disabled default | New collection/consent/retention behavior, admin aggregate access and real-user data processing |
| ETL / storage | Local provider-neutral design and minimized fixture schemas | New local persistent worker/store configuration; cloud writes/deletes/RBAC/resources separately named and approved |
| ML | Model hashes/contracts and existing receipt review | Actual learner shadow processing, research consent, loading new artifacts, real-data training/evaluation/promotion or new serving infrastructure |
| Adaptive learning | Deterministic rule and user-control design | Product-facing unvalidated risk exposure or intervention experiments; no automatic grades/mastery |
| Deployment / paid services | Cost drivers and review plan | New resource/identity/network/billing/AI/search/official Judge execution/deployment; never bundled into a model or DB flag |

## Trust boundaries and residual risks

- Client state, code/stdout, free text and navigation clicks are untrusted. A client-provided evidence_authority, tenant or event time cannot become trusted merely by passing JSON shape validation.
- BFF/backend selects owner context; FORCE RLS constrains accidental SQL scope but does not defend against a fully compromised trusted service that may choose GUC context. No runtime role may be superuser/BYPASSRLS. Separate administrative capability, allowlisted queries and audit are necessary; invitation management is not generic analytics administration.
- M5.2 identity_bindings and invitation/session lookup tables are non-owner-RLS by design. Preserve constrained ACLs and binding checks. Adding global analytics readers is a distinct sensitive access expansion, not a SELECT grant to normal users.
- Same-OS-user private file separation is not RCE isolation; any future worker principal/OS split needs review. No actual credentials are duplicated into planning material.
- Hash verification does not make arbitrary Joblib safe. Only reviewed bytes and exact environments may deserialize; reject path aliases/symlinks, byte drift and model/environment mismatch before import/load. New public model uploads are out of scope.
- A native browser Python worker is not a production isolation boundary or hard RAM quota. Official Judge remains blocked until independent sandbox/trusted-I/O acceptance; frozen hidden cases never enter analytics/lake/UI.
- Academic 150 forecasts selected/frozen with synthetic Gold references are not product evidence. Do not use them to seed real accounts, label live outcomes or claim fairness/educational effectiveness.

## Data ownership and lifecycle requirements

Operational identity/acknowledged events stay authoritative. Anonymous records are never auto-imported on sign-in. Account progress is purpose-limited; optional analytics and research/training need separate consent and policy versions. Proposed retention periods in05 are not enacted defaults; obtain owner/privacy review before collecting anything new. Pseudonymous identifiers and hashes remain personal where linkable; do not call them anonymous.

Preserve existing record-erase vs account-suspend distinction. Current erase advances generation and preserves login identity; account deletion suspends the product user and retains minimal operational/ownership tombstones; external IdP deletion is not connected. Explain retained billing/security metadata and backup-expiry limits honestly. New tables and exports must extend export_columns/erase_tables and per-owner session/queue invalidation. No stale offline batch or restored backup may resurrect an erased generation.

New outbox, lake, metrics, model features/predictions and recommendation feedback must be registered in an erasure coverage matrix with owner/purpose, physical locations, propagation status/deadline, failure recovery and backup policy. Administrative aggregates require separate access review, minimal cohorts, complementary suppression and protections against repeated-query differencing. Do not expose student rows in an owner dashboard by convenience.

## Stop conditions / decisions still required

Stop an affected later operation on unexpected source hash or role/cluster identity, partial migration, missing backup/restore evidence, secret leakage, unknown consent, unsupported feature range, cross-tenant reference, source/hash mismatch, unreviewed privilege increase, cloud prefix/resource/cost change or security-gate rejection. Do not auto-repair by resetting data, broad grants or switching database. Preserve sanitized error code/evidence and seek a narrowly scoped owner decision.

Owner decisions: approve architecture/next code scope; resolve Part II receipt-named ZIP location if archive custody matters (final payload is verified); review exact v2 disposable-test plan; authorize persistent M5.2 separately; decide optional analytics/research consent and retention; define administrative audience/cohort privacy; choose rule-only goals/plans scope; define valid assessment/hint semantics for real-data features; set SLO/budgets after measurements; approve any future cloud target. No insurance-domain approval remains outstanding; VibeLearning AI is the chosen domain throughout.


---

<!-- Embedded document: 13_SOURCE_EVIDENCE_INDEX.md -->

# Source evidence index

Read-only review: December 7, 2026. E identifiers refer to exact local bytes; structured JSON supplies SHA-256 and verified line anchors. Line numbers are locators, not execution evidence. No credentials or private backups were opened.

| ID | Actual source reference | Lines | Key anchors |
|---|---|---|---|
| E001 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/app/App.tsx | 39 |  |
| E002 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/platform/webWorkspaces.ts | 25 | 11: export const labs:readonly LabDefinition[]=Object.freeze(labMetadata.map(entry=>Objec; 12: export function validateLabs(entries:readonly LabDefinition[]){; 17: export function lab(id:unknown):LabDefinition{const entry=metadataLab(id);return labs; 18: export function requireCapability(id:unknown,capability:import('./labContracts').Capa |
| E003 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/platform/domain/contracts.ts | 50 | 2: export type Locale='en' / 'zh-CN';; 3: export type Localized=Readonly<Record<Locale,string>>;; 4: export type Availability='implemented' / 'supported-unavailable' / 'experimental' / 'planne; 5: export type InteractionId='numeric-simulation' / 'algorithm-visualization' / 'scientific- |
| E004 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/curriculum/catalog.ts | 16 | 5: export const tiers:readonly Tier[]=[{version:1,id:'pro',name:L('Pro','Pro专业学习'),avail; 6: export const academics=data.academicCourses as readonly AcademicCourse[];; 7: export const lessons:readonly AcademicLesson[]=courses.map(c=>{const p=data.activityP; 8: export const modules:readonly AcademicModule[]=academics.flatMap(c=>{const rows=lesso |
| E005 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/learning/courses/catalog.ts | 47 | 45: export const courses:readonly CourseDefinition[]=[...physicsCourses,...originalMath,.; 46: export function course(id:unknown){return courses.find(c=>c.id===id);}; 47: export function courseHref(c:CourseDefinition){return `/?demo=local&lab=${c.lab}&cour |
| E006 | /Users/mingyi/Projects/vibelearning-ai/shared/pro-curriculum.json | 1637 |  |
| E007 | /Users/mingyi/Projects/vibelearning-ai/shared/learning-context-policy.json | 1209 |  |
| E008 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/learning/courses/contracts.ts | 16 | 3: export const courseStages=['Objectives','Concepts','Prediction','Exploration','Practi; 4: export interface CourseDefinition {version:1;progressVersion:1;id:string;lab:Learning; 5: export interface ModelItem {version:1;id:string;prompt:Localized;unit:string;expected; 6: export interface CourseSnapshot {checkpoint?:Record<string,unknown>;restoreCheckpoint |
| E009 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/learning/courses/UnifiedJourney.tsx | 57 | 19: export function UnifiedJourney({course,children,nextHref}:{course:CourseDefinition;ch |
| E010 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/AccountJourney.tsx | 37 | 9: export function AccountJourney({course,children}:{course:CourseDefinition;children:Re |
| E011 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/useLearning.ts | 55 | 7: export const emptyProgress=(id:string):Progress=>({activity_id:id,content_revision:'1; 10: export function useAccountLearning(id:string){ |
| E012 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/state.ts | 20 | 5: export const syncedActivity=(id:string)=>Object.hasOwn(contract.activities,id);; 6: export interface Account {accountId:string;generation:number;expiresAt:number;csrfTok; 7: export interface Progress {activity_id:string;content_revision:string;assessment_revi; 8: export type AuthState='anonymous' / 'signing-in' / 'authenticated' / 'not-invited' / 'session |
| E013 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/ScopeBoundary.tsx | 8 | 4: export function ScopeBoundary({owner,children}:{owner:string / null;children:ReactNode} |
| E014 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/Dashboard.tsx | 14 |  |
| E015 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/sync/queue.ts | 62 | 2: export type ReportType='activity_opened' / 'interaction_recorded' / 'practice_attempted' / ; 3: export interface Report {id:string;idempotencyKey:string;eventVersion:1;eventType:Rep; 9: export function createSyncQueue(owner:string,generation:number,sessionId:string,conse; 42: export interface LearningFact {id:string;idempotencyKey:string;eventVersion:2;eventTy |
| E016 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/sync/http.ts | 45 | 5: export function createLearningHttp(token:()=>string / null,fetcher:typeof fetch=fetch){; 33: export function createAccountHttp(csrf:()=>string / null,signal:AbortSignal,fetcher:typ |
| E017 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/sync/scope.ts | 9 | 3: export const setLearningOwner=(value:string / null)=>{owner=value;};; 4: export const learningOwner=()=>owner;; 5: export type ScopedStorage=Pick<Storage,'getItem' / 'setItem'>&{readonly namespace:strin; 6: export function learningStorage():ScopedStorage{ |
| E018 | /Users/mingyi/Projects/vibelearning-ai/shared/learning-sync-contract.json | 13 |  |
| E019 | /Users/mingyi/Projects/vibelearning-ai/shared/learning-sync-v2.json | 25 |  |
| E020 | /Users/mingyi/Projects/vibelearning-ai/backend/app/main.py | 81 | 30: async def lifespan(app):; 71: async def validation_error(request: Request, exc: RequestValidationError): |
| E021 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/runtime.py | 26 | 9: class LearningRuntime: |
| E022 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/postgres.py | 144 | 19: def wire(row):; 23: class PostgresDatabase:; 47: class PostgresLearningService: |
| E023 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_repository.py | 118 | 10: class AccountLearningService(PostgresLearningService): |
| E024 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/contracts.py | 65 | 10: class Strict(BaseModel):; 17: class Empty(Strict):pass; 18: class SessionCreate(Strict):; 29: class Event(Strict): |
| E025 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_contracts.py | 112 | 13: class SessionV2(Strict):; 25: class Payload(Strict):; 31: def checkpoint(activity,value):; 64: def expected_answer(activity,cp,practice=False): |
| E026 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_config.py | 47 | 14: def configured_runtime(env=None): |
| E027 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/bff.py | 134 | 16: class SessionPrincipal(Principal):; 19: def email_hash(email):; 23: class BFFIdentity:; 102: def identity(request): |
| E028 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/identity.py | 70 | 10: def subject_hash(issuer,subject):return hashlib.sha256((issuer+'\0'+subject).encode(); 11: def token_hash(jti):return hashlib.sha256(jti.encode()).hexdigest(); 14: class VerifiedIdentity:; 20: class TokenVerifier: |
| E029 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/oidc.py | 59 | 14: def sha(value):return hashlib.sha256(value.encode()).hexdigest(); 15: def challenge(value):return base64.urlsafe_b64encode(hashlib.sha256(value.encode()).d; 17: class GoogleOIDC: |
| E030 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/invite_admin.py | 46 | 12: def main(): |
| E031 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/local_gate.py | 228 | 26: class GateError(ValueError):; 30: def reject_libpq_environment(env):; 36: def connection_parameters(parsed, profile, env):; 53: def checked_path(path, *, directory=False, absent=False, uid=None): |
| E032 | /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/migrations.py | 10 | 6: def migrate(connection,revision='head',*,down=False): |
| E033 | /Users/mingyi/Projects/vibelearning-ai/backend/migrations/001_learning.up.sql | 82 | 5: CREATE TABLE IF NOT EXISTS learning.schema_migrations (; 8: CREATE TABLE IF NOT EXISTS learning.users (; 13: CREATE TABLE IF NOT EXISTS learning.learning_sessions (; 21: CREATE TABLE IF NOT EXISTS learning.learning_events ( |
| E034 | /Users/mingyi/Projects/vibelearning-ai/backend/migrations/002_operations.up.sql | 37 | 2: CREATE TABLE learning.identity_bindings (; 6: CREATE TABLE learning.revoked_tokens (; 11: CREATE TABLE learning.rate_counters (; 27: CREATE TABLE ai_operations.control(id integer PRIMARY KEY CHECK(id=1),killed boolean  |
| E035 | /Users/mingyi/Projects/vibelearning-ai/backend/migrations/003_account_learning.up.sql | 74 | 2: CREATE TABLE learning.invitations (; 11: CREATE TABLE learning.app_sessions (; 18: ALTER TABLE learning.app_sessions ADD CONSTRAINT session_invitation_owner FOREIGN KEY; 21: CREATE TABLE learning.login_transactions ( |
| E036 | /Users/mingyi/Projects/vibelearning-ai/backend/alembic/versions/003_account_learning.py | 11 | 8: def upgrade():; 10: def downgrade(): |
| E037 | /Users/mingyi/Projects/vibelearning-ai/docs/M52_GATE_DB_V2_REVIEW.md | 347 |  |
| E038 | /Users/mingyi/Projects/vibelearning-ai/docs/M52_ACTIVATION_GRANTS.sql | 135 |  |
| E039 | /Users/mingyi/Projects/vibelearning-ai/docs/M52_GUIDED_LOCAL_ACTIVATION.md | 306 |  |
| E040 | /Users/mingyi/Projects/vibelearning-ai/docs/M52_ACTIVATION_READINESS.md | 78 |  |
| E041 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/analytics/events.ts | 26 | 3: export interface Scope {labId:LabId;topicId:KnowledgeTopicId;conceptId:Concept}; 4: export type Source='direct' / 'douyin' / 'instagram' / 'other';; 5: export type LengthBucket='short' / 'medium' / 'long';; 6: export type LatencyBucket='under100ms' / 'under1s' / 'over1s'; |
| E042 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/analytics/client.ts | 26 | 3: export interface Provider {capture(event:AnalyticsEvent):void / Promise<void>}; 4: export const noop:Provider=Object.freeze({capture:()=>{}});; 6: export function createAnalytics(provider:Provider=noop,now:()=>number=()=>performance; 22: export function localDebug(){ |
| E043 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/analytics/index.ts | 24 | 6: export const ANALYTICS_MODE='disabled' as const;; 9: export function track<K extends EventName>(name:K,data:EventData[K]){return client.tr; 10: export function meaningfulInteraction(){session?.interact();}; 11: export function completedActivity(){session?.complete();} |
| E044 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/analytics/session.ts | 11 | 2: export function createActiveSession(now:()=>number=()=>performance.now(),idleMs=30000 |
| E045 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/analytics/measurement.ts | 27 | 4: export const funnel=Object.freeze(['landing_viewed','lab_opened','experiment_interact; 5: export interface Observation {session:string;offsetSeconds:number;event:AnalyticsEven; 6: export function learningFunnel(records:readonly Observation[]){; 23: export function pairedChange(pairs:readonly {before:boolean;after:boolean}[]){ |
| E046 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/analytics/posthog.ts | 7 | 4: export function createDisabledPostHog(consent:ReturnType<typeof createBetaAnalytics>) |
| E047 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/intelligence/diagnosis.ts | 25 | 5: export type MisconceptionId='translation-sign' / 'finite-secant-exact' / 'signed-vs-geome; 6: export interface Rule {id:MisconceptionId;lesson:Lesson;source:Source;conceptId:Conce; 7: export const rules:readonly Rule[]=[; 14: export interface Hypothesis {rule:Rule;conceptId:Concept;misconceptionId:Misconceptio |
| E048 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/intelligence/reassessment.ts | 60 | 5: export const REASSESSMENT_KEY='vibelearning.reassessment.v1',MAX_SESSIONS=20,MAX_ATTE; 6: export interface ReassessmentAttempt {id:string;itemId:string;itemVersion:1;answer:An; 7: export interface ReassessmentSession {id:string;misconceptionId:MisconceptionId;sourc; 11: export function validateSession(value:unknown,now=Date.now()):ReassessmentSession{ |
| E049 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/intelligence/resources.ts | 88 | 9: export interface ActivityResourceMapping {activityId:ActivityId;conceptId:string;insp; 10: export type ResourceLanguage='en' / 'zh-CN';; 11: export interface LearningResource {activityMappings?:readonly ActivityResourceMapping; 14: export const resources:readonly LearningResource[]=[ |
| E050 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/platform/resourceProvider.ts | 17 | 3: export type ResourceProviderId='curated-local-v1';; 5: export type FutureResourceProviderId='youtube-search' / 'bilibili-discovery' / 'education; 6: export interface PlatformResourceReference {providerId:ResourceProviderId;canonicalId; 7: export interface ResourceProviderContract {id:ResourceProviderId;transport:'local';re |
| E051 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/exercises/discovery.ts | 17 | 5: export type ExerciseAuthority='original-automated-checked' / 'original-human-reviewed' / ; 6: export function verifiedSourceURL(raw:unknown):string{; 11: export function originalVariants():NumericExercise[]{return [-2,-1,0,1,2].flatMap((a,; 12: export function discover(context:LearningContext,challenge:'foundation' / 'introductory |
| E052 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/learningLoop/coordinator.ts | 18 | 7: export function resolveConcept(question:string,topic:KnowledgeTopicId,selected?:Conce; 12: export function rankResources(rows:readonly PlatformResourceReference[],concept:Conce |
| E053 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/learning/activityRecords.ts | 42 | 8: export const ACTIVITY_RECORDS_KEY='vibelearning.activity-process.v1';; 9: export interface ActivityRecord {id:string;sessionId:string;at:number;kind:'predictio; 24: export function createActivityRecords(storage:()=>Pick<Storage,'getItem' / 'setItem'>=(; 42: export const activityRecords=new Proxy(anonymousRecords,{get(target,key,receiver){con |
| E054 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/learning/courses/progress.ts | 32 | 4: export const COURSE_PROGRESS_KEY='vibelearning.course-progress.v1';; 5: export interface Receipt {id:string;role:'prediction' / 'exploration' / 'practice';outcom; 6: export interface CourseProgress {version:1;mode:'guided' / 'free';stage:number;explorat; 8: export const emptyCourse=():CourseProgress=>({version:1,mode:'free',stage:0,explorati |
| E055 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/cs/persistence.ts | 20 | 4: export const CS_STORAGE_KEY='vibelearning.cs.workspace.v1';; 6: export function decodeCSSetup(text:string / null){; 12: export function restoreCS(storage:Pick<Storage,'getItem'>):{store:PlaybackStore;notic; 16: export function persistCS(store:PlaybackStore,storage:Pick<Storage,'setItem'>&Partial |
| E056 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/cs/practice/runner.ts | 45 | 2: export const PRACTICE_MODE='browser_practice_v1';; 3: export const practiceStates=['completed','syntax_error','runtime_error','output_limit; 4: export type PracticeStatus=typeof practiceStates[number];; 5: export interface PracticeResult {mode:typeof PRACTICE_MODE;status:PracticeStatus;stdo |
| E057 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/cs/judge/client.ts | 42 | 4: export const judgeErrorCodes=['judge_disabled','judge_not_ready','judge_local_only','; 5: export type JudgeErrorCode=typeof judgeErrorCodes[number];; 19: export function validateCapability(value:unknown):Capability {; 31: export function validateResult(value:unknown,id:ProblemId,mode:'run' / 'submit'):Submis |
| E058 | /Users/mingyi/Projects/vibelearning-ai/backend/app/cs/execution/judge0.py | 185 | 14: class Judge0Settings:; 40: def _valid_token(value):; 43: def _configured_token(name):; 49: class Judge0Adapter: |
| E059 | /Users/mingyi/Projects/vibelearning-ai/backend/app/cs/readiness.py | 144 | 10: class Solution:; 15: class RuntimeNotReady(RuntimeError):pass; 17: class RuntimeReadiness:; 130: class ReadyAdapter: |
| E060 | /Users/mingyi/Projects/vibelearning-ai/backend/app/cs/judge.py | 77 | 9: class JudgeCapacityError(RuntimeError):pass; 12: class Record:; 18: class JudgeService: |
| E061 | /Users/mingyi/Projects/vibelearning-ai/backend/app/governance/external_provider.py | 64 | 8: class ProviderDescriptor:; 19: class ExplanationAdapter(Protocol):; 22: class DisabledGeminiAdapter:; 27: def provider_registry(allow_development_mock=False): |
| E062 | /Users/mingyi/Projects/vibelearning-ai/backend/app/governance/gemini_dev.py | 165 | 19: class DevPayload(ContextPayload):; 31: def parse(raw):; 38: class LocalApproval(Strict):; 50: def read_approval(path): |
| E063 | /Users/mingyi/Projects/vibelearning-ai/frontend/src/teaching/HintPanel.tsx | 4 | 4: export function HintPanel({context,stage,onStage}:{context:LearningContext;stage:Teac |
| E064 | /Users/mingyi/Projects/vibelearning-ai/backend/app/ml_lab/contract.json | 93 |  |
| E065 | /Users/mingyi/Projects/vibelearning-ai/backend/app/ml_lab/worker.py | 91 | 7: def verify(root):; 26: def clean(value):; 33: def validate(data, texts):; 44: def policy(risk): |
| E066 | /Users/mingyi/Projects/vibelearning-ai/backend/app/ml_lab/api.py | 66 | 11: class Runtime:; 18: def authorize(request):; 30: async def execute(runtime,data):; 46: @router.get('/inventory') |
| E067 | /Users/mingyi/Projects/vibelearning-ai/scripts/ml_lab/serve.py | 40 | 7: def main(): |
| E068 | /Users/mingyi/Projects/vibelearning-ai/docs/ML_LAB_TEST_RESULTS.md | 65 |  |
| E069 | /Users/mingyi/Projects/vibelearning-ai/docs/M52_TEST_RESULTS.md | 100 |  |
| E070 | /Users/mingyi/Projects/vibelearning-ai/docs/showcase/VERIFICATION.json | 82 |  |
| E071 | /Users/mingyi/Projects/vibelearning-ai/deploy/compose.yaml | 51 |  |
| E072 | /Users/mingyi/Projects/vibelearning-ai/deploy/backend-entrypoint.py | 11 |  |
| E073 | /Users/mingyi/Projects/vibelearning-ai/frontend/package.json | 54 |  |
| E074 | /Users/mingyi/Projects/vibelearning-ai/backend/pyproject.toml | 32 |  |
| E075 | /Users/mingyi/Projects/vibelearning-ai/backend/uv.lock | 538 |  |
| E076 | /Users/mingyi/Documents/Codex/academic-deliverables/li_p2_su26/inputs/part1_original.drawio | 291 |  |
| E077 | /Users/mingyi/Documents/Codex/academic-deliverables/li_p2_su26/inputs/part1_inventory.json | 189 |  |
| E078 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/sql/01_schema.sql | 232 | 7: CREATE TABLE "user" (; 13: CREATE TABLE course (; 21: CREATE TABLE enrollment (; 30: CREATE TABLE module ( |
| E079 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/sql/03_validation.sql | 53 |  |
| E080 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/docs/03_NORMALIZATION_AND_INTEGRITY.md | 81 |  |
| E081 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/scripts/storage_reference.py | 60 | 8: def object_key(key):; 12: def checksum(data):return hashlib.sha256(data).hexdigest(); 13: class AssetStore(Protocol):; 16: class LocalAssetStore: |
| E082 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/scripts/azure_cli_store.py | 53 | 7: class AzureCLIError(RuntimeError):; 9: class IntegrityError(ValueError):pass; 10: class MissingAssetError(LookupError):pass; 12: def key(value): |
| E083 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/scripts/verify_postgres_azure.py | 71 | 12: def check(name,condition,detail=None): |
| E084 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/scripts/verify_end_to_end.py | 279 | 17: class StopVerification(Exception):pass; 19: def stamp():return datetime.now(timezone.utc).isoformat(); 20: def digest(data):return hashlib.sha256(data).hexdigest(); 21: def read(path):return json.loads(path.read_text()) |
| E085 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/evidence/postgres_verification.json | 443 |  |
| E086 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/evidence/storage_tests.json | 6 |  |
| E087 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/evidence/azure_cloud_verification.json | 1186 |  |
| E088 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/evidence/end_to_end_verification.json | 1562 |  |
| E089 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26/lake/manifests/catalog.json | 2516 |  |
| E090 | /Users/mingyi/Documents/Codex/academic-deliverables/li_p2_su26.receipt.json | 30 |  |
| E091 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/src/experiment.py | 98 | 10: def uid(x):return str(uuid.uuid5(uuid.NAMESPACE_URL,'vl-p3-synthetic:'+x)); 11: def connect(role='vl_p3_owner'):; 14: def save(path,obj):; 16: def jsonl(path,rows): |
| E092 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/src/train.py | 62 | 16: def metrics(y,p):; 19: def matrix(rows,texts):return np.array([[*r['features'],texts[r['problem_id']]] for r; 20: def pipeline(kind,hybrid):; 25: def main(): |
| E093 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/src/benchmark.py | 41 | 5: def plans(db,q,repeats=10):; 10: def workloads(prefix,student,sid):; 13: def main(): |
| E094 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/evidence/data_quality.json | 22 |  |
| E095 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/evidence/ml_evaluation.json | 853 |  |
| E096 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/evidence/model_registry.json | 42 |  |
| E097 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/evidence/benchmarks.json | 2888 |  |
| E098 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3/evidence/text_provenance.json | 90 |  |
| E099 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/UPDATED_PHYSICAL_SCHEMA.sql | 1988 | 57: CREATE TABLE p0_academic.concept_prerequisite (; 64: ALTER TABLE p0_academic.concept_prerequisite OWNER TO vl_p3_owner;; 70: CREATE TABLE p0_academic.course (; 86: ALTER TABLE p0_academic.course OWNER TO vl_p3_owner; |
| E100 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/evidence/CURRENT_PHYSICAL_CATALOG.json | 4755 |  |
| E101 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/DATABASE_ONLY_FORECAST_ACCEPTANCE.json | 2672 |  |
| E102 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/SOURCE_DATABASE_RECONCILIATION.json | 41 |  |
| E103 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/BACKUP_RESTORE_EVIDENCE.json | 81 |  |
| E104 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/SECURITY_ACCEPTANCE.json | 574 |  |
| E105 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/FINAL_REPAIR_ACCEPTANCE_REPORT.md | 47 |  |
| E106 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/source_v2/experiment.py | 90 | 22: def require(ok,code):; 25: def verify_bootstrap_target(database):; 31: def validate_target(c,approved_database):; 39: def attempt_payload(row): |
| E107 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/source_v2/benchmark.py | 24 | 4: def subset_insert_sql(table,fields):; 8: def build_s1(c,approved_database): |
| E108 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/source_v2/README.md | 13 |  |
| E109 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2/scripts/inference.py | 120 | 8: def locked_models():; 37: def matrix(features, problems, texts):; 43: def probability(model, X):; 51: def historical(c): |
| E110 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-cloud-analytics-execution-v2/CLOUD_QUERY_RESULTS.json | 349 |  |
| E111 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-cloud-analytics-execution-v2/LOCAL_CLOUD_RECONCILIATION.json | 261 |  |
| E112 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-cloud-analytics-execution-v2/FINAL_CLOUD_ACCEPTANCE_REPORT.md | 26 |  |
| E113 | /Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-final-revised-review-v1/FINAL_ARCHIVE_RECEIPT.json | 37 |  |

The original assignment PDFs were not newly located/read in this phase; no new academic rubric claim is inferred. Owner confirmed the preserved Part I draw.io is final. Part II final payload was located through its receipt and all 134 checksums matched; its receipt-named ZIP is absent. Part III revised review archive matched its receipt and all 260 embedded checksums. Older blocked-cloud archives and report-optimization drafts are not treated as current final technical state.


---

<!-- Embedded document: 14_NEXT_MILESTONE_CODEX_PROMPT.md -->

# Proposed next task — M5.2-A compatibility and test-readiness review

This is a **prepared prompt for owner review**, not execution authorization. Owner must explicitly approve a next code scope before it is used. It does not approve Gate DB, real credentials, invitations, analytics collection, migrations or deployment.

---

Act as the maintainer of the existing VibeLearning AI identity/persistence boundary. Read docs/data-intelligence-integration/REVIEW_PACKET.md and docs/M52_GATE_DB_V2_REVIEW.md. Preserve all owner work and the current exact-target guards.

Goal: make the next M5.2 acceptance step concrete without activating persistent infrastructure or starting M5.3. First inspect current Git/source hashes and identify the documented temporary-target fixture mismatch against Gate DB v2. Separate generic repository conformance tests, exact-target local_guard tests and actual configured_runtime composition tests; do not conflate them.

If the owner has approved code work, propose a minimal reviewable patch limited to isolated contract/test fixtures and their instructions. Reuse existing injected repository/identity composition ports for synthetic unit tests, with no runtime environment bypass or public fake-login endpoint. If a real disposable PostgreSQL fixture is required, prepare the exact database/cluster paths, names, transport, roles, binary/dependency evidence, lifecycle limits and backup/cleanup plan and stop for that separate approval before launching any process or SQL. Do not fabricate a cluster identity receipt or relax exact003/head/four-row checks to obtain a pass.

Document explicit test coverage for head compatibility, content revision anchors, export missing v2 session revision fields, positional INSERT/COPY inventory and erase/generation/session/account isolation. Do not implement the future004+ schema or broad47-activity backend scorer. A future compatibility change needs its own tested version matrix and security review; retain fail-closed behavior.

Current forbidden operations remain: connect5432/5433 or academic databases; initialize/activate55432; run persistent SQL/migrations; read real secret/passfiles; use Google credentials; create real invites/sessions; import anonymous history; launch paid providers/Judge/cloud; install packages; commit/push/deploy or overwrite academic artifacts. No 'test mode' that grants application production access or disables RLS. Prefer stdlib/pure contracts with outputs isolated to an explicitly approved temporary test directory.

Deliver the proposed narrow patch/fixture classification, actual safe test results (or NOT EXECUTED), source-level compatibility findings, remaining exact approval gates and rollback strategy. Stop before persistent activation. Do not automatically proceed to M5.3.

---

Immediate owner choice: approve only that code/test-preparation slice, or request changes to this architecture packet. Persistent DB and Google gates remain separate in either case.
