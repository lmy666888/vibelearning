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
