# M5.2-A self-contained review packet

Source-only authorized implementation. Date2026-12-07. Verdict PASS does not approve Gate DB or next milestones. Findings, exact before/after task patch, source excerpts, complete identity inventory and current test evidence are embedded below; no filesystem access required for review. No real learner records, credential values or model bytes are included.


---

<!-- 00_IMPLEMENTATION_SUMMARY.md -->

# M5.2-A implementation summary

Date:2026-12-07. **PASS — source/pure-contract milestone only.** Database activation, actual Google login, SQL privileges/RLS, real-user persistence and ML validity are not established.

Branch/HEAD remain feat/release-hardening-scientific-qa / 2f21b19f5ea413a7e781939c8911c711f9b5da0f. Existing tracked/untracked owner changes were captured before edits and preserved; no Git mutation, dependency installation or service activation occurred.

## Confirmed findings and implemented changes

1. Account export omitted existing learning_sessions.content_revision and assessment_revision. Added only these fields in the003 account subclass; legacy002 columns/envelope/owner filtering/limits remain unchanged. Existing per-attempt authority and per-lesson revisions were already present.
2. Readiness compared dict.values(), coupling registry equality to mapping insertion order. It now compares explicit registry column names. Actual DB content admission remains exactly the same four revision1 rows.
3. Existing Python schema admission policy was embedded in readiness. New inert schema_contract.py centralizes existing002/003 legacy and exact003 account policy;004/unknown still reject. SQL/grant/receipt controls remain independently pinned and unchanged.
4. Historical main/CLI and activation-grant fixtures use temporary default-port/m48-role assumptions rejected by v2. They are classified as stale integration expectations, not rewritten to bypass production guards. New independently scoped in-memory tests cover real source branches instead. Disposable integration adaptation remains separately gated.

## Files changed by this task

Modified existing owner files (exact inverse patch recovers baseline hashes):
- backend/app/learning_sync/runtime.py
- backend/app/learning_sync/account_repository.py

New source/test files:
- backend/app/learning_sync/schema_contract.py
- backend/tests/m52_foundation_unit.py
- frontend/src/curriculum/identityInventory.test.ts
- frontend/src/account/foundation.test.ts

All remaining additions are under docs/data-intelligence-integration/m52-a/. No original Phase0 file was rewritten. TASK_PATCH.diff is task-only; a Git HEAD diff also contains preexisting owner work and is not this task's change list.

## Actual tests

33 new backend pure/mock tests +42 existing isolated Gate DB tests +22 selected frontend tests = **97 unique PASS,0 FAIL,0 SKIPPED,0 DESELECTED** in their final selected scopes. Other suites were not collected. TypeScript noEmit, AST4 files and git diff --check pass. Initial new-test Node typing errors were corrected without adding dependencies/changing tsconfig; development checkpoints are not summed. A seven-test inventory repeat produces byte-identical JSON and is not added to97.

Preservation:1114 original nonsecret files compared;1112 unchanged, exactly two authorized existing files modified.38 indexed academic evidence files and all16 ML source/artifact pins match (10models). No artifact deserialization or scientific package import. Hash evidence is not inference/evaluation evidence. No DB/network/cloud/credentials/real user/browser profile was accessed. Tests use recording SQL fakes and jsdom synthetic storage; no real deletion or database constraints were tested.

## Content and scope

50 declared courses,21 populated,29 planned;47 distinct activity placements/lessons,21 modules,55 distinct lesson concepts;5 legacy sync scopes;4 account anchors with existing scoring. Local definition versions, published account revisions, local assessment item IDs and server assessment IDs are distinct. No identifier/route/revision or sync expansion.

ML max14 vs research scenario15 is a serving-support/research-scenario mismatch. Existing range is preserved. Missing raw hints are not observed zero. Proposed abstention/PIT fixtures are design artifacts, not a running feature service.

Recommend Reverse Linked List as a deterministic-only first vertical slice after separate account/persistence authorization. Existing endpoint-value questions do not share the frozen model's programming-failure label. Shadow inference stays deferred pending target/domain/privacy review, despite matching activity/concept names.

## Remaining approvals and limits

Persistent Gate DB v2 remains unapproved/unexecuted. Review current source closure (including the new schema-contract dependency) before any activation; historical v2 hash tables are not silently renewed approval. Actual PostgreSQL/SCRAM/grants/RLS/locking and adapted disposable integration tests require their own exact environment approval. Real Google credentials, invitations, real sessions/deletion, analytics/hint collection, model domain change/promotion, official Judge/providers/cloud and deployment remain separate. No new SQL migration is authored/reserved; M5.3 has not begun.

Read REVIEW_PACKET.md for the self-contained implementation/evidence/gates package, ACCEPTANCE.json for the verdict, and09_NEXT_MILESTONE_CODEX_PROMPT.md only as a proposed next task. Stop after M5.2-A.

---

<!-- 01_ACTIVATION_CONTRACT_RECONCILIATION.md -->

# Activation contract reconciliation

Date: 2026-12-07. Scope: source/pure/mock only. This supplement supersedes no historical authorization. The owner authorizes M5.2-A code/test hardening, **not Gate DB**. The Phase0 next-task prompt's request for code-scope approval is satisfied by the new attachment; all separate infrastructure/identity gates remain in force.

## Exact current contracts

| Dimension | Required contract and authority | This milestone |
|---|---|---|
| Database | `vibelearning_beta`, PostgreSQL major17; no current cluster identity asserted | No connection |
| Transport | Private Unix socket `/Users/mingyi/.local/run/vibelearning-ai`, explicit port identifier55432, TCP listen_addresses empty | Guard unchanged; synthetic unit inputs only |
| Data / log | `/Users/mingyi/.local/share/vibelearning-ai/postgres17`; sibling `postgresql17.log` | No inspection of private state or lifecycle |
| Bootstrap | `postgres` / `vl_bootstrap`; separately authorized isolated-cluster administrator | Not activated; not delivered to web |
| Migrator | `vibelearning_beta` / `vl_migrator`; non-superuser/non-BYPASSRLS/non-CREATEDB/non-CREATEROLE/non-replication, no memberships | No operator execution |
| Runtime | `vibelearning_beta` / `vl_beta_app`; nonowner, no privileged flags/memberships | Exact target rejected before pool construction for wrong DSN |
| Inviter | `vibelearning_beta` / `vl_beta_inviter`; distinct interactive operator, no web invitation creation | No CLI execution or invitation |
| Parameters | Exact four DSN keys host/port/dbname/user; no inherited PG*, password/service/options/hostaddr/multi-host/default target | Existing `local_gate.connection_parameters` unchanged |
| Files | Private directories0700/files0600, owner and ancestor checks, symlink/hardlink refusal | Existing42-test suite uses temporary synthetic placeholders |
| Identity | Private `cluster-identity.json`, plan `m52-local-activation-v2`, expected system ID from future verified bootstrap; data device/inode, PID/lock/socket/start-time match | No receipt minted; academic system ID is not reused |
| Credentials | Runtime-only exact one-row runtime.pgpass; operator hidden TTY entry, no shared/admin passfile | No private file read; tests mock file boundary with synthetic values |
| Schema | Legacy bearer002/003, account exact003; unknown004 rejected | Centralized Python admission constants; no expanded set |
| Registry | Exactly four revision1 rows, lesson IDs/release `m52-2026-11-23` | No extra activity/revision permitted |
| Grants | Sole `docs/M52_ACTIVATION_GRANTS.sql`, clean baseline, precise column UPDATE rights; separate inviter; no CREATE/TEMP/ai_operations access | SQL unchanged and not executed |
| RLS |12 owner tables FORCE RLS; tenant/user GUC and owner-bound SQL | Source/guard tests only, not live enforcement proof |
| Failure | Missing config returns no runtime; wrong target/files/identity before IdP; connected mismatch closes pool; no migration/SQLite fallback | Pure mocked rejection tests pass |

Role profiles are in `backend/app/learning_sync/local_gate.py:PROFILES`. Bootstrap setup is privileged and separately reviewed; `verify_connection` is used by web/inviter and is not a bootstrap privilege-grant API. Receipt data and binary fingerprints must be obtained by an approved future probe, not invented from source.

## Historical fixture mismatch and disposition

| Existing fixture | Actual behavior | Disposition |
|---|---|---|
| `backend/tests/test_m48_postgres.py:cluster` | Initializes temporary PostgreSQL with trust, default5432 socket identifier, roles m48_owner/m48_app | Not executed. Generic repository coverage is not Gate DB acceptance. No changes to hide this fact. |
| `backend/tests/test_m52_account.py:account` | Inherits cluster and constructs injected service/Mock IdP directly | Database-dependent; not a pure test merely because IdP is mocked. Not executed. |
| Same file `test_actual_main_composition_uses_dedicated_postgres` | Supplies temporary socket/m48_app, omits explicit55432, invokes configured_runtime and invitation CLI | Expected rejection under v2. A stale integration expectation, not evidence to loosen production guards. |
| `backend/tests/test_m52_activation_grants.py` | Applies grant SQL on wrong port/identity and runs CLI without real interactive contract | Must be redesigned under a separately approved exact disposable plan. Not executed or relabeled as passing. |
| `backend/tests/test_m52_browser.py` | DB and browser service lifecycle | Not executed. |
| `backend/tests/test_m52_gate_v2_unit.py` | Stdlib file/fake SQL tests, installed network/process audit hook | Current42 PASS in its own process. |
| New `m52_foundation_unit.py` | Real repository/runtime methods with minimal recording fakes, no app.main or DB fixtures | Current33 PASS; no substitution for SQL constraints/RLS. |

The old invalid-checkpoint pure functions inside the DB fixture module were not collected: importing that file pulls DB fixtures and other application modules. New independently scoped tests reuse actual contract functions without importing those fixtures.

## Changes and approval hashes

Two existing candidate files contained owner changes before this task: `runtime.py` (tracked dirty) and `account_repository.py` (preexisting untracked). Changes are surgical additions; `TASK_PATCH.diff` records this task only. `schema_contract.py` is new. No gate/SQL/grant/IdP/inviter source was edited.

Runtime is a new dependency of `schema_contract.py`; its new source hash must be reviewed for any later activation. The old v2 source-hash table remains historical, not silently reissued approval. `SOURCE_CHANGE_RECEIPT.json` gives before/after hashes and new dependencies. Even an unchanged grant hash does not authorize execution.

## Safe future integration-test proposal — not executed

A disposable cluster is not needed for M5.2-A source acceptance. If requested later, first approve a **new exact target profile** and scratch path/roles/version/transport/credential lifecycle. Keep generic repository tests on explicitly injected disposable connections; test v2 DSN/file/receipt guard behavior separately with pure fixtures. Do not run the old main/CLI fixture by monkeypatching away production guards. A true configured-runtime test must preserve verified target/identity/SCRAM/grants and use only an approved synthetic IdP transport. No paths, cluster or credentials are created by this proposal. Persistent55432 and unrelated5432/5433/55433 remain prohibited.

---

<!-- 02_SCHEMA_COMPATIBILITY_MATRIX.md -->

# Schema compatibility and evolution boundaries

## Implemented admission matrix

| Runtime |002|003 exact registry|003 missing/extra/wrong registry|004/unknown/missing head|
|---|---|---|---|---|
| Legacy bearer resource server |Accept|Accept|Does not consult account registry|Reject503 migration_required|
| Account BFF |Reject503|Accept|Reject503 content_registry_unavailable|Reject503 migration_required|
| v2 grant plan |Reject|Requires exact003 **plus target/ACL/role/RLS gates**|Grant SQL does not substitute for application registry readiness|Reject|

`backend/app/learning_sync/schema_contract.py` centralizes only the current Python admission definitions. SQL retains its independent literal003 guard to remain a standalone reviewable approval artifact; a static cross-check belongs in future migration review, not dynamic expansion. `runtime.py` selects the branch using existing authenticate_request capability detection. Unknown versions never use >= or lexicographic comparison.

Registry identity now reads explicit named fields, so equivalent mapping insertion order no longer causes a false-negative readiness check. For psycopg's actual ordered projection behavior this is equivalent. Four required rows/revision/release remain exact; tests reject missing/extra/wrong values. Changing a catalog revision alone does not widen admission.

## Complete dependency inventory

`SCHEMA_DEPENDENCY_INVENTORY.json` contains61 source references for head checks, fixed projections, erase inventories, grant boundaries and positional inserts. It scans backend/app, backend/alembic, backend/migrations and scripts, plus the two authoritative gate SQL documents. Historical tests/guide checks are classified in01, not counted as new live schema checks.

| Dependency | Source | Current impact / disposition |
|---|---|---|
| Schema heads / content readiness | learning_sync/runtime.py, new schema_contract.py | Centralized exact existing Python sets; SQL stays pinned003 |
| Runner / wrappers | learning_sync/migrations.py; backend/alembic/env.py; versions001–003 | Explicit caller-supplied connection; transactional DDL;003 destructive downgrade raises. No new migration authored/reserved. |
| Content session lookup | account_repository.create/progress_row/ingest | Four anchors; literal revision1 query/write paths; not generic publication support |
| Positional live bearer writer | learning_sync/identity.py:IdentityService.signout | `INSERT INTO revoked_tokens VALUES...`; unchanged, future explicit-column patch before table expansion |
| Positional test/reference writers | learning_sync/service.py | SQLite rate counters/events/progress/receipts/preferences/feedback; not PostgreSQL activation fallback |
| Positional operations seed | backend/migrations/002_operations.up.sql | Frozen historical migration; do not edit to prepare future columns |
| Fixed export | postgres.EXPORT_COLUMNS; account_repository.PROGRESS_COLUMNS/export_columns | Account sessions fixed here; base002 projection untouched |
| Fixed session read projection | postgres.session/create/read | Existing response omits two v2 revision fields; not expanded in this export-only patch. Future API version review needed if clients require them. |
| Erase coverage | postgres.erase_tables; AccountLearningService.erase_tables; identity.delete_account | Existing seven account learning tables; no future lake/assets/prediction deletion claimed |
| Grants / RLS / ownership | docs/M52_ACTIVATION_GRANTS.sql | Literal003, explicit12-owner-table inventory, clean ACL/default/membership checks and narrow column UPDATE. Unchanged. |
| Receipt/source hashes | docs/M52_GATE_DB_V2_REVIEW.md and local_gate.validate_live_files | Historical hashes not rewritten; new source dependency requires review before activation |
| Startup | account_config.configured_runtime; main lifespan; LearningRuntime.readiness | Explicit opt-in; checks precede IdP; no implicit migrations; failed account startup does not make anonymous data persistent |
| Fixtures | test_m48_postgres/test_m52_account/test_m52_activation_grants | Old temporary target assumptions incompatible with v2; empirical validation deferred, not bypassed |

## Proposed future additive protocol — NOT IMPLEMENTED

1. Version a compatibility manifest describing exact schema heads, capabilities, registry release/revisions, supported read/write/export shapes and grant fingerprints. No automatic adoption of a new head or catalog row.
2. Review migration transaction/locks/backfill, RLS/FK/owner/generation impact and operator authorization independently. Pin source/SQL/runner/grants plus dependency closure and binary evidence in an owner-reviewed approval receipt; do not let application code mint approval.
3. Test prior supported and new states in independently approved isolated databases. Verify known-old readers against explicit additive response fields, allowlisted export shape and unknown-version rejection.
4. Coordinate content publication and scoring coverage, revision registration, admission, application writer/reader changes, erase/export/retention, grants and rollback. Four-row exact readiness can change only after this review, not by appending catalog content.
5. Prefer disable-new-writes/feature rollback with preserved data.003 downgrade is intentionally not destructive automation; future schema rollback requires reviewed backup/restore or forward correction. No automatic downgrade of live learner data.

This is a design protocol, not a new version identifier, SQL migration or permission to activate any target.

---

<!-- 03_CONTENT_IDENTITY_INVENTORY.md -->

# Canonical content identity preflight

The JSON is an executable projection of **actual imported TypeScript catalogs**, not a second authoritative catalog. It contains every course, lesson/activity relationship, concept ID list, assessment namespace, route, local version, account release/revision and legacy alias. `frontend/src/curriculum/identityInventory.test.ts` reads the existing modules and checks relationships. No public identifier, route, scorer, revision or synchronization coverage changed.

## Verified counts

- declaredCourses: **50**
- populatedCourses: **21**
- plannedCourses: **29**
- activityPlacements: **47**
- distinctActivities: **47**
- generatedLessons: **47**
- modules: **21**
- distinctConcepts: **55**
- authoritativeActivities: **4**
- legacyScopes: **5**

47 placements/activities/lessons do not mean47 complete courses.29 declared courses have no activity placement.55 is distinct **lesson concept ID strings**, not a new operational concept table. Context policy has a primary concept per activity; lesson conceptIds may contain several. Current `conceptEdges` endpoints are activity IDs, despite their type name, and their claim is pedagogical-not-mastery.

## Namespaces and revision semantics

- Academic course: `pro:<lab>:<course>`; module `<course-id>:core`; generated lesson `pro:lesson:<activity-id>`; activity/model keys preserved.
- CourseDefinition.version/progressVersion=1 describes a local definition/progress format, not a general immutable content publication hash.
- Local numeric item declarations use `<activity>:prediction:v1` / `:practice:v1`; original Math retains its legacy assessment owner. Runtime model snapshots can have their own specific item IDs; these declaration IDs must not be asserted to identify every dynamic variant.
- Account assessment rows use `<activity>:prediction_submitted` or `:practice_submitted`, assessment_version integer1; account sessions carry content_revision/assessment_revision text1 and registry release `m52-2026-11-23`.
- Five v1 scopes use mathFunctions/mathDerivatives/mathIntegrals/physics/cs aliases; v2 uses four actual activity keys. No automatic import/alias rename is introduced.
- Only ml-attention, math-derivatives, uniform-electric-field and reverse-linked-list have current account checkpoint/scoring support. The other43 remain outside this account release. A frontend deterministic reference is not evidence of an account server oracle or official Judge execution.

## Reproduce without services

Run from `/Users/mingyi/Projects/vibelearning-ai`:

```sh
M52_A_CONTENT_INVENTORY=/Users/mingyi/Projects/vibelearning-ai/docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json frontend/node_modules/.bin/vitest run --root frontend src/curriculum/identityInventory.test.ts
```

The generator accepts only that exact documentation destination. With no environment opt-in, the test does not write the JSON. It uses Vitest's typed test-module loader for Node standard-library access, preserving the existing browser tsconfig and dependencies. Source modules contain static deterministic curriculum construction; no database, browser profile, provider or app server is started.

Tests validate placement/activity equality, unique generated lessons/module links, four exact anchors/concepts, assessment namespace distinction, preserved legacy aliases, seven stages and activity-based pedagogical edges. Inventory bytes are deterministic for the current source. Hashes and final repeated generation check appear in acceptance evidence.

---

<!-- 04_EXPORT_AND_DELETION_AUDIT.md -->

# Export and deletion compatibility

## Findings and dispositions

| Finding | Classification | Disposition |
|---|---|---|
| Account export learning_sessions omits existing content_revision and assessment_revision | Confirmed existing correctness omission; backward-compatible field addition | Fixed in AccountLearningService.export_columns only. Existing account table SELECT grants already cover them. |
| assessment_attempts.authority omitted by base002 projection | Intentional compatibility boundary, already addressed by existing account subclass | Account export already appends authority; unchanged. Assessment_version already exported; no separate assessment_revision column exists on that table. |
| lesson_progress contains both revision fields/checkpoint | Existing implemented coverage | All PROGRESS_COLUMNS retained. |
| learning_events contains version and validated_payload | Existing implemented coverage | Retained; join to exported session supplies content/assessment revisions. No new raw chat/code/PII export. |
| Shared session read response omits v2 revision fields | Backward-compatible API improvement candidate, outside export repair | Documented, no response-shape expansion in this patch. |
| Export envelope authority remains client-reported-only while account rows can be server-formative | Legacy conservative envelope/row-authority distinction | Retained for compatibility; never promote completion to mastery. Future typed envelope review needed. |
| New catalog/outbox/lake/feature/prediction/plan entities need export/erase coverage | Future schema requirement / privacy-sensitive expansion | Not implemented; require lifecycle/consent review before adding entities. |
| Deleting account learning data retains identity/tombstone/security metadata and old local-generation cache | Existing disclosed behavior; privacy-sensitive if broadened | No new deletion behavior or browser-data purge. Generation invalidation prevents replay; physical cache purge is a separate product decision. |

## Before / after wire behavior

Same version1 envelope `{version,generation,data,authority}`, same owner-bound table set, same limits and conversions. Only account `data.learning_sessions[*]` gains `content_revision` and `assessment_revision`, nullable for existing v1 sessions as defined by003. Existing JSON download consumer (`frontend/src/account/Dashboard.tsx:exportData`) serializes the response without a closed response schema. No source response validator rejects additional row properties. Base legacy002 export remains byte-for-byte in its column allowlist; selecting nonexistent003 columns on002 is avoided.

This addition exposes no new category of data: these are the current authenticated owner's existing session content version identifiers. No export version bump, new collection, new recipient, new scope or new retention is needed. External consumers not in this repository are unverified. Owner-qualified parameters, RLS and live invitation/session validation remain unchanged. The API is authenticated and no-store.

## Actual pure tests and limits

New recording-fake tests call real repository export/erase methods and verify owner query bindings, retained version envelope, both revisions, cross-owner denial before export SELECT, revoked session rejection, >2000-row failure instead of truncation, generation increment, matching deletion receipt replay, conflicting replay rejection and stale-generation session create rejection. They do not execute SQL or establish PostgreSQL RLS/atomicity/constraints.

Frontend mock tests cover stale /me after deletion/logout/owner replacement, wrong-generation ACK rejection and an actual useAccountLearning hook ignoring an in-flight event ACK after invalidation. Existing account tests cover scoped queues/cache/draft memory and durable-write failure. Tests use jsdom-only synthetic storage, not the owner's browser profile. No real deletion/export was performed.

Future downstream erasure must use tombstone/outbox/generation membership and verify restores cannot resurrect deleted records. This remains a proposal; there is no current cloud deletion pipeline to claim verified.

---

<!-- 05_ML_DOMAIN_RECONCILIATION.md -->

# ML domain reconciliation — no inference/deserialization

## Evidence and decision

`backend/app/ml_lab/contract.json` registers ten models, two splits × five algorithms, with Python3.13.15 and exact joblib1.5.2/numpy2.3.4/scipy1.16.3/scikit-learn1.7.2/threadpoolctl3.6.0. Current16 artifact/source/text/lock pins all match; ten are Joblib files. `ML_SOURCE_PIN_VERIFICATION.json` records actual SHA comparisons. This does not establish compatibility of the backend interpreter for inference; the original protected worker uses its original environment. No scientific model package was imported and no artifact was deserialized in M5.2-A.

Six editable numeric features are prior_attempts, prior_accuracy, recent_failure_rate, gap_days, difficulty, prior_hints in order0–5; the seventh model column is frozen verified problem+teaching text. Worker verifies source/environment/hashes before scientific imports, loads verified bytes and revalidates inputs. All guards and artifacts are unchanged.

The numeric maximum14 is an **intentional current developer serving restriction derived from training support**, while the separately accepted research future-scenario path uses prior_attempts15 after all fifteen prior attempts. Thus this is a serving/research-scenario mismatch, not evidence that the fitted model mathematically cannot compute15. The source does not contain an owner-approved rule extending developer support to15. No silent widening/clamping is justified. Existing guard remains and rejects15; pure tests explicitly prove14 accepted/15 rejected and input not mutated.

Other limits also matter: gap_days minimum/maximum are observed support, and difficulty is restricted to .25/.5/.75. A cold-start or future scenario does not automatically satisfy serving support. Missing raw hint history is unknown, not0; worker rejects a missing hint value but accepts an actually observed0.

## All frozen variants

- future_time: dummy, lr_behavior, lr_hybrid, rf_behavior, rf_hybrid.
- student_grouped: same five variants.
- Dummy prior baseline; LR with standardized six numerics; hybrid adds frozen TF-IDF text. RF has70 trees/depth8/min_leaf15. Metrics are synthetic-only, preserved, not recomputed here.
- Research problem IDs: reverse-linked-list, tree-preorder, tree-inorder, tree-postorder, min-heap. Research outcome means synthetic next programming-exercise failure. It is not the current account numerical endpoint-value question.
- Existing research text attaches the same hash-table extract to five problem strings; do not pretend this is matched conceptual instruction for every current product task.

## Proposed abstention contract — not implemented

A future internal feature service returns either `eligible` with versioned evidence/feature references, or `abstained` with bounded reason codes and **no probability**. Proposed reasons: MISSING_HINT_EVIDENCE, INSUFFICIENT_HISTORY, OUTSIDE_SERVING_DOMAIN, UNSUPPORTED_TASK_OR_ASSESSMENT, UNTRUSTED_OUTCOME, LATE_EVIDENCE, REVOKED_CONSENT, STALE_GENERATION, MODEL_INTEGRITY_UNAVAILABLE. Missing numeric values are not coerced to0. Fallback is the existing deterministic teaching rule and no mastery certificate.

Point-in-time fixtures in FEATURE_ABSTENTION_CASES.json describe strict observed-before AND available-before cutoffs, late receipts, same-time ordering, raw-hint absence/observed zero, out-of-domain15, invalid authority, unsupported revision and revoked generation. These are review fixtures, not execution evidence of a new feature builder. Existing pure tests exercise the current serving validator and policy boundaries, not a product prediction engine.

**Owner decision needed later:** retain max14 with abstention, or approve a separately versioned research-scenario serving domain and validation evidence. Either choice leaves frozen academic contracts untouched. More importantly, approve a target/label equivalence study before using any model for real learners. A matching activity name does not establish label equivalence or real educational validity.

---

<!-- 06_FIRST_VERTICAL_SLICE_PLAN.md -->

# First learning-intelligence vertical slice — proposal only

## Candidate decision

Choose **Reverse Linked List, deterministic-only initially**. It is already one of four account anchors, with existing checkpoint and numerical scoring, a stable curated course placement and saved-successor concept. Do not claim its current endpoint-value assessment is equivalent to the academic Python programming exercise merely because both use reverse-linked-list. The frozen model label comes from a synthetic programming exercise, not this two-number question, reference trace navigation, or browser execution. Neither tree traversal nor min-heap currently has account sync/oracle coverage; switching to them would increase scope without solving label validity.

Identity: course `pro:cs:data-structures`, module `pro:cs:data-structures:core`, lesson `pro:lesson:reverse-linked-list`, activity reverse-linked-list, concept saved-successor, current release m52-2026-11-23/content1/assessment1. Local item IDs `reverse-linked-list:prediction:v1`/`:practice:v1`; account assessment IDs `reverse-linked-list:prediction_submitted`/`:practice_submitted`, assessment_version1. Checkpoint is bounded values/step. Deterministic oracle predicts last original value, practice checks first original value (or0 for empty); it does not evaluate a Python implementation or prove mastery.

No new slice functionality is implemented in M5.2-A. Proposed module paths below are not existing integrations.

## Step-by-step implementation and acceptance boundary

|Step|Existing modules to reuse|Proposed changes / dependencies|Gate and acceptance|Rollback|
|---|---|---|---|---|
|1 Authenticated interaction|account/state.ts, ScopeBoundary, AccountJourney, bff.py, oidc.py|First finish source-approved M5.2 target/IdP acceptance; no new identity store|Separate DB and real Google/invitation authorization; prove authenticated owner/CSRF/expiry with actual receipts|Disable account feature, preserve anonymous local mode and server evidence|
|2 Owner persistence|account_config.py, local_gate.py, PostgresDatabase, AccountLearningService.transaction|Use existing exact003 repository after activation, not academic55433|Owner approves exact target, source/grants/receipt; RLS and two-owner negative tests required|Stop new account writes; reviewed backup/forward recovery, no destructive downgrade|
|3 Versioned assessment evidence|account_contracts.py:checkpoint/expected_answer, account_repository.ingest, shared/learning-sync-v2.json|Retain current numerical target and namespaces; establish mapping without changing revision semantics|Existing session+event+projection commit/idempotency tests; unknown revision and forged owner reject|Retain original writer/reader; stop any newly reviewed event version|
|4 Incremental extraction|existing learning_events sequence/digest/generation|Future reviewed outbox module in backend/app/learning_sync, atomic event and deletion outbox|New schema/privacy/retention approval; committed out-of-order transactions and ACK loss not skipped|Pause exporter; preserve pending rows; no lost or fabricated events|
|5 Bronze/Silver/Gold|Academic manifest/checksum/provenance concepts only|Proposed backend/app/data_intelligence local asset store and bounded JSONL batch; new product namespace, no academic asset overwrite|Local synthetic-only harness first; source/event/outbox/asset reconciliation, checksums and publish marker|Pause batch, retain prior published release, retry idempotently|
|6 Point-in-time features|existing source event IDs, receipt timestamps and owner/generation|Proposed evidence membership/cutoff builder; raw hint semantics must be explicitly approved before collection|No missing-hint→zero; late-received history excluded, unsupported task/authority abstains|Stop builder, preserve versioned evidence; no snapshot overwrite|
|7 Shadow inference (conditional)|protected ML Lab integrity/environment design, not its public use|Deferred until label/domain review; separate model registry/internal service; no learner risk badge|Explicit serving-domain decision and real-data permission; synthetic mock interfaces first; hashes/env/domain/consent fail closed|Disable shadow, deterministic fallback; no retraining/promotion automatically|
|8 Student analytics|existing Dashboard and owner repository|Proposed owner metrics queries with denominator/window/authority/revision; completion≠mastery|Owner approval for new metrics/use; exact synthetic hand-calculated reconciliation and cross-owner tests|Return existing started/completed/attempt summary|
|9 Deterministic recommendation|frontend/src/intelligence/diagnosis.ts, reassessment.ts, reassessmentItems.ts and curated activity availability|Proposed server policy using actual saved-successor error evidence, goals/available content, bounded reason code|No unsolicited high-risk classification or autonomous control; user can dismiss; unsupported evidence uses ordinary next step|Existing curated learning navigation and rule behavior|
|10 Feedback|existing bounded events/typed UI; no raw private text|Future explicitly versioned recommendation accepted/dismissed/reassessment evidence|Event taxonomy and collection/consent approval; no click=learning-effect claim|Disable new feedback write; preserve existing learning history|
|11 Export and deletion propagation|existing owner export/erase, generation fences, fixed inventories|Add each future table/outbox/asset membership to export/deletion/restore contracts together|Owner lifecycle review; stale queue/late ACK, lake tombstone and restored-data replay tests|Pause downstream reads/writes until erasure reconciliation; never resurrect deleted generations|

## Gates and non-goals

M5.2 activation is a prerequisite to real account evidence, not to pure contract design. Future outbox/schema/content expansion needs a new approved scope; M5.2-A does not reserve a migration number. Optional raw hint events must define “revealed”, “used” and observed absence instead of treating a hint button as proof of reading. Current source has no durable raw-hint behavior contract.

No official Judge is enabled; browser practice remains untrusted practice. No academic synthetic records are imported. No model-generated grade, medical-style risk label, mastery certificate, personal AI transcript, automatic course generation or cloud dependency is required. Rollbacks must preserve privacy/generation fences; disabling a UI is not completion of downstream deletion.

## Proposed staged demonstration

A future approved synthetic harness first replays exactly one activity through mocked identity and separately approved persistence; it proves deterministic evidence/analytics/recommendations and export/erasure. Only then authorize real self-owned account acceptance. Mark step7 ABSTAINED/NOT_IMPLEMENTED until model domain and target equivalence are resolved. Do not relabel the academic frozen probabilities as live product inference.

---

<!-- 07_TEST_RESULTS.md -->

# Actual test evidence — M5.2-A

Date:2026-12-07. **97 unique scoped tests PASS**, 0 failed/0 skipped/0 deselected in the final selected runs. No integration or real-provider pass is claimed. Other suites were not collected, not silently skipped. Logs contain synthetic fixtures only.

All commands run from `/Users/mingyi/Projects/vibelearning-ai`. `unittest` was chosen for backend tests because importing Pytest conftest/DB fixtures or combining process-wide audit hooks would conflate safety boundaries. No app.main/dotenv load is used. The existing Pytest autouse governance fixture and DB test imports were inspected; they are not executed by these commands.

## foundation

```sh
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B -m unittest discover -s backend/tests -p m52_foundation_unit.py -v
```

Exit **0**, pure/mocked repository, readiness, configuration and ML input contracts. Passed33, failed0, skipped0, deselected0.
Log: `TEST_FOUNDATION.log`.

## gate

```sh
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B -m unittest discover -s backend/tests -p test_m52_gate_v2_unit.py -v
```

Exit **0**, stdlib/synthetic filesystem/fake SQL; independent process audit hook. Passed42, failed0, skipped0, deselected0.
Log: `TEST_GATE_V2.log`.

## frontend

```sh
M52_A_CONTENT_INVENTORY=/Users/mingyi/Projects/vibelearning-ai/docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json frontend/node_modules/.bin/vitest run --root frontend src/curriculum/identityInventory.test.ts src/account/foundation.test.ts src/sync/account.test.ts
```

Exit **0**, pure TS catalogs and jsdom mocked HTTP/storage/hooks. Passed22, failed0, skipped0, deselected0.
Log: `TEST_FRONTEND.log`.

## TypeScript

```sh
frontend/node_modules/.bin/tsc --project frontend/tsconfig.json --noEmit
```

Exit **0**, Static only; no emitted build or server. No test-case count for a compiler check.
Log: `TEST_TYPESCRIPT.log`.

## Additional static verification

- Python AST: four new/affected files parsed successfully; no imports/bytecode generation.
- `git diff --check`: exit0; new files additionally checked for whitespace in final acceptance.
- Ten model and six source/text/lock SHA pins:16/16 match; scientific packages were not imported and no model deserialization occurred.
- Preservation:1114 baseline files checked,1112 unchanged and only two expected existing-source edits; exact inverse patch recovers owner baseline hashes.38 indexed academic evidence files unchanged. See PRESERVATION_ACCEPTANCE.json.

## Development failure retained transparently

The first typecheck failed because new test-only Node imports lacked ambient Node typings. Replaced them with the project’s existing typed Vitest importActual pattern; no dependency installation, compiler relaxation or tsconfig edit. Final typecheck and all affected tests pass. Earlier passing checkpoints/reruns are not added to97.

## Not executed / acceptance limits

No PostgreSQL, disposable cluster, grant/RLS/locking/SCRAM test; no real IdP or invitation; no model inference; no actual export/deletion; no provider/cloud/network; no E2E/full regression/build or load test. The proposed feature abstention fixtures are not a working point-in-time feature engine. Generic fake SQL tests inspect bindings and code branches; they cannot establish relational constraints, transaction isolation or actual server security.

## Reproducibility

Run each backend suite in its own process as shown. Do not blindly collect test_m52_account or activation_grants: their historical fixtures start temporary databases and their old main/CLI expectations conflict with exact v2 targets. Browser tests use isolated jsdom storage and mocked fetch, not a user browser. Existing Vitest config has no global setup or server plugin; the direct command avoids npm predev/prebuild hooks. TypeScript uses noEmit and no incremental output.

Inventory regeneration additionally reran the seven existing identity tests: exit0/7 PASS, byte-identical SHA-256 c78ad12b1d1193ee2987de0d395f3bbbd8ee598556486e9eef60e05f19794b4c. This repeat is not added to97. See CONTENT_REPRODUCIBILITY.json.

The new standalone backend module is named m52_foundation_unit.py (without test_ prefix) so ordinary Pytest discovery does not install its process-wide audit hook. Run only with the explicit unittest pattern shown. The existing owner Gate DB standalone module remains unchanged.

---

<!-- 08_OWNER_APPROVAL_GATES.md -->

# Remaining owner gates

M5.2-A source/test hardening is authorized and complete at source level. Nothing below is implicitly approved.

| Gate | Exact later authorization needed | Mandatory evidence / stop rule |
|---|---|---|
| Source closure review | Review two modified existing sources, new schema-contract dependency, task-only diff and final hashes | Historical v2 hash receipt is not updated approval; preserve all owner changes |
| Disposable PostgreSQL tests | Explicit target/database/roles/path/port/binary/transport/auth/cleanup plan | No cluster created by this task. Stop before initdb/connect/lifecycle; do not reuse5432/5433/55432/55433 |
| Persistent Gate DB v2 | Exact dedicated55432 private target, new source dependency closure, bootstrap inventory/receipt, roles/database/migrations/grants/recovery | Fresh/partial/restart/unknown classification, no overwritten dirs/roles/passwords; actual privileges/RLS/SCRAM unverified |
| Real Google | Explicit credential use/test-account/callback audience approval | Owner-reported Console configuration does not prove authentication; no real credential read here |
| Invitations / real sessions / deletion | Named authorized test users and separate data behavior acceptance | No arbitrary real-user admission or deletion to complete testing |
| M5.3 / content/schema expansion | Separate exact code/migration/registry/export/erase/grants scope | No004 or capability negotiation implementation under M5.2-A |
| Analytics / hint collection | Semantics, minimization, consent, retention, access, export/erasure | No current analytics collection activated; unknown raw hints remain unknown |
| ML domain / real data | Keep max14 or approve versioned scenario15; task/label equivalence, privacy and serving evidence | No clamp/range relaxation, deserialization, training, real-learner connection or model promotion here |
| Judge / providers / cloud / deployment | Provider-specific safety, cost and infrastructure authorization | Existing fail-closed Judge/AI gates remain; no Azure or external network execution |

Recommended next action: owner review this self-contained packet and choose whether to prepare a separate exact disposable test plan or proceed to the independently governed persistent activation review. This report does not request approval to run anything as a side effect. Stop after M5.2-A.

---

<!-- 09_NEXT_MILESTONE_CODEX_PROMPT.md -->

# Proposed next task — owner review required

This prompt is not authorization. Do not execute it automatically.

Read docs/data-intelligence-integration/m52-a/REVIEW_PACKET.md, ACCEPTANCE.json, SOURCE_CHANGE_RECEIPT.json and the unchanged authoritative M52 v2 activation/grant/preflight documents. Reinspect actual Git state and preserve existing owner changes.

Goal: prepare the next exact PostgreSQL integration/activation review after M5.2-A, without broadening schema admission, content release or model domain. Choose only the scope the owner explicitly approves:

A. Prepare a disposable PostgreSQL test plan: exact new cluster path, database, role set, version/hash probes, private transport/port, synthetic authentication, lifecycle, output/cleanup and recovery. Separate generic repository tests from v2 real target-boundary tests. Stop for approval before creating or connecting. Do not patch guards, mint fake receipts or reuse old trust/default-port main/CLI fixtures as activation proof.

B. Review persistent m52-local-activation-v2 with current source closure (including schema_contract.py and account_repository.py) and original SQL/grants. Persistent activation, real Google credential use, invitations, real sessions, deletion and any service startup each remain separately authorized. No receipt or source hash is approval by itself.

Before implementation, list unresolved target/credential/source-hash and test assumptions and obtain the exact applicable scope. Do not install dependencies, access academic55433 or5432/5433, import anonymous history, load frozen models, connect shadow inference to real learners, activate analytics/official Judge/cloud or add any new migration. Preserve Phase0 and M5.2-A as historical evidence. Do not automatically start M5.3.

Deliver actual source/read-only findings or separately approved empirical test receipts, with PASS/PARTIAL/BLOCKED and all unexecuted checks clearly identified.

---

# Final source excerpts — actual paths and lines

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/schema_contract.py

SHA-256: 20438950f40450d378cff2ca4109e2851dbad161a1c320d19a3861a9ab98ae38

```text
1: """Current schema admission only; adding a migration never grants admission.
2: 
3: Legacy bearer repositories support 002/003. Account BFF requires exact 003 and
4: the exact revision-1 registry. Future capabilities need an explicit review.
5: No database, environment, credential or filesystem access occurs here.
6: """
7: LEGACY_SCHEMA_HEADS = frozenset(('002', '003'))
8: ACCOUNT_SCHEMA_HEAD = '003'
9: REGISTRY_COLUMNS = ('activity_id', 'content_revision', 'assessment_revision',
10:                     'lesson_id', 'release_id')
11: 
12: 
13: def admits_head(head, *, account):
14:     return head == ACCOUNT_SCHEMA_HEAD if account else head in LEGACY_SCHEMA_HEADS
15: 
16: 
17: def expected_registry_rows(catalog):
18:     # Literal revision 1 intentionally preserves current runtime admission.
19:     # Editing a catalog revision alone must not silently admit a new release.
20:     return {(activity, '1', '1', meta['lessonId'], catalog['releaseId'])
21:             for activity, meta in catalog['activities'].items()}
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/runtime.py

SHA-256: 1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413

```text
1: """Explicit PostgreSQL composition shared by legacy bearer and Google BFF adapters.
2: No synthetic identity flags or implicit migrations are provided.
3: """
4: from dataclasses import dataclass
5: from .identity import IdentityService
6: from .postgres import PostgresLearningService
7: from .service import SyncError
8: from .schema_contract import admits_head, expected_registry_rows, REGISTRY_COLUMNS
9: @dataclass
10: class LearningRuntime:
11:     identity:IdentityService
12:     learning:PostgresLearningService
13:     def readiness(self):
14:         with self.learning.database.transaction() as db:
15:             row=db.execute('SELECT version_num FROM public.alembic_version').fetchone()
16:             account=hasattr(self.identity,'authenticate_request')
17:             if not row or not admits_head(row['version_num'],account=account):raise SyncError('migration_required',503)
18:             if account:
19:                 from .account_contracts import CATALOG
20:                 rows=db.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions').fetchall()
21:                 if {tuple(r[c] for c in REGISTRY_COLUMNS) for r in rows}!=expected_registry_rows(CATALOG):raise SyncError('content_registry_unavailable',503)
22:         return dict(version=1,ready=True,identityReady=True,postgresRepositoryReady=True,distributedAdmissionReady=True,
23:           registrationEnabled=False,anonymousLearning='local-only',blockers=[],scope='configured resource server; sign-in UI/provider enrollment are separate gates')
24:     def close(self):
25:         if hasattr(self.identity,'close'):self.identity.close()
26:         self.learning.database.close()
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_repository.py

SHA-256: f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299

```text
1: """M5.2 extension of the existing repository, event log and owner transaction."""
2: import math
3: from contextlib import contextmanager
4: from psycopg.types.json import Jsonb
5: from .postgres import PostgresLearningService, wire, EXPORT_COLUMNS
6: from .service import SyncError, digest
7: from .account_contracts import SessionV2, BatchV2, ACTIVITIES, CATALOG, checkpoint, expected_answer
8: 
9: PROGRESS_COLUMNS='activity_id,content_revision,assessment_revision,stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at'
10: class AccountLearningService(PostgresLearningService):
11:     export_columns={**EXPORT_COLUMNS,
12:       'learning_sessions':EXPORT_COLUMNS['learning_sessions']+',content_revision,assessment_revision',
13:       'lesson_progress':PROGRESS_COLUMNS,'assessment_attempts':EXPORT_COLUMNS['assessment_attempts']+',authority'}
14:     erase_tables=('lesson_progress',)+PostgresLearningService.erase_tables
15:     @contextmanager
16:     def transaction(self,p):
17:         with super().transaction(p) as (db,g):
18:             # Lock admission for the entire write. Revocation uses the same user->invite order.
19:             ok=db.execute('''SELECT i.id FROM invitations i JOIN app_sessions s ON s.invitation_id=i.id
20:               WHERE s.token_hash=%s AND s.tenant_id=%s AND s.user_id=%s AND s.generation=%s
21:               AND s.expires_at>now() AND i.revoked_at IS NULL AND i.expires_at>now() FOR SHARE OF i,s''',
22:               (p.session_hash,p.tenant_id,p.user_id,g)).fetchone()
23:             if not ok:raise SyncError('session_expired',401)
24:             yield db,g
25:     def create(self,p,b):
26:         if not isinstance(b,SessionV2):return super().create(p,b)
27:         with self.transaction(p) as (db,g):
28:             if g!=b.generation:raise SyncError('generation_invalidated',410)
29:             meta=ACTIVITIES[b.activityId]
30:             published=db.execute('SELECT release_id,lesson_id FROM content_revisions WHERE activity_id=%s AND content_revision=%s AND assessment_revision=%s',(b.activityId,b.contentRevision,b.assessmentRevision)).fetchone()
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/local_gate.py

SHA-256: c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4

```text
1: """Local Gate DB v2 boundaries. No connection, process launch or filesystem write.
2: 
3: This module deliberately uses only the standard library. Errors contain stable
4: codes, never connection strings, paths supplied by a caller, or credentials.
5: """
6: import json
7: import os
8: from pathlib import Path
9: import stat
10: 
11: DATA = Path('/Users/mingyi/.local/share/vibelearning-ai/postgres17')
12: SOCKET = Path('/Users/mingyi/.local/run/vibelearning-ai')
13: LOG = DATA.parent / 'postgresql17.log'
14: PRIVATE = Path('/Users/mingyi/.config/vibelearning-ai/m52')
15: RECEIPT = PRIVATE / 'cluster-identity.json'
16: PASSFILES = {name: PRIVATE / (name + '.pgpass') for name in
17:              ('runtime', 'inviter', 'migration', 'bootstrap')}
18: PROFILES = {
19:     'bootstrap': ('postgres', 'vl_bootstrap'),
20:     'migration': ('vibelearning_beta', 'vl_migrator'),
21:     'runtime': ('vibelearning_beta', 'vl_beta_app'),
22:     'inviter': ('vibelearning_beta', 'vl_beta_inviter'),
23: }
24: 
25: 
26: class GateError(ValueError):
27:     pass
28: 
29: 
30: def reject_libpq_environment(env):
31:     # Also reject PGPASSWORD, PGOPTIONS, PGPASSFILE, PGSYSCONFDIR, etc.
32:     if any(str(key).upper().startswith('PG') for key in env):
33:         raise GateError('gate_inherited_libpq_environment')
34: 
35: 
36: def connection_parameters(parsed, profile, env):
37:     """Validate parsed conninfo BEFORE constructing a pool/driver connection.
38: 
39:     Passwords, service, hostaddr, options, multi-host and URI extras are forbidden.
40:     Authentication is supplied separately, never by implicit libpq defaults.
41:     """
42:     reject_libpq_environment(env)
43:     if profile not in PROFILES:
44:         raise GateError('gate_unknown_profile')
45:     database, role = PROFILES[profile]
46:     expected = dict(host=str(SOCKET), port='55432', dbname=database, user=role)
47:     if dict(parsed) != expected:
48:         raise GateError('gate_exact_connection_profile_required')
49:     return {**expected, 'hostaddr': '', 'connect_timeout': 2,
50:             'application_name': 'vibelearning-m52-' + profile}
51: 
52: 
53: def checked_path(path, *, directory=False, absent=False, uid=None):
54:     """lstat every existing component; do not chmod or follow secret symlinks.
55: 
56:     Ancestors may be root-owned, but cannot be group/world writable. The target
57:     is owned by this UID and exactly 0700 (directory) or 0600 (regular file).
58:     """
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_config.py

SHA-256: ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51

```text
1: """Explicit M5.2 composition. Never runs migrations or falls back to SQLite/memory."""
2: import os
3: from urllib.parse import urlparse
4: from uuid import UUID
5: from psycopg.conninfo import conninfo_to_dict
6: from .postgres import PostgresDatabase
7: from .account_repository import AccountLearningService
8: from .bff import BFFIdentity
9: from .oidc import GoogleOIDC
10: from .runtime import LearningRuntime
11: from .local_gate import (GateError, connection_parameters, credential_path,
12:                          validate_live_files, verify_connection, reject_libpq_environment)
13: 
14: def configured_runtime(env=None):
15:     env=os.environ if env is None else env
16:     if env.get('M52_ENABLED')!='true':return None
17:     names=['M52_DATABASE_DSN','M52_GOOGLE_CLIENT_ID','M52_GOOGLE_CLIENT_SECRET','M52_GOOGLE_REDIRECT_URI','M52_FRONTEND_ORIGIN','M52_BACKEND_ORIGIN','M52_SESSION_ENCRYPTION_KEY','M52_BETA_TENANT_ID']
18:     if any(not env.get(k) for k in names):raise ValueError('m52_configuration_incomplete')
19:     # Both process environment and injected configuration are checked before a pool
20:     # can open. Never surface parser exceptions containing a supplied DSN.
21:     reject_libpq_environment(os.environ)
22:     try:
23:         conn=connection_parameters(conninfo_to_dict(env['M52_DATABASE_DSN']),'runtime',env)
24:     except Exception:
25:         raise GateError('gate_exact_connection_profile_required') from None
26:     passfile=credential_path('runtime')
27:     validate_live_files()
28:     front,back=(env['M52_'+k+'_ORIGIN'] for k in ('FRONTEND','BACKEND'))
29:     for origin in (front,back):
30:         u=urlparse(origin)
31:         if u.username or u.password or u.path or u.query or u.fragment or not u.hostname or (u.scheme!='https' and not (u.scheme=='http' and u.hostname in ('localhost','127.0.0.1'))):raise ValueError('unsafe_origin')
32:     if urlparse(front).hostname!=urlparse(back).hostname:raise ValueError('same_host_bff_proxy_required')
33:     if env['M52_GOOGLE_REDIRECT_URI']!=back+'/api/auth/google/callback':raise ValueError('callback_origin_mismatch')
34:     tenant=str(UUID(env['M52_BETA_TENANT_ID']))
35:     db=PostgresDatabase('',connection_kwargs={**conn,'passfile':passfile},
36:       connection_guard=lambda connection:verify_connection(connection,'runtime'))
37:     provider=None
38:     try:
39:         # Reject an unverified live connection before contacting the IdP.
40:         with db.transaction():pass
41:         provider=GoogleOIDC(env['M52_GOOGLE_CLIENT_ID'],env['M52_GOOGLE_CLIENT_SECRET'],env['M52_GOOGLE_REDIRECT_URI'])
42:         provider.refresh()
43:         identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin=front,backend_origin=back,encryption_key=env['M52_SESSION_ENCRYPTION_KEY'])
44:         runtime=LearningRuntime(identity,AccountLearningService(db));runtime.readiness();return runtime
45:     except Exception:
46:         if provider is not None:provider.close()
47:         db.close();raise
```

## /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/state.ts

SHA-256: 1b64c7cbbdf98c6f4914a6651ea3218d742e18c630975b5e26c90bb21f531621

```text
1: import {createStore} from 'zustand/vanilla';
2: import contract from '../../../shared/learning-sync-v2.json';
3: import {setLearningOwner} from '../sync/scope';
4: import {createAccountHttp,LearningHttpError} from '../sync/http';
5: export const syncedActivity=(id:string)=>Object.hasOwn(contract.activities,id);
6: export interface Account {accountId:string;generation:number;expiresAt:number;csrfToken:string}
7: export interface Progress {activity_id:string;content_revision:string;assessment_revision:string;stage:number;completed_stages:number[];prediction_attempts:number;practice_attempts:number;prediction_correct:boolean;practice_correct:boolean;explored:boolean;completed:boolean;checkpoint:Record<string,unknown>;revision:number;last_activity_at:number}
8: export type AuthState='anonymous'|'signing-in'|'authenticated'|'not-invited'|'session-expired'|'unavailable'|'offline'|'signing-out';
9: export const accountStore=createStore(()=>({state:'anonymous' as AuthState,account:null as Account|null,epoch:0}));
10: let controller=new AbortController();
11: export const accountRequest=<T>(path:string,method='GET',body?:unknown)=>createAccountHttp(()=>accountStore.getState().account?.csrfToken??null,controller.signal)<T>(path,method,body);
12: export function clearAccount(state:AuthState){controller.abort();controller=new AbortController();setLearningOwner(null);accountStore.setState(s=>({state,account:null,epoch:s.epoch+1}));}
13: export async function refreshAccount(){const epoch=accountStore.getState().epoch;try{const value=await accountRequest<Account>('/auth/me');if(epoch!==accountStore.getState().epoch)return;
14:  if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/.test(value.accountId)||!Number.isSafeInteger(value.generation)||typeof value.csrfToken!=='string')throw Error('invalid_identity_response');
15:  const old=accountStore.getState().account;
16:  if(old&&(old.accountId!==value.accountId||old.generation!==value.generation)){clearAccount('anonymous');}
17:  accountStore.setState({state:'authenticated',account:value});
18:  }catch(e){if(epoch!==accountStore.getState().epoch)return;if(!navigator.onLine){accountStore.setState({state:'offline'});return;}
19:  clearAccount(e instanceof LearningHttpError&&e.status===401?(accountStore.getState().account?'session-expired':'anonymous'):'unavailable');}}
20: export async function logout(){controller.abort();controller=new AbortController();accountStore.setState(s=>({state:'signing-out',epoch:s.epoch+1}));try{await accountRequest('/auth/logout','POST',{});clearAccount('anonymous');}catch{accountStore.setState({state:'unavailable'});throw Error('logout_not_confirmed');}}
```

## /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/useLearning.ts

SHA-256: 1b890d85e6cacd649032e146ef80c2f001eb66003673deda35e7c3aee84560c9

```text
1: import {checkpointAnswer} from './checkpoint';
2: import {useCallback,useEffect,useRef,useState} from 'react';
3: import {useStore} from 'zustand';
4: import {accountStore,accountRequest,refreshAccount,type Progress} from './state';
5: import {createAccountQueue,type LearningFact} from '../sync/queue';
6: import {LearningHttpError} from '../sync/http';
7: export const emptyProgress=(id:string):Progress=>({activity_id:id,content_revision:'1',assessment_revision:'1',stage:0,completed_stages:[],prediction_attempts:0,practice_attempts:0,prediction_correct:false,practice_correct:false,explored:false,completed:false,checkpoint:{},revision:0,last_activity_at:0});
8: interface Dashboard {generation:number;progress:Progress[]}
9: type Ack={version:number;generation:number;revision:number;progress:Progress;receipts:{id:string;sequence:number}[]};
10: export function useAccountLearning(id:string){
11:  const {account,epoch}=useStore(accountStore),[progress,setProgress]=useState(()=>emptyProgress(id)),[status,setStatus]=useState('loading'),[ready,setReady]=useState(false),[pending,setPending]=useState(0),[error,setError]=useState('');
12:  const queue=useRef<ReturnType<typeof createAccountQueue>|null>(null),busy=useRef(false),alive=useRef(true),retry=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),baseline=useRef<Progress>(emptyProgress(id)),tick=useRef<()=>Promise<void>>(async()=>{});
13:  const valid=()=>alive.current&&epoch===accountStore.getState().epoch&&account?.accountId===accountStore.getState().account?.accountId&&account?.generation===accountStore.getState().account?.generation&&accountStore.getState().state!=='signing-out';
14:  const project=useCallback((base:Progress,events:LearningFact[])=>{const p=structuredClone(base);for(const e of events){const x=e.payload;
15:  if(x.checkpoint)p.checkpoint=x.checkpoint;
16:  if(e.eventType==='stage_completed')p.stage=x.stage??0;
17:  if(e.eventType==='exploration_observed')p.explored=true;
18:  if(e.eventType==='lesson_completed')p.completed=true;
19:  // Numerical results remain provisional until independently acknowledged by the backend.
20:  if(e.eventType==='prediction_submitted'){p.prediction_attempts++;try{const n=checkpointAnswer(id,x.checkpoint!,false);p.prediction_correct||=Number.isFinite(n)&&Math.abs(n-x.answer!)<=1e-6*Math.max(1,Math.abs(n));}catch{/* unavailable model */}}
21:  if(e.eventType==='practice_submitted'){p.practice_attempts++;try{const n=checkpointAnswer(id,x.checkpoint!,true);p.practice_correct||=Number.isFinite(n)&&Math.abs(n-x.answer!)<=1e-6*Math.max(1,Math.abs(n));}catch{/* unavailable model */}}
22:  }return p;},[id]);
23:  useEffect(()=>{
24:   alive.current=true;baseline.current=emptyProgress(id);setReady(false);setStatus('loading');setProgress(emptyProgress(id));
25:   if(!account)return;
26:   try{queue.current=createAccountQueue(account.accountId,account.generation,id,localStorage);setPending(queue.current.snapshot().events.length);}catch{setStatus('storage-error');setError('queue_unavailable');return;}
27:   const refresh=async()=>{try{const data=await accountRequest<Dashboard>('/v1/learning/progress/'+id);if(!valid())return;
28:    if(data.generation!==account.generation){setStatus('generation-conflict');return;}
29:    baseline.current=data.progress[0]??emptyProgress(id);if(queue.current!.snapshot().revision===0)queue.current!.rebase(0,baseline.current.revision);setProgress(project(baseline.current,queue.current!.snapshot().events));setReady(true);setStatus(queue.current!.snapshot().events.length?'pending':'server-acknowledged');void tick.current();
30:    }catch{if(valid()){setStatus('unavailable');setError('server_state_required');}}};
31:   tick.current=async()=>{
32:    const q=queue.current;if(!q||busy.current||!valid())return;
33:    if(!navigator.onLine){setStatus('pending');return;}
34:    const s=q.snapshot();if(!s.events.length)return;busy.current=true;let blocked=false;setStatus('syncing');
35:    try{await accountRequest('/v1/learning/sessions','POST',{version:2,sessionId:s.sessionId,generation:s.generation,activityId:id,contentRevision:'1',assessmentRevision:'1'});if(!valid())return;
36:     const events=s.events.slice(0,2);const ack=await accountRequest<Ack>('/v1/learning/events','POST',{version:2,sessionId:s.sessionId,generation:s.generation,expectedRevision:s.revision,progressRevision:s.progressRevision,events});if(!valid())return;
37:     try{q.acknowledge(ack,events);}catch{blocked=true;setStatus('storage-error');setError('ack_storage_failed');return;}baseline.current=ack.progress;setProgress(project(ack.progress,q.snapshot().events));setPending(q.snapshot().events.length);setStatus(q.snapshot().events.length?'pending':'server-acknowledged');retry.current=0;
38:    }catch(e){if(!valid())return;
39:     if(e instanceof LearningHttpError&&e.status===409){blocked=true;
40:      // Rebase sequence metadata only; backend still validates every pending semantic fact.
41:      try{const [data,session]=await Promise.all([accountRequest<Dashboard>('/v1/learning/progress/'+id),accountRequest<{session:{revision:number}}>('/v1/learning/sessions/'+s.sessionId)]);if(!valid())return;q.rebase(session.session.revision,data.progress[0]?.revision??0);baseline.current=data.progress[0]??emptyProgress(id);setStatus('conflict-review');setError('concurrent_progress_retry_required');}catch{setStatus('unavailable');}
42:     }else if(e instanceof LearningHttpError&&[401,403,410,422].includes(e.status)){blocked=true;setStatus('blocked');setError(e.code);if(e.status===401)void refreshAccount();}
43:     else{setStatus('pending');retry.current++;}
44:    }finally{busy.current=false;if(valid()&&!blocked&&retry.current>0&&queue.current?.snapshot().events.length){clearTimeout(timer.current);timer.current=setTimeout(()=>{if(retry.current)void tick.current();},Math.min(30000,1000*2**Math.min(retry.current,5)*(.75+Math.random()*.5)));}}
45:    if(valid()&&!blocked&&q.snapshot().events.length&&retry.current===0)timer.current=setTimeout(()=>void tick.current(),50);
46:   };
47:   const online=()=>{retry.current=1;void tick.current();};window.addEventListener('online',online);void refresh();
48:   return()=>{alive.current=false;queue.current=null;clearTimeout(timer.current);window.removeEventListener('online',online);};
49:  },[id,account?.accountId,account?.generation,epoch,project]);
50:  const append=(eventType:LearningFact['eventType'],payload:LearningFact['payload'])=>{
51:   if(!ready||!valid()||!queue.current||['blocked','storage-error','generation-conflict','conflict-review'].includes(status))return false;
52:   try{queue.current.append({id:crypto.randomUUID(),idempotencyKey:crypto.randomUUID(),eventVersion:2,eventType,occurredAt:Date.now(),payload});setPending(queue.current.snapshot().events.length);setProgress(project(baseline.current,queue.current.snapshot().events));setStatus('pending');void tick.current();return true;}catch{setStatus('storage-error');setError('offline_write_failed');return false;}
53:  };
54:  return {progress,status,pending,error,ready,append,retry:()=>void tick.current()};
55: }
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/ml_lab/worker.py

SHA-256: 61b9ef94efcb6c97ddaa56b475c0c659ba149d944798f8591dbba115a9fcd478

```text
9:         raise ValueError('python_version_mismatch')
10:     actual = {name: importlib.metadata.version(name) for name in CONTRACT['dependencies']}
11:     if actual != CONTRACT['dependencies']:
12:         raise ValueError('dependency_version_mismatch')
13:     blobs = {}
14:     for rel, expected in CONTRACT['files'].items():
15:         path = root / rel
16:         if path.is_symlink() or not path.is_file() or not path.resolve().is_relative_to(root):
17:             raise ValueError('artifact_path_invalid')
18:         content = path.read_bytes()
19:         if hashlib.sha256(content).hexdigest() != expected:
20:             raise ValueError('artifact_integrity_failed')
21:         # Deserialize exactly the bytes just verified, avoiding a reopen race.
22:         if rel.endswith('.joblib') or rel.endswith('.json'):
23:             blobs[rel] = content
24:     return blobs, actual
25: 
26: def clean(value):
27:     if not isinstance(value,type) and hasattr(value, 'tolist'): return clean(value.tolist())
28:     if isinstance(value, dict): return {str(k): clean(v) for k,v in value.items()}
29:     if isinstance(value, (list,tuple)): return [clean(v) for v in value]
30:     if value is None or isinstance(value,(str,bool,int,float)): return value
31:     return str(value)
32: 
33: def validate(data, texts):
34:     if set(data) != {'operation','features','problem_id'}: raise ValueError('invalid_request')
35:     features = data['features']
36:     if not isinstance(features,list) or len(features)!=6: raise ValueError('invalid_features')
37:     for value, rule in zip(features, CONTRACT['features']):
38:         if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value): raise ValueError('invalid_features')
39:         if not rule['minimum'] <= value <= rule['maximum'] or (rule['integer'] and value != int(value)): raise ValueError('feature_out_of_range')
40:     if features[4] not in (.25,.5,.75): raise ValueError('invalid_difficulty')
41:     if data['problem_id'] not in texts: raise ValueError('unknown_problem')
42:     return features
43: 
44: def policy(risk):
45:     mode = 'Foundation' if risk >= .65 else 'Visualization' if risk >= .4 else 'Mastery'
46:     return {'mode':mode,'recommended_difficulty':'introductory' if risk>=.4 else 'intermediate','advisory_only':True,'certified_mastery':False}
47: 
48: def run(root, data):
49:     blobs, versions = verify(root)
50:     # No scientific imports/deserialization before compatibility and integrity checks.
51:     import joblib
52:     import numpy as np
53:     from sklearn.exceptions import InconsistentVersionWarning
54:     warnings.simplefilter('error', InconsistentVersionWarning)
55:     texts = json.loads(blobs['inputs/problem_text.json'])
56:     operation = data.get('operation')
```

## ACCEPTANCE.json

```json
{
  "milestone": "M5.2-A",
  "date": "2026-12-07",
  "verdict": "PASS",
  "scope": "source/pure-contract only; NOT database activation, real OAuth, production readiness or real-learner ML validity",
  "criteria": [
    {
      "criterion": "Authorized source scope complete",
      "status": "PASS",
      "evidence": "Two surgical existing-file changes and four new source/test files; no vertical slice implementation"
    },
    {
      "criterion": "Owner and academic preservation",
      "status": "PASS",
      "evidence": "1114 baseline files, exact inverse patch proof,38 academic index hashes,16 ML pins"
    },
    {
      "criterion": "Security and exact schema admission",
      "status": "PASS",
      "evidence": "Guard sources/SQL unchanged;42 gate and admission/config mock tests; no004 support"
    },
    {
      "criterion": "Confirmed in-scope omission repaired",
      "status": "PASS",
      "evidence": "Account session revisions exported; legacy export unchanged"
    },
    {
      "criterion": "New/affected pure tests and typecheck",
      "status": "PASS",
      "evidence": "97 unique scoped tests, TypeScript noEmit exit0"
    },
    {
      "criterion": "Migration compatibility documented",
      "status": "PASS",
      "evidence": "02 plus61-reference machine inventory"
    },
    {
      "criterion": "Reproducible content identity inventory",
      "status": "PASS",
      "evidence": "Executable current TS projection; repeat7 pass and identical SHA"
    },
    {
      "criterion": "Export/deletion dispositions explicit",
      "status": "PASS",
      "evidence": "04, recording-fake owner/generation/replay checks and jsdom delayed response tests"
    },
    {
      "criterion": "ML discrepancy preserved and documented",
      "status": "PASS",
      "evidence": "Max14 still rejects15; no coercion/loading; proposed abstention fixtures"
    },
    {
      "criterion": "First slice plan ready for review",
      "status": "PASS",
      "evidence": "11-step deterministic-first plan; ML target mismatch explicit"
    }
  ],
  "tests": {
    "date": "2026-12-07",
    "status": "PASS",
    "unique_tests_passed": 97,
    "results": [
      {
        "name": "foundation",
        "command": "PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B -m unittest discover -s backend/tests -p m52_foundation_unit.py -v",
        "log": "TEST_FOUNDATION.log",
        "status": "PASS",
        "exit_status": 0,
        "passed": 33,
        "failed": 0,
        "skipped": 0,
        "deselected": 0,
        "scope": "pure/mocked repository, readiness, configuration and ML input contracts",
        "not_collected": "All other suites; not counted as skipped or deselected"
      },
      {
        "name": "gate",
        "command": "PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B -m unittest discover -s backend/tests -p test_m52_gate_v2_unit.py -v",
        "log": "TEST_GATE_V2.log",
        "status": "PASS",
        "exit_status": 0,
        "passed": 42,
        "failed": 0,
        "skipped": 0,
        "deselected": 0,
        "scope": "stdlib/synthetic filesystem/fake SQL; independent process audit hook",
        "not_collected": "All other suites; not counted as skipped or deselected"
      },
      {
        "name": "frontend",
        "command": "M52_A_CONTENT_INVENTORY=/Users/mingyi/Projects/vibelearning-ai/docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json frontend/node_modules/.bin/vitest run --root frontend src/curriculum/identityInventory.test.ts src/account/foundation.test.ts src/sync/account.test.ts",
        "log": "TEST_FRONTEND.log",
        "status": "PASS",
        "exit_status": 0,
        "passed": 22,
        "failed": 0,
        "skipped": 0,
        "deselected": 0,
        "scope": "pure TS catalogs and jsdom mocked HTTP/storage/hooks",
        "not_collected": "All other suites; not counted as skipped or deselected"
      },
      {
        "name": "TypeScript",
        "command": "frontend/node_modules/.bin/tsc --project frontend/tsconfig.json --noEmit",
        "log": "TEST_TYPESCRIPT.log",
        "status": "PASS",
        "exit_status": 0,
        "scope": "Static only; no emitted build or server",
        "passed": null,
        "failed": 0,
        "skipped": 0,
        "deselected": 0
      }
    ],
    "development_history": [
      {
        "check": "First TypeScript attempt",
        "exit_status": 1,
        "finding": "New test imported node standard-library typings absent from browser tsconfig",
        "resolution": "Existing Vitest typed importActual pattern; no dependency or tsconfig change; final typecheck passed"
      },
      {
        "check": "Initial foundation run",
        "passed": 28,
        "note": "Superseded by final33, not added to total"
      },
      {
        "check": "Frontend repeated during correction",
        "passed": 22,
        "note": "Final unique scope22; reruns not added to total"
      }
    ],
    "not_executed": [
      "Any PostgreSQL connection/lifecycle/SQL/migration/grant/RLS acceptance",
      "Full Pytest/Vitest suites, E2E or production build",
      "Real Google/invitations/user-data export or deletion",
      "Model deserialization, inference, training or environment activation",
      "Cloud/provider/network calls",
      "Future point-in-time feature builder or vertical slice"
    ]
  },
  "content_counts": {
    "declaredCourses": 50,
    "populatedCourses": 21,
    "plannedCourses": 29,
    "activityPlacements": 47,
    "distinctActivities": 47,
    "generatedLessons": 47,
    "modules": 21,
    "distinctConcepts": 55,
    "authoritativeActivities": 4,
    "legacyScopes": 5
  },
  "preservation": {
    "status": "PASS",
    "baseline_files": 1114,
    "unchanged_baseline_files": 1112,
    "expected_modified_existing_files": [
      "backend/app/learning_sync/runtime.py",
      "backend/app/learning_sync/account_repository.py"
    ],
    "unexpected_modified_or_missing_files": [],
    "unexpected_git_status": [],
    "new_source_files": [
      "backend/app/learning_sync/schema_contract.py",
      "backend/tests/m52_foundation_unit.py",
      "frontend/src/curriculum/identityInventory.test.ts",
      "frontend/src/account/foundation.test.ts"
    ],
    "academic_index_files_checked": 38,
    "academic_index_hashes_match": true,
    "ten_model_hashes_and_six_support_pins_match": true,
    "head_unchanged": true,
    "branch_unchanged": true,
    "preexisting_owner_edits_preserved": true,
    "private_files_read": false,
    "database_or_cloud_access": false
  },
  "no_new_migration": true,
  "schema_admission": {
    "legacy": [
      "002",
      "003"
    ],
    "account": [
      "003"
    ],
    "unknown": "REJECT",
    "account_registry": "exact four revision1 rows"
  },
  "stop_after": "M5.2-A; next milestones and activation not authorized",
  "remaining_empirical_checks": "NOT_EXECUTED: database/SCRAM/RLS/grants/locking/IdP/model inference/cloud/E2E/full regression",
  "remaining_decisions": [
    "Review source closure before Gate DB",
    "Approve exact disposable test scope if desired",
    "Persistent Gate DB v2 separate",
    "Real Google/real user invitations separate",
    "Serving domain15 and task/label equivalence separate",
    "Future event collection, privacy/lifecycle and M5.3 separate"
  ]
}
```

## CONTENT_IDENTITY_INVENTORY.json

```json
{
  "schemaVersion": 1,
  "kind": "read-only-current-content-identity-inventory",
  "counts": {
    "declaredCourses": 50,
    "populatedCourses": 21,
    "plannedCourses": 29,
    "activityPlacements": 47,
    "distinctActivities": 47,
    "generatedLessons": 47,
    "modules": 21,
    "distinctConcepts": 55,
    "authoritativeActivities": 4,
    "legacyScopes": 5
  },
  "stages": [
    "Objectives",
    "Concepts",
    "Prediction",
    "Exploration",
    "Practice",
    "Summary",
    "Completion"
  ],
  "courses": [
    {
      "id": "pro:math:single-variable-calculus",
      "lab": "math",
      "version": 1,
      "activityIds": [
        "math-derivatives",
        "math-functions",
        "math-integrals",
        "unit-circle"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:multivariable-calculus",
      "lab": "math",
      "version": 1,
      "activityIds": [
        "math-curvature",
        "math-surfaces"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": [
        "pro:ml:optimization"
      ]
    },
    {
      "id": "pro:math:linear-algebra",
      "lab": "math",
      "version": 1,
      "activityIds": [
        "math-eigensystem",
        "math-vectors"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:differential-equations",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:probability",
      "lab": "math",
      "version": 1,
      "activityIds": [
        "math-bayes",
        "math-probability"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:statistics",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:discrete-mathematics",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:numerical-methods",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:convex-optimization",
      "lab": "math",
      "version": 1,
      "activityIds": [
        "math-constrained-optimization"
      ],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:numerical-optimization",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra"
      ],
      "relatedCourseIds": [
        "pro:ml:optimization"
      ]
    },
    {
      "id": "pro:math:stochastic-processes",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:numerical-linear-algebra",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:advanced-probability",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:math:ml-mathematics",
      "lab": "math",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:classical-mechanics",
      "lab": "physics",
      "version": 1,
      "activityIds": [
        "harmonic-motion",
        "kepler-orbital-mechanics",
        "momentum-collisions"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:electromagnetism",
      "lab": "physics",
      "version": 1,
      "activityIds": [
        "lorentz-force-2d",
        "multi-zone-em",
        "uniform-electric-field"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:waves-optics",
      "lab": "physics",
      "version": 1,
      "activityIds": [
        "double-slit-interference"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:thermodynamics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:modern-physics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:computational-physics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:analytical-mechanics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:physics:classical-mechanics"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:electrodynamics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:physics:classical-mechanics"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:quantum-mechanics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:physics:classical-mechanics"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:statistical-mechanics",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:physics:classical-mechanics"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:physics:numerical-simulation",
      "lab": "physics",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:physics:classical-mechanics"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:data-structures",
      "lab": "cs",
      "version": 1,
      "activityIds": [
        "binary-tree-traversal",
        "bst",
        "hash-table",
        "min-heap",
        "reverse-linked-list"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:algorithms",
      "lab": "cs",
      "version": 1,
      "activityIds": [
        "binary-search",
        "heap-sort",
        "quick-sort"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:computer-organization",
      "lab": "cs",
      "version": 1,
      "activityIds": [
        "computer-hardware",
        "cpu-gpu-transfer"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:operating-systems",
      "lab": "cs",
      "version": 1,
      "activityIds": [
        "boot-sequence",
        "process-threads",
        "system-call",
        "virtual-memory"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:programming-languages",
      "lab": "cs",
      "version": 1,
      "activityIds": [
        "cpp-allocation",
        "cpp-call",
        "garbage-collection",
        "java-allocation",
        "java-method"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:compilers",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:database-systems",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:computer-networks",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:distributed-systems",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:computer-security",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:advanced-algorithms",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:consistency",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:advanced-os",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:parallel-systems",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:compiler-optimization",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:performance-engineering",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:cs:systems-security",
      "lab": "cs",
      "version": 1,
      "activityIds": [],
      "prerequisiteCourseIds": [
        "pro:cs:operating-systems"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:optimization",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-gradient-descent"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:neural-networks",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-neural-network"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:deep-learning",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-cnn"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:language-representation",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-embeddings",
        "ml-tokenization"
      ],
      "prerequisiteCourseIds": [],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:transformers",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-attention",
        "ml-transformers"
      ],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra",
        "pro:ml:language-representation"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:retrieval",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-rag"
      ],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra",
        "pro:ml:language-representation"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:inference",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-inference"
      ],
      "prerequisiteCourseIds": [
        "pro:math:linear-algebra",
        "pro:ml:language-representation"
      ],
      "relatedCourseIds": []
    },
    {
      "id": "pro:ml:evaluation",
      "lab": "ml",
      "version": 1,
      "activityIds": [
        "ml-evaluation"
      ],
      "prerequisiteCourseIds": [
        "pro:math:probability"
      ],
      "relatedCourseIds": []
    }
  ],
  "activities": [
    {
      "activityId": "binary-search",
      "lab": "cs",
      "courseId": "pro:cs:algorithms",
      "moduleId": "pro:cs:algorithms:core",
      "lessonId": "pro:lesson:binary-search",
      "conceptIds": [
        "search-invariant"
      ],
      "contextConceptId": "search-invariant",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=binary-search&topic=binary-search",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "binary-search:prediction:v1",
        "practiceItemId": "binary-search:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "binary-tree-traversal",
      "lab": "cs",
      "courseId": "pro:cs:data-structures",
      "moduleId": "pro:cs:data-structures:core",
      "lessonId": "pro:lesson:binary-tree-traversal",
      "conceptIds": [
        "tree-traversal"
      ],
      "contextConceptId": "tree-traversal",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=binary-tree-traversal&topic=binary-tree-traversal",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "binary-tree-traversal:prediction:v1",
        "practiceItemId": "binary-tree-traversal:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "boot-sequence",
      "lab": "cs",
      "courseId": "pro:cs:operating-systems",
      "moduleId": "pro:cs:operating-systems:core",
      "lessonId": "pro:lesson:boot-sequence",
      "conceptIds": [
        "boot-sequence-model"
      ],
      "contextConceptId": "boot-sequence-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=boot-sequence&topic=boot-sequence",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "boot-sequence:prediction:v1",
        "practiceItemId": "boot-sequence:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "bst",
      "lab": "cs",
      "courseId": "pro:cs:data-structures",
      "moduleId": "pro:cs:data-structures:core",
      "lessonId": "pro:lesson:bst",
      "conceptIds": [
        "bst-order"
      ],
      "contextConceptId": "bst-order",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=bst&topic=bst",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "bst:prediction:v1",
        "practiceItemId": "bst:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "computer-hardware",
      "lab": "cs",
      "courseId": "pro:cs:computer-organization",
      "moduleId": "pro:cs:computer-organization:core",
      "lessonId": "pro:lesson:computer-hardware",
      "conceptIds": [
        "computer-hardware-model"
      ],
      "contextConceptId": "computer-hardware-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=computer-hardware&topic=computer-hardware",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "computer-hardware:prediction:v1",
        "practiceItemId": "computer-hardware:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "cpp-allocation",
      "lab": "cs",
      "courseId": "pro:cs:programming-languages",
      "moduleId": "pro:cs:programming-languages:core",
      "lessonId": "pro:lesson:cpp-allocation",
      "conceptIds": [
        "cpp-allocation-model"
      ],
      "contextConceptId": "cpp-allocation-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=cpp-allocation&topic=cpp-allocation",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "cpp-allocation:prediction:v1",
        "practiceItemId": "cpp-allocation:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "cpp-call",
      "lab": "cs",
      "courseId": "pro:cs:programming-languages",
      "moduleId": "pro:cs:programming-languages:core",
      "lessonId": "pro:lesson:cpp-call",
      "conceptIds": [
        "cpp-call-model"
      ],
      "contextConceptId": "cpp-call-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=cpp-call&topic=cpp-call",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "cpp-call:prediction:v1",
        "practiceItemId": "cpp-call:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "cpu-gpu-transfer",
      "lab": "cs",
      "courseId": "pro:cs:computer-organization",
      "moduleId": "pro:cs:computer-organization:core",
      "lessonId": "pro:lesson:cpu-gpu-transfer",
      "conceptIds": [
        "cpu-gpu-transfer-model"
      ],
      "contextConceptId": "cpu-gpu-transfer-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=cpu-gpu-transfer&topic=cpu-gpu-transfer",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "cpu-gpu-transfer:prediction:v1",
        "practiceItemId": "cpu-gpu-transfer:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "double-slit-interference",
      "lab": "physics",
      "courseId": "pro:physics:waves-optics",
      "moduleId": "pro:physics:waves-optics:core",
      "lessonId": "pro:lesson:double-slit-interference",
      "conceptIds": [
        "wave-interference"
      ],
      "contextConceptId": "wave-interference",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=double-slit-interference&topic=double-slit-interference",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "double-slit-interference:prediction:v1",
        "practiceItemId": "double-slit-interference:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "garbage-collection",
      "lab": "cs",
      "courseId": "pro:cs:programming-languages",
      "moduleId": "pro:cs:programming-languages:core",
      "lessonId": "pro:lesson:garbage-collection",
      "conceptIds": [
        "garbage-collection-model"
      ],
      "contextConceptId": "garbage-collection-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=garbage-collection&topic=garbage-collection",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "garbage-collection:prediction:v1",
        "practiceItemId": "garbage-collection:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "harmonic-motion",
      "lab": "physics",
      "courseId": "pro:physics:classical-mechanics",
      "moduleId": "pro:physics:classical-mechanics:core",
      "lessonId": "pro:lesson:harmonic-motion",
      "conceptIds": [
        "restoring-force"
      ],
      "contextConceptId": "restoring-force",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=harmonic-motion&topic=harmonic-motion&module=harmonic-motion",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "harmonic-motion:prediction:v1",
        "practiceItemId": "harmonic-motion:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "hash-table",
      "lab": "cs",
      "courseId": "pro:cs:data-structures",
      "moduleId": "pro:cs:data-structures:core",
      "lessonId": "pro:lesson:hash-table",
      "conceptIds": [
        "hash-collisions"
      ],
      "contextConceptId": "hash-collisions",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=hash-table&topic=hash-table",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "hash-table:prediction:v1",
        "practiceItemId": "hash-table:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "heap-sort",
      "lab": "cs",
      "courseId": "pro:cs:algorithms",
      "moduleId": "pro:cs:algorithms:core",
      "lessonId": "pro:lesson:heap-sort",
      "conceptIds": [
        "heap-order"
      ],
      "contextConceptId": "heap-order",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=heap-sort&topic=heap-sort",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "heap-sort:prediction:v1",
        "practiceItemId": "heap-sort:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "java-allocation",
      "lab": "cs",
      "courseId": "pro:cs:programming-languages",
      "moduleId": "pro:cs:programming-languages:core",
      "lessonId": "pro:lesson:java-allocation",
      "conceptIds": [
        "java-allocation-model"
      ],
      "contextConceptId": "java-allocation-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=java-allocation&topic=java-allocation",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "java-allocation:prediction:v1",
        "practiceItemId": "java-allocation:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "java-method",
      "lab": "cs",
      "courseId": "pro:cs:programming-languages",
      "moduleId": "pro:cs:programming-languages:core",
      "lessonId": "pro:lesson:java-method",
      "conceptIds": [
        "java-method-model"
      ],
      "contextConceptId": "java-method-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=java-method&topic=java-method",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "java-method:prediction:v1",
        "practiceItemId": "java-method:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "kepler-orbital-mechanics",
      "lab": "physics",
      "courseId": "pro:physics:classical-mechanics",
      "moduleId": "pro:physics:classical-mechanics:core",
      "lessonId": "pro:lesson:kepler-orbital-mechanics",
      "conceptIds": [
        "kepler-orbits"
      ],
      "contextConceptId": "kepler-orbits",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=kepler-orbital-mechanics&topic=kepler-orbital-mechanics",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "kepler-orbital-mechanics:prediction:v1",
        "practiceItemId": "kepler-orbital-mechanics:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "lorentz-force-2d",
      "lab": "physics",
      "courseId": "pro:physics:electromagnetism",
      "moduleId": "pro:physics:electromagnetism:core",
      "lessonId": "pro:lesson:lorentz-force-2d",
      "conceptIds": [
        "lorentz-direction"
      ],
      "contextConceptId": "lorentz-direction",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=lorentz-force-2d&topic=lorentz-force-2d",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "lorentz-force-2d:prediction:v1",
        "practiceItemId": "lorentz-force-2d:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-bayes",
      "lab": "math",
      "courseId": "pro:math:probability",
      "moduleId": "pro:math:probability:core",
      "lessonId": "pro:lesson:math-bayes",
      "conceptIds": [
        "math-bayes-model"
      ],
      "contextConceptId": "math-bayes-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-bayes&topic=math-bayes",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-bayes:prediction:v1",
        "practiceItemId": "math-bayes:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-constrained-optimization",
      "lab": "math",
      "courseId": "pro:math:convex-optimization",
      "moduleId": "pro:math:convex-optimization:core",
      "lessonId": "pro:lesson:math-constrained-optimization",
      "conceptIds": [
        "math-constrained-optimization-model"
      ],
      "contextConceptId": "math-constrained-optimization-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-constrained-optimization&topic=math-constrained-optimization",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-constrained-optimization:prediction:v1",
        "practiceItemId": "math-constrained-optimization:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-curvature",
      "lab": "math",
      "courseId": "pro:math:multivariable-calculus",
      "moduleId": "pro:math:multivariable-calculus:core",
      "lessonId": "pro:lesson:math-curvature",
      "conceptIds": [
        "math-curvature-model"
      ],
      "contextConceptId": "math-curvature-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-curvature&topic=math-curvature",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-curvature:prediction:v1",
        "practiceItemId": "math-curvature:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-derivatives",
      "lab": "math",
      "courseId": "pro:math:single-variable-calculus",
      "moduleId": "pro:math:single-variable-calculus:core",
      "lessonId": "pro:lesson:math-derivatives",
      "conceptIds": [
        "secant-derivative"
      ],
      "contextConceptId": "secant-derivative",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-derivatives&topic=math-derivatives",
      "legacyLesson": "mathDerivatives",
      "localAssessment": {
        "owner": "original-math-v1",
        "predictionItemId": "math-derivatives:prediction:v1",
        "practiceItemId": "math-derivatives:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": true,
        "releaseId": "m52-2026-11-23",
        "contentRevision": "1",
        "assessmentRevision": "1",
        "conceptId": "secant-derivative",
        "lessonId": "pro:lesson:math-derivatives",
        "assessmentIds": [
          "math-derivatives:prediction_submitted",
          "math-derivatives:practice_submitted"
        ],
        "assessmentVersion": 1,
        "authority": "server-validated-formative",
        "oracleSource": "backend/app/learning_sync/account_contracts.py:expected_answer"
      },
      "legacySyncScopes": [
        {
          "labId": "math",
          "topicId": "math-derivatives",
          "conceptId": "secant-derivative",
          "activityId": "mathDerivatives"
        }
      ]
    },
    {
      "activityId": "math-eigensystem",
      "lab": "math",
      "courseId": "pro:math:linear-algebra",
      "moduleId": "pro:math:linear-algebra:core",
      "lessonId": "pro:lesson:math-eigensystem",
      "conceptIds": [
        "math-eigensystem-model"
      ],
      "contextConceptId": "math-eigensystem-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-eigensystem&topic=math-eigensystem",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-eigensystem:prediction:v1",
        "practiceItemId": "math-eigensystem:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-functions",
      "lab": "math",
      "courseId": "pro:math:single-variable-calculus",
      "moduleId": "pro:math:single-variable-calculus:core",
      "lessonId": "pro:lesson:math-functions",
      "conceptIds": [
        "function-translations"
      ],
      "contextConceptId": "function-translations",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-functions&topic=math-functions",
      "legacyLesson": "mathFunctions",
      "localAssessment": {
        "owner": "original-math-v1",
        "predictionItemId": "math-functions:prediction:v1",
        "practiceItemId": "math-functions:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": [
        {
          "labId": "math",
          "topicId": "math-functions",
          "conceptId": "function-translations",
          "activityId": "mathFunctions"
        }
      ]
    },
    {
      "activityId": "math-integrals",
      "lab": "math",
      "courseId": "pro:math:single-variable-calculus",
      "moduleId": "pro:math:single-variable-calculus:core",
      "lessonId": "pro:lesson:math-integrals",
      "conceptIds": [
        "signed-area"
      ],
      "contextConceptId": "signed-area",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-integrals&topic=math-integrals",
      "legacyLesson": "mathIntegrals",
      "localAssessment": {
        "owner": "original-math-v1",
        "predictionItemId": "math-integrals:prediction:v1",
        "practiceItemId": "math-integrals:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": [
        {
          "labId": "math",
          "topicId": "math-integrals",
          "conceptId": "signed-area",
          "activityId": "mathIntegrals"
        }
      ]
    },
    {
      "activityId": "math-probability",
      "lab": "math",
      "courseId": "pro:math:probability",
      "moduleId": "pro:math:probability:core",
      "lessonId": "pro:lesson:math-probability",
      "conceptIds": [
        "discrete-statistics"
      ],
      "contextConceptId": "discrete-statistics",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-probability&topic=math-probability",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-probability:prediction:v1",
        "practiceItemId": "math-probability:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-surfaces",
      "lab": "math",
      "courseId": "pro:math:multivariable-calculus",
      "moduleId": "pro:math:multivariable-calculus:core",
      "lessonId": "pro:lesson:math-surfaces",
      "conceptIds": [
        "multivariable-gradient"
      ],
      "contextConceptId": "multivariable-gradient",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-surfaces&topic=math-surfaces",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-surfaces:prediction:v1",
        "practiceItemId": "math-surfaces:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "math-vectors",
      "lab": "math",
      "courseId": "pro:math:linear-algebra",
      "moduleId": "pro:math:linear-algebra:core",
      "lessonId": "pro:lesson:math-vectors",
      "conceptIds": [
        "matrix-transform"
      ],
      "contextConceptId": "matrix-transform",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=math-vectors&topic=math-vectors",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "math-vectors:prediction:v1",
        "practiceItemId": "math-vectors:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "min-heap",
      "lab": "cs",
      "courseId": "pro:cs:data-structures",
      "moduleId": "pro:cs:data-structures:core",
      "lessonId": "pro:lesson:min-heap",
      "conceptIds": [
        "min-heap-order"
      ],
      "contextConceptId": "min-heap-order",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=min-heap&topic=min-heap",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "min-heap:prediction:v1",
        "practiceItemId": "min-heap:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-attention",
      "lab": "ml",
      "courseId": "pro:ml:transformers",
      "moduleId": "pro:ml:transformers:core",
      "lessonId": "pro:lesson:ml-attention",
      "conceptIds": [
        "ml-attention-model"
      ],
      "contextConceptId": "ml-attention-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-attention&topic=ml-attention",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-attention:prediction:v1",
        "practiceItemId": "ml-attention:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": true,
        "releaseId": "m52-2026-11-23",
        "contentRevision": "1",
        "assessmentRevision": "1",
        "conceptId": "ml-attention-model",
        "lessonId": "pro:lesson:ml-attention",
        "assessmentIds": [
          "ml-attention:prediction_submitted",
          "ml-attention:practice_submitted"
        ],
        "assessmentVersion": 1,
        "authority": "server-validated-formative",
        "oracleSource": "backend/app/learning_sync/account_contracts.py:expected_answer"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-cnn",
      "lab": "ml",
      "courseId": "pro:ml:deep-learning",
      "moduleId": "pro:ml:deep-learning:core",
      "lessonId": "pro:lesson:ml-cnn",
      "conceptIds": [
        "ml-cnn-model"
      ],
      "contextConceptId": "ml-cnn-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-cnn&topic=ml-cnn",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-cnn:prediction:v1",
        "practiceItemId": "ml-cnn:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-embeddings",
      "lab": "ml",
      "courseId": "pro:ml:language-representation",
      "moduleId": "pro:ml:language-representation:core",
      "lessonId": "pro:lesson:ml-embeddings",
      "conceptIds": [
        "ml-embeddings-model"
      ],
      "contextConceptId": "ml-embeddings-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-embeddings&topic=ml-embeddings",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-embeddings:prediction:v1",
        "practiceItemId": "ml-embeddings:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-evaluation",
      "lab": "ml",
      "courseId": "pro:ml:evaluation",
      "moduleId": "pro:ml:evaluation:core",
      "lessonId": "pro:lesson:ml-evaluation",
      "conceptIds": [
        "ml-evaluation-model"
      ],
      "contextConceptId": "ml-evaluation-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-evaluation&topic=ml-evaluation",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-evaluation:prediction:v1",
        "practiceItemId": "ml-evaluation:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-gradient-descent",
      "lab": "ml",
      "courseId": "pro:ml:optimization",
      "moduleId": "pro:ml:optimization:core",
      "lessonId": "pro:lesson:ml-gradient-descent",
      "conceptIds": [
        "ml-regression",
        "ml-loss",
        "ml-gradient",
        "ml-learning-rate"
      ],
      "contextConceptId": "ml-gradient",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-gradient-descent&topic=ml-gradient-descent",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-gradient-descent:prediction:v1",
        "practiceItemId": "ml-gradient-descent:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-inference",
      "lab": "ml",
      "courseId": "pro:ml:inference",
      "moduleId": "pro:ml:inference:core",
      "lessonId": "pro:lesson:ml-inference",
      "conceptIds": [
        "ml-inference-model"
      ],
      "contextConceptId": "ml-inference-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-inference&topic=ml-inference",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-inference:prediction:v1",
        "practiceItemId": "ml-inference:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-neural-network",
      "lab": "ml",
      "courseId": "pro:ml:neural-networks",
      "moduleId": "pro:ml:neural-networks:core",
      "lessonId": "pro:lesson:ml-neural-network",
      "conceptIds": [
        "ml-network",
        "ml-forward",
        "ml-backprop",
        "ml-weights",
        "ml-classification",
        "ml-generalization"
      ],
      "contextConceptId": "ml-network",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-neural-network&topic=ml-neural-network",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-neural-network:prediction:v1",
        "practiceItemId": "ml-neural-network:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-rag",
      "lab": "ml",
      "courseId": "pro:ml:retrieval",
      "moduleId": "pro:ml:retrieval:core",
      "lessonId": "pro:lesson:ml-rag",
      "conceptIds": [
        "ml-rag-model"
      ],
      "contextConceptId": "ml-rag-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-rag&topic=ml-rag",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-rag:prediction:v1",
        "practiceItemId": "ml-rag:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-tokenization",
      "lab": "ml",
      "courseId": "pro:ml:language-representation",
      "moduleId": "pro:ml:language-representation:core",
      "lessonId": "pro:lesson:ml-tokenization",
      "conceptIds": [
        "ml-tokenization-model"
      ],
      "contextConceptId": "ml-tokenization-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-tokenization&topic=ml-tokenization",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-tokenization:prediction:v1",
        "practiceItemId": "ml-tokenization:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "ml-transformers",
      "lab": "ml",
      "courseId": "pro:ml:transformers",
      "moduleId": "pro:ml:transformers:core",
      "lessonId": "pro:lesson:ml-transformers",
      "conceptIds": [
        "ml-transformers-model"
      ],
      "contextConceptId": "ml-transformers-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=ml&course=ml-transformers&topic=ml-transformers",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "ml-transformers:prediction:v1",
        "practiceItemId": "ml-transformers:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "momentum-collisions",
      "lab": "physics",
      "courseId": "pro:physics:classical-mechanics",
      "moduleId": "pro:physics:classical-mechanics:core",
      "lessonId": "pro:lesson:momentum-collisions",
      "conceptIds": [
        "momentum-conservation"
      ],
      "contextConceptId": "momentum-conservation",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=momentum-collisions&topic=momentum-collisions",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "momentum-collisions:prediction:v1",
        "practiceItemId": "momentum-collisions:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "multi-zone-em",
      "lab": "physics",
      "courseId": "pro:physics:electromagnetism",
      "moduleId": "pro:physics:electromagnetism:core",
      "lessonId": "pro:lesson:multi-zone-em",
      "conceptIds": [
        "piecewise-fields"
      ],
      "contextConceptId": "piecewise-fields",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=multi-zone-em&topic=multi-zone-em",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "multi-zone-em:prediction:v1",
        "practiceItemId": "multi-zone-em:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "process-threads",
      "lab": "cs",
      "courseId": "pro:cs:operating-systems",
      "moduleId": "pro:cs:operating-systems:core",
      "lessonId": "pro:lesson:process-threads",
      "conceptIds": [
        "process-threads-model"
      ],
      "contextConceptId": "process-threads-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=process-threads&topic=process-threads",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "process-threads:prediction:v1",
        "practiceItemId": "process-threads:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "quick-sort",
      "lab": "cs",
      "courseId": "pro:cs:algorithms",
      "moduleId": "pro:cs:algorithms:core",
      "lessonId": "pro:lesson:quick-sort",
      "conceptIds": [
        "partition-recursion"
      ],
      "contextConceptId": "partition-recursion",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=quick-sort&topic=quick-sort",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "quick-sort:prediction:v1",
        "practiceItemId": "quick-sort:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "reverse-linked-list",
      "lab": "cs",
      "courseId": "pro:cs:data-structures",
      "moduleId": "pro:cs:data-structures:core",
      "lessonId": "pro:lesson:reverse-linked-list",
      "conceptIds": [
        "saved-successor"
      ],
      "contextConceptId": "saved-successor",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=reverse-linked-list&topic=reverse-linked-list",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "reverse-linked-list:prediction:v1",
        "practiceItemId": "reverse-linked-list:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": true,
        "releaseId": "m52-2026-11-23",
        "contentRevision": "1",
        "assessmentRevision": "1",
        "conceptId": "saved-successor",
        "lessonId": "pro:lesson:reverse-linked-list",
        "assessmentIds": [
          "reverse-linked-list:prediction_submitted",
          "reverse-linked-list:practice_submitted"
        ],
        "assessmentVersion": 1,
        "authority": "server-validated-formative",
        "oracleSource": "backend/app/learning_sync/account_contracts.py:expected_answer"
      },
      "legacySyncScopes": [
        {
          "labId": "cs",
          "topicId": "reverse-linked-list",
          "conceptId": "saved-successor",
          "activityId": "cs"
        }
      ]
    },
    {
      "activityId": "system-call",
      "lab": "cs",
      "courseId": "pro:cs:operating-systems",
      "moduleId": "pro:cs:operating-systems:core",
      "lessonId": "pro:lesson:system-call",
      "conceptIds": [
        "system-call-model"
      ],
      "contextConceptId": "system-call-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=system-call&topic=system-call",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "system-call:prediction:v1",
        "practiceItemId": "system-call:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "uniform-electric-field",
      "lab": "physics",
      "courseId": "pro:physics:electromagnetism",
      "moduleId": "pro:physics:electromagnetism:core",
      "lessonId": "pro:lesson:uniform-electric-field",
      "conceptIds": [
        "charge-direction"
      ],
      "contextConceptId": "charge-direction",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=physics&course=uniform-electric-field&topic=uniform-electric-field",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "uniform-electric-field:prediction:v1",
        "practiceItemId": "uniform-electric-field:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": true,
        "releaseId": "m52-2026-11-23",
        "contentRevision": "1",
        "assessmentRevision": "1",
        "conceptId": "charge-direction",
        "lessonId": "pro:lesson:uniform-electric-field",
        "assessmentIds": [
          "uniform-electric-field:prediction_submitted",
          "uniform-electric-field:practice_submitted"
        ],
        "assessmentVersion": 1,
        "authority": "server-validated-formative",
        "oracleSource": "backend/app/learning_sync/account_contracts.py:expected_answer"
      },
      "legacySyncScopes": [
        {
          "labId": "physics",
          "topicId": "uniform-electric-field",
          "conceptId": "charge-direction",
          "activityId": "physics"
        }
      ]
    },
    {
      "activityId": "unit-circle",
      "lab": "math",
      "courseId": "pro:math:single-variable-calculus",
      "moduleId": "pro:math:single-variable-calculus:core",
      "lessonId": "pro:lesson:unit-circle",
      "conceptIds": [
        "unit-circle-coordinates"
      ],
      "contextConceptId": "unit-circle-coordinates",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=math&course=unit-circle&topic=unit-circle",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "unit-circle:prediction:v1",
        "practiceItemId": "unit-circle:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    },
    {
      "activityId": "virtual-memory",
      "lab": "cs",
      "courseId": "pro:cs:operating-systems",
      "moduleId": "pro:cs:operating-systems:core",
      "lessonId": "pro:lesson:virtual-memory",
      "conceptIds": [
        "virtual-memory-model"
      ],
      "contextConceptId": "virtual-memory-model",
      "definitionVersion": 1,
      "progressVersion": 1,
      "href": "/?demo=local&lab=cs&course=virtual-memory&topic=virtual-memory",
      "legacyLesson": null,
      "localAssessment": {
        "owner": "local-formative-course-v1",
        "predictionItemId": "virtual-memory:prediction:v1",
        "practiceItemId": "virtual-memory:practice:v1",
        "version": 1,
        "authority": "deterministic-model",
        "mastery": false
      },
      "account": {
        "supported": false,
        "releaseId": null,
        "contentRevision": null,
        "assessmentRevision": null,
        "authority": "local-only; no account scorer claimed"
      },
      "legacySyncScopes": []
    }
  ],
  "legacySync": {
    "version": 1,
    "authority": "client-reported-only",
    "maxBatch": 20,
    "scopes": [
      {
        "labId": "math",
        "topicId": "math-functions",
        "conceptId": "function-translations",
        "activityId": "mathFunctions"
      },
      {
        "labId": "math",
        "topicId": "math-derivatives",
        "conceptId": "secant-derivative",
        "activityId": "mathDerivatives"
      },
      {
        "labId": "math",
        "topicId": "math-integrals",
        "conceptId": "signed-area",
        "activityId": "mathIntegrals"
      },
      {
        "labId": "physics",
        "topicId": "uniform-electric-field",
        "conceptId": "charge-direction",
        "activityId": "physics"
      },
      {
        "labId": "cs",
        "topicId": "reverse-linked-list",
        "conceptId": "saved-successor",
        "activityId": "cs"
      }
    ],
    "eventTypes": [
      "activity_opened",
      "interaction_recorded",
      "practice_attempted",
      "completion_reported"
    ]
  },
  "accountSync": {
    "version": 2,
    "releaseId": "m52-2026-11-23",
    "contentRevision": "1",
    "assessmentRevision": "1",
    "maxBatch": 10,
    "activities": {
      "ml-attention": {
        "lessonId": "pro:lesson:ml-attention",
        "conceptId": "ml-attention-model"
      },
      "math-derivatives": {
        "lessonId": "pro:lesson:math-derivatives",
        "conceptId": "secant-derivative"
      },
      "uniform-electric-field": {
        "lessonId": "pro:lesson:uniform-electric-field",
        "conceptId": "charge-direction"
      },
      "reverse-linked-list": {
        "lessonId": "pro:lesson:reverse-linked-list",
        "conceptId": "saved-successor"
      }
    }
  },
  "conceptEdges": [
    {
      "version": 1,
      "from": "math-vectors",
      "to": "ml-embeddings",
      "kind": "mathematical-foundation",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "math-vectors",
      "to": "ml-attention",
      "kind": "prerequisite",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "math-derivatives",
      "to": "ml-gradient-descent",
      "kind": "mathematical-foundation",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "math-probability",
      "to": "ml-evaluation",
      "kind": "mathematical-foundation",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "computer-hardware",
      "to": "ml-neural-network",
      "kind": "related",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "hash-table",
      "to": "ml-rag",
      "kind": "related",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "java-allocation",
      "to": "garbage-collection",
      "kind": "suggested-next",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "harmonic-motion",
      "to": "math-surfaces",
      "kind": "related",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "ml-tokenization",
      "to": "ml-embeddings",
      "kind": "suggested-next",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "ml-embeddings",
      "to": "ml-attention",
      "kind": "prerequisite",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "ml-attention",
      "to": "ml-transformers",
      "kind": "prerequisite",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "ml-transformers",
      "to": "ml-inference",
      "kind": "suggested-next",
      "claim": "pedagogical-not-mastery"
    },
    {
      "version": 1,
      "from": "ml-inference",
      "to": "ml-rag",
      "kind": "suggested-next",
      "claim": "pedagogical-not-mastery"
    }
  ],
  "limitations": [
    "Placement is not a complete course.",
    "Definition version is not a published content revision.",
    "Local item IDs and server assessment IDs have different namespaces.",
    "Only four account activities have current server numerical oracles.",
    "Concept edge endpoints are activity IDs, not canonical concept IDs."
  ]
}
```

## CONTENT_REPRODUCIBILITY.json

```json
{
  "status": "PASS",
  "command": "M52_A_CONTENT_INVENTORY=/Users/mingyi/Projects/vibelearning-ai/docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json frontend/node_modules/.bin/vitest run --root frontend src/curriculum/identityInventory.test.ts",
  "exit_status": 0,
  "passed": 7,
  "failed": 0,
  "skipped": 0,
  "deselected": 0,
  "beforeSHA256": "c78ad12b1d1193ee2987de0d395f3bbbd8ee598556486e9eef60e05f19794b4c",
  "afterSHA256": "c78ad12b1d1193ee2987de0d395f3bbbd8ee598556486e9eef60e05f19794b4c",
  "counting": "repeat of seven tests already in unique97; not an additional7"
}
```

## FEATURE_ABSTENTION_CASES.json

```json
{
  "status": "PROPOSED_FIXTURES_NOT_A_FEATURE_PIPELINE",
  "schemaVersion": 1,
  "behavioralHistorySource": "future owner-scoped PostgreSQL evidence, never frozen Gold probabilities or Silver behavioral history in a database-only test",
  "cases": [
    {
      "id": "observed-zero",
      "priorHints": 0,
      "hintEvidenceComplete": true,
      "expected": "eligible only if all other support/authority/consent checks pass"
    },
    {
      "id": "missing-hints",
      "priorHints": null,
      "hintEvidenceComplete": false,
      "expected": "MISSING_HINT_EVIDENCE; no probability"
    },
    {
      "id": "future-15",
      "priorAttempts": 15,
      "expected": "OUTSIDE_SERVING_DOMAIN under current max14; never clamp"
    },
    {
      "id": "cold-start",
      "priorAttempts": 0,
      "rawHistoryComplete": false,
      "expected": "INSUFFICIENT_HISTORY or missingness abstention; no invented outcome/hints"
    },
    {
      "id": "late-arrival",
      "observedAt": 90,
      "receivedAt": 110,
      "predictionCutoff": 100,
      "expected": "exclude from cutoff100; event time alone insufficient"
    },
    {
      "id": "same-time",
      "observedAt": 100,
      "predictionCutoff": 100,
      "expected": "exclude under strict earlier-than cutoff; deterministic event-ID tie-break for earlier equal-time history"
    },
    {
      "id": "untrusted-practice",
      "authority": "browser_practice_v1",
      "expected": "UNTRUSTED_OUTCOME for research target; preserve practice evidence without promotion"
    },
    {
      "id": "unsupported-revision",
      "activityId": "reverse-linked-list",
      "assessmentRevision": "unpublished",
      "expected": "UNSUPPORTED_TASK_OR_ASSESSMENT"
    },
    {
      "id": "old-generation",
      "recordGeneration": 0,
      "currentGeneration": 1,
      "expected": "STALE_GENERATION; no reconstruction/inference"
    },
    {
      "id": "no-consent",
      "permittedUse": false,
      "expected": "REVOKED_CONSENT; deterministic nonpersonalized fallback"
    }
  ]
}
```

## SCHEMA_DEPENDENCY_INVENTORY.json

```json
[
  {
    "path": "backend/app/governance/gemini_dev.py",
    "line": 87,
    "kind": "positional INSERT",
    "source": "INSERT INTO attempts VALUES (?,'reserved',NULL,NULL)"
  },
  {
    "path": "backend/app/governance/postgres_budget.py",
    "line": 39,
    "kind": "positional INSERT",
    "source": "INSERT INTO ai_operations.counters VALUES(%s,%s) ON CONFLICT(bucket) DO UPDATE SET used=ai_operations.counters.used+excluded.used"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 5,
    "kind": "schema/projection/deletion dependency",
    "source": "from .postgres import PostgresLearningService, wire, EXPORT_COLUMNS"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 9,
    "kind": "schema/projection/deletion dependency",
    "source": "PROGRESS_COLUMNS='activity_id,content_revision,assessment_revision,stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at'"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 11,
    "kind": "schema/projection/deletion dependency",
    "source": "export_columns={**EXPORT_COLUMNS,"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 12,
    "kind": "schema/projection/deletion dependency",
    "source": "'learning_sessions':EXPORT_COLUMNS['learning_sessions']+',content_revision,assessment_revision',"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 13,
    "kind": "schema/projection/deletion dependency",
    "source": "'lesson_progress':PROGRESS_COLUMNS,'assessment_attempts':EXPORT_COLUMNS['assessment_attempts']+',authority'}"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 14,
    "kind": "schema/projection/deletion dependency",
    "source": "erase_tables=('lesson_progress',)+PostgresLearningService.erase_tables"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 42,
    "kind": "schema/projection/deletion dependency",
    "source": "return db.execute(f'SELECT {PROGRESS_COLUMNS} FROM lesson_progress WHERE tenant_id=%s AND user_id=%s AND activity_id=%s AND content_revision=%s AND assessment_revision=%s',(p.tenant_id,p.user_id,activity,'1','1')).fetchone()"
  },
  {
    "path": "backend/app/learning_sync/account_repository.py",
    "line": 116,
    "kind": "schema/projection/deletion dependency",
    "source": "rows=db.execute(f'SELECT {PROGRESS_COLUMNS} FROM lesson_progress WHERE {conditions} ORDER BY last_activity_at DESC,activity_id LIMIT 20',args).fetchall()"
  },
  {
    "path": "backend/app/learning_sync/identity.py",
    "line": 67,
    "kind": "schema/projection/deletion dependency",
    "source": "for table in learning.erase_tables:"
  },
  {
    "path": "backend/app/learning_sync/identity.py",
    "line": 60,
    "kind": "positional INSERT",
    "source": "INSERT INTO revoked_tokens VALUES(%s,%s,%s,to_timestamp(%s)) ON CONFLICT DO NOTHING"
  },
  {
    "path": "backend/app/learning_sync/local_gate.py",
    "line": 215,
    "kind": "schema/projection/deletion dependency",
    "source": "current_setting('server_version_num')::int / 10000 AS major,"
  },
  {
    "path": "backend/app/learning_sync/postgres.py",
    "line": 12,
    "kind": "schema/projection/deletion dependency",
    "source": "EXPORT_COLUMNS={"
  },
  {
    "path": "backend/app/learning_sync/postgres.py",
    "line": 48,
    "kind": "schema/projection/deletion dependency",
    "source": "export_columns=EXPORT_COLUMNS"
  },
  {
    "path": "backend/app/learning_sync/postgres.py",
    "line": 49,
    "kind": "schema/projection/deletion dependency",
    "source": "erase_tables=('learning_events','assessment_attempts','learning_progress','learning_sessions','user_preferences','feedback')"
  },
  {
    "path": "backend/app/learning_sync/postgres.py",
    "line": 114,
    "kind": "schema/projection/deletion dependency",
    "source": "for table,columns in self.export_columns.items():"
  },
  {
    "path": "backend/app/learning_sync/postgres.py",
    "line": 127,
    "kind": "schema/projection/deletion dependency",
    "source": "for table in self.erase_tables:"
  },
  {
    "path": "backend/app/learning_sync/runtime.py",
    "line": 15,
    "kind": "schema/projection/deletion dependency",
    "source": "row=db.execute('SELECT version_num FROM public.alembic_version').fetchone()"
  },
  {
    "path": "backend/app/learning_sync/runtime.py",
    "line": 17,
    "kind": "schema/projection/deletion dependency",
    "source": "if not row or not admits_head(row['version_num'],account=account):raise SyncError('migration_required',503)"
  },
  {
    "path": "backend/app/learning_sync/schema_contract.py",
    "line": 7,
    "kind": "schema/projection/deletion dependency",
    "source": "LEGACY_SCHEMA_HEADS = frozenset(('002', '003'))"
  },
  {
    "path": "backend/app/learning_sync/schema_contract.py",
    "line": 8,
    "kind": "schema/projection/deletion dependency",
    "source": "ACCOUNT_SCHEMA_HEAD = '003'"
  },
  {
    "path": "backend/app/learning_sync/schema_contract.py",
    "line": 14,
    "kind": "schema/projection/deletion dependency",
    "source": "return head == ACCOUNT_SCHEMA_HEAD if account else head in LEGACY_SCHEMA_HEADS"
  },
  {
    "path": "backend/app/learning_sync/service.py",
    "line": 109,
    "kind": "positional INSERT",
    "source": "INSERT INTO deletion_receipts VALUES(?,?,?,?,?)"
  },
  {
    "path": "backend/app/learning_sync/service.py",
    "line": 114,
    "kind": "positional INSERT",
    "source": "INSERT INTO user_preferences VALUES(?,?,?,?) ON CONFLICT(tenant_id,user_id) DO UPDATE SET language=excluded.language,updated_at=excluded.updated_at"
  },
  {
    "path": "backend/app/learning_sync/service.py",
    "line": 39,
    "kind": "positional INSERT",
    "source": "INSERT INTO rate_counters VALUES(?,?,?,1) ON CONFLICT(tenant_id,user_id,bucket) DO UPDATE SET count=count+1"
  },
  {
    "path": "backend/app/learning_sync/service.py",
    "line": 78,
    "kind": "positional INSERT",
    "source": "INSERT INTO learning_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?)"
  },
  {
    "path": "backend/app/learning_sync/service.py",
    "line": 84,
    "kind": "positional INSERT",
    "source": "INSERT INTO learning_progress VALUES(?,?,?,?,?,?) ON CONFLICT(tenant_id,user_id,concept_id) DO UPDATE SET progress_version=learning_progress.progress_version+1,last_activity_at=excluded.last_activity_at,derived_state=excluded.derived_state"
  },
  {
    "path": "backend/app/learning_sync/service.py",
    "line": 121,
    "kind": "positional INSERT",
    "source": "INSERT INTO feedback VALUES(?,?,?,?,?,?,?)"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 13,
    "kind": "grant/approval boundary",
    "source": "OR current_setting('server_version_num')::integer/10000<>17 THEN"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 16,
    "kind": "grant/approval boundary",
    "source": "IF (SELECT version_num FROM public.alembic_version) IS DISTINCT FROM '003' THEN"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 17,
    "kind": "grant/approval boundary",
    "source": "RAISE EXCEPTION 'migration_003_required';"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 28,
    "kind": "grant/approval boundary",
    "source": "IF EXISTS(SELECT FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 45,
    "kind": "grant/approval boundary",
    "source": "-- partial activation by REVOKE/repair. Schema public's default USAGE and the"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 62,
    "kind": "grant/approval boundary",
    "source": "OR EXISTS(SELECT FROM pg_default_acl) THEN"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 66,
    "kind": "grant/approval boundary",
    "source": "REVOKE ALL ON DATABASE vibelearning_beta FROM PUBLIC;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 67,
    "kind": "grant/approval boundary",
    "source": "GRANT CONNECT ON DATABASE vibelearning_beta TO vl_beta_app,vl_beta_inviter;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 68,
    "kind": "grant/approval boundary",
    "source": "REVOKE ALL ON SCHEMA public FROM PUBLIC;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 69,
    "kind": "grant/approval boundary",
    "source": "GRANT USAGE ON SCHEMA public,learning TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 70,
    "kind": "grant/approval boundary",
    "source": "GRANT USAGE ON SCHEMA learning TO vl_beta_inviter;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 71,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT ON public.alembic_version,learning.content_revisions TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 72,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT ON learning.identity_bindings TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 73,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT(tenant_id,id),UPDATE(status,generation) ON learning.users TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 74,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,UPDATE(accepted_at,user_id,subject_hash) ON learning.invitations TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 76,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT,DELETE,UPDATE(expires_at) ON learning.app_sessions TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 77,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT,DELETE ON learning.login_transactions TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 78,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT,DELETE ON learning.learning_sessions,learning.learning_progress,"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 80,
    "kind": "grant/approval boundary",
    "source": "GRANT UPDATE(state_version,state,ended_at) ON learning.learning_sessions TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 81,
    "kind": "grant/approval boundary",
    "source": "GRANT UPDATE(progress_version,last_activity_at,derived_state) ON learning.learning_progress TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 82,
    "kind": "grant/approval boundary",
    "source": "GRANT UPDATE(stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 84,
    "kind": "grant/approval boundary",
    "source": "GRANT UPDATE(count) ON learning.rate_counters TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 85,
    "kind": "grant/approval boundary",
    "source": "GRANT UPDATE(language,updated_at) ON learning.user_preferences TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 86,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT,DELETE ON learning.learning_events,learning.assessment_attempts,learning.feedback TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 87,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT ON learning.deletion_receipts TO vl_beta_app;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 89,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,INSERT(id,tenant_id,email_hash,expires_at,created_by),UPDATE(revoked_at) ON learning.invitations TO vl_beta_inviter;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 90,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,DELETE ON learning.app_sessions TO vl_beta_inviter;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 92,
    "kind": "grant/approval boundary",
    "source": "GRANT SELECT,UPDATE(generation) ON learning.users TO vl_beta_inviter;"
  },
  {
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "line": 125,
    "kind": "grant/approval boundary",
    "source": "AND NOT (c.relrowsecurity AND c.relforcerowsecurity)) THEN"
  },
  {
    "path": "docs/M52_GATE_DB_PREFLIGHT.sql",
    "line": 12,
    "kind": "grant/approval boundary",
    "source": "OR current_setting('server_version_num')::integer/10000<>17 THEN"
  },
  {
    "path": "docs/M52_GATE_DB_PREFLIGHT.sql",
    "line": 63,
    "kind": "grant/approval boundary",
    "source": "OR EXISTS(SELECT FROM pg_default_acl)"
  },
  {
    "path": "backend/migrations/002_operations.up.sql",
    "line": 28,
    "kind": "positional INSERT (frozen SQL migration)",
    "source": "INSERT INTO ai_operations.control VALUES(1,false);"
  }
]
```

## ML_SOURCE_PIN_VERIFICATION.json

```json
{
  "status": "PASS",
  "deserialization": false,
  "dependenciesVerified": "contract pins only; original runtime not executed",
  "files": [
    {
      "relativePath": "models/future_time-dummy.joblib",
      "expectedSHA256": "2262cfa0707a8b3a2e775345bcc76c4d05a8d955b56e824b3cb8c35466aff50e",
      "actualSHA256": "2262cfa0707a8b3a2e775345bcc76c4d05a8d955b56e824b3cb8c35466aff50e",
      "matches": true
    },
    {
      "relativePath": "models/student_grouped-rf_behavior.joblib",
      "expectedSHA256": "cc1da49a64cf1f0646bb8118f34f9163f213555c0f14fe2f7fc8fc900baaab33",
      "actualSHA256": "cc1da49a64cf1f0646bb8118f34f9163f213555c0f14fe2f7fc8fc900baaab33",
      "matches": true
    },
    {
      "relativePath": "models/student_grouped-rf_hybrid.joblib",
      "expectedSHA256": "c77f695911761c2fcc88c5176509b2fdad004186614488f6b46d8b2bbf3d8526",
      "actualSHA256": "c77f695911761c2fcc88c5176509b2fdad004186614488f6b46d8b2bbf3d8526",
      "matches": true
    },
    {
      "relativePath": "models/future_time-rf_hybrid.joblib",
      "expectedSHA256": "7809129d54b2df9a80aa48808f4e286f148eeca84d404816674e75ff57ee60bb",
      "actualSHA256": "7809129d54b2df9a80aa48808f4e286f148eeca84d404816674e75ff57ee60bb",
      "matches": true
    },
    {
      "relativePath": "models/student_grouped-lr_behavior.joblib",
      "expectedSHA256": "d2fa7ea189e76d328588b3584c97856e6da65202419946f725726feed917309b",
      "actualSHA256": "d2fa7ea189e76d328588b3584c97856e6da65202419946f725726feed917309b",
      "matches": true
    },
    {
      "relativePath": "models/student_grouped-dummy.joblib",
      "expectedSHA256": "4f7af966ecd5397e9d045239bdd998839c01a523a5dd2dc797e88401be7e4fa7",
      "actualSHA256": "4f7af966ecd5397e9d045239bdd998839c01a523a5dd2dc797e88401be7e4fa7",
      "matches": true
    },
    {
      "relativePath": "models/future_time-lr_behavior.joblib",
      "expectedSHA256": "dd9d8a4b1371a84fff8ae100f7555dafb731792d5371bf3fbb7708abaf45c31f",
      "actualSHA256": "dd9d8a4b1371a84fff8ae100f7555dafb731792d5371bf3fbb7708abaf45c31f",
      "matches": true
    },
    {
      "relativePath": "models/future_time-lr_hybrid.joblib",
      "expectedSHA256": "1c7b1c386418fb5ca64af6bd1a1817b317bcee072759dca677c1d2595ff9478e",
      "actualSHA256": "1c7b1c386418fb5ca64af6bd1a1817b317bcee072759dca677c1d2595ff9478e",
      "matches": true
    },
    {
      "relativePath": "models/student_grouped-lr_hybrid.joblib",
      "expectedSHA256": "48b24c8eb356e67a3bc59debfc93a74788d1819ee171491d60bb1658e89997f5",
      "actualSHA256": "48b24c8eb356e67a3bc59debfc93a74788d1819ee171491d60bb1658e89997f5",
      "matches": true
    },
    {
      "relativePath": "models/future_time-rf_behavior.joblib",
      "expectedSHA256": "25433c44b82bf3296d958f196b9b6d8ec8b3a6fafbae2eb24899f05961aa6270",
      "actualSHA256": "25433c44b82bf3296d958f196b9b6d8ec8b3a6fafbae2eb24899f05961aa6270",
      "matches": true
    },
    {
      "relativePath": "evidence/ml_evaluation.json",
      "expectedSHA256": "e7fc0236e8b7d64397e8a80d82489ee1980027d09f3846b1d21daa86ae46fb14",
      "actualSHA256": "e7fc0236e8b7d64397e8a80d82489ee1980027d09f3846b1d21daa86ae46fb14",
      "matches": true
    },
    {
      "relativePath": "inputs/problem_text.json",
      "expectedSHA256": "c12f42ea12dc883b03712977ae47d6584c716a52b26abd0b5f9562f37fd52d11",
      "actualSHA256": "c12f42ea12dc883b03712977ae47d6584c716a52b26abd0b5f9562f37fd52d11",
      "matches": true
    },
    {
      "relativePath": "src/train.py",
      "expectedSHA256": "c79cfcdec3d93d3018e73968de69ca93989d48785a801c3e8e9f7ebd0766a88a",
      "actualSHA256": "c79cfcdec3d93d3018e73968de69ca93989d48785a801c3e8e9f7ebd0766a88a",
      "matches": true
    },
    {
      "relativePath": "src/experiment.py",
      "expectedSHA256": "3a99131791d1c13bdfd53a1915a2e32607a408a20c036ded64b4fe2589226317",
      "actualSHA256": "3a99131791d1c13bdfd53a1915a2e32607a408a20c036ded64b4fe2589226317",
      "matches": true
    },
    {
      "relativePath": "datasets/silver/attempts.jsonl",
      "expectedSHA256": "d633fefa269b25ceb9b244fdee4fcc9eb1c5ebffd8cc3cb5aff2cc4a38363fec",
      "actualSHA256": "d633fefa269b25ceb9b244fdee4fcc9eb1c5ebffd8cc3cb5aff2cc4a38363fec",
      "matches": true
    },
    {
      "relativePath": "requirements.lock",
      "expectedSHA256": "b631a55200efc02cd2e7f9f0869e38095bbf675b9b8e789beb936993a1ed0c50",
      "actualSHA256": "b631a55200efc02cd2e7f9f0869e38095bbf675b9b8e789beb936993a1ed0c50",
      "matches": true
    }
  ]
}
```

## SOURCE_CHANGE_RECEIPT.json

```json
{
  "status": "PASS",
  "files": [
    {
      "path": "backend/app/learning_sync/runtime.py",
      "beforeSHA256": "d03494b99ea0e888ff8e678b9193cd5d4809cdcc5815e52a755c59d0af700a08",
      "afterSHA256": "1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413",
      "owner_baseline_recovered_by_exact_patch_reversal": true
    },
    {
      "path": "backend/app/learning_sync/account_repository.py",
      "beforeSHA256": "3bc823889659e65774e96070c9665f31c7060408daa4e0e4aee44e1eef674fc6",
      "afterSHA256": "f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299",
      "owner_baseline_recovered_by_exact_patch_reversal": true
    },
    {
      "path": "backend/app/learning_sync/schema_contract.py",
      "before": "ABSENT",
      "afterSHA256": "20438950f40450d378cff2ca4109e2851dbad161a1c320d19a3861a9ab98ae38"
    },
    {
      "path": "backend/tests/m52_foundation_unit.py",
      "before": "ABSENT",
      "afterSHA256": "68e5502f6be44af0b66b7635d254277e93bd6c25ba4a04ca4fb3d57faf97be67"
    },
    {
      "path": "frontend/src/curriculum/identityInventory.test.ts",
      "before": "ABSENT",
      "afterSHA256": "ca9a42f6d413305f2b43efcb6b205f25f8425a6ae4b88c2441d4f52988c3804b"
    },
    {
      "path": "frontend/src/account/foundation.test.ts",
      "before": "ABSENT",
      "afterSHA256": "685abcc45577ee480e325d0dd66b90b679d6163233c76fc547eb5e25d36fc7f1"
    }
  ],
  "activation": "NOT APPROVED; later source closure must include new schema_contract dependency"
}
```

## PRESERVATION_ACCEPTANCE.json

```json
{
  "status": "PASS",
  "baseline_files": 1114,
  "unchanged_baseline_files": 1112,
  "expected_modified_existing_files": [
    "backend/app/learning_sync/runtime.py",
    "backend/app/learning_sync/account_repository.py"
  ],
  "unexpected_modified_or_missing_files": [],
  "unexpected_git_status": [],
  "new_source_files": [
    "backend/app/learning_sync/schema_contract.py",
    "backend/tests/m52_foundation_unit.py",
    "frontend/src/curriculum/identityInventory.test.ts",
    "frontend/src/account/foundation.test.ts"
  ],
  "academic_index_files_checked": 38,
  "academic_index_hashes_match": true,
  "ten_model_hashes_and_six_support_pins_match": true,
  "head_unchanged": true,
  "branch_unchanged": true,
  "preexisting_owner_edits_preserved": true,
  "private_files_read": false,
  "database_or_cloud_access": false
}
```

## FINAL_VALIDATION.json

```json
{
  "status": "PASS",
  "required_deliverables": 14,
  "json_parse": "PASS",
  "python_AST_files": 4,
  "git_diff_check_exit": 0,
  "source_and_numbered_prose_whitespace_check": "PASS; embedded verbatim patch/excerpts excluded",
  "scoped_secret_pattern_check": "PASS, limited patterns; no credential files read",
  "source_hashes_match_change_receipt": true,
  "unrelated_baseline_files_unchanged": true,
  "standalone_test_discovery": "new m52_foundation_unit.py is outside default test_*.py pattern; explicit unittest run only",
  "note": "Not full security, database or integration execution"
}
```

## Task-only source patch

```diff
--- before/backend/app/learning_sync/runtime.py
+++ after/backend/app/learning_sync/runtime.py
@@ -5,6 +5,7 @@
 from .identity import IdentityService
 from .postgres import PostgresLearningService
 from .service import SyncError
+from .schema_contract import admits_head, expected_registry_rows, REGISTRY_COLUMNS
 @dataclass
 class LearningRuntime:
     identity:IdentityService
@@ -12,13 +13,12 @@
     def readiness(self):
         with self.learning.database.transaction() as db:
             row=db.execute('SELECT version_num FROM public.alembic_version').fetchone()
-            if not row or row['version_num'] not in ('002','003'):raise SyncError('migration_required',503)
-            if hasattr(self.identity,'authenticate_request'):
-                if row['version_num']!='003':raise SyncError('migration_required',503)
-                from .account_contracts import ACTIVITIES,CATALOG
+            account=hasattr(self.identity,'authenticate_request')
+            if not row or not admits_head(row['version_num'],account=account):raise SyncError('migration_required',503)
+            if account:
+                from .account_contracts import CATALOG
                 rows=db.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions').fetchall()
-                expected={(a,'1','1',m['lessonId'],CATALOG['releaseId']) for a,m in ACTIVITIES.items()}
-                if {tuple(r.values()) for r in rows}!=expected:raise SyncError('content_registry_unavailable',503)
+                if {tuple(r[c] for c in REGISTRY_COLUMNS) for r in rows}!=expected_registry_rows(CATALOG):raise SyncError('content_registry_unavailable',503)
         return dict(version=1,ready=True,identityReady=True,postgresRepositoryReady=True,distributedAdmissionReady=True,
           registrationEnabled=False,anonymousLearning='local-only',blockers=[],scope='configured resource server; sign-in UI/provider enrollment are separate gates')
     def close(self):
--- before/backend/app/learning_sync/account_repository.py
+++ after/backend/app/learning_sync/account_repository.py
@@ -8,7 +8,9 @@
 
 PROGRESS_COLUMNS='activity_id,content_revision,assessment_revision,stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at'
 class AccountLearningService(PostgresLearningService):
-    export_columns={**EXPORT_COLUMNS,'lesson_progress':PROGRESS_COLUMNS,'assessment_attempts':EXPORT_COLUMNS['assessment_attempts']+',authority'}
+    export_columns={**EXPORT_COLUMNS,
+      'learning_sessions':EXPORT_COLUMNS['learning_sessions']+',content_revision,assessment_revision',
+      'lesson_progress':PROGRESS_COLUMNS,'assessment_attempts':EXPORT_COLUMNS['assessment_attempts']+',authority'}
     erase_tables=('lesson_progress',)+PostgresLearningService.erase_tables
     @contextmanager
     def transaction(self,p):
--- /dev/null
+++ after/backend/app/learning_sync/schema_contract.py
@@ -0,0 +1,21 @@
+"""Current schema admission only; adding a migration never grants admission.
+
+Legacy bearer repositories support 002/003. Account BFF requires exact 003 and
+the exact revision-1 registry. Future capabilities need an explicit review.
+No database, environment, credential or filesystem access occurs here.
+"""
+LEGACY_SCHEMA_HEADS = frozenset(('002', '003'))
+ACCOUNT_SCHEMA_HEAD = '003'
+REGISTRY_COLUMNS = ('activity_id', 'content_revision', 'assessment_revision',
+                    'lesson_id', 'release_id')
+
+
+def admits_head(head, *, account):
+    return head == ACCOUNT_SCHEMA_HEAD if account else head in LEGACY_SCHEMA_HEADS
+
+
+def expected_registry_rows(catalog):
+    # Literal revision 1 intentionally preserves current runtime admission.
+    # Editing a catalog revision alone must not silently admit a new release.
+    return {(activity, '1', '1', meta['lessonId'], catalog['releaseId'])
+            for activity, meta in catalog['activities'].items()}
--- /dev/null
+++ after/backend/tests/m52_foundation_unit.py
@@ -0,0 +1,265 @@
+"""Standalone pure/mocked contracts; never imports DB fixtures or app.main.
+
+The process-wide audit hook intentionally requires a separate invocation.
+All behavioral records and credentials below are synthetic in-memory fixtures.
+"""
+import ast
+from contextlib import contextmanager
+import copy
+import importlib.util
+import json
+from pathlib import Path
+import sys
+from types import SimpleNamespace
+import unittest
+from unittest.mock import patch
+
+
+def block_external(event, args):
+    if event in ('socket.connect', 'socket.bind', 'socket.getaddrinfo',
+                 'subprocess.Popen', 'os.system', 'os.posix_spawn', 'os.exec'):
+        raise RuntimeError('m52a_external_execution_forbidden')
+    if event == 'import' and args[0].split('.')[0] in ('joblib', 'sklearn', 'numpy'):
+        raise RuntimeError('m52a_model_import_forbidden')
+
+
+sys.addaudithook(block_external)
+ROOT = Path(__file__).resolve().parents[2]
+sys.path.insert(0, str(ROOT / 'backend'))
+from app.learning_sync.runtime import LearningRuntime
+from app.learning_sync.schema_contract import admits_head, expected_registry_rows, REGISTRY_COLUMNS
+from app.learning_sync.account_contracts import CATALOG, SessionV2, checkpoint, expected_answer
+from app.learning_sync.account_repository import AccountLearningService
+from app.learning_sync.postgres import PostgresLearningService, EXPORT_COLUMNS
+from app.learning_sync.service import SyncError
+from app.learning_sync.contracts import Deletion
+
+OWNER = SimpleNamespace(tenant_id='tenant-a', user_id='user-a', session_hash='synthetic-session')
+OTHER = SimpleNamespace(tenant_id='tenant-a', user_id='user-b', session_hash='synthetic-other')
+
+
+class Result:
+    def __init__(self, rows): self.rows = rows
+    def fetchone(self): return self.rows[0] if self.rows else None
+    def fetchall(self): return self.rows
+
+
+class ReadinessDB:
+    def __init__(self, head='003', rows=None):
+        self.head = head
+        self.rows = [dict(zip(REGISTRY_COLUMNS, r)) for r in expected_registry_rows(CATALOG)] if rows is None else rows
+        self.sql = []
+    @contextmanager
+    def transaction(self): yield self
+    def execute(self, sql):
+        self.sql.append(sql)
+        return Result([{'version_num':self.head}] if self.head is not None else []) if 'alembic_version' in sql else Result(self.rows)
+
+
+class Admission(unittest.TestCase):
+    def runtime(self, db, account=True):
+        identity = SimpleNamespace(authenticate_request=None) if account else SimpleNamespace()
+        return LearningRuntime(identity, SimpleNamespace(database=db))
+    def test_legacy_002_003_only(self):
+        for head in ('002', '003'): self.assertTrue(self.runtime(ReadinessDB(head), False).readiness()['ready'])
+    def test_unknown_heads_fail_closed(self):
+        for head in (None, '', '001', '004', '999', '003x'):
+            for account in (False, True):
+                with self.assertRaises(SyncError) as e: self.runtime(ReadinessDB(head), account).readiness()
+                self.assertEqual((e.exception.code,e.exception.status), ('migration_required',503))
+    def test_account_rejects_002_before_registry_read(self):
+        db=ReadinessDB('002')
+        with self.assertRaises(SyncError): self.runtime(db).readiness()
+        self.assertEqual(len(db.sql),1)
+    def test_account_exact_four_rows(self):
+        self.assertEqual(len(expected_registry_rows(CATALOG)),4)
+        self.assertTrue(self.runtime(ReadinessDB()).readiness()['ready'])
+    def test_registry_row_mapping_order_not_identity(self):
+        db=ReadinessDB();db.rows=[dict(reversed(list(r.items()))) for r in db.rows]
+        self.assertTrue(self.runtime(db).readiness()['ready'])
+    def test_registry_missing_extra_wrong_revision_lesson_release_rejected(self):
+        good=ReadinessDB().rows
+        cases=[[],good[:-1],good+[dict(good[0],activity_id='unapproved')]]
+        cases += [[dict(r,**{key:'unapproved'}) if i==0 else r for i,r in enumerate(good)] for key in ('content_revision','assessment_revision','lesson_id','release_id')]
+        for rows in cases:
+            with self.assertRaises(SyncError) as e:self.runtime(ReadinessDB(rows=rows)).readiness()
+            self.assertEqual(e.exception.code,'content_registry_unavailable')
+    def test_catalog_revision_edit_does_not_widen_runtime(self):
+        changed={**CATALOG,'contentRevision':'2','assessmentRevision':'2'}
+        self.assertEqual(expected_registry_rows(changed),expected_registry_rows(CATALOG))
+    def test_schema_function_admits_no_future_head(self):
+        self.assertFalse(admits_head('004',account=False));self.assertFalse(admits_head('004',account=True))
+    def test_session_unknown_revisions_and_activity_rejected(self):
+        base=dict(version=2,sessionId='11111111-1111-4111-8111-111111111111',generation=0,activityId='reverse-linked-list',contentRevision='1',assessmentRevision='1')
+        SessionV2.model_validate(base)
+        for changes in ({'contentRevision':'2'},{'assessmentRevision':'2'},{'activityId':'min-heap'},{'userId':'forged'}):
+            with self.assertRaises(ValueError):SessionV2.model_validate({**base,**changes})
+    def test_linked_list_formative_oracle_is_not_code_judge(self):
+        cp=checkpoint('reverse-linked-list',{'values':[1,2,3],'step':0})
+        self.assertEqual(expected_answer('reverse-linked-list',cp),3)
+        self.assertEqual(expected_answer('reverse-linked-list',cp,True),1)
+
+
+class MemorySQL:
+    """Minimal SQL recording fixture, NOT a PostgreSQL substitute/constraint test."""
+    def __init__(self):
+        self.generation=0;self.calls=[];self.receipts={};self.admitted=True
+        self.tables={t:[] for t in AccountLearningService.export_columns}
+        self.tables['learning_sessions']=[dict(id='synthetic-id',concept_id='saved-successor',activity_id='reverse-linked-list',topic_id='reverse-linked-list',started_at=1,ended_at=None,schema_version=2,state_version=3,generation=0,state='practice-attempted',content_revision='1',assessment_revision='1')]
+    @contextmanager
+    def transaction(self,p):
+        if (p.tenant_id,p.user_id)!=(OWNER.tenant_id,OWNER.user_id):
+            # Still execute repository owner checks, not fabricated cross-owner rows.
+            self.owner=False
+        else:self.owner=True
+        snapshot=copy.deepcopy((self.generation,self.tables,self.receipts))
+        try:yield self
+        except Exception:
+            self.generation,self.tables,self.receipts=snapshot;raise
+    def execute(self,sql,args=()):
+        self.calls.append((sql,args))
+        if sql.startswith('SELECT generation,status FROM users'):return Result([{'generation':self.generation,'status':'active'}] if self.owner else [])
+        if sql.startswith('INSERT INTO rate_counters'):return Result([{'count':1}])
+        if sql.startswith('SELECT i.id FROM invitations'):return Result([{'id':'synthetic-invite'}] if self.admitted else [])
+        if sql.startswith('SELECT * FROM deletion_receipts'):return Result([self.receipts[args[2]]] if args[2] in self.receipts else [])
+        if sql.startswith('INSERT INTO deletion_receipts'):
+            self.receipts[args[2]]={'prior_generation':args[3],'generation':args[4]};return Result([])
+        if sql.startswith('UPDATE users SET generation='):self.generation+=1;return Result([])
+        if sql.startswith('DELETE FROM '):
+            table=sql.split()[2]
+            if table in self.tables:self.tables[table]=[]
+            return Result([])
+        if sql.startswith('SELECT ') and ' LIMIT 2001' in sql:
+            cols,rest=sql[7:].split(' FROM ',1);table=rest.split()[0]
+            return Result([{k:r[k] for k in cols.split(',')} for r in self.tables[table]])
+        raise AssertionError('Unreviewed SQL in pure fixture: '+sql)
+
+
+class ExportDeletion(unittest.TestCase):
+    def setUp(self):self.db=MemorySQL();self.service=AccountLearningService(self.db)
+    def test_account_export_preserves_v2_revisions(self):
+        out=self.service.export(OWNER);row=out['data']['learning_sessions'][0]
+        self.assertEqual((row['content_revision'],row['assessment_revision'],row['revision']),('1','1',3))
+    def test_export_envelope_and_legacy_allowlist_unchanged(self):
+        out=self.service.export(OWNER)
+        self.assertEqual(set(out),{'version','generation','data','authority'});self.assertEqual(out['version'],1)
+        self.assertNotIn('content_revision',EXPORT_COLUMNS['learning_sessions'])
+        self.assertEqual(set(self.service.export_columns),set(EXPORT_COLUMNS)|{'lesson_progress'})
+        self.assertEqual(out['authority'],'client-reported-only') # historical envelope, not mastery
+    def test_all_export_queries_owner_bound(self):
+        self.service.export(OWNER)
+        for sql,args in self.db.calls:
+            if 'LIMIT 2001' in sql:
+                self.assertIn('WHERE tenant_id=%s AND user_id=%s',sql);self.assertEqual(args,('tenant-a','user-a'))
+                self.assertNotIn('SELECT *',sql)
+    def test_cross_owner_export_rejected(self):
+        with self.assertRaises(SyncError) as e:self.service.export(OTHER)
+        self.assertEqual(e.exception.code,'identity_not_admitted')
+        self.assertFalse(any('LIMIT 2001' in q for q,_ in self.db.calls))
+    def test_revoked_session_export_rejected(self):
+        self.db.admitted=False
+        with self.assertRaises(SyncError) as e:self.service.export(OWNER)
+        self.assertEqual(e.exception.code,'session_expired')
+    def test_overflow_never_silently_truncates(self):
+        self.db.tables['learning_sessions']*=2001
+        with self.assertRaises(SyncError) as e:self.service.export(OWNER)
+        self.assertEqual(e.exception.code,'export_requires_pagination')
+    def deletion(self,g=0,request='22222222-2222-4222-8222-222222222222'):
+        return Deletion.model_validate(dict(version=1,requestId=request,expectedGeneration=g))
+    def test_delete_owner_scoped_and_generation_advanced(self):
+        self.assertEqual(self.service.erase(OWNER,self.deletion())['generation'],1)
+        for sql,args in self.db.calls:
+            if sql.startswith('DELETE FROM ') and 'rate_counters' not in sql:
+                self.assertIn('tenant_id=%s AND user_id=%s',sql);self.assertEqual(args,('tenant-a','user-a'))
+        self.assertEqual(self.db.tables['learning_sessions'],[])
+    def test_deletion_retry_idempotent(self):
+        self.service.erase(OWNER,self.deletion());out=self.service.erase(OWNER,self.deletion())
+        self.assertEqual(out['generation'],1);self.assertEqual(self.db.generation,1)
+    def test_deletion_conflicting_replay_rejected(self):
+        self.service.erase(OWNER,self.deletion())
+        with self.assertRaises(SyncError) as e:self.service.erase(OWNER,self.deletion(1))
+        self.assertEqual(e.exception.code,'deletion_conflict')
+    def test_stale_generation_cannot_erase_new_generation(self):
+        self.db.generation=1
+        with self.assertRaises(SyncError) as e:self.service.erase(OWNER,self.deletion())
+        self.assertEqual(e.exception.code,'generation_conflict');self.assertEqual(self.db.generation,1)
+    def test_old_session_create_after_delete_fails_before_any_insert(self):
+        self.service.erase(OWNER,self.deletion())
+        b=SessionV2.model_validate(dict(version=2,sessionId='11111111-1111-4111-8111-111111111111',generation=0,activityId='reverse-linked-list',contentRevision='1',assessmentRevision='1'))
+        with self.assertRaises(SyncError) as e:self.service.create(OWNER,b)
+        self.assertEqual(e.exception.code,'generation_invalidated')
+        self.assertFalse(any(q.startswith('INSERT INTO learning_sessions') for q,_ in self.db.calls))
+    def test_account_erase_extends_existing_owner_inventory_only(self):
+        self.assertEqual(self.service.erase_tables,('lesson_progress',)+PostgresLearningService.erase_tables)
+        self.assertNotIn('identity_bindings',self.service.erase_tables)
+
+
+class Configuration(unittest.TestCase):
+    def env(self):
+        from app.learning_sync.local_gate import SOCKET
+        return dict(M52_ENABLED='true',M52_DATABASE_DSN=f'host={SOCKET} port=55432 dbname=vibelearning_beta user=vl_beta_app',M52_GOOGLE_CLIENT_ID='synthetic',M52_GOOGLE_CLIENT_SECRET='synthetic-not-real',M52_GOOGLE_REDIRECT_URI='http://127.0.0.1:8000/api/auth/google/callback',M52_FRONTEND_ORIGIN='http://127.0.0.1:5173',M52_BACKEND_ORIGIN='http://127.0.0.1:8000',M52_SESSION_ENCRYPTION_KEY='synthetic-not-real',M52_BETA_TENANT_ID='11111111-1111-4111-8111-111111111111')
+    def test_disabled_config_never_opens_pool(self):
+        from app.learning_sync import account_config as config
+        with patch.object(config,'PostgresDatabase') as pool:
+            self.assertIsNone(config.configured_runtime({}));pool.assert_not_called()
+    def test_wrong_target_rejected_before_files_pool_or_provider(self):
+        from app.learning_sync import account_config as config
+        from app.learning_sync.local_gate import GateError
+        for dsn in ('host=127.0.0.1 port=55432 dbname=vibelearning_beta user=vl_beta_app','host=/tmp/synthetic port=5432 dbname=postgres user=m48_app'):
+            env={**self.env(),'M52_DATABASE_DSN':dsn}
+            with patch.dict(config.os.environ,{},clear=True),patch.object(config,'credential_path') as files,patch.object(config,'PostgresDatabase') as pool,patch.object(config,'GoogleOIDC') as provider:
+                with self.assertRaises(GateError):config.configured_runtime(env)
+                files.assert_not_called();pool.assert_not_called();provider.assert_not_called()
+    def test_missing_identity_receipt_fails_before_pool(self):
+        from app.learning_sync import account_config as config
+        from app.learning_sync.local_gate import GateError
+        with patch.dict(config.os.environ,{},clear=True),patch.object(config,'credential_path',return_value='/synthetic/runtime.pgpass'),patch.object(config,'validate_live_files',side_effect=GateError('gate_cluster_identity_unverified')),patch.object(config,'PostgresDatabase') as pool,patch.object(config,'GoogleOIDC') as provider:
+            with self.assertRaises(GateError):config.configured_runtime(self.env())
+            pool.assert_not_called();provider.assert_not_called()
+    def test_mock_connection_rejection_closes_pool_before_idp(self):
+        from app.learning_sync import account_config as config
+        from app.learning_sync.local_gate import GateError
+        class Database:
+            closed=False
+            @contextmanager
+            def transaction(self):raise GateError('gate_connected_target_rejected');yield
+            def close(self):self.closed=True
+        db=Database()
+        with patch.dict(config.os.environ,{},clear=True),patch.object(config,'credential_path',return_value='/synthetic/runtime.pgpass'),patch.object(config,'validate_live_files',return_value=100),patch.object(config,'PostgresDatabase',return_value=db),patch.object(config,'GoogleOIDC') as provider:
+            with self.assertRaises(GateError):config.configured_runtime(self.env())
+            self.assertTrue(db.closed);provider.assert_not_called()
+
+
+class MLContract(unittest.TestCase):
+    @classmethod
+    def setUpClass(cls):
+        spec=importlib.util.spec_from_file_location('m52a_worker',ROOT/'backend/app/ml_lab/worker.py')
+        cls.worker=importlib.util.module_from_spec(spec);spec.loader.exec_module(cls.worker)
+    def request(self,n=14):return dict(operation='predict',features=[n,.5,.5,1,.5,0],problem_id='synthetic-problem')
+    def test_existing_training_domain_14_accepted(self):self.assertEqual(self.worker.validate(self.request(),{'synthetic-problem':''})[0],14)
+    def test_future_15_remains_rejected_not_clamped(self):
+        request=self.request(15)
+        with self.assertRaisesRegex(ValueError,'feature_out_of_range'):self.worker.validate(request,{'synthetic-problem':''})
+        self.assertEqual(request['features'][0],15)
+    def test_missing_hint_is_not_observed_zero(self):
+        r=self.request();r['features'][5]=None
+        with self.assertRaises(ValueError):self.worker.validate(r,{'synthetic-problem':''})
+        self.worker.validate(self.request(),{'synthetic-problem':''})
+    def test_invalid_feature_types_nonfinite_unknown_problem(self):
+        for bad in (True,float('nan'),float('inf'),'0'):
+            r=self.request();r['features'][0]=bad
+            with self.assertRaises(ValueError):self.worker.validate(r,{'synthetic-problem':''})
+        with self.assertRaises(ValueError):self.worker.validate(self.request(),{})
+    def test_policy_thresholds_and_no_certified_mastery(self):
+        for x,mode in ((.399999,'Mastery'),(.4,'Visualization'),(.649999,'Visualization'),(.65,'Foundation')):
+            p=self.worker.policy(x);self.assertEqual(p['mode'],mode);self.assertFalse(p['certified_mastery'])
+    def test_ten_registered_artifacts_and_source_dependency_pins(self):
+        c=self.worker.CONTRACT
+        self.assertEqual(sum(p.endswith('.joblib') for p in c['files']),10)
+        self.assertEqual(c['python'],[3,13,15]);self.assertEqual(c['dependencies']['scikit-learn'],'1.7.2')
+        self.assertEqual([f['order'] for f in c['features']],list(range(6)))
+    def test_no_scientific_modules_loaded(self):
+        self.assertFalse(any(k in sys.modules for k in ('joblib','sklearn','numpy')))
+
+
+if __name__=='__main__': unittest.main()
--- /dev/null
+++ after/frontend/src/curriculum/identityInventory.test.ts
@@ -0,0 +1,36 @@
+import {describe,expect,it,vi} from 'vitest';
+// Existing browser tsconfig intentionally has no Node ambient types. Keep the
+// optional test-only generator explicit, using Vitest's typed module loader.
+const {writeFileSync}=await vi.importActual<{writeFileSync:(path:string,value:string)=>void}>('node:fs');
+const {fileURLToPath}=await vi.importActual<{fileURLToPath:(url:URL)=>string}>('node:url');
+const {env}=await vi.importActual<{env:Record<string,string|undefined>}>('node:process');
+import pro from '../../../shared/pro-curriculum.json';
+import policy from '../../../shared/learning-context-policy.json';
+import sync from '../../../shared/learning-sync-v2.json';
+import legacy from '../../../shared/learning-sync-contract.json';
+import {academics,lessons,modules,conceptEdges,validateCurriculum} from './catalog';
+import {courses,courseHref} from '../learning/courses/catalog';
+import {courseStages} from '../learning/courses/contracts';
+
+/** Executable projection of actual TS catalogs; not a new operational registry. */
+function inventory(){
+ const activities=courses.map(c=>{const l=lessons.find(l=>l.activityId===c.id)!;
+  const anchor=sync.activities[c.id as keyof typeof sync.activities];
+  return {activityId:c.id,lab:c.lab,courseId:pro.activityPlacement[c.id as keyof typeof pro.activityPlacement].courseId,moduleId:l.moduleId,lessonId:l.id,conceptIds:l.conceptIds,contextConceptId:policy.activities[c.id as keyof typeof policy.activities].concept,definitionVersion:c.version,progressVersion:c.progressVersion,href:courseHref(c),legacyLesson:c.legacyLesson??null,localAssessment:{owner:l.assessment.owner,predictionItemId:c.predictionItemId,practiceItemId:c.practiceItemId,version:1,authority:l.assessment.verified,mastery:false},account:anchor?{supported:true,releaseId:sync.releaseId,contentRevision:sync.contentRevision,assessmentRevision:sync.assessmentRevision,conceptId:anchor.conceptId,lessonId:anchor.lessonId,assessmentIds:[c.id+':prediction_submitted',c.id+':practice_submitted'],assessmentVersion:1,authority:'server-validated-formative',oracleSource:'backend/app/learning_sync/account_contracts.py:expected_answer'}:{supported:false,releaseId:null,contentRevision:null,assessmentRevision:null,authority:'local-only; no account scorer claimed'},legacySyncScopes:legacy.scopes.filter(s=>s.topicId===c.id)};
+ }).sort((a,b)=>a.activityId.localeCompare(b.activityId,'en'));
+ return {schemaVersion:1,kind:'read-only-current-content-identity-inventory',counts:{declaredCourses:academics.length,populatedCourses:new Set(activities.map(a=>a.courseId)).size,plannedCourses:academics.length-new Set(activities.map(a=>a.courseId)).size,activityPlacements:Object.keys(pro.activityPlacement).length,distinctActivities:new Set(activities.map(a=>a.activityId)).size,generatedLessons:lessons.length,modules:modules.length,distinctConcepts:new Set(lessons.flatMap(l=>l.conceptIds)).size,authoritativeActivities:Object.keys(sync.activities).length,legacyScopes:legacy.scopes.length},stages:courseStages,courses:academics.map(c=>({id:c.id,lab:c.lab,version:c.version,activityIds:activities.filter(a=>a.courseId===c.id).map(a=>a.activityId),prerequisiteCourseIds:c.prerequisiteCourseIds,relatedCourseIds:c.relatedCourseIds})),activities,legacySync:legacy,accountSync:sync,conceptEdges,limitations:['Placement is not a complete course.','Definition version is not a published content revision.','Local item IDs and server assessment IDs have different namespaces.','Only four account activities have current server numerical oracles.','Concept edge endpoints are activity IDs, not canonical concept IDs.']};
+}
+
+describe('M5.2-A existing content identity',()=>{
+ it('validates every current TS catalog and placement',()=>{expect(()=>validateCurriculum()).not.toThrow();expect(Object.keys(pro.activityPlacement).sort()).toEqual(courses.map(c=>c.id).sort());expect(courses.every(c=>Object.hasOwn(policy.activities,c.id))).toBe(true);});
+ it('distinguishes declared/populated/planned courses from activities',()=>{expect(inventory().counts).toMatchObject({declaredCourses:50,populatedCourses:21,plannedCourses:29,activityPlacements:47,distinctActivities:47,generatedLessons:47,authoritativeActivities:4,legacyScopes:5});});
+ it('keeps unique generated lesson IDs and real module references',()=>{expect(new Set(lessons.map(l=>l.id)).size).toBe(lessons.length);for(const l of lessons){expect(l.id).toBe('pro:lesson:'+l.activityId);expect(modules.some(m=>m.id===l.moduleId&&m.lessonIds.includes(l.id))).toBe(true);expect(l.conceptIds.length).toBeGreaterThan(0);}});
+ it('preserves four exact account anchors and separates assessment namespaces',()=>{for(const [id,anchor] of Object.entries(sync.activities)){const a=inventory().activities.find(a=>a.activityId===id)!;expect(a.lessonId).toBe(anchor.lessonId);expect(a.conceptIds).toContain(anchor.conceptId);expect(a.account.assessmentIds).toContain(id+':prediction_submitted');expect(a.localAssessment.predictionItemId).not.toBe(id+':prediction_submitted');}expect(sync.contentRevision).toBe('1');expect(sync.assessmentRevision).toBe('1');});
+ it('retains legacy aliases without expanding authoritative coverage',()=>{expect(legacy.scopes.map(s=>s.activityId)).toEqual(['mathFunctions','mathDerivatives','mathIntegrals','physics','cs']);expect(inventory().activities.filter(a=>a.account.supported)).toHaveLength(4);expect(inventory().activities.find(a=>a.activityId==='min-heap')!.account.supported).toBe(false);});
+ it('does not confuse activity-based pedagogical edges with concept IDs',()=>{for(const e of conceptEdges){expect(courses.some(c=>c.id===e.from)).toBe(true);expect(courses.some(c=>c.id===e.to)).toBe(true);expect(e.claim).toBe('pedagogical-not-mastery');}expect(courseStages).toHaveLength(7);});
+ it('can explicitly regenerate the inventory only at the authorized documentation path',()=>{
+  const path=env.M52_A_CONTENT_INVENTORY;
+  if(path){const allowed=fileURLToPath(new URL('../../../docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json',import.meta.url));expect(path).toBe(allowed);writeFileSync(allowed,JSON.stringify(inventory(),null,2)+'\n');}
+  expect(inventory().activities).toHaveLength(47);
+ });
+});
--- /dev/null
+++ after/frontend/src/account/foundation.test.ts
@@ -0,0 +1,38 @@
+// @vitest-environment jsdom
+import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
+import {act,cleanup,renderHook,waitFor} from '@testing-library/react';
+import {accountStore,clearAccount,refreshAccount,logout} from './state';
+import {useAccountLearning} from './useLearning';
+import {createAccountQueue} from '../sync/queue';
+const owner='11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222';
+const account={accountId:owner,generation:0,expiresAt:9999999999,csrfToken:'synthetic-only'};
+const json=(v:unknown)=>new Response(JSON.stringify(v),{status:200});
+function deferred<T>(){let resolve!:(v:T)=>void;const promise=new Promise<T>(r=>{resolve=r;});return {promise,resolve};}
+beforeEach(()=>{localStorage.clear();clearAccount('anonymous');vi.stubGlobal('fetch',vi.fn(()=>Promise.reject(Error('unmocked request forbidden'))));});
+afterEach(()=>{cleanup();clearAccount('anonymous');vi.unstubAllGlobals();vi.restoreAllMocks();});
+
+describe('M5.2-A delayed response and generation fences (mock only)',()=>{
+ it('ignores /me success arriving after local deletion invalidation',async()=>{const d=deferred<Response>();vi.stubGlobal('fetch',vi.fn(()=>d.promise));const work=refreshAccount();clearAccount('session-expired');d.resolve(json(account));await work;expect(accountStore.getState().account).toBeNull();expect(accountStore.getState().state).toBe('session-expired');});
+ it('ignores /me success arriving after logout',async()=>{const d=deferred<Response>();vi.stubGlobal('fetch',vi.fn((url:string)=>url.endsWith('/auth/me')?d.promise:Promise.resolve(json({signedOut:true}))));const work=refreshAccount();await logout();d.resolve(json(account));await work;expect(accountStore.getState().account).toBeNull();expect(accountStore.getState().state).toBe('anonymous');});
+ it('does not replace a newly verified owner with a stale identity response',async()=>{const d=deferred<Response>();vi.stubGlobal('fetch',vi.fn(()=>d.promise));const work=refreshAccount();clearAccount('anonymous');const other={...account,accountId:'33333333-3333-4333-8333-333333333333/44444444-4444-4444-8444-444444444444'};accountStore.setState({state:'authenticated',account:other});d.resolve(json(account));await work;expect(accountStore.getState().account).toEqual(other);});
+ it('keeps a stale-generation ACK from clearing the pending queue',()=>{const q=createAccountQueue(owner,1,'reverse-linked-list',localStorage),e={id:crypto.randomUUID(),idempotencyKey:crypto.randomUUID(),eventVersion:2 as const,eventType:'lesson_started' as const,occurredAt:Date.now(),payload:{checkpoint:{values:[1,2,3],step:0}}};q.append(e);expect(()=>q.acknowledge({version:2,generation:0,revision:1,progress:{revision:1},receipts:[{id:e.id,sequence:1}]},[e])).toThrow('invalid_ack');expect(q.snapshot().events).toHaveLength(1);});
+ it('ignores an in-flight event ACK after generation invalidation',async()=>{
+  const d=deferred<Response>();let eventSent=false;
+  vi.stubGlobal('fetch',vi.fn((url:string)=>{
+   if(url.endsWith('/progress/reverse-linked-list'))return Promise.resolve(json({generation:0,progress:[]}));
+   if(url.endsWith('/sessions'))return Promise.resolve(json({}));
+   if(url.endsWith('/events')){eventSent=true;return d.promise;}
+   return Promise.reject(Error('unmocked request forbidden'));
+  }));
+  accountStore.setState({state:'authenticated',account});
+  const h=renderHook(()=>useAccountLearning('reverse-linked-list'));
+  await waitFor(()=>expect(h.result.current.ready).toBe(true));
+  act(()=>{expect(h.result.current.append('lesson_started',{checkpoint:{values:[1,2,3],step:0}})).toBe(true);});
+  await waitFor(()=>expect(eventSent).toBe(true));
+  const q=createAccountQueue(owner,0,'reverse-linked-list',localStorage),event=q.snapshot().events[0];
+  act(()=>clearAccount('session-expired'));
+  await act(async()=>{d.resolve(json({version:2,generation:0,revision:1,progress:{revision:1,completed:true},receipts:[{id:event.id,sequence:1}]}));await d.promise;});
+  expect(createAccountQueue(owner,0,'reverse-linked-list',localStorage).snapshot().events).toHaveLength(1);
+  expect(accountStore.getState().account).toBeNull();expect(h.result.current.progress.completed).toBe(false);
+ });
+});
```

## Actual TEST_FOUNDATION.log

```text
test_account_exact_four_rows (m52_foundation_unit.Admission.test_account_exact_four_rows) ... ok
test_account_rejects_002_before_registry_read (m52_foundation_unit.Admission.test_account_rejects_002_before_registry_read) ... ok
test_catalog_revision_edit_does_not_widen_runtime (m52_foundation_unit.Admission.test_catalog_revision_edit_does_not_widen_runtime) ... ok
test_legacy_002_003_only (m52_foundation_unit.Admission.test_legacy_002_003_only) ... ok
test_linked_list_formative_oracle_is_not_code_judge (m52_foundation_unit.Admission.test_linked_list_formative_oracle_is_not_code_judge) ... ok
test_registry_missing_extra_wrong_revision_lesson_release_rejected (m52_foundation_unit.Admission.test_registry_missing_extra_wrong_revision_lesson_release_rejected) ... ok
test_registry_row_mapping_order_not_identity (m52_foundation_unit.Admission.test_registry_row_mapping_order_not_identity) ... ok
test_schema_function_admits_no_future_head (m52_foundation_unit.Admission.test_schema_function_admits_no_future_head) ... ok
test_session_unknown_revisions_and_activity_rejected (m52_foundation_unit.Admission.test_session_unknown_revisions_and_activity_rejected) ... ok
test_unknown_heads_fail_closed (m52_foundation_unit.Admission.test_unknown_heads_fail_closed) ... ok
test_disabled_config_never_opens_pool (m52_foundation_unit.Configuration.test_disabled_config_never_opens_pool) ... ok
test_missing_identity_receipt_fails_before_pool (m52_foundation_unit.Configuration.test_missing_identity_receipt_fails_before_pool) ... ok
test_mock_connection_rejection_closes_pool_before_idp (m52_foundation_unit.Configuration.test_mock_connection_rejection_closes_pool_before_idp) ... ok
test_wrong_target_rejected_before_files_pool_or_provider (m52_foundation_unit.Configuration.test_wrong_target_rejected_before_files_pool_or_provider) ... ok
test_account_erase_extends_existing_owner_inventory_only (m52_foundation_unit.ExportDeletion.test_account_erase_extends_existing_owner_inventory_only) ... ok
test_account_export_preserves_v2_revisions (m52_foundation_unit.ExportDeletion.test_account_export_preserves_v2_revisions) ... ok
test_all_export_queries_owner_bound (m52_foundation_unit.ExportDeletion.test_all_export_queries_owner_bound) ... ok
test_cross_owner_export_rejected (m52_foundation_unit.ExportDeletion.test_cross_owner_export_rejected) ... ok
test_delete_owner_scoped_and_generation_advanced (m52_foundation_unit.ExportDeletion.test_delete_owner_scoped_and_generation_advanced) ... ok
test_deletion_conflicting_replay_rejected (m52_foundation_unit.ExportDeletion.test_deletion_conflicting_replay_rejected) ... ok
test_deletion_retry_idempotent (m52_foundation_unit.ExportDeletion.test_deletion_retry_idempotent) ... ok
test_export_envelope_and_legacy_allowlist_unchanged (m52_foundation_unit.ExportDeletion.test_export_envelope_and_legacy_allowlist_unchanged) ... ok
test_old_session_create_after_delete_fails_before_any_insert (m52_foundation_unit.ExportDeletion.test_old_session_create_after_delete_fails_before_any_insert) ... ok
test_overflow_never_silently_truncates (m52_foundation_unit.ExportDeletion.test_overflow_never_silently_truncates) ... ok
test_revoked_session_export_rejected (m52_foundation_unit.ExportDeletion.test_revoked_session_export_rejected) ... ok
test_stale_generation_cannot_erase_new_generation (m52_foundation_unit.ExportDeletion.test_stale_generation_cannot_erase_new_generation) ... ok
test_existing_training_domain_14_accepted (m52_foundation_unit.MLContract.test_existing_training_domain_14_accepted) ... ok
test_future_15_remains_rejected_not_clamped (m52_foundation_unit.MLContract.test_future_15_remains_rejected_not_clamped) ... ok
test_invalid_feature_types_nonfinite_unknown_problem (m52_foundation_unit.MLContract.test_invalid_feature_types_nonfinite_unknown_problem) ... ok
test_missing_hint_is_not_observed_zero (m52_foundation_unit.MLContract.test_missing_hint_is_not_observed_zero) ... ok
test_no_scientific_modules_loaded (m52_foundation_unit.MLContract.test_no_scientific_modules_loaded) ... ok
test_policy_thresholds_and_no_certified_mastery (m52_foundation_unit.MLContract.test_policy_thresholds_and_no_certified_mastery) ... ok
test_ten_registered_artifacts_and_source_dependency_pins (m52_foundation_unit.MLContract.test_ten_registered_artifacts_and_source_dependency_pins) ... ok

----------------------------------------------------------------------
Ran 33 tests in 0.058s

OK
```

## Actual TEST_GATE_V2.log

```text
test_each_target_dimension_fails_closed (test_m52_gate_v2_unit.ConnectedTarget.test_each_target_dimension_fails_closed) ... ok
test_match (test_m52_gate_v2_unit.ConnectedTarget.test_match) ... ok
test_missing_identity_fails_before_sql (test_m52_gate_v2_unit.ConnectedTarget.test_missing_identity_fails_before_sql) ... ok
test_ancestor_symlink (test_m52_gate_v2_unit.Paths.test_ancestor_symlink) ... ok
test_dangling_symlink (test_m52_gate_v2_unit.Paths.test_dangling_symlink) ... ok
test_existing_directory_refused (test_m52_gate_v2_unit.Paths.test_existing_directory_refused) ... ok
test_existing_file_refused (test_m52_gate_v2_unit.Paths.test_existing_file_refused) ... ok
test_hardlink (test_m52_gate_v2_unit.Paths.test_hardlink) ... ok
test_missing_new_file (test_m52_gate_v2_unit.Paths.test_missing_new_file) ... ok
test_private_directory (test_m52_gate_v2_unit.Paths.test_private_directory) ... ok
test_private_file (test_m52_gate_v2_unit.Paths.test_private_file) ... ok
test_runtime_only_passfile (test_m52_gate_v2_unit.Paths.test_runtime_only_passfile) ... ok
test_symlink (test_m52_gate_v2_unit.Paths.test_symlink) ... ok
test_unsafe_file_mode (test_m52_gate_v2_unit.Paths.test_unsafe_file_mode) ... ok
test_unsafe_parent (test_m52_gate_v2_unit.Paths.test_unsafe_parent) ... ok
test_wrong_owner (test_m52_gate_v2_unit.Paths.test_wrong_owner) ... ok
test_credential_separation (test_m52_gate_v2_unit.Profiles.test_credential_separation) ... ok
test_extras_and_passwords_redacted (test_m52_gate_v2_unit.Profiles.test_extras_and_passwords_redacted) ... ok
test_four_explicit_profiles (test_m52_gate_v2_unit.Profiles.test_four_explicit_profiles) ... ok
test_inherited_libpq_rejected (test_m52_gate_v2_unit.Profiles.test_inherited_libpq_rejected) ... ok
test_no_defaults (test_m52_gate_v2_unit.Profiles.test_no_defaults) ... ok
test_unknown_profile (test_m52_gate_v2_unit.Profiles.test_unknown_profile) ... ok
test_wrong_database (test_m52_gate_v2_unit.Profiles.test_wrong_database) ... ok
test_wrong_port (test_m52_gate_v2_unit.Profiles.test_wrong_port) ... ok
test_wrong_role (test_m52_gate_v2_unit.Profiles.test_wrong_role) ... ok
test_wrong_socket (test_m52_gate_v2_unit.Profiles.test_wrong_socket) ... ok
test_binary_evidence (test_m52_gate_v2_unit.States.test_binary_evidence) ... ok
test_filesystem_inventory_never_initializes_or_mints_receipt (test_m52_gate_v2_unit.States.test_filesystem_inventory_never_initializes_or_mints_receipt) ... ok
test_fresh (test_m52_gate_v2_unit.States.test_fresh) ... ok
test_partial (test_m52_gate_v2_unit.States.test_partial) ... ok
test_restart_requires_verified_attestation (test_m52_gate_v2_unit.States.test_restart_requires_verified_attestation) ... ok
test_unknown_overrides_restart (test_m52_gate_v2_unit.States.test_unknown_overrides_restart) ... ok
test_wrong_binary_and_version (test_m52_gate_v2_unit.States.test_wrong_binary_and_version) ... ok
test_dynamic_progress_columns_match_grants (test_m52_gate_v2_unit.StaticContract.test_dynamic_progress_columns_match_grants) ... ok
test_fresh_inventory_covers_non_table_objects (test_m52_gate_v2_unit.StaticContract.test_fresh_inventory_covers_non_table_objects) ... ok
test_grant_boundary_guards (test_m52_gate_v2_unit.StaticContract.test_grant_boundary_guards) ... ok
test_guard_before_inviter_connect_and_write (test_m52_gate_v2_unit.StaticContract.test_guard_before_inviter_connect_and_write) ... ok
test_guard_before_runtime_pool (test_m52_gate_v2_unit.StaticContract.test_guard_before_runtime_pool) ... ok
test_guard_precedes_transaction_business_sql (test_m52_gate_v2_unit.StaticContract.test_guard_precedes_transaction_business_sql) ... ok
test_module_has_no_database_or_process_import (test_m52_gate_v2_unit.StaticContract.test_module_has_no_database_or_process_import) ... ok
test_network_and_process_execution_are_blocked (test_m52_gate_v2_unit.StaticContract.test_network_and_process_execution_are_blocked) ... ok
test_no_table_wide_update (test_m52_gate_v2_unit.StaticContract.test_no_table_wide_update) ... ok

----------------------------------------------------------------------
Ran 42 tests in 0.012s

OK
```

## Actual TEST_FRONTEND.log

```text

 RUN  v5.0.4 /Users/mingyi/Projects/vibelearning-ai/frontend


 Test Files  3 passed (3)
      Tests  22 passed (22)
   Start at  05:47:39
   Duration  431ms (environment 66%, tests 20%, import 9%, transform 4%, worker 1%)

```

## Actual TEST_INVENTORY_REPRODUCIBILITY.log

```text

 RUN  v5.0.4 /Users/mingyi/Projects/vibelearning-ai/frontend


 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  05:53:54
   Duration  73ms (import 41%, tests 29%, transform 26%, worker 4%)

```
