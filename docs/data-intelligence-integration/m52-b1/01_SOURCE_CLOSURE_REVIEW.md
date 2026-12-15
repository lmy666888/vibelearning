# Source closure and historical authority reconciliation

## Closure definition

SOURCE_HASH_CANDIDATE.json is **candidate integrity metadata, not an approval receipt**. To avoid missing dynamic imports, the closure is a conservative first-party superset: every backend/app Python/JSON/SQL source (including app.main composition and legacy/physics/provider modules), all shared JSON, all migration SQL/wrappers/Alembic environment, dependency declarations, current M52 guides/grants/preflight, relevant old integration fixtures/autouse hook, M5.2-A standalone tests and all new prepared helper/test/SQL source. Model artifact bytes, private configuration and credentials are excluded; code presence does not permit importing/activating those services.

159 source files and6 resolved binary/interpreter pins are indexed. No claim is made that binary hashes alone capture every shared-library, OS, package or runtime dependency. Pinned requirements plus later isolated environment checks remain necessary. Source helper paths do not become production imports. The manifest deliberately excludes its own JSON, plan/reports and runtime-generated outputs to avoid circular self-hashes. The execution plan pins the manifest; owner approval pins the plan bytes.

## Exact M5.2-A changes

| Source | Change | Current contract |
|---|---|---|
| backend/app/learning_sync/runtime.py | Central schema admission + named registry fields | Legacy only002/003; BFF exact003/four revision1 rows. Unknown004 rejects. |
| backend/app/learning_sync/account_repository.py | Account export adds content_revision/assessment_revision | Same version1 envelope, limits, owner/generation/authorization; legacy002 projection unchanged. |
| backend/app/learning_sync/schema_contract.py | New inert policy constants/functions | No I/O/default environment, no migration expansion or target bypass. |

M52 v2's18 explicitly listed historical SHA values all still match. Runtime/account_repository were not listed in that table, and schema_contract did not exist then. **Zero listed v2 file hashes were invalidated**, but that historical subset is not complete current closure or execution authorization. Four before-state entries across Phase0 SOURCE_PRESERVATION_BASELINE and M5.2-A BASELINE now differ (two files × two historical snapshots); their before/after provenance remains valid, not rewritten. M5.2-A SOURCE_CHANGE_RECEIPT/ACCEPTANCE remain intact and match current implemented sources. See HISTORICAL_HASH_RECONCILIATION.json for every exact hash.

## Registry duplicates and schema assumptions

runtime.readiness converts rows to a set. Identical duplicate tuples in an in-memory fixture collapse and are tolerated. Distinct extra/wrong revision/lesson/release rows reject. Real003 DDL declares content_revisions PRIMARY KEY(activity_id,content_revision,assessment_revision) and UNIQUE(lesson_id,content_revision,assessment_revision), so exact duplicates cannot be inserted in a correctly migrated database. This is an explicit integrity dependency, not a newly observed production duplicate. A forged head with a missing PK could evade this particular set check; readiness is not designed to attest every catalog constraint.

Prepared tests perform an actual duplicate INSERT (23505), FK mismatch, CHECK violation, unique lesson collision and inspect PK/FK/UNIQUE/CHECK definitions. Unknown/missing head and extra registry mutation is isolated to the approved scratch DB and restored in finally blocks. No production hardening patch is made in B.1; a fuller schema fingerprint contract would require separately reviewed source work.

## Export compatibility

Account export includes session content/assessment revision text1 (nullable for older v1 rows); existing assessment_version and account-only authority are preserved. Lesson progress already carries both revision fields. Base002 SELECT does not reference003 columns. Existing client downloads generic JSON without a closed property validator. Actual export SQL/RLS/generation behavior remains a pending real integration check, not established by static compatibility.

## Fixture reconciliation

Existing test_m48_postgres.cluster initializes a different temporary cluster with trust/default port marker5432, roles m48_owner/m48_app and broad grants. Historical main composition and activation_grants tests cannot prove current v2 exact55432 identity/SCRAM/grants and are **not imported or executed**. Their originals remain untouched.

New prepared files are an additive alternative fixture, not edits to historical code. Pytest invocation explicitly targets prepared/integration_tests.py with --confcutdir pointing to that directory, disables third-party plugin autoload and cache, and never loads parent DB fixtures or governance conftest. The parent autouse fixture only replaces governance memory; this BFF/router composition does not need that global quota state. Mock OIDC uses real local RSA signing and httpx.MockTransport, with no network URL chosen by students.

The production PostgresDatabase injection port receives exact disposable connection kwargs and a **test-only** guard; AccountLearningService, LearningRuntime, BFFIdentity, GoogleOIDC verifier, API routes and SQL are unmodified. No public test-auth route, real environment bypass, patched local_gate or fake production receipt exists. Actual account_config, main lifespan and TTY invitation CLI remain separate production gates; this is disclosed, not called fully production-equivalent activation.
