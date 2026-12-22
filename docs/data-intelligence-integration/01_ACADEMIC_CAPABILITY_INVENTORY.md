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
