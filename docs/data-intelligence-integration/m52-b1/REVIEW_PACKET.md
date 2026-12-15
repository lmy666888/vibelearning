# M5.2-B.1 — self-contained owner execution review packet

**READY FOR EXECUTION APPROVAL**, not actual PostgreSQL integration PASS. No execution approval is implied. All paths/roles/commands, side effects/guards/stops, source hashes, prepared test source and current static/pure evidence are embedded. No private secrets or real records are included.


---

<!-- 00_READINESS_SUMMARY.md -->

# M5.2-B.1 disposable integration readiness

Date:2026-12-07. **READY FOR EXECUTION APPROVAL** — planning/test-source readiness only. **Actual PostgreSQL integration: NOT EXECUTED.** No cluster/credential/role/database was created and no database connection or SQL/lifecycle command ran.

Owner currently authorizes source inspection, fixture preparation and a hashed exact execution plan. This does not authorize the14 proposed execution stages, even preflight via the operator tool. No production source file or historical M5.2-A artifact changed in B.1; all additions are under this new directory.

Repository branch feat/release-hardening-scientific-qa, HEAD2f21b19f5ea413a7e781939c8911c711f9b5da0f. Existing owner work preserved. Applicable ancestor/repository AGENTS.md files were checked; none found for this repository.

## Proposed exact target

- PostgreSQL17.11, existing resolved Homebrew binaries under /opt/homebrew/Cellar/postgresql@17/17.11/bin.
- Socket identifier55434; Unix socket /Users/mingyi/.local/run/vl-m52b1-20261207-v1; **no TCP**.
- Root /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1; data root/data; private synthetic credentials root/private; evidence root/evidence.
- Database vl_m52_b1. Separate bootstrap/migrator/runtime/inviter roles vl_m52b1_bootstrap/vl_m52b1_migrator/vl_m52b1_app/vl_m52b1_inviter.
- Current OS metadata shows no TCP55434 listener or matching Unix socket; exact namespace paths absent. This is a snapshot, not a reservation. Parent directories already exist; no parent chmod or creation is proposed.

## Source and fixture findings

M5.2-A runtime/account export changes and schema_contract.py are preserved. All18 hashes explicitly listed in the historical Gate DB v2 report still match: those listed files were not changed by M5.2-A. However the old table omitted the now-changed runtime/account repository and new dependency, so it cannot approve the complete current source closure. Phase0/pre-A hashes for those two files are stale as current-source pins, still valid historical evidence. Candidate manifest contains159 first-party source/test/config-declaration files plus6 binary/interpreter pins, with no renewed owner approval.

The application still rejects temporary55434 under its production guard. Prepared test-only infrastructure uses explicit injection ports and an exact disposable guard; production configured_runtime and invitation CLI remain unexercised on this target. Production-equivalent repositories, migrations, ACL semantics, RLS, BFF/session/scoring code are exercised only after approval. Grant SQL is a separate reviewed copy with exactly5 fixed identifier substitutions; production guard source and SQL remain untouched.

Registry set equality collapses duplicate tuples, but the actual003 primary key prevents duplicate rows. Prepared tests verify real uniqueness/FK/CHECK and missing/extra/schema-head behavior separately; readiness alone is not catalog fingerprint proof. Account export adds only existing session revisions; base002 export remains unchanged.

## Prepared evidence versus executed evidence

Eight pure readiness tests pass, no network/process execution permitted in that test process. Syntax/derivation/preservation checks are static. Real integration tests are prepared source and **NOT EXECUTED**; expected matrix and lifecycle receipts are not fabricated outcomes. M5.2-A's97 tests are historical context, not new B.1 results.

## Owner approval needed

Plan ID: `m52-b1-disposable-20261207-v1`

EXECUTION_PLAN.json SHA-256: `68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309`

Candidate source manifest SHA-256: `065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a`

Approve exactly this temporary target, synthetic credentials/roles, unchanged001–003 migration, equivalent test ACL copy, prepared tests, controlled restart and verified shutdown/private retention. No deletion, persistent55432 activation, real Google, cloud, model or M5.3 scope. Review04/06 before approval. Stop here until explicit approval.

---

<!-- 01_SOURCE_CLOSURE_REVIEW.md -->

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

---

<!-- 02_DISPOSABLE_TARGET_PLAN.md -->

# Exact disposable target

| Item | Proposed value |
|---|---|
| Plan | m52-b1-disposable-20261207-v1 |
| Root | /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1 |
| Data | /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1/data |
| Socket | /Users/mingyi/.local/run/vl-m52b1-20261207-v1 |
| Port marker |55434; never TCP bound |
| Database | vl_m52_b1, freshly created from template0 |
| Bootstrap | vl_m52b1_bootstrap, isolated-cluster superuser only; required to bootstrap roles/db/control identity |
| Migrator | vl_m52b1_migrator, DB/object owner, LOGIN but no SUPERUSER/BYPASSRLS/CREATEDB/CREATEROLE/REPLICATION/memberships |
| Runtime | vl_m52b1_app, nonowner, exact production-equivalent table/column rights under RLS |
| Inviter | vl_m52b1_inviter, separate operator; narrow invitations/session-revocation/user-lock rights |
| Auth files | root/private/{bootstrap,migration,runtime,inviter}.pgpass; root/private/init-password; all newly generated synthetic secrets0600, directory0700 |
| System identity | Unknown until approved fresh init; actual pg_controldata output journaled, then corroborated by bootstrap pg_control_system before SQL writes |
| Cluster configuration | listen_addresses='', explicit socket/55434/socket0700, SCRAM password encryption, bounded30connections/32MiB shared buffers |
| Service manager | None; exact pg_ctl only; no launchctl/Homebrew registration/autostart |
| Cleanup | Stop verified cluster and retain all private state; no database/role/directory deletion under plan |

Root and socket parents are existing owner-controlled non-writable-by-others directories. They need not both be0700; newly created target directories must be. Parent paths are checked component-by-component; no chmod of existing parents. Originally considered Codex/tmp parent does not exist and was discarded; the final plan avoids creating or changing it.

All scope is synthetic and separate from product55432, academic55433, Homebrew5432 and existing5433. No copy/restore/import from any existing database. Passwords are newly generated using secrets, never CLI args/logs/DSNs. Bootstrap passfile has only postgres and this scratch DB under one exact role/socket/port; each other file has one DB/role row. Web test pool receives only runtime file. Same-OS-user separation is not malicious-process/RCE isolation.

## HBA and privilege equivalence

Before the first start, HBA is restricted to bootstrap/postgres and the exact scratch DB/four roles using scram-sha-256; other local/host access rejects. initdb uses SCRAM for local and host initialization, then explicit host-reject rules replace newly created HBA before startup. No trust or TCP listener.

Prepared disposable_grants.sql is byte-for-byte derivable from unchanged authoritative M52_ACTIVATION_GRANTS.sql using only database vibelearning_beta→vl_m52_b1, role vl_migrator→vl_m52b1_migrator, vl_beta_app→vl_m52b1_app, vl_beta_inviter→vl_m52b1_inviter, and port55432→55434. Counts/source bytes are pinned in GRANT_DERIVATION.json and candidate source manifest. Every RLS/ACL/ownership/default-grant/forbidden-permission assertion remains; the normal production SQL itself is not run with disabled guards.

The bootstrap role is necessarily privileged, but **never** a runtime/migration/inviter test connection. Migrator remains owner and can perform DDL in its own test DB; its non-superuser status does not make it read-only. Authentication lookup tables retain existing trusted-backend global access. RLS flag/catalog checks cover all12 owner tables; direct row-isolation probes are representative users/progress and account data, not exhaustive for every table; direct SQL cross-user/tenant and no-context reads are distinguished from application-level rejection.

Current listener/path evidence in READ_ONLY_PREFLIGHT.json establishes no reservation or actual cluster state. Execute preflight again and stop if occupied/unknown; do not select another port or reuse a directory without revising the owner-approved plan.

---

<!-- 03_INTEGRATION_TEST_MATRIX.md -->

# Real integration test matrix — PREPARED, NOT EXECUTED

Prepared source: `docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py`.24 test functions, prospective27 pytest cases after the four-activity parameter expansion. This count is static AST-derived, **not pytest collection/execution evidence**. Lifecycle/catalog evidence adds operator-stage checks, not test-case PASS counts.

|Group|Prepared check / source|Required actual acceptance|Current status|
|---|---|---|---|
|A|execute_plan:migrate; test_migration_registry|Fresh unchanged001→002→003, Alembic003 exactly, schema registry1/2/3; never stamp/replay|NOT EXECUTED|
|A|test_exact_registry_and_constraints|18 learning +3 ai_operations tables, four exact registry rows; actual PK/FK/UQ/CHECK catalog|NOT EXECUTED|
|A|duplicate PK, lesson UQ, revision FK/CHECK, session-invitation owner FK tests|Expected23505/23503/23514 without accepting invalid rows; named constraint definitions captured|NOT EXECUTED|
|A|missing/future head and extra-registry test|002/004/missing head503, extra registry503; scratch mutations restored even on failure|NOT EXECUTED|
|B|actual_roles_and_scram; wrong_password; evidence HBA/SCRAM booleans|Correct auth succeeds; wrong password SQLSTATE28P01; exact HBA/SCRAM storage booleans; no secret output|NOT EXECUTED|
|B|runtime_denied_ddl_and_invitations; inviter_denied_unrelated_tables|Runtime no CREATE/TEMP/invitation insert/ai_operations; inviter no learning-event read/schema CREATE/accept mutation|NOT EXECUTED|
|B|role flag and membership checks|Migrator/app/inviter no SUPERUSER/BYPASSRLS/CREATEDB/CREATEROLE/replication/membership. Bootstrap is separately privileged only in its new cluster.|NOT EXECUTED|
|C|identities; database_cross_user_tenant_and_no_context|Three synthetic users: two same tenant plus one other tenant; real runtime SQL reads only own row; cross-owner INSERT fails42501, DELETE affects0; no context0rows|NOT EXECUTED|
|C|twelve_force_rls_tables + evidence pg_policies|All12 flags/definitions inspected. Representative direct row isolation and account queries; do not claim exhaustive row probes on all12 tables.|NOT EXECUTED|
|C|pool_local_context_reset|One-connection pool cycles all owners; transaction-local GUC does not leak into no-owner next transaction|NOT EXECUTED|
|D|four_activity_evidence_export ×4|Create session, persist started/stages/prediction, actual independent server scoring/attempt/progress. No activity expansion.|NOT EXECUTED|
|D|duplicate_digest_conflict_and_revision_conflict|Lost ACK replay unchanged; altered duplicate digest409; stale revision409|NOT EXECUTED|
|D|invalid_batch_rolls_back_all_facts|Semantic failure422 leaves no event/projection from rejected batch; counter/writes rollback with transaction|NOT EXECUTED|
|D|concurrent_events_one_revision_winner|Same owner/activity concurrent sessions yield one committed revision and one conflict, no lost evidence|NOT EXECUTED|
|E|four_activity_evidence_export; two_account_users_owner_export_and_no_cross_delete|Actual JSON version1 envelope/session revisions/assessment authority; cross-owner session404 and empty second export|NOT EXECUTED|
|E|delete_replay_generation_and_identity_retention|Learning erase increments generation; new valid identity can replay receipt without increment; old session401/old event410; identity retained|NOT EXECUTED|
|E|concurrent_delete_and_ingest_no_resurrection|Either serial order leaves generation1/no old events; old evidence cannot resurrect. No arbitrary retry forcing a pass.|NOT EXECUTED|
|E|two_account_users_owner_export_and_no_cross_delete|Deleting second account learning does not erase first user's session; first generation remains0|NOT EXECUTED|
|F|operator start/validate/restart/stop/preserve|OS UID/PID/data/control identity; actual SQL identity; row counts/full-row digest multiset unchanged across controlled restart; no other DB operation|NOT EXECUTED|
|F|failure-stop|Exact verified target may be stopped after test failure; retain credentials/evidence/data; no recursive delete/signals|NOT EXECUTED|
|G|Mock Google in account fixture; CSRF/cookie/logout/expiry/rotation/uninvited/revocation tests|Real local RSA verifier and in-memory HTTP provider; session/Origin/CSRF/invite/expiry enforced; cookie attributes inspected without values|NOT EXECUTED|
|G|production_target_guard_still_rejects_disposable|Current production connection_parameters rejects55434 test profile; no bypass introduced|NOT EXECUTED|

## Test architecture and reporting

No old `cluster` fixture, parent autouse conftest, app.main dotenv/lifespan or real Google client configuration is loaded. Exact temporary connections are injected into unmodified PostgresDatabase/AccountLearningService/BFF classes. Test-only guard verifies socket/PID/local identity on every transaction; bootstrap operator provides strong system-ID/data-directory corroboration.

The actual production configured_runtime private receipt/passfile/55432 gate, hidden interactive invite_admin CLI, real Google discovery/redirect/cookies over HTTPS and persistent activation remain **UNVERIFIED**. No mock pass may fill those columns. API/direct-service tests do not replace direct SQL isolation cases. JUnit exact passed/failed/skipped values and stage errors must be recorded from actual execution; eight readiness unit passes do not stand in for27 DB tests.

## Lifecycle evidence semantics

Restart snapshot uses per-table counts plus SHA-256 over sorted per-row md5 fingerprints of all columns. It detects accidental persistence changes without exporting raw records; md5 is a practical row fingerprint, not cryptographic tamper-proof evidence. Source/assets use actual SHA-256. No analytics benchmark or educational effectiveness claim is implied.

Final preservation proves repository/academic indexed hashes and unchanged Git state. Because no commands target5432/5433/55432/55433, they are not contacted even for a “before/after check”. It cannot prove those unrelated services were not independently changed by another process while this test ran.

---

<!-- 04_EXACT_EXECUTION_PLAN.md -->

# Exact execution commands — NOT AUTHORIZED / NOT EXECUTED

Plan `m52-b1-disposable-20261207-v1`; SHA-256 `68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309`. All commands run from `/Users/mingyi/Projects/vibelearning-ai`. Do not run before explicit owner approval of both ID and hash. Matching a CLI hash is not owner approval. No stage ran in B.1.

The14 chronological stages below combine the requested preflight, target attestation, role bootstrap, migration, tests, lifecycle, evidence and preservation. Target validation occurs before every side effect; the explicit read-only SQL validate stage occurs after fresh startup and before role/database writes.

## 1. preflight

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py preflight --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Read binary hashes/version, safe parent metadata, missing namespace and OS listener metadata only.

**Guard:** Require approved hash, all source/binary pins unchanged, no PG* environment, exact17.11 and free55434.

**Failure stop:** Any inability to verify stops; no filesystem/SQL side effect.

## 2. directories

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py directories --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Create only exact root/socket/private/evidence directories0700; synthetic passfiles and init password0600; private state receipt.

**Guard:** Exact namespace absent, no symlinks and safe existing parents; exclusive no-follow file creation.

**Failure stop:** Partial creation retained; no retry, overwrite or removal.

## 3. init

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py init --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Initialize a new disposable17.11 cluster; write actual new system identifier/data device+inode into private state.

**Guard:** Exact prior stage directories, absent data directory, pinned binary and approved source.

**Failure stop:** Any error preserves partial state; no re-init/reconstruction.

## 4. configure

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py configure --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Write disposable-only include; append its include; replace newly created cluster HBA after preserving original. No TCP, socket0700, SCRAM, quiet credentials-safe logging.

**Guard:** Exact system identifier/data inode/uid; no existing include; only new cluster config.

**Failure stop:** Mismatch stops before startup; no production config edits.

## 5. start

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py start --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Start only new cluster using exact pg_ctl/data directory and dedicated log; record postmaster PID.

**Guard:** Verified source/config/system ID/data directory; TCP disabled in pinned config; PID command/UID checked afterward.

**Failure stop:** Ambiguous running state stops; no generic pkill or guessed stop.

## 6. validate

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py validate --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Read-only bootstrap SQL attestation of newly minted system identifier/data directory/version/role/port/no TCP.

**Guard:** Verified local system/PID/config and synthetic bootstrap passfile; exact postgres database only.

**Failure stop:** Any identity mismatch closes connection and stops before role/database writes.

## 7. bootstrap

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py bootstrap --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Connect only new Unix socket/55434 bootstrap postgres; create3 unprivileged test roles and one new test database from template0.

**Guard:** Filesystem/PID owner, server system identifier/data directory/port/no TCP/version/database/role; roles/database must not exist.

**Failure stop:** Role transaction rollback where supported; CREATE DATABASE separate. Partial outcome stops, never auto-recreates.

## 8. migrate

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py migrate --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Apply unchanged production001→002→003 via existing runner, explicit revision003 and test migrator.

**Guard:** Verified new cluster + new database/migrator; no learning/ai_operations schema; no persistent target allowed.

**Failure stop:** No stamp/downgrade/replay on failure; preserve actual safe SQLSTATE/stage.

## 9. grants

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py grants --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Execute reviewed disposable_grants.sql: same ACL and RLS assertions modulo fixed target/role/port literals.

**Guard:** Exact derived bytes/source hash, connected test target; unchanged production SQL itself refuses55434.

**Failure stop:** Transactional guard/ACL failure rolls back; do not weaken grants.

## 10. tests

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py tests --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Run only prepared real-DB tests and in-process Mock OIDC; write JUnit/aggregate test log.

**Guard:** Exact root/system/socket roles and caller-supplied connargs; no production configured_runtime override; no inherited DB defaults.

**Failure stop:** Nonzero exit halts normal progression; verified failure-stop may stop only this cluster.

## 11. restart

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py restart --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Snapshot per-table count and digest, stop/start this cluster, refresh PID, independently compare counts/digests.

**Guard:** Verify system/config/PID owner immediately before stop and after start; no other service.

**Failure stop:** Any mismatch stops and retains all evidence/data; never load/reseed.

## 12. evidence

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py evidence --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Read exact target catalog/constraints/indexes/policies/HBA and SCRAM booleans, aggregate checks, source/config receipt.

**Guard:** Bootstrap identity bound to same system/data/role; no raw password columns or learning rows output.

**Failure stop:** Any HBA/non-SCRAM mismatch stops; no successful integration claim before all tests pass.

## 13. stop

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py stop --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Fast controlled shutdown only this verified pg_ctl -D target. Retain all directories/credentials privately.

**Guard:** Revalidate exact PID UID/command, data inode, system ID and config before stop.

**Failure stop:** Unexpected identity means no stop or signal; escalate with safe metadata.

## 14. preserve

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py preserve --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Offline source-preservation verification and private evidence receipt; no delete.

**Guard:** Same stopped cluster/control identity and unchanged repository baseline hashes.

**Failure stop:** Mismatch FAIL; keep evidence. No rm -rf, role/database drop or wildcard termination.

## Verified failure-path shutdown only

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py failure-stop --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

This command still requires unchanged approved source/binaries/config, actual system ID and exact PID/UID. It performs no data/role deletion. If startup failed before PID attestation, config changed, partial root identity is unknown or any guard fails, do not improvise cleanup: preserve state and obtain a specific recovery review.

No shell loop chains stages or automatically proceeds after a nonzero result. Python exceptions print a stable category/SQLSTATE, not arbitrary driver parameters or secret values. Runtime-generated receipts are evidence of stages actually reached, not renewed owner approvals.

The private test log/output directory is the new root/evidence. No source/test tool output should be copied into a historical academic release or production runtime configuration.

---

<!-- 05_FAILURE_AND_CLEANUP_PLAN.md -->

# Failure, recovery and controlled cleanup

## State and identity

No existing target is adopted. Fresh root/socket must be absent. Exclusive file creation,0700 target dirs/0600 secrets, immutable source/binary hashes and fixed identifiers precede init. New system ID is captured from the actual new data directory; state binds uid/root inode/device and data inode/device. Every later lifecycle verifies pg_controldata, PG_VERSION/config hashes, actual postmaster.pid, process command/UID and exact target; SQL bootstrap also verifies current_database/current_user/server_version_num/data_directory/port/listeners/system ID before writes.

This is local owner attestation, not cryptographic proof against malicious same-UID processes. No production cluster receipt is copied or fabricated. A new port/path/role or recovery target requires a new hashed plan.

|Failure|Stop and preserve|Permitted planned recovery boundary|
|---|---|---|
|Port now occupied / listener visibility unknown|No directory/init/connect|No auto port selection; owner revises target plan|
|Existing root/socket, unsafe parent, symlink/hardlink/ownership mismatch|No adoption/chmod/overwrite|Specific owner diagnosis, no cleanup script against unknown directory|
|Partial directories/credential creation|Retain exclusive files; no secret values in logs|Do not rerun directories or replace passwords; separate recovery review|
|init/config fails|Never rerun initdb or replace data|Preserve state/config/log; no guessed start|
|start ambiguous or PID not attested|No generic kill/pg_ctl against guessed state|Read-only owner/process/control diagnosis then specific approval|
|Role/database partial bootstrap|Role creation is one SQL transaction; CREATE DATABASE separate; retain actual outcome|No DROP/recreate/password reset; stop and review|
|Migration/grant error|Stop exact stage; keep safe category/SQLSTATE; do not stamp/replay/relax SQL|Verified failure-stop only when identity complete; forward fix requires revised source/plan approval|
|Test failure/nonzero|No normal restart/evidence-as-success progression|Verified failure-stop preserves DB/evidence for diagnosis; no retry until assessed|
|Restart digest mismatch|FAIL; no reseeding or restore to conceal drift|Preserve before/after JSON, stop only verified target|
|Source/binary/config changed|Refuse further mutation, including automatic cleanup|Manual reviewed recovery using trustworthy exact identity; no wildcard signals|
|Successful execution|Fast pg_ctl stop, confirm postmaster.pid absent, offline control identity and preservation|Keep root/socket/private/evidence; no recursive deletion under plan|

## No-delete cleanup

This approval package proposes stopping and retaining the disposable namespace only. It does not remove directories, DROP roles/databases, unlink credentials or terminate arbitrary PIDs. Because private synthetic credential files remain, keep0700/0600 and never include them, state internals, database cluster or raw logs in a public submission. A separate explicit destruction plan may later delete only inventory-verified generated files after checksum/archive review; it is not part of this plan.

No Homebrew service is installed, so there is no service-manager cleanup. No external cloud cost is introduced. Local disk/RAM/runtime costs are bounded by a small synthetic workload but have not been benchmarked. A failure must be reported as actual FAIL/NOT EXECUTED; do not edit history or fill expected receipts with hypothetical results.

---

<!-- 06_OWNER_EXECUTION_APPROVAL.md -->

# Owner execution gate — PENDING

**Do not execute now. No owner approval is recorded by this document.**

Requested exact plan ID: `m52-b1-disposable-20261207-v1`

EXECUTION_PLAN.json SHA-256: `68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309`

SOURCE_HASH_CANDIDATE.json SHA-256: `065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a`

## Precisely proposed authorization

Authorize the14 proposed stages in04 for only PostgreSQL17.11 / Unix socket55434 / database vl_m52_b1, root /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1 and socket /Users/mingyi/.local/run/vl-m52b1-20261207-v1. Allow new synthetic credentials and four dedicated roles, fresh unchanged001–003 migrations, reviewed identifier-rebound equivalent privileges, prepared27 prospective DB test cases and Mock OIDC only, controlled restart/count+digest verification, safe catalog/evidence collection, exact verified shutdown and private retention. Failure-stop is limited to that same attested process. No cleanup deletion is included.

Root and socket are currently absent;55434 currently appears unused but must be rechecked. Actual new system ID must be captured during the approved init; no existing product/academic identity is accepted. Bootstrap is administrative within this **new test cluster only**; migrator/runtime/inviter remain non-superuser/non-BYPASSRLS and separate. Never supply existing account credentials.

## Explicitly excluded

No5432/5433/55432/55433 connections, persistent product activation, academic data changes, real Google/real invitations, model loading/training, external provider/Azure requests, dependency installation, new migration004, production guard edits, cloud resource creation, Git mutation, deployment or M5.3. No deletion of preexisting or generated cluster data under this plan.

## Owner response template

“I approve plan m52-b1-disposable-20261207-v1, EXECUTION_PLAN.json SHA-256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309, for the exact disposable environment and stages above, including verified stop/private retention only. Persistent activation, real Google, cloud, model and M5.3 remain excluded.”

Any changed source/binary/derived SQL/paths/roles/port or execution scope requires regenerating the candidate/plan and separate approval. A copied hash, historical v2 review, M5.2-A PASS or eight B.1 readiness unit passes is not execution approval.

## EXECUTION_PLAN.json

```json
{
  "schema_version": 1,
  "plan_id": "m52-b1-disposable-20261207-v1",
  "status": "PENDING_EXPLICIT_OWNER_EXECUTION_APPROVAL",
  "repository": "/Users/mingyi/Projects/vibelearning-ai",
  "source_manifest_sha256": "065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a",
  "target": {
    "postgres_version": "17.11",
    "port_identifier": 55434,
    "tcp_listener": false,
    "database": "vl_m52_b1",
    "root": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1",
    "data": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1/data",
    "socket": "/Users/mingyi/.local/run/vl-m52b1-20261207-v1",
    "roles": {
      "bootstrap": "vl_m52b1_bootstrap",
      "migration": "vl_m52b1_migrator",
      "runtime": "vl_m52b1_app",
      "inviter": "vl_m52b1_inviter"
    },
    "expected_system_identifier": "UNASSIGNED; capture only from new approved init and bind to private journal before any SQL",
    "listener_observation": "UNUSED_IN_OBSERVED_METADATA; not reserved; repeat immediately before execution"
  },
  "commands": [
    {
      "order": 1,
      "stage": "preflight",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py preflight --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Read binary hashes/version, safe parent metadata, missing namespace and OS listener metadata only.",
      "target_guard": "Require approved hash, all source/binary pins unchanged, no PG* environment, exact17.11 and free55434.",
      "failure_stop": "Any inability to verify stops; no filesystem/SQL side effect.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 2,
      "stage": "directories",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py directories --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Create only exact root/socket/private/evidence directories0700; synthetic passfiles and init password0600; private state receipt.",
      "target_guard": "Exact namespace absent, no symlinks and safe existing parents; exclusive no-follow file creation.",
      "failure_stop": "Partial creation retained; no retry, overwrite or removal.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 3,
      "stage": "init",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py init --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Initialize a new disposable17.11 cluster; write actual new system identifier/data device+inode into private state.",
      "target_guard": "Exact prior stage directories, absent data directory, pinned binary and approved source.",
      "failure_stop": "Any error preserves partial state; no re-init/reconstruction.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 4,
      "stage": "configure",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py configure --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Write disposable-only include; append its include; replace newly created cluster HBA after preserving original. No TCP, socket0700, SCRAM, quiet credentials-safe logging.",
      "target_guard": "Exact system identifier/data inode/uid; no existing include; only new cluster config.",
      "failure_stop": "Mismatch stops before startup; no production config edits.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 5,
      "stage": "start",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py start --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Start only new cluster using exact pg_ctl/data directory and dedicated log; record postmaster PID.",
      "target_guard": "Verified source/config/system ID/data directory; TCP disabled in pinned config; PID command/UID checked afterward.",
      "failure_stop": "Ambiguous running state stops; no generic pkill or guessed stop.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 6,
      "stage": "validate",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py validate --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Read-only bootstrap SQL attestation of newly minted system identifier/data directory/version/role/port/no TCP.",
      "target_guard": "Verified local system/PID/config and synthetic bootstrap passfile; exact postgres database only.",
      "failure_stop": "Any identity mismatch closes connection and stops before role/database writes.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 7,
      "stage": "bootstrap",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py bootstrap --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Connect only new Unix socket/55434 bootstrap postgres; create3 unprivileged test roles and one new test database from template0.",
      "target_guard": "Filesystem/PID owner, server system identifier/data directory/port/no TCP/version/database/role; roles/database must not exist.",
      "failure_stop": "Role transaction rollback where supported; CREATE DATABASE separate. Partial outcome stops, never auto-recreates.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 8,
      "stage": "migrate",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py migrate --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Apply unchanged production001\u2192002\u2192003 via existing runner, explicit revision003 and test migrator.",
      "target_guard": "Verified new cluster + new database/migrator; no learning/ai_operations schema; no persistent target allowed.",
      "failure_stop": "No stamp/downgrade/replay on failure; preserve actual safe SQLSTATE/stage.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 9,
      "stage": "grants",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py grants --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Execute reviewed disposable_grants.sql: same ACL and RLS assertions modulo fixed target/role/port literals.",
      "target_guard": "Exact derived bytes/source hash, connected test target; unchanged production SQL itself refuses55434.",
      "failure_stop": "Transactional guard/ACL failure rolls back; do not weaken grants.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 10,
      "stage": "tests",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py tests --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Run only prepared real-DB tests and in-process Mock OIDC; write JUnit/aggregate test log.",
      "target_guard": "Exact root/system/socket roles and caller-supplied connargs; no production configured_runtime override; no inherited DB defaults.",
      "failure_stop": "Nonzero exit halts normal progression; verified failure-stop may stop only this cluster.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 11,
      "stage": "restart",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py restart --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Snapshot per-table count and digest, stop/start this cluster, refresh PID, independently compare counts/digests.",
      "target_guard": "Verify system/config/PID owner immediately before stop and after start; no other service.",
      "failure_stop": "Any mismatch stops and retains all evidence/data; never load/reseed.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 12,
      "stage": "evidence",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py evidence --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Read exact target catalog/constraints/indexes/policies/HBA and SCRAM booleans, aggregate checks, source/config receipt.",
      "target_guard": "Bootstrap identity bound to same system/data/role; no raw password columns or learning rows output.",
      "failure_stop": "Any HBA/non-SCRAM mismatch stops; no successful integration claim before all tests pass.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 13,
      "stage": "stop",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py stop --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Fast controlled shutdown only this verified pg_ctl -D target. Retain all directories/credentials privately.",
      "target_guard": "Revalidate exact PID UID/command, data inode, system ID and config before stop.",
      "failure_stop": "Unexpected identity means no stop or signal; escalate with safe metadata.",
      "status": "PROPOSED_NOT_EXECUTED"
    },
    {
      "order": 14,
      "stage": "preserve",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py preserve --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Offline source-preservation verification and private evidence receipt; no delete.",
      "target_guard": "Same stopped cluster/control identity and unchanged repository baseline hashes.",
      "failure_stop": "Mismatch FAIL; keep evidence. No rm -rf, role/database drop or wildcard termination.",
      "status": "PROPOSED_NOT_EXECUTED"
    }
  ],
  "target_validation_order": "source/binary pins \u2192 exclusive namespace \u2192 newly minted cluster identity \u2192 OS PID/config/socket \u2192 bootstrap SQL system_identifier/data_directory \u2192 every per-role connection guard",
  "approval_semantics": "A matching command-line hash is an integrity guard, not evidence of owner approval; explicit owner instruction must precede all stages. Substitute the SHA-256 of exact EXECUTION_PLAN.json bytes for PLAN_SHA256.",
  "failure_cleanup": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py failure-stop --approved-plan-sha256 PLAN_SHA256",
  "cleanup_policy": "Verified stop and private retention only; no deletion under this plan. Partial/unrecorded identity requires separate recovery review.",
  "prohibited": [
    "Any5432/5433/55432/55433 connection or lifecycle",
    "Real credentials/IdP/invitations",
    "Academic/model/cloud changes",
    "Production guard/migration changes or004",
    "Dependency installation/Git mutations/deployment"
  ],
  "evidence_privacy": "Synthetic only; no passwords, token/cookie values, full row dumps, real PII or raw exception parameters",
  "cloud_cost": "No cloud usage/resources/provider calls authorized; local resource consumption not benchmarked"
}
```

## READINESS_ACCEPTANCE.json

```json
{
  "milestone": "M5.2-B.1",
  "date": "2026-12-07",
  "verdict": "READY FOR EXECUTION APPROVAL",
  "meaning": "Prepared exact scope/source/test plan only; NOT a PostgreSQL integration PASS",
  "owner_execution_approval": "PENDING",
  "plan_id": "m52-b1-disposable-20261207-v1",
  "execution_plan_sha256": "68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309",
  "candidate_source_manifest_sha256": "065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a",
  "source_files": 159,
  "binary_pins": 6,
  "current_checks": [
    {
      "name": "Pure readiness unit",
      "status": "PASS",
      "passed": 8,
      "failed": 0,
      "skipped": 0,
      "deselected": 0,
      "exit_status": 0,
      "command": "PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/readiness_unit.py -v",
      "log": "READINESS_UNIT.log"
    },
    {
      "name": "AST only",
      "status": "PASS",
      "files": 4
    },
    {
      "name": "Source/binary candidate hash reconciliation",
      "status": "PASS"
    },
    {
      "name": "Grant byte derivation",
      "status": "PASS; no SQL execution"
    },
    {
      "name": "OS listener and binary metadata",
      "status": "OBSERVED; not a reservation",
      "receipt": "READ_ONLY_PREFLIGHT.json"
    },
    {
      "name": "git diff --check",
      "status": "PASS",
      "exit_status": 0
    },
    {
      "name": "Preservation",
      "status": "PASS",
      "receipt": "PRESERVATION_ACCEPTANCE.json"
    }
  ],
  "prepared_not_executed": {
    "db_test_functions": 24,
    "prospective_parameterized_cases": 27,
    "operator_stages": 14,
    "failure_stop": "PREPARED_NOT_EXECUTED"
  },
  "not_verified": [
    "Fresh migration001\u2013003",
    "SQL syntax/constraints/effective grants/SCRAM/RLS/locking",
    "Restart/persistence/cleanup",
    "Real configured_runtime55432 receipt/passfile/IdP/main composition",
    "Real Google/invitation CLI/HTTPS/browser",
    "Runtime dependency/shared-library compatibility"
  ],
  "new_findings": [
    "Set-based registry readiness relies on real PK; no observed DB duplicate asserted",
    "Historical v2 explicit18 hash entries unchanged but do not cover full changed runtime/repository dependency closure"
  ],
  "production_guards_weakened": false,
  "persistent_gate_db_approved": false,
  "stop_before": "Any operator stage / DB connection / init / SQL / lifecycle",
  "next_approval": "Exact plan ID and hash, synthetic disposable target only, no-delete cleanup"
}
```

## GRANT_DERIVATION.json

```json
{
  "status": "PREPARED_NOT_EXECUTED",
  "source": "docs/M52_ACTIVATION_GRANTS.sql",
  "target": "prepared/disposable_grants.sql",
  "only_replacements": {
    "vibelearning_beta": "vl_m52_b1",
    "vl_migrator": "vl_m52b1_migrator",
    "vl_beta_app": "vl_m52b1_app",
    "vl_beta_inviter": "vl_m52b1_inviter",
    "55432": "55434"
  },
  "counts": {
    "vibelearning_beta": 3,
    "vl_migrator": 5,
    "vl_beta_app": 29,
    "vl_beta_inviter": 17,
    "55432": 1
  },
  "privilege_statements": "unchanged modulo exact role/database/port identifiers; production file untouched"
}
```

## HISTORICAL_HASH_RECONCILIATION.json

```json
[
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/app/learning_sync/local_gate.py",
    "historical_sha256": "c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4",
    "current_sha256": "c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/app/learning_sync/account_config.py",
    "historical_sha256": "ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51",
    "current_sha256": "ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/app/learning_sync/postgres.py",
    "historical_sha256": "a8e526295fdf1a160ccb86ce901b4de91f9a72bb8012c00f037beb11abc6453c",
    "current_sha256": "a8e526295fdf1a160ccb86ce901b4de91f9a72bb8012c00f037beb11abc6453c",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/app/learning_sync/invite_admin.py",
    "historical_sha256": "13752f208bd03fb0df7208b2975b24090e453051e0a11315bf2e6239f6fea44e",
    "current_sha256": "13752f208bd03fb0df7208b2975b24090e453051e0a11315bf2e6239f6fea44e",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/tests/test_m52_gate_v2_unit.py",
    "historical_sha256": "d49cf7bf5e7860d589db466c8a10803a724e7b1a0554e5da02da833e0a1a7751",
    "current_sha256": "d49cf7bf5e7860d589db466c8a10803a724e7b1a0554e5da02da833e0a1a7751",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "docs/M52_GUIDED_LOCAL_ACTIVATION.md",
    "historical_sha256": "505a3b7891b70c0702f975d1965cc634f327c8eb38100681b7407d8d94526075",
    "current_sha256": "505a3b7891b70c0702f975d1965cc634f327c8eb38100681b7407d8d94526075",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "docs/M52_ACTIVATION_READINESS.md",
    "historical_sha256": "06ec253319eadef515960cd78ac926db9fa262ba1296198157bd447f5fa05de5",
    "current_sha256": "06ec253319eadef515960cd78ac926db9fa262ba1296198157bd447f5fa05de5",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "docs/M52_ACTIVATION_GRANTS.sql",
    "historical_sha256": "36fd7fe9d0b55f33cd33d17253afb33469b47a06ffd332bbafffbb72b8331dd3",
    "current_sha256": "36fd7fe9d0b55f33cd33d17253afb33469b47a06ffd332bbafffbb72b8331dd3",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "docs/M52_DATABASE_MIGRATION.md",
    "historical_sha256": "05a4a34e2c57eb137885349a428e718037e37d31ea2003ca4d60dae48f3f0b50",
    "current_sha256": "05a4a34e2c57eb137885349a428e718037e37d31ea2003ca4d60dae48f3f0b50",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "docs/M52_GATE_DB_PREFLIGHT.sql",
    "historical_sha256": "bf1d4f95848d7c0e99cd3f81b75a83d6351a725687ecdc93e7b4ba93ace9b7ee",
    "current_sha256": "bf1d4f95848d7c0e99cd3f81b75a83d6351a725687ecdc93e7b4ba93ace9b7ee",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/app/learning_sync/migrations.py",
    "historical_sha256": "01acfc810d9239c5d2c292f42fb6390f7ddd9d17d3a2bdf287345114bb8f7c9c",
    "current_sha256": "01acfc810d9239c5d2c292f42fb6390f7ddd9d17d3a2bdf287345114bb8f7c9c",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/alembic/env.py",
    "historical_sha256": "7f72e5fe13242e28ece30a675075b8603f9f1de8033b74d2a722e6ea31a7fe72",
    "current_sha256": "7f72e5fe13242e28ece30a675075b8603f9f1de8033b74d2a722e6ea31a7fe72",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/migrations/001_learning.up.sql",
    "historical_sha256": "c75fa6a6950e325e242ab19bec4b300bfa44385706f0723afe892b0b5bc5a7e9",
    "current_sha256": "c75fa6a6950e325e242ab19bec4b300bfa44385706f0723afe892b0b5bc5a7e9",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/migrations/002_operations.up.sql",
    "historical_sha256": "28082ecad42a56ac408f61c92f00a51d65ccb422eef32764ae86e8209f11e7e5",
    "current_sha256": "28082ecad42a56ac408f61c92f00a51d65ccb422eef32764ae86e8209f11e7e5",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/migrations/003_account_learning.up.sql",
    "historical_sha256": "dadd926aee7c5d4759d3b6e6b8728807478a597b94840df7a16073262ffc155f",
    "current_sha256": "dadd926aee7c5d4759d3b6e6b8728807478a597b94840df7a16073262ffc155f",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/alembic/versions/001_foundation.py",
    "historical_sha256": "caea9f46ffca7a34075a088ac004e9261e81e7889709f28d6e7eea60d685d0ee",
    "current_sha256": "caea9f46ffca7a34075a088ac004e9261e81e7889709f28d6e7eea60d685d0ee",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/alembic/versions/002_operations.py",
    "historical_sha256": "ad0eeec126d10c0b98a32d2b13ecc92b7e78d514237933296a3de80897c5b8c9",
    "current_sha256": "ad0eeec126d10c0b98a32d2b13ecc92b7e78d514237933296a3de80897c5b8c9",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/M52_GATE_DB_V2_REVIEW.md",
    "path": "backend/alembic/versions/003_account_learning.py",
    "historical_sha256": "cd09b1bb3cffeaf1c1f9ed8af76903dd611543cd485206842dd96d2e4f169d32",
    "current_sha256": "cd09b1bb3cffeaf1c1f9ed8af76903dd611543cd485206842dd96d2e4f169d32",
    "unchanged": true,
    "authorization": "historical review only; Gate DB not approved"
  },
  {
    "source": "docs/data-intelligence-integration/SOURCE_PRESERVATION_BASELINE.json",
    "path": "backend/app/learning_sync/runtime.py",
    "historical_sha256": "d03494b99ea0e888ff8e678b9193cd5d4809cdcc5815e52a755c59d0af700a08",
    "current_sha256": "1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413",
    "unchanged": false,
    "authorization": "Historical before-state hash; not a current-source approval"
  },
  {
    "source": "docs/data-intelligence-integration/m52-a/BASELINE.json",
    "path": "backend/app/learning_sync/runtime.py",
    "historical_sha256": "d03494b99ea0e888ff8e678b9193cd5d4809cdcc5815e52a755c59d0af700a08",
    "current_sha256": "1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413",
    "unchanged": false,
    "authorization": "Historical before-state hash; not a current-source approval"
  },
  {
    "source": "docs/data-intelligence-integration/SOURCE_PRESERVATION_BASELINE.json",
    "path": "backend/app/learning_sync/account_repository.py",
    "historical_sha256": "3bc823889659e65774e96070c9665f31c7060408daa4e0e4aee44e1eef674fc6",
    "current_sha256": "f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299",
    "unchanged": false,
    "authorization": "Historical before-state hash; not a current-source approval"
  },
  {
    "source": "docs/data-intelligence-integration/m52-a/BASELINE.json",
    "path": "backend/app/learning_sync/account_repository.py",
    "historical_sha256": "3bc823889659e65774e96070c9665f31c7060408daa4e0e4aee44e1eef674fc6",
    "current_sha256": "f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299",
    "unchanged": false,
    "authorization": "Historical before-state hash; not a current-source approval"
  }
]
```

## READ_ONLY_PREFLIGHT.json

```json
{
  "scope": "Non-invasive binary/version/hash and OS listener metadata only; no connection or SQL",
  "port": 55434,
  "tcp_exit": 1,
  "tcp_matches": "",
  "unix_exit": 0,
  "unix_marker_matches": [],
  "port_state": "UNUSED_IN_OBSERVED_METADATA",
  "reservation": false,
  "directories": [
    {
      "path": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1",
      "exists": false,
      "symlink": false,
      "parent_exists": true,
      "parent_mode": "0o755"
    },
    {
      "path": "/Users/mingyi/.local/run/vl-m52b1-20261207-v1",
      "exists": false,
      "symlink": false,
      "parent_exists": true,
      "parent_mode": "0o700"
    }
  ],
  "binaries": [
    {
      "name": "postgres",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/postgres",
      "sha256": "9d1930da02e11e446b42f9d79cf2e6bce307a6decb6a089591f8726d0f49b6f2",
      "version_output": "postgres (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "initdb",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/initdb",
      "sha256": "0b6e460ed82fabebd4d42bdf85ebbf7ff1922ebad20ef349930a9b0fd2bfffb6",
      "version_output": "initdb (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "pg_ctl",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/pg_ctl",
      "sha256": "e35b9b7312ac500b2943eced2952f3836e606860c04f057380719855b9833cf3",
      "version_output": "pg_ctl (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "pg_controldata",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/pg_controldata",
      "sha256": "242c9754c85091ee3cf4b038a0ebeb943dc3d295b62836131077b97457f3a739",
      "version_output": "pg_controldata (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "psql",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/psql",
      "sha256": "489412cf78f2745d95a5cf5778b6d2731406e98529ff32964007140135011557",
      "version_output": "psql (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "backend_python",
      "resolved_path": "/Users/mingyi/Documents/Codex/2026-10-14/yo/work/python/cpython-3.13.15-macos-aarch64-none/bin/python3.13",
      "sha256": "7710b0490e6af648676d7ad163fa1d54bffb75d8505162609a1c3c9b76e1929d",
      "version_output": "Python 3.13.15"
    }
  ],
  "kernel_tcp": {
    "command": "/usr/sbin/netstat -an -p tcp",
    "exit_status": 0,
    "matching_marker_lines": [],
    "stderr_present": false
  },
  "kernel_unix": {
    "command": "/usr/sbin/netstat -an -f unix",
    "exit_status": 0,
    "matching_marker_lines": [],
    "stderr_present": false
  }
}
```

## SOURCE_HASH_CANDIDATE.json

```json
{
  "status": "CANDIDATE_NOT_OWNER_APPROVAL",
  "closure_strategy": "Conservative complete first-party backend application/shared/migration superset, including app.main dynamic imports; plus test fixtures, operator helpers, exact grants/guides and dependency declarations. No private env/passfiles or model bytes included. Source closure is not runtime dependency execution proof.",
  "files": [
    {
      "path": "backend/alembic/env.py",
      "sha256": "7f72e5fe13242e28ece30a675075b8603f9f1de8033b74d2a722e6ea31a7fe72",
      "bytes": 393
    },
    {
      "path": "backend/alembic/versions/001_foundation.py",
      "sha256": "caea9f46ffca7a34075a088ac004e9261e81e7889709f28d6e7eea60d685d0ee",
      "bytes": 860
    },
    {
      "path": "backend/alembic/versions/002_operations.py",
      "sha256": "ad0eeec126d10c0b98a32d2b13ecc92b7e78d514237933296a3de80897c5b8c9",
      "bytes": 595
    },
    {
      "path": "backend/alembic/versions/003_account_learning.py",
      "sha256": "cd09b1bb3cffeaf1c1f9ed8af76903dd611543cd485206842dd96d2e4f169d32",
      "bytes": 515
    },
    {
      "path": "backend/app/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/api/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/api/routes/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/api/routes/ai.py",
      "sha256": "13eea1e9a85a010af38db9af78c31dcbf114aaffe6669364e23a5192c6178b3f",
      "bytes": 3500
    },
    {
      "path": "backend/app/api/routes/assistant.py",
      "sha256": "a4dbd15d2c0e83b727b1390c4af87cafec40b18e7a04c97ade3dec6dd7d71a90",
      "bytes": 9471
    },
    {
      "path": "backend/app/api/routes/exercises.py",
      "sha256": "2752d25bdfc9d459b36d4f9acf4cb6e300085614945cf537973aad31e6be40ae",
      "bytes": 1259
    },
    {
      "path": "backend/app/api/routes/gemini_dev.py",
      "sha256": "7b42517da57ccec45030280dff176ffd0f5eb0af004a178c635b32d0c579da6d",
      "bytes": 4505
    },
    {
      "path": "backend/app/api/routes/health.py",
      "sha256": "f6fdb59560bd70a4faddcaf98e8bb0b30a21c381443051dea823092be18434b1",
      "bytes": 351
    },
    {
      "path": "backend/app/api/routes/learning_context.py",
      "sha256": "b18c7bbca468150d00153910ba4866f8a2e45339b742923bed6288ef3ec4bf51",
      "bytes": 2952
    },
    {
      "path": "backend/app/cs/__init__.py",
      "sha256": "06088dc9f6681a7fc9ed8fee9db66d034ef9ee2df607194f570b17c1629ef1cc",
      "bytes": 85
    },
    {
      "path": "backend/app/cs/api.py",
      "sha256": "d99b5301ae153d900bc344bb98daffe24ad8c295dec2c07afd659ff8760c4f83",
      "bytes": 4398
    },
    {
      "path": "backend/app/cs/comparator.py",
      "sha256": "2e34080cc231c13abc7d7c9fff6b8a11d3df267eff4fb527fb71e4eca4541e4a",
      "bytes": 824
    },
    {
      "path": "backend/app/cs/execution/base.py",
      "sha256": "2401ff4f499b48447d46eb679cc7ce8e2f0f3727d1bde8459904bc7db6941ce2",
      "bytes": 820
    },
    {
      "path": "backend/app/cs/execution/capabilities.py",
      "sha256": "cc6257b840c0ba838dd72ec1a428f1176ba21e476f21ccf91e8a50eb84a8cd9c",
      "bytes": 1917
    },
    {
      "path": "backend/app/cs/execution/judge0.py",
      "sha256": "1ab532e2de7ccc84821e0ebd4d95884b09fac739e6b12b7c480ed6c2ac6610c4",
      "bytes": 13606
    },
    {
      "path": "backend/app/cs/governance.py",
      "sha256": "87b8c9177db21def0b2ac447aa725f5701bb268dc21e12f87637c44b4a24d9b3",
      "bytes": 4895
    },
    {
      "path": "backend/app/cs/io_contract.py",
      "sha256": "b9b7180e764ca8e5edb1d895677a5657c226bb5160395b2befb5f9d4e213affe",
      "bytes": 6178
    },
    {
      "path": "backend/app/cs/judge.py",
      "sha256": "ec3f9b0b44289cd8de78d0c0000e7b64f35c2fabae0a386ce69e18bf4424e86b",
      "bytes": 4906
    },
    {
      "path": "backend/app/cs/models.py",
      "sha256": "8c684a4f90271eb36b57303ce0ba617ee56d834b118fadd4f7c4b733428ec2f5",
      "bytes": 2741
    },
    {
      "path": "backend/app/cs/practice.py",
      "sha256": "bce851a1377cd4dbf22da1d560e39e1d6b91d279102915bb1794df4d604e7f99",
      "bytes": 1408
    },
    {
      "path": "backend/app/cs/problems/hidden.json",
      "sha256": "380c4abb03ce089eb8ac6802ebd01bc3481b5f97fda594faa7353fba94bf0ae8",
      "bytes": 1590
    },
    {
      "path": "backend/app/cs/readiness.py",
      "sha256": "6643f55b2a51d3d4f48f8178d6995efc10098b80a86f5153da0f44afbbc63d89",
      "bytes": 7531
    },
    {
      "path": "backend/app/cs/registry.py",
      "sha256": "5d54edc5a7e9cbbaa140c65e676354fa8746be0342f8d379c6b3cc45f556f6d9",
      "bytes": 1794
    },
    {
      "path": "backend/app/cs/serialization.py",
      "sha256": "f5eb8eb14daf29a56e5e81790b1f781d7475ada1a9be7cc5d0ae32a49dcbb811",
      "bytes": 2176
    },
    {
      "path": "backend/app/environment.py",
      "sha256": "46f44cb0a97a853986474fb2c8dee57a66d652eaae08f6eb198b7b363ffe663f",
      "bytes": 381
    },
    {
      "path": "backend/app/experiments/ai.py",
      "sha256": "5096185ba9f3546f83be69cd54e56af49f7f37629ff95d9eb4c59d4b519814ac",
      "bytes": 15629
    },
    {
      "path": "backend/app/experiments/collisions.py",
      "sha256": "704e536d9ad0829497e81b46cccfe32ead14504d5c20d714ff6250a43444b01b",
      "bytes": 5206
    },
    {
      "path": "backend/app/experiments/context.py",
      "sha256": "95abb002c13e44173c14f745b4c94e418f5af88f17189f2dd272fcc314c3b076",
      "bytes": 3669
    },
    {
      "path": "backend/app/experiments/kepler.py",
      "sha256": "1a74cfffec27ad89f43c77bfe54c252b7c63a9792e8b3b6b659163bc5807ccb1",
      "bytes": 2992
    },
    {
      "path": "backend/app/experiments/lorentz.py",
      "sha256": "b6077aa07fbb8a49e9e8faf585cc41d7b121ae393e9eda5473aff267db665e2a",
      "bytes": 3073
    },
    {
      "path": "backend/app/experiments/optics.py",
      "sha256": "dcfef204248b474fd378b2b851d89fe5f9fc1f9b44fb951f1f5501e246ec99ee",
      "bytes": 3666
    },
    {
      "path": "backend/app/experiments/region_actions.py",
      "sha256": "09287a12b21f818931cc88766d111643a82c8e8de9d3baced2c1310f4134dba6",
      "bytes": 2447
    },
    {
      "path": "backend/app/experiments/registry.py",
      "sha256": "159007c391e995758f5fbf5bffe07791b13a9c27c44f93894c4194236323474d",
      "bytes": 3741
    },
    {
      "path": "backend/app/experiments/spatial.py",
      "sha256": "77e7cd748500b0ffd0c889d95b1455bef220b25ad78d45e2abc4412e0a15dce2",
      "bytes": 6488
    },
    {
      "path": "backend/app/gemini_dev.py",
      "sha256": "644cfba31f74841ca7d1b13687d38c52ddb18b162a9f6e216a71689b85bcfbde",
      "bytes": 1903
    },
    {
      "path": "backend/app/governance/assistant_audit.py",
      "sha256": "80a434f18a3a9cdfe684f104e3e2f10455ff47c7af04f609d257ceee32c30d8b",
      "bytes": 1314
    },
    {
      "path": "backend/app/governance/assistant_contract.py",
      "sha256": "e5e12b8d9150c3dd5c3d51727b4c6e5045204c5cde80adacd46476fd241b95b1",
      "bytes": 5454
    },
    {
      "path": "backend/app/governance/consent.py",
      "sha256": "f91471919fedfa2fb4bcd6dd5285903de5a6039a6c7c7267428484750c3c999a",
      "bytes": 1644
    },
    {
      "path": "backend/app/governance/exercises.py",
      "sha256": "1e73cbaed28477c0ed6063e19978d524cd0cf172258a748e0ee24f15e9ec4b92",
      "bytes": 2871
    },
    {
      "path": "backend/app/governance/external_budget.py",
      "sha256": "0c248d5e087c925d4eab31d3fa2471f631b22a7d57bbd77a362f936f8a155e47",
      "bytes": 5590
    },
    {
      "path": "backend/app/governance/external_provider.py",
      "sha256": "d0f3ffbf45ca5674d03d4565259268b46220cd835a440835914551bb5dae3b7a",
      "bytes": 3699
    },
    {
      "path": "backend/app/governance/gateway.py",
      "sha256": "b12717995c75a1283622278f32587220270df852a949d33469de238174dd0a0f",
      "bytes": 6698
    },
    {
      "path": "backend/app/governance/gemini_dev.py",
      "sha256": "79937961c55b24e7ff06ff21d9867cde7692c5a864bffde4bb6d6333119c3fce",
      "bytes": 11312
    },
    {
      "path": "backend/app/governance/learning_context.py",
      "sha256": "ec2099ed0443268bc606467a69d0807521fcddd8fc9117d0e362dc0590d7940d",
      "bytes": 14677
    },
    {
      "path": "backend/app/governance/middleware.py",
      "sha256": "ca2018bd37e45b0dbac5b092d95bc7582827f5022aeb9cd447b59fc46194ede2",
      "bytes": 5953
    },
    {
      "path": "backend/app/governance/mock_gateway.py",
      "sha256": "6c3dd365763bd730418732075bbb09960656eb98e8ada680f92afe69a7157feb",
      "bytes": 4513
    },
    {
      "path": "backend/app/governance/model_reference.py",
      "sha256": "6479d88da85ebd137079e2757433fbc29bdd1012a317d4323e0ec4a687515311",
      "bytes": 2309
    },
    {
      "path": "backend/app/governance/policy.py",
      "sha256": "d9630155f6b24d89281879ad6aac599a414d0f5ac6d1ef0f0f0285e620fa50f4",
      "bytes": 4112
    },
    {
      "path": "backend/app/governance/postgres_budget.py",
      "sha256": "e71d9255b999956ccd1525d494a728518d8c73f7e813abf350f89b23e29d4f27",
      "bytes": 5425
    },
    {
      "path": "backend/app/governance/pro_reference.py",
      "sha256": "c16c61e6b179e96af7d7b451ae761522b0d831c49dbe9e9f46515e3d9f1768c2",
      "bytes": 3828
    },
    {
      "path": "backend/app/governance/quota.py",
      "sha256": "29cd87bd3ee64271134165ca5005c7bb9b9a8f975a01019fc65baca55d9e4200",
      "bytes": 7835
    },
    {
      "path": "backend/app/learning_sync/account_config.py",
      "sha256": "ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51",
      "bytes": 2846
    },
    {
      "path": "backend/app/learning_sync/account_contracts.py",
      "sha256": "33f004cfa0be291eb760ebec3ab060ff59edad8976a49181e8214de18d773fce",
      "bytes": 6172
    },
    {
      "path": "backend/app/learning_sync/account_repository.py",
      "sha256": "f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299",
      "bytes": 11293
    },
    {
      "path": "backend/app/learning_sync/api.py",
      "sha256": "67348ba0756af67448e360b08d454044c15b8d28d1399d80974b212c4fb76d80",
      "bytes": 6979
    },
    {
      "path": "backend/app/learning_sync/bff.py",
      "sha256": "e4243412bd9a6188d6014afe415b883a0adfbe94ddec6162a42a134173a4889c",
      "bytes": 10174
    },
    {
      "path": "backend/app/learning_sync/contracts.py",
      "sha256": "0c32905dc86d3e9098569eb7e8a7e9bef709c4bdea346545fad67e7d51e38e9d",
      "bytes": 2862
    },
    {
      "path": "backend/app/learning_sync/identity.py",
      "sha256": "d18f857812c6b2cf53c70b60f2f7f3558678e3107ce0a426607c0e0d23365957",
      "bytes": 4776
    },
    {
      "path": "backend/app/learning_sync/invite_admin.py",
      "sha256": "13752f208bd03fb0df7208b2975b24090e453051e0a11315bf2e6239f6fea44e",
      "bytes": 2710
    },
    {
      "path": "backend/app/learning_sync/local_gate.py",
      "sha256": "c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4",
      "bytes": 10196
    },
    {
      "path": "backend/app/learning_sync/migrations.py",
      "sha256": "01acfc810d9239c5d2c292f42fb6390f7ddd9d17d3a2bdf287345114bb8f7c9c",
      "bytes": 478
    },
    {
      "path": "backend/app/learning_sync/oidc.py",
      "sha256": "09af8658f1b0ee0ca2e0e04de2b2db751614254441c1059f62ecc3d9a21b5ba0",
      "bytes": 3872
    },
    {
      "path": "backend/app/learning_sync/postgres.py",
      "sha256": "a8e526295fdf1a160ccb86ce901b4de91f9a72bb8012c00f037beb11abc6453c",
      "bytes": 12048
    },
    {
      "path": "backend/app/learning_sync/runtime.py",
      "sha256": "1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413",
      "bytes": 1644
    },
    {
      "path": "backend/app/learning_sync/schema_contract.py",
      "sha256": "20438950f40450d378cff2ca4109e2851dbad161a1c320d19a3861a9ab98ae38",
      "bytes": 960
    },
    {
      "path": "backend/app/learning_sync/service.py",
      "sha256": "677a91c0b1dcbdb3ffe8748337a825669d33dab7ef7e00f6b0e95adbf3331445",
      "bytes": 10016
    },
    {
      "path": "backend/app/main.py",
      "sha256": "0e90c66b75d781bfecdcc1463ebeda2bb75fa71b765a8a555b498d1cb2150e4a",
      "bytes": 4321
    },
    {
      "path": "backend/app/ml_lab/api.py",
      "sha256": "8c7aefbe61657230db9c6dea7ea376e8fa6a93d0f11b5b7b246ab8f96771e78a",
      "bytes": 3846
    },
    {
      "path": "backend/app/ml_lab/contract.json",
      "sha256": "13a0bc915ee5e8daf29cc75be6d803eca59a4a60630049ad819d9baf57e121fe",
      "bytes": 3566
    },
    {
      "path": "backend/app/ml_lab/worker.py",
      "sha256": "61b9ef94efcb6c97ddaa56b475c0c659ba149d944798f8591dbba115a9fcd478",
      "bytes": 7091
    },
    {
      "path": "backend/app/mock_dev.py",
      "sha256": "6c010c57d3d4a76bc84b8ce4b3610db854543cd73e4d9c60e5380b2d99c8b23d",
      "bytes": 1282
    },
    {
      "path": "backend/app/observability.py",
      "sha256": "97f93add425fac7b99ee6bbb33e81abd1d00e9427bf62d0afa3fab54a6f5bf60",
      "bytes": 4101
    },
    {
      "path": "backend/app/operations.py",
      "sha256": "e7d0105a8ad24c2a5728eb81cb4aee0c22a2b07f651839a9135b3ff4c77fb560",
      "bytes": 2020
    },
    {
      "path": "backend/app/preflight.py",
      "sha256": "edb133f2e0dc839bd1971b214632524e6773e9f667dcb8d63c3886c2e8ac80c4",
      "bytes": 374
    },
    {
      "path": "backend/app/readiness.py",
      "sha256": "6025fd97c530ff5bd3c45249cab4562b0b643d2ffe6fcdd1d07b6f39ec649081",
      "bytes": 1970
    },
    {
      "path": "backend/app/request_limits.py",
      "sha256": "3ca2be65e13bd23dc6235912fdc1f66ed3d2639a2fc1f73c9873c553c10ae3b7",
      "bytes": 1458
    },
    {
      "path": "backend/app/schemas/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/schemas/actions.py",
      "sha256": "4811449c82f833cfb246fca0715881a359337852cb2f1d0534743adeb8c35b2c",
      "bytes": 2462
    },
    {
      "path": "backend/app/schemas/ai.py",
      "sha256": "6c0421956ef81bfec89c4518a025df07b24c91a1ff49d6fb09b297cbdcd0ba8b",
      "bytes": 2222
    },
    {
      "path": "backend/app/schemas/learning.py",
      "sha256": "2a43e215b3afd881b371805fbd96a425988a16863e737a604f2f57f9117d4241",
      "bytes": 3948
    },
    {
      "path": "backend/app/services/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/services/ai/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/services/ai/action_planner.py",
      "sha256": "2370bfca1bd3503e88917d261ff350a9c64706598ad2523ed1ab6109826093be",
      "bytes": 5274
    },
    {
      "path": "backend/app/services/ai/config.py",
      "sha256": "765a6ad9d5a89d2fd272fb6a4ab20d0f5806166466238fd6434fa6b265920063",
      "bytes": 1288
    },
    {
      "path": "backend/app/services/ai/language.py",
      "sha256": "80a18dba9614537111318ff0ce4e835cfafd65cdcc73e0a0405c5f105b7d4057",
      "bytes": 1414
    },
    {
      "path": "backend/app/services/ai/learning_service.py",
      "sha256": "bb39a94784ba3b1fbbd1b01789ba34281ca5ebf7d6e4edeaa7b7d3056a0e4bad",
      "bytes": 9925
    },
    {
      "path": "backend/app/services/ai/prompt_builder.py",
      "sha256": "135f44222170674984bacdcae50874f4862a110a83deef82eb588b770317a4b8",
      "bytes": 1603
    },
    {
      "path": "backend/app/services/ai/provider.py",
      "sha256": "e9c34b0fa5985119e2fddca366bee156539bab8078b4724bf7f3bca304d087f2",
      "bytes": 6452
    },
    {
      "path": "backend/app/services/ai/tutor_service.py",
      "sha256": "aa06d13241de566b376f528b845eb5dcd0409d5bb4d8053fd09b996d80419b63",
      "bytes": 2774
    },
    {
      "path": "backend/app/services/physics/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "bytes": 1
    },
    {
      "path": "backend/app/services/physics/actions.py",
      "sha256": "e3472a5413578a0d8f66f76cbb2d60c1d7b803fa7cd73aa3180c45083c2b46c2",
      "bytes": 2189
    },
    {
      "path": "backend/app/services/physics/context_validator.py",
      "sha256": "47596f729c83250a1dc86ac27449e3d949a807e67af4badfab94cc6755661ec8",
      "bytes": 2223
    },
    {
      "path": "backend/migrations/001_learning.down.sql",
      "sha256": "1d03e3e1749d504b604b1ca84f926398c3d94e92a36c8599222115ffca3445ab",
      "bytes": 520
    },
    {
      "path": "backend/migrations/001_learning.up.sql",
      "sha256": "c75fa6a6950e325e242ab19bec4b300bfa44385706f0723afe892b0b5bc5a7e9",
      "bytes": 6511
    },
    {
      "path": "backend/migrations/002_operations.up.sql",
      "sha256": "28082ecad42a56ac408f61c92f00a51d65ccb422eef32764ae86e8209f11e7e5",
      "bytes": 2436
    },
    {
      "path": "backend/migrations/003_account_learning.up.sql",
      "sha256": "dadd926aee7c5d4759d3b6e6b8728807478a597b94840df7a16073262ffc155f",
      "bytes": 6352
    },
    {
      "path": "backend/pyproject.toml",
      "sha256": "6798c7e14b5f8e516868c30f5ff10094a2fde226a5a2966405846a3956d2ffcb",
      "bytes": 782
    },
    {
      "path": "backend/tests/conftest.py",
      "sha256": "64b3541b0222be4fc53631b0c1e70ebbd71f31ba82622b5a9b7fbd5110dd41b0",
      "bytes": 174
    },
    {
      "path": "backend/tests/m52_foundation_unit.py",
      "sha256": "68e5502f6be44af0b66b7635d254277e93bd6c25ba4a04ca4fb3d57faf97be67",
      "bytes": 17285
    },
    {
      "path": "backend/tests/test_m48_postgres.py",
      "sha256": "1163f09a465a54bbd1cc54c48c9d1f154c59d0c49d8cc8f0c7d94a21759efe23",
      "bytes": 22674
    },
    {
      "path": "backend/tests/test_m52_account.py",
      "sha256": "16288680916c9ad79b51d7146be02bbf6ce427c9b959a767a876a2b8d2a57a3d",
      "bytes": 22339
    },
    {
      "path": "backend/tests/test_m52_activation_grants.py",
      "sha256": "b0e963775cec0b11c787c6fecd76b7d10fc827158802ffb896dcb0e967cfbb0b",
      "bytes": 6335
    },
    {
      "path": "backend/tests/test_m52_browser.py",
      "sha256": "fe2155c24983db2f2f7b00c2703ae9b859d5d76396604d83d5d332ee158d19a7",
      "bytes": 3511
    },
    {
      "path": "backend/tests/test_m52_gate_v2_unit.py",
      "sha256": "d49cf7bf5e7860d589db466c8a10803a724e7b1a0554e5da02da833e0a1a7751",
      "bytes": 12993
    },
    {
      "path": "docs/M52_ACTIVATION_GRANTS.sql",
      "sha256": "36fd7fe9d0b55f33cd33d17253afb33469b47a06ffd332bbafffbb72b8331dd3",
      "bytes": 8466
    },
    {
      "path": "docs/M52_ACTIVATION_READINESS.md",
      "sha256": "06ec253319eadef515960cd78ac926db9fa262ba1296198157bd447f5fa05de5",
      "bytes": 4788
    },
    {
      "path": "docs/M52_AUTH_SECURITY.md",
      "sha256": "b75775908d84b807e66c2424d2adb76900254218958890338584b1af7ec85e22",
      "bytes": 5097
    },
    {
      "path": "docs/M52_BETA_READINESS.md",
      "sha256": "952eb1317e0a65a8d09007e56a7c4fcd6ca49cf1a98f72fa128e307e26263427",
      "bytes": 5974
    },
    {
      "path": "docs/M52_DATABASE_MIGRATION.md",
      "sha256": "05a4a34e2c57eb137885349a428e718037e37d31ea2003ca4d60dae48f3f0b50",
      "bytes": 5503
    },
    {
      "path": "docs/M52_GATE_DB_PREFLIGHT.sql",
      "sha256": "bf1d4f95848d7c0e99cd3f81b75a83d6351a725687ecdc93e7b4ba93ace9b7ee",
      "bytes": 5147
    },
    {
      "path": "docs/M52_GATE_DB_V2_REVIEW.md",
      "sha256": "27216fff762beac0f0f9fe0c78b7c330de0ab39916906b850a1fccdcc3e29691",
      "bytes": 25828
    },
    {
      "path": "docs/M52_GUIDED_LOCAL_ACTIVATION.md",
      "sha256": "505a3b7891b70c0702f975d1965cc634f327c8eb38100681b7407d8d94526075",
      "bytes": 24868
    },
    {
      "path": "docs/M52_IMPLEMENTATION.md",
      "sha256": "145e170d02e34274757ce994e982d712c388b09b482ad2266e1bc594557f6a34",
      "bytes": 20409
    },
    {
      "path": "docs/M52_OWNER_SETUP.md",
      "sha256": "9c60ea71ef5415f30420b88fae6b6c218af0adb95a31ca8d3f08ef73f576d351",
      "bytes": 5347
    },
    {
      "path": "docs/M52_SYNC_CONTRACT.md",
      "sha256": "0c5c028cdc811eb91882c432f24ba975080118106944d200b8df042541c4b920",
      "bytes": 5646
    },
    {
      "path": "docs/M52_TEST_RESULTS.md",
      "sha256": "76e70c6fb662385659750f47e71f59a4a2bfe54b8273d34a8b210720e48e5e25",
      "bytes": 11040
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/disposable_grants.sql",
      "sha256": "8e8b870313f8f8736420620486213c20335a6e8ef2d503a200e8c0bacb1f5982",
      "bytes": 8518
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py",
      "sha256": "0650e2d62cd48c1e7796fdd6e24fd020f8e7a7c9f420606d955ae239e9c75766",
      "bytes": 17072
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py",
      "sha256": "cbba85cb466038911108367030fcdecaaa0839779af3ed5859ab742b9a4e205e",
      "bytes": 24826
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/readiness_unit.py",
      "sha256": "45b33ece006b3015917df743d469c882b5a03465f2c724085b4ad0fabe3a434c",
      "bytes": 3608
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/target.py",
      "sha256": "a5232b7ad9af7aa3c832b6a88b01c70ea8ae84852a561d405c9999cd20dfab97",
      "bytes": 3882
    },
    {
      "path": "shared/assistant-policy.json",
      "sha256": "ba22ab5e11497addb672f8381dc3b79cf3e649ebd54799c03474cb1bae93b659",
      "bytes": 1297
    },
    {
      "path": "shared/cs/io-contract-v1.json",
      "sha256": "cc3fbf0933b14b811e4bcb7747ff7bff8f78afb2c713897a103256464e840975",
      "bytes": 1889
    },
    {
      "path": "shared/cs/io-templates/min-heap.py",
      "sha256": "b6ba4bd02d4556c076516b86fb453694abc78d6f7f1ca30197b4779549faffa6",
      "bytes": 1073
    },
    {
      "path": "shared/cs/io-templates/reverse-linked-list.py",
      "sha256": "eca356a5a1cb7f0476bbad1c2e769fdc3b4f2a069d4129993503f1e24fe1a1d5",
      "bytes": 1072
    },
    {
      "path": "shared/cs/io-templates/tree-inorder.py",
      "sha256": "9878cc8ab73d9f594a5447fc3e669a1999196053bcfb192452c72b2ce67fbc90",
      "bytes": 1072
    },
    {
      "path": "shared/cs/io-templates/tree-postorder.py",
      "sha256": "4d1ac5822a6ff7331c2f2e6567643deceb6d173f06bac1a2cc5c6f76d393e1dc",
      "bytes": 1074
    },
    {
      "path": "shared/cs/io-templates/tree-preorder.py",
      "sha256": "b00a86b882f2d9b3cbe01d4f9f8a3a0613d94e44434eda997c495c177c3923d9",
      "bytes": 1073
    },
    {
      "path": "shared/cs/problems.json",
      "sha256": "d23763f43cb57d626e3a72a361514c27e59438c9d8210a57e798037449520cde",
      "bytes": 5508
    },
    {
      "path": "shared/education.json",
      "sha256": "cb24adb3c5ddf2d30748b87eed7eed68f853ff40ee17bbdfa1cdba730955735b",
      "bytes": 11566
    },
    {
      "path": "shared/exercise-policy.json",
      "sha256": "112dff128b0ae534e134732beeb3c24283c1dc7be541d8d9e1a4c78e571b2df6",
      "bytes": 691
    },
    {
      "path": "shared/experiments.json",
      "sha256": "7c6851c3fbf74e96e1291d1895c64dd3fbaea901b8d583874394aba0a4d42aba",
      "bytes": 59742
    },
    {
      "path": "shared/fixtures/collision-contexts.json",
      "sha256": "2f83f747e09bc4a9ca0f9a0f79dff671b0798d19be9e34eec647df5f469802aa",
      "bytes": 38636
    },
    {
      "path": "shared/fixtures/experiment-contexts.json",
      "sha256": "51fdae4fa09f28258411be02a2f4e813d3cca2ee13730ca352759f19aa91251b",
      "bytes": 22060
    },
    {
      "path": "shared/fixtures/kepler-contexts.json",
      "sha256": "b8ada39070ac08b2289470c9cda4a3a571d274f33287c3112eb3ee709b0453cf",
      "bytes": 18362
    },
    {
      "path": "shared/fixtures/m43-subject-probes.json",
      "sha256": "7fec6645a16801646e61e0dee10a61d91b9cbb232b75345cf06f191ed7fc682c",
      "bytes": 13379
    },
    {
      "path": "shared/fixtures/m44-derivative-golden.json",
      "sha256": "122693c06134e86fb575fdd13772b2732e7b80ca8a07c3babd7ad51f4022edb7",
      "bytes": 1261
    },
    {
      "path": "shared/fixtures/m44-ios-learning-session.json",
      "sha256": "5653d86074f99fc3c463ddb044b3a652af908888336594b42d45d825fadca937",
      "bytes": 1005
    },
    {
      "path": "shared/fixtures/optics-contexts.json",
      "sha256": "72c97906cf992141774fdacda83fb0e6a148743ff3b690d91c520321167f7bb6",
      "bytes": 18867
    },
    {
      "path": "shared/fixtures/spatial-contexts.json",
      "sha256": "b7a6ccaf641b71b198b5782a4139433ac54cdd2797a5684b0f29c2e3bd2c9c48",
      "bytes": 23485
    },
    {
      "path": "shared/learning-context-policy.json",
      "sha256": "1a651d925304867fa997d153ada912492b20b9be49455042f8ca9c605eafc150",
      "bytes": 22367
    },
    {
      "path": "shared/learning-domain.schema.json",
      "sha256": "75d41c90bf1127f8b08e8a2623cf61517836d46eee0fb6e0953e1af70421b968",
      "bytes": 38538
    },
    {
      "path": "shared/learning-sync-contract.json",
      "sha256": "f0a0c2823c5b07871e1efdf1d2e75360bf7847eca46e9720b8a31ac48e55c61f",
      "bytes": 743
    },
    {
      "path": "shared/learning-sync-v2.json",
      "sha256": "8abfc00a17fade640e4c07becccacea7881e617befd2f6cae9f9ee5cd2691290",
      "bytes": 639
    },
    {
      "path": "shared/pro-curriculum.json",
      "sha256": "9e1926650548dab9bd06d688432a08d29e291d366100f197487633a7ff3cc5cf",
      "bytes": 54399
    },
    {
      "path": "shared/pro-readings.json",
      "sha256": "14fd66f3c283c1eaa939195be5094ddbc3f62c93d2cef401517a76553f428fc1",
      "bytes": 3955
    },
    {
      "path": "shared/scientific/double-slit-interference.json",
      "sha256": "8542687ba5c6addafd5a654984bd773a62557b0b21b4b000275fcfa4400712c3",
      "bytes": 3818
    },
    {
      "path": "shared/scientific/kepler-orbital-mechanics.json",
      "sha256": "254f5d0fce9eadc5c4410bcac7921abb425b6c4968494168cfd74d8aec1603a7",
      "bytes": 3341
    },
    {
      "path": "shared/scientific/lorentz-force-2d.json",
      "sha256": "1b339170c0d24f85924171f9a02732ebc19b8717cb052cdb5dc5d50a90f775b4",
      "bytes": 3489
    },
    {
      "path": "shared/scientific/momentum-collisions.json",
      "sha256": "6d1e8fe137f3389e018c745cb3e359b0ff34207a05d35def16ac365c2e001d68",
      "bytes": 5781
    },
    {
      "path": "shared/scientific/multi-zone-em.json",
      "sha256": "996b6f84c4d863341e67dc80441f7865c6af40da10d7fb92852a90cd11aaf6fa",
      "bytes": 3247
    },
    {
      "path": "shared/scientific/uniform-electric-field.json",
      "sha256": "d22a472eda63af5815183e961bf38fa98c30d14c950e86429e4eb40772f22790",
      "bytes": 2637
    },
    {
      "path": "shared/security/release-evaluation.json",
      "sha256": "0f384a9291c495821fb359cd61293cc2f58924b64c5b7bf74d65f57812994372",
      "bytes": 197196
    },
    {
      "path": "shared/security/scope-evaluation.json",
      "sha256": "e92f8fa52531ccdb44199d2f1481ecec368149731a1b6224f4c44b18d9696306",
      "bytes": 1333
    },
    {
      "path": "shared/simulation-controls.json",
      "sha256": "c87c305844597f4572db672144e0871399c4195b20aa7fd90d5849a431f0f80b",
      "bytes": 985
    }
  ],
  "binaries": [
    {
      "name": "postgres",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/postgres",
      "sha256": "9d1930da02e11e446b42f9d79cf2e6bce307a6decb6a089591f8726d0f49b6f2",
      "version_output": "postgres (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "initdb",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/initdb",
      "sha256": "0b6e460ed82fabebd4d42bdf85ebbf7ff1922ebad20ef349930a9b0fd2bfffb6",
      "version_output": "initdb (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "pg_ctl",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/pg_ctl",
      "sha256": "e35b9b7312ac500b2943eced2952f3836e606860c04f057380719855b9833cf3",
      "version_output": "pg_ctl (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "pg_controldata",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/pg_controldata",
      "sha256": "242c9754c85091ee3cf4b038a0ebeb943dc3d295b62836131077b97457f3a739",
      "version_output": "pg_controldata (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "psql",
      "resolved_path": "/opt/homebrew/Cellar/postgresql@17/17.11/bin/psql",
      "sha256": "489412cf78f2745d95a5cf5778b6d2731406e98529ff32964007140135011557",
      "version_output": "psql (PostgreSQL) 17.11 (Homebrew)"
    },
    {
      "name": "backend_python",
      "resolved_path": "/Users/mingyi/Documents/Codex/2026-10-14/yo/work/python/cpython-3.13.15-macos-aarch64-none/bin/python3.13",
      "sha256": "7710b0490e6af648676d7ad163fa1d54bffb75d8505162609a1c3c9b76e1929d",
      "version_output": "Python 3.13.15"
    }
  ],
  "new_dependency": "backend/app/learning_sync/schema_contract.py",
  "actual_db_checks": "NOT_EXECUTED",
  "production_guards_modified": false
}
```

## PRESERVATION_ACCEPTANCE.json

```json
{
  "status": "PASS",
  "baseline_files_checked": 1145,
  "changed_or_missing": [],
  "unexpected_git_status": [],
  "indexed_academic_files_checked": 38,
  "indexed_academic_hashes_unchanged": true,
  "head_unchanged": true,
  "branch_unchanged": true,
  "production_source_changes": 0,
  "original_m52_a_files_unchanged": true,
  "all_additions": "docs/data-intelligence-integration/m52-b1/",
  "database_connections": 0,
  "cluster_lifecycle_operations": 0,
  "SQL_statements_executed": 0,
  "private_credential_values_read": false,
  "cloud_calls": 0
}
```

## Exact additive fixture preparation diff

```diff
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1/prepared/disposable_grants.sql
@@ -0,0 +1,135 @@
+-- m52-local-activation-v2. Sole authoritative grant plan. NOT APPLIED.
+-- Requires prior bootstrap cluster-identity/empty-catalog attestation; never run
+-- directly on a guessed target. Clean-role baseline only, NOT a repair script.
+BEGIN;
+DO $guard$
+BEGIN
+ IF current_database()<>'vl_m52_b1' OR current_user<>'vl_m52b1_migrator' THEN
+  RAISE EXCEPTION 'dedicated_migration_target_required';
+ END IF;
+ -- Filesystem/socket/system-identifier attestation is additionally mandatory.
+ IF inet_server_addr() IS NOT NULL OR current_setting('port')<>'55434'
+    OR current_setting('listen_addresses')<>''
+    OR current_setting('server_version_num')::integer/10000<>17 THEN
+  RAISE EXCEPTION 'exact_private_cluster_required';
+ END IF;
+ IF (SELECT version_num FROM public.alembic_version) IS DISTINCT FROM '003' THEN
+  RAISE EXCEPTION 'migration_003_required';
+ END IF;
+ IF (SELECT count(*) FROM pg_roles WHERE rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter'))<>3 THEN
+  RAISE EXCEPTION 'all_three_roles_required';
+ END IF;
+ IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter') AND (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)) THEN
+  RAISE EXCEPTION 'unprivileged_roles_required';
+ END IF;
+ IF EXISTS(SELECT FROM pg_roles WHERE rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter') AND NOT rolcanlogin) THEN
+  RAISE EXCEPTION 'login_roles_required';
+ END IF;
+ IF EXISTS(SELECT FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member
+    WHERE r.rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter')) THEN
+  RAISE EXCEPTION 'role_memberships_forbidden';
+ END IF;
+ IF EXISTS(SELECT FROM pg_shdepend d JOIN pg_roles r ON r.oid=d.refobjid
+    WHERE d.refclassid='pg_authid'::regclass AND d.deptype='o'
+    AND r.rolname IN ('vl_m52b1_app','vl_m52b1_inviter')) THEN
+  RAISE EXCEPTION 'runtime_object_ownership_forbidden';
+ END IF;
+ -- Only objects owned by the migrator may be touched. A DBA-created object
+ -- with the same name is not adopted by this script.
+ IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
+    WHERE n.nspname IN ('learning','ai_operations','public')
+    AND c.relowner<>(SELECT oid FROM pg_roles WHERE rolname=current_user)) THEN
+  RAISE EXCEPTION 'unexpected_object_owner';
+ END IF;
+ -- Stop on existing direct ACLs / PUBLIC table or column grants. Do not hide
+ -- partial activation by REVOKE/repair. Schema public's default USAGE and the
+ -- database's default CONNECT/TEMP are explicitly removed below.
+ IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace,
+    LATERAL aclexplode(c.relacl) a
+    WHERE n.nspname IN ('learning','ai_operations','public')
+    AND (a.grantee=0 OR a.grantee IN
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter'))))
+ OR EXISTS(SELECT FROM pg_attribute att JOIN pg_class c ON c.oid=att.attrelid
+    JOIN pg_namespace n ON n.oid=c.relnamespace, LATERAL aclexplode(att.attacl) a
+    WHERE n.nspname IN ('learning','ai_operations','public') AND (a.grantee=0 OR a.grantee IN
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter'))))
+ OR EXISTS(SELECT FROM pg_namespace n,LATERAL aclexplode(n.nspacl) a
+    WHERE n.nspname IN ('learning','ai_operations','public') AND a.grantee IN
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter')))
+ OR EXISTS(SELECT FROM pg_database d,LATERAL aclexplode(d.datacl) a
+    WHERE d.datname=current_database() AND a.grantee IN
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter')))
+ OR EXISTS(SELECT FROM pg_default_acl) THEN
+  RAISE EXCEPTION 'clean_acl_baseline_required';
+ END IF;
+END $guard$;
+REVOKE ALL ON DATABASE vl_m52_b1 FROM PUBLIC;
+GRANT CONNECT ON DATABASE vl_m52_b1 TO vl_m52b1_app,vl_m52b1_inviter;
+REVOKE ALL ON SCHEMA public FROM PUBLIC;
+GRANT USAGE ON SCHEMA public,learning TO vl_m52b1_app;
+GRANT USAGE ON SCHEMA learning TO vl_m52b1_inviter;
+GRANT SELECT ON public.alembic_version,learning.content_revisions TO vl_m52b1_app;
+GRANT SELECT,INSERT ON learning.identity_bindings TO vl_m52b1_app;
+GRANT SELECT,INSERT(tenant_id,id),UPDATE(status,generation) ON learning.users TO vl_m52b1_app;
+GRANT SELECT,UPDATE(accepted_at,user_id,subject_hash) ON learning.invitations TO vl_m52b1_app;
+-- PostgreSQL row locking (FOR SHARE) requires an UPDATE column privilege.
+GRANT SELECT,INSERT,DELETE,UPDATE(expires_at) ON learning.app_sessions TO vl_m52b1_app;
+GRANT SELECT,INSERT,DELETE ON learning.login_transactions TO vl_m52b1_app;
+GRANT SELECT,INSERT,DELETE ON learning.learning_sessions,learning.learning_progress,
+ learning.lesson_progress,learning.rate_counters,learning.user_preferences TO vl_m52b1_app;
+GRANT UPDATE(state_version,state,ended_at) ON learning.learning_sessions TO vl_m52b1_app;
+GRANT UPDATE(progress_version,last_activity_at,derived_state) ON learning.learning_progress TO vl_m52b1_app;
+GRANT UPDATE(stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,
+ practice_correct,explored,completed,checkpoint,revision,last_activity_at) ON learning.lesson_progress TO vl_m52b1_app;
+GRANT UPDATE(count) ON learning.rate_counters TO vl_m52b1_app;
+GRANT UPDATE(language,updated_at) ON learning.user_preferences TO vl_m52b1_app;
+GRANT SELECT,INSERT,DELETE ON learning.learning_events,learning.assessment_attempts,learning.feedback TO vl_m52b1_app;
+GRANT SELECT,INSERT ON learning.deletion_receipts TO vl_m52b1_app;
+-- Owner-only CLI; no public administrator endpoint or schema privileges.
+GRANT SELECT,INSERT(id,tenant_id,email_hash,expires_at,created_by),UPDATE(revoked_at) ON learning.invitations TO vl_m52b1_inviter;
+GRANT SELECT,DELETE ON learning.app_sessions TO vl_m52b1_inviter;
+-- FOR UPDATE user-row lock used by revoke; owner RLS context remains enforced.
+GRANT SELECT,UPDATE(generation) ON learning.users TO vl_m52b1_inviter;
+-- Effective checks include PUBLIC, inheritance and ownership, not only ACL rows.
+DO $verify$
+DECLARE r text; tab record;
+BEGIN
+ FOREACH r IN ARRAY ARRAY['vl_m52b1_app','vl_m52b1_inviter'] LOOP
+  IF has_database_privilege(r,current_database(),'CREATE')
+     OR has_database_privilege(r,current_database(),'TEMP') THEN
+   RAISE EXCEPTION 'runtime_database_creation_forbidden';
+  END IF;
+  FOR tab IN SELECT oid,nspname FROM pg_namespace WHERE nspname !~ '^pg_' AND nspname<>'information_schema' LOOP
+   IF has_schema_privilege(r,tab.oid,'CREATE') THEN RAISE EXCEPTION 'runtime_schema_creation_forbidden'; END IF;
+  END LOOP;
+  FOR tab IN SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
+    WHERE n.nspname='ai_operations' OR (n.nspname='learning' AND
+      (c.relname IN ('schema_migrations','revoked_tokens','ai_usage_ledger') OR
+       (r='vl_m52b1_inviter' AND c.relname NOT IN ('users','invitations','app_sessions')))) LOOP
+   IF has_table_privilege(r,tab.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
+      OR has_any_column_privilege(r,tab.oid,'SELECT,INSERT,UPDATE,REFERENCES') THEN
+    RAISE EXCEPTION 'unexpected_runtime_table_privilege';
+   END IF;
+  END LOOP;
+ END LOOP;
+ IF has_table_privilege('vl_m52b1_app','learning.invitations','INSERT,DELETE,TRUNCATE')
+    OR has_any_column_privilege('vl_m52b1_app','learning.invitations','INSERT')
+    OR has_column_privilege('vl_m52b1_app','learning.invitations','revoked_at','UPDATE')
+    OR has_column_privilege('vl_m52b1_inviter','learning.invitations','accepted_at','UPDATE') THEN
+  RAISE EXCEPTION 'invitation_capability_separation_failed';
+ END IF;
+ IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
+    WHERE n.nspname='learning' AND c.relname IN
+     ('users','learning_sessions','learning_events','assessment_attempts','learning_progress',
+      'user_preferences','feedback','ai_usage_ledger','deletion_receipts','revoked_tokens','rate_counters','lesson_progress')
+    AND NOT (c.relrowsecurity AND c.relforcerowsecurity)) THEN
+  RAISE EXCEPTION 'force_rls_required';
+ END IF;
+ IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
+    WHERE n.nspname='learning' AND c.relname IN
+     ('users','learning_sessions','learning_events','assessment_attempts','learning_progress',
+      'user_preferences','feedback','ai_usage_ledger','deletion_receipts','revoked_tokens','rate_counters','lesson_progress'))<>12 THEN
+  RAISE EXCEPTION 'all_twelve_owner_tables_required';
+ END IF;
+END $verify$;
+COMMIT;
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py
@@ -0,0 +1,232 @@
+"""PROPOSED operator. No lifecycle occurs at import. Owner approval required.
+
+No delete operation. Failed stages leave the dedicated state for diagnosis.
+Never run during B.1 readiness. No production paths/roles/configuration changed.
+"""
+import argparse,hashlib,json,os,re,secrets,stat,subprocess,sys
+from pathlib import Path
+from target import *
+
+STAGES=('preflight','directories','init','configure','start','validate','bootstrap','migrate','grants','tests','restart','evidence','stop','preserve','failure-stop')
+
+def child(args,**kwargs):
+    env={k:os.environ[k] for k in ('PATH','LANG','LC_ALL','TMPDIR') if k in os.environ}
+    env.update(PYTHONDONTWRITEBYTECODE='1',PYTHON_DOTENV_DISABLED='1',PYTEST_DISABLE_PLUGIN_AUTOLOAD='1')
+    return subprocess.run([str(x) for x in args],env=env,check=True,capture_output=True,text=True,timeout=180,**kwargs)
+
+
+def exclusive(p,text):
+    for a in p.parents:
+        if a.exists() and a.is_symlink():raise ValueError('test_symlink_refused')
+    fd=os.open(p,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
+    with os.fdopen(fd,'w') as f:f.write(text);f.flush();os.fsync(f.fileno())
+
+
+def save(s):
+    private(ROOT,True);private(STATE)
+    tmp=ROOT/'state.next';exclusive(tmp,json.dumps(s,indent=2)+'\n');os.replace(tmp,STATE)
+
+
+def control_id():
+    text=child([BIN/'pg_controldata','-D',DATA]).stdout
+    match=re.search(r'Database system identifier:\s*(\d+)',text)
+    if not match:raise ValueError('test_control_identity_missing')
+    return match[1]
+
+
+def filesystem_identity(running=False):
+    s=state();private(DATA,True);private(SOCKET,True)
+    info=DATA.stat()
+    if s.get('data_inode')!=info.st_ino or s.get('data_device')!=info.st_dev or control_id()!=s.get('system_id') or (DATA/'PG_VERSION').read_text().strip()!='17':raise ValueError('test_cluster_identity_mismatch')
+    for name,sha in s.get('config_hashes',{}).items():
+        private(DATA/name)
+        if digest(DATA/name)!=sha:raise ValueError('test_configuration_changed')
+    if running:
+        private(DATA/'postmaster.pid');pid=(DATA/'postmaster.pid').read_text().splitlines()
+        if pid[1]!=str(DATA) or pid[3]!=str(PORT) or pid[4]!=str(SOCKET) or int(pid[0])!=s.get('pid'):raise ValueError('test_postmaster_identity_mismatch')
+        ps=child(['/bin/ps','-p',pid[0],'-o','uid=,command=']).stdout.strip().split(None,1)
+        if len(ps)!=2 or int(ps[0])!=os.getuid() or str(BIN/'postgres') not in ps[1] or '-D '+str(DATA) not in ps[1]:raise ValueError('test_process_ownership_mismatch')
+    return s
+
+
+def bootstrap_connection(database='postgres'):
+    import psycopg
+    from psycopg.rows import dict_row
+    s=filesystem_identity(True);private(PRIVATE/'bootstrap.pgpass')
+    db=psycopg.connect(host=str(SOCKET),hostaddr='',port=PORT,dbname=database,user=ROLES['bootstrap'],passfile=str(PRIVATE/'bootstrap.pgpass'),connect_timeout=2,row_factory=dict_row,autocommit=True)
+    try:
+        row=db.execute("SELECT current_database() AS database,current_user AS role,inet_server_addr() AS tcp,current_setting('port') AS port,current_setting('listen_addresses') AS listeners,current_setting('data_directory') AS directory,current_setting('server_version_num') AS version,(SELECT system_identifier::text FROM pg_control_system()) AS system_id").fetchone()
+        if row!=dict(database=database,role=ROLES['bootstrap'],tcp=None,port=str(PORT),listeners='',directory=str(DATA),version='170011',system_id=s['system_id']):raise ValueError('test_bootstrap_identity_refused')
+        return db
+    except Exception:db.close();raise
+
+
+def profile_connection(profile):
+    import psycopg
+    from psycopg.rows import dict_row
+    filesystem_identity(True)
+    db=psycopg.connect(**connargs(profile),row_factory=dict_row)
+    try:connection_guard(db,profile);return db
+    except Exception:db.close();raise
+
+
+def assert_approved_sources(plan):
+    candidate=HERE/'SOURCE_HASH_CANDIDATE.json'
+    if digest(candidate)!=plan['source_manifest_sha256']:raise ValueError('test_source_manifest_changed')
+    m=json.loads(candidate.read_text())
+    for item in m['files']:
+        p=REPO/item['path']
+        if p.is_symlink() or digest(p)!=item['sha256']:raise ValueError('test_source_changed')
+    for item in m['binaries']:
+        if Path(item['resolved_path']).is_symlink() or digest(Path(item['resolved_path']))!=item['sha256']:raise ValueError('test_binary_changed')
+
+
+def main():
+    parser=argparse.ArgumentParser(description=__doc__)
+    parser.add_argument('stage',choices=STAGES);parser.add_argument('--approved-plan-sha256',required=True)
+    args=parser.parse_args();planfile=HERE/'EXECUTION_PLAN.json'
+    if args.approved_plan_sha256!=digest(planfile):raise ValueError('test_plan_hash_not_approved')
+    plan=json.loads(planfile.read_text())
+    os.umask(0o077)
+    if plan['plan_id']!=PLAN_ID:raise ValueError('test_plan_id_refused')
+    if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
+    assert_approved_sources(plan)
+    if args.stage=='preflight':
+        if ROOT.exists() or ROOT.is_symlink() or SOCKET.exists() or SOCKET.is_symlink():raise ValueError('test_namespace_not_fresh')
+        for p in (ROOT.parent,SOCKET.parent):safe_parent(p)
+        if child([BIN/'postgres','--version']).stdout.strip()!='postgres (PostgreSQL) 17.11 (Homebrew)':raise ValueError('test_binary_version_changed')
+        probe=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{PORT}','-sTCP:LISTEN'],capture_output=True,text=True)
+        unix=subprocess.run(['/usr/sbin/lsof','-nP','-U'],capture_output=True,text=True)
+        if probe.returncode!=1 or probe.stdout.strip() or unix.returncode not in (0,1) or f'.s.PGSQL.{PORT}' in unix.stdout:raise ValueError('test_port_occupied_or_unverifiable')
+        print('PREFLIGHT ONLY; no directory or database created');return
+    if args.stage=='directories':
+        probe=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{PORT}','-sTCP:LISTEN'],capture_output=True,text=True)
+        unix=subprocess.run(['/usr/sbin/lsof','-nP','-U'],capture_output=True,text=True)
+        if probe.returncode!=1 or probe.stdout.strip() or unix.returncode not in (0,1) or f'.s.PGSQL.{PORT}' in unix.stdout:raise ValueError('test_port_occupied_or_unverifiable')
+        if ROOT.exists() or ROOT.is_symlink() or SOCKET.exists() or SOCKET.is_symlink():raise ValueError('test_namespace_not_fresh')
+        for p in (ROOT.parent,SOCKET.parent):safe_parent(p)
+        ROOT.mkdir(mode=0o700);SOCKET.mkdir(mode=0o700);PRIVATE.mkdir(mode=0o700);(ROOT/'evidence').mkdir(mode=0o700)
+        info=ROOT.stat();exclusive(STATE,json.dumps(dict(plan=PLAN_ID,approved_plan_sha256=args.approved_plan_sha256,uid=os.getuid(),root_inode=info.st_ino,root_device=info.st_dev,stage='directories')))
+        passwords={key:secrets.token_urlsafe(36) for key in ROLES}
+        for key,role in ROLES.items():
+            exclusive(PRIVATE/(key+'.pgpass'),''.join(f'{SOCKET}:{PORT}:{database}:{role}:{passwords[key]}\n' for database in (('postgres',DB) if key=='bootstrap' else (DB,))))
+        exclusive(PRIVATE/'init-password',passwords['bootstrap']+'\n');print('PRIVATE synthetic target prepared');return
+    s=state()
+    if s['approved_plan_sha256']!=args.approved_plan_sha256:raise ValueError('test_approval_identity_changed')
+    if args.stage=='failure-stop':
+        filesystem_identity(True)
+        child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
+        if (DATA/'postmaster.pid').exists():raise ValueError('test_shutdown_not_confirmed')
+        s.update(stage='stop',pid=None,failed_execution=True);save(s)
+        print('Verified dedicated cluster stopped after failure; all evidence retained');return
+    previous={'init':'directories','configure':'init','start':'configure','validate':'start','bootstrap':'validate','migrate':'bootstrap','grants':'migrate','tests':'grants','restart':'tests','evidence':'restart','stop':'evidence','preserve':'stop'}
+    if s['stage']!=previous[args.stage]:raise ValueError('test_stage_order_or_partial_state')
+    if args.stage=='init':
+        if DATA.exists() or DATA.is_symlink():raise ValueError('test_data_exists')
+        child([BIN/'initdb','-D',DATA,'-U',ROLES['bootstrap'],'--auth-local=scram-sha-256','--auth-host=scram-sha-256','--pwfile='+str(PRIVATE/'init-password'),'--no-locale','-E','UTF8'])
+        info=DATA.stat();s.update(system_id=control_id(),data_inode=info.st_ino,data_device=info.st_dev)
+    elif args.stage=='configure':
+        filesystem_identity()
+        exclusive(DATA/'m52-b1.conf',f"listen_addresses = ''\nport = {PORT}\nunix_socket_directories = '{SOCKET}'\nunix_socket_permissions = 0700\npassword_encryption = 'scram-sha-256'\nmax_connections = 30\nshared_buffers = '32MB'\nlog_statement = 'none'\nlog_min_error_statement = 'panic'\nlog_parameter_max_length_on_error = 0\n")
+        with (DATA/'postgresql.conf').open('a') as f:f.write("\ninclude = 'm52-b1.conf'\n")
+        hba=DATA/'pg_hba.conf';private(hba)
+        exclusive(ROOT/'evidence'/'initial-pg_hba.conf',hba.read_text())
+        hba.write_text(f"local postgres {ROLES['bootstrap']} scram-sha-256\nlocal {DB} {','.join(ROLES.values())} scram-sha-256\nlocal all all reject\nhost all all 0.0.0.0/0 reject\nhost all all ::0/0 reject\n");hba.chmod(0o600)
+        s['config_hashes']={p.name:digest(p) for p in (DATA/'m52-b1.conf',DATA/'postgresql.conf',hba)}
+    elif args.stage=='start':
+        filesystem_identity()
+        child([BIN/'pg_ctl','-D',DATA,'-l',ROOT/'postgres.log','-w','start'])
+        s['pid']=int((DATA/'postmaster.pid').read_text().splitlines()[0]);save(s)
+        filesystem_identity(True)
+    elif args.stage=='validate':
+        with bootstrap_connection() as db:pass
+    elif args.stage=='bootstrap':
+        from psycopg import sql
+        with bootstrap_connection() as db:
+            if db.execute("SELECT 1 FROM pg_roles WHERE rolname=ANY(%s)",(list(ROLES.values())[1:],)).fetchone() or db.execute('SELECT 1 FROM pg_database WHERE datname=%s',(DB,)).fetchone():raise ValueError('test_role_or_database_already_exists')
+            with db.transaction():
+                for key in ('migration','runtime','inviter'):
+                    password=(PRIVATE/(key+'.pgpass')).read_text().strip().rsplit(':',1)[1]
+                    db.execute(sql.SQL('CREATE ROLE {} LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION NOINHERIT PASSWORD {}').format(sql.Identifier(ROLES[key]),sql.Literal(password)))
+            db.execute(sql.SQL('CREATE DATABASE {} OWNER {} TEMPLATE template0').format(sql.Identifier(DB),sql.Identifier(ROLES['migration'])))
+    elif args.stage=='migrate':
+        from sqlalchemy import create_engine,URL
+        sys.path.insert(0,str(REPO/'backend'))
+        from app.learning_sync.migrations import migrate
+        with bootstrap_connection(DB) as db:
+            if db.execute("SELECT 1 FROM pg_namespace WHERE nspname IN ('learning','ai_operations')").fetchone():raise ValueError('test_schema_not_fresh')
+        def creator():
+            from psycopg.rows import tuple_row
+            db=profile_connection('migration');db.commit();db.row_factory=tuple_row;return db
+        engine=create_engine(URL.create('postgresql+psycopg'),creator=creator)
+        try:
+            with engine.begin() as db:migrate(db,'003')
+        finally:engine.dispose()
+    elif args.stage=='grants':
+        # Frozen production SQL with only explicit target identifiers rebound;
+        # no production file, function, flags or privilege statements are altered.
+        source=(REPO/'docs/M52_ACTIVATION_GRANTS.sql').read_text()
+        mapping={'vibelearning_beta':DB,'vl_migrator':ROLES['migration'],'vl_beta_app':ROLES['runtime'],'vl_beta_inviter':ROLES['inviter'],'55432':str(PORT)}
+        counts={old:source.count(old) for old in mapping}
+        derived=source
+        for old,new in mapping.items():derived=derived.replace(old,new)
+        if derived!=(HERE/'prepared/disposable_grants.sql').read_text():raise ValueError('test_grant_derivation_changed')
+        with profile_connection('migration') as db:db.execute(derived)
+        exclusive(ROOT/'evidence'/'grant-derivation.json',json.dumps({'sourceSHA256':digest(REPO/'docs/M52_ACTIVATION_GRANTS.sql'),'derivedSHA256':hashlib.sha256(derived.encode()).hexdigest(),'replacementCounts':counts}))
+    elif args.stage=='tests':
+        filesystem_identity(True)
+        result=child([REPO/'backend/.venv/bin/python','-B','-m','pytest','-p','no:cacheprovider','--confcutdir='+str(HERE/'prepared'),str(HERE/'prepared/integration_tests.py'),'-q','--tb=short','--junitxml='+str(ROOT/'evidence'/'integration.xml')],cwd=REPO)
+        exclusive(ROOT/'evidence'/'integration.log',result.stdout+result.stderr)
+    elif args.stage=='restart':
+        filesystem_identity(True)
+        with bootstrap_connection(DB) as db:before=snapshot(db)
+        child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
+        filesystem_identity()
+        child([BIN/'pg_ctl','-D',DATA,'-l',ROOT/'postgres.log','-w','start'])
+        s['pid']=int((DATA/'postmaster.pid').read_text().splitlines()[0]);save(s)
+        with bootstrap_connection(DB) as db:after=snapshot(db)
+        exclusive(ROOT/'evidence'/'restart.json',json.dumps({'status':'PASS' if before==after else 'FAIL','before':before,'after':after}))
+        if before!=after:raise ValueError('test_restart_persistence_mismatch')
+    elif args.stage=='evidence':
+        filesystem_identity(True)
+        with bootstrap_connection(DB) as db:
+            data=snapshot(db);data['constraints']=db.execute("SELECT conname,contype,conrelid::regclass::text AS table_name,pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace='learning'::regnamespace ORDER BY conname").fetchall()
+            data['policies']=db.execute("SELECT schemaname,tablename,policyname,qual,with_check FROM pg_policies WHERE schemaname='learning' ORDER BY tablename").fetchall()
+            data['indexes']=db.execute("SELECT indexname,indexdef FROM pg_indexes WHERE schemaname='learning' ORDER BY indexname").fetchall()
+            data['hba']=db.execute("SELECT type,database,user_name,address,auth_method,error FROM pg_hba_file_rules ORDER BY rule_number").fetchall()
+            if any(row['error'] or row['auth_method'] not in ('reject','scram-sha-256') for row in data['hba']):raise ValueError('test_hba_policy_mismatch')
+            data['scram_roles']=db.execute("SELECT rolname,rolpassword LIKE 'SCRAM-SHA-256$%' AS is_scram FROM pg_authid WHERE rolname=ANY(%s) ORDER BY rolname",(list(ROLES.values()),)).fetchall()
+            if len(data['scram_roles'])!=4 or not all(row['is_scram'] for row in data['scram_roles']):raise ValueError('test_scram_storage_mismatch')
+        exclusive(ROOT/'evidence'/'database-summary.json',json.dumps(data))
+        exclusive(ROOT/'evidence'/'execution-summary.json',json.dumps({'plan':PLAN_ID,'system_id':s['system_id'],'source_manifest':plan['source_manifest_sha256'],'config_hashes':s['config_hashes'],'privacy':'synthetic only; no passwords or raw row exports'}))
+    elif args.stage=='stop':
+        filesystem_identity(True)
+        child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
+        if (DATA/'postmaster.pid').exists():raise ValueError('test_shutdown_not_confirmed')
+        s['pid']=None
+    elif args.stage=='preserve':
+        filesystem_identity()
+        # No deletion, unlink, DROP, recursive rm or signal to arbitrary PID.
+        baseline=json.loads((HERE/'PRESERVATION_BASELINE.json').read_text())
+        if any(digest(REPO/path)!=sha for path,sha in baseline['files'].items()):raise ValueError('test_owner_source_changed')
+        exclusive(ROOT/'evidence'/'preservation.json',json.dumps({'status':'PASS','checked_files':len(baseline['files']),'cleanup':'dedicated cluster stopped; all directories retained private; deletion not approved'}))
+    s['stage']=args.stage;save(s);print('STAGE '+args.stage+' COMPLETE; synthetic evidence only')
+
+
+def snapshot(db):
+    tables=db.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='learning' AND table_type='BASE TABLE' ORDER BY table_name").fetchall()
+    # Multiset row digests (including all columns) verify persistence; no private row output.
+    result={}
+    from psycopg import sql
+    for item in tables:
+        name=item['table_name'];rows=db.execute(sql.SQL('SELECT md5(row_to_json(t)::text) AS h FROM learning.{} t ORDER BY h').format(sql.Identifier(name))).fetchall()
+        result[name]={'rows':len(rows),'sha256':hashlib.sha256(json.dumps([r['h'] for r in rows]).encode()).hexdigest()}
+    return result
+
+if __name__=='__main__':
+    try:main()
+    except Exception as exc:
+        # Stage/safe SQLSTATE only, never arbitrary exception strings/parameters.
+        print('Failure category: '+type(exc).__name__+' SQLSTATE: '+str(getattr(exc,'sqlstate',None)),file=sys.stderr)
+        print('STOP: stage failed; preserved exact namespace, no automatic retry/cleanup. No credential details emitted.',file=sys.stderr)
+        raise SystemExit(1) from None
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py
@@ -0,0 +1,363 @@
+"""PREPARED, NOT EXECUTED. Explicit file invocation only after owner approval.
+No cluster creation/lifecycle, real IdP, production app/main or model imports.
+"""
+from contextlib import contextmanager
+import concurrent.futures,copy,json,sys,time
+from pathlib import Path
+from types import SimpleNamespace
+from urllib.parse import parse_qs,urlparse
+from uuid import uuid4
+import pytest
+
+HERE=Path(__file__).resolve().parent
+sys.path.insert(0,str(HERE));sys.path.insert(0,str(HERE.parents[3]/'backend'))
+from target import REPO,ROOT,DB,PORT,ROLES,SOCKET,PRIVATE,connargs,connection_guard,state
+# All driver operations below are inside fixtures/test functions, never import.
+
+
+def open_db(profile):
+    import psycopg
+    from psycopg.rows import dict_row
+    db=psycopg.connect(**connargs(profile),row_factory=dict_row)
+    try:connection_guard(db,profile);return db
+    except Exception:db.close();raise
+
+
+@pytest.fixture(scope='module')
+def owner():
+    with open_db('migration') as db:yield db
+
+
+@contextmanager
+def rollback(db):
+    # Each destructive catalog/constraint probe rolls back even if it succeeds.
+    import psycopg
+    try:
+        with db.transaction():
+            yield db
+            raise psycopg.Rollback()
+    finally:pass
+
+
+def test_migration_registry(owner):
+    assert owner.execute('SELECT version_num FROM public.alembic_version').fetchall()==[{'version_num':'003'}]
+    assert [r['version'] for r in owner.execute('SELECT version FROM learning.schema_migrations ORDER BY version')]==[1,2,3]
+
+
+def test_exact_registry_and_constraints(owner):
+    names={r['table_name'] for r in owner.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='learning' AND table_type='BASE TABLE'")}
+    assert names=={'schema_migrations','users','learning_sessions','learning_events','assessment_attempts','learning_progress','user_preferences','feedback','ai_usage_ledger','deletion_receipts','identity_bindings','revoked_tokens','rate_counters','invitations','app_sessions','login_transactions','content_revisions','lesson_progress'}
+    assert {r['table_name'] for r in owner.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='ai_operations'")}=={'control','counters','reservations'}
+    from app.learning_sync.account_contracts import CATALOG
+    from app.learning_sync.schema_contract import expected_registry_rows,REGISTRY_COLUMNS
+    rows=owner.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions').fetchall()
+    assert len(rows)==4 and {tuple(r[c] for c in REGISTRY_COLUMNS) for r in rows}==expected_registry_rows(CATALOG)
+    constraints=owner.execute("SELECT contype,count(*) n FROM pg_constraint WHERE connamespace='learning'::regnamespace GROUP BY contype").fetchall()
+    assert all(any(r['contype']==kind and r['n']>0 for r in constraints) for kind in ('p','f','u','c'))
+
+
+def test_duplicate_registry_primary_key_rejected(owner):
+    import psycopg
+    with pytest.raises(psycopg.errors.UniqueViolation):
+        with rollback(owner):owner.execute("INSERT INTO learning.content_revisions SELECT * FROM learning.content_revisions WHERE activity_id='reverse-linked-list'")
+
+
+def test_invalid_revision_fk_and_check_rejected(owner):
+    import psycopg
+    tenant,user,session=map(str,(uuid4(),uuid4(),uuid4()))
+    with rollback(owner):
+        owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,user))
+        owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,user))
+        with pytest.raises(psycopg.errors.ForeignKeyViolation):
+            with owner.transaction():owner.execute("INSERT INTO learning.learning_sessions(tenant_id,user_id,id,concept_id,activity_id,topic_id,generation,schema_version,content_revision,assessment_revision) VALUES(%s,%s,%s,'saved-successor','reverse-linked-list','reverse-linked-list',0,2,'bad','1')",(tenant,user,session))
+        with pytest.raises(psycopg.errors.CheckViolation):
+            with owner.transaction():owner.execute("INSERT INTO learning.lesson_progress(tenant_id,user_id,activity_id,content_revision,assessment_revision,stage) VALUES(%s,%s,'reverse-linked-list','1','1',99)",(tenant,user))
+
+
+def test_registry_lesson_unique_rejected(owner):
+    import psycopg
+    with pytest.raises(psycopg.errors.UniqueViolation):
+        with rollback(owner):owner.execute("INSERT INTO learning.content_revisions VALUES('duplicate-lesson','1','1','pro:lesson:reverse-linked-list','m52-2026-11-23')")
+
+
+def test_actual_roles_and_scram(owner):
+    for key in ('migration','runtime','inviter'):
+        with open_db(key) as db:
+            r=db.execute('SELECT rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,rolreplication FROM pg_roles WHERE rolname=current_user').fetchone()
+            assert not any(r.values())
+            assert not db.execute('SELECT 1 FROM pg_auth_members WHERE member=(SELECT oid FROM pg_roles WHERE rolname=current_user)').fetchone()
+            assert db.execute('SELECT current_user AS name').fetchone()['name']==ROLES[key]
+    # HBA method checked through trusted bootstrap only in evidence stage; actual
+    # successful+wrong-password authentication below supplements HBA inspection.
+
+
+def test_wrong_password_rejected():
+    import psycopg
+    args=connargs('runtime');args.pop('passfile');args['password']='synthetic-deliberately-incorrect'
+    with pytest.raises(psycopg.OperationalError) as exc:psycopg.connect(**args)
+    assert exc.value.sqlstate=='28P01'
+
+
+def test_runtime_denied_ddl_and_invitations():
+    import psycopg
+    for statement in ('CREATE TABLE public.m52_forbidden(id int)','CREATE SCHEMA m52_forbidden','CREATE TEMP TABLE m52_forbidden(id int)',"INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES('11111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111',repeat('a',64),now()+interval '1 day','synthetic')",'SELECT * FROM ai_operations.control'):
+        with open_db('runtime') as db:
+            with pytest.raises(psycopg.errors.InsufficientPrivilege):
+                with db.transaction():db.execute(statement)
+
+
+def test_inviter_denied_unrelated_tables():
+    import psycopg
+    with open_db('inviter') as db:
+        for sql in ('SELECT * FROM learning.learning_events','CREATE TABLE public.m52_forbidden(id int)','UPDATE learning.invitations SET accepted_at=now()'):
+            with pytest.raises(psycopg.errors.InsufficientPrivilege):
+                with db.transaction():db.execute(sql)
+
+
+def test_twelve_force_rls_tables(owner):
+    expected={'users','learning_sessions','learning_events','assessment_attempts','learning_progress','user_preferences','feedback','ai_usage_ledger','deletion_receipts','revoked_tokens','rate_counters','lesson_progress'}
+    rows=owner.execute("SELECT c.relname,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='learning' AND c.relname=ANY(%s)",(list(expected),)).fetchall()
+    assert {r['relname'] for r in rows}==expected and all(r['relrowsecurity'] and r['relforcerowsecurity'] for r in rows)
+
+
+@pytest.fixture(scope='module')
+def identities(owner):
+    a,b=map(str,(uuid4(),uuid4()));rows=[(a,str(uuid4())),(a,str(uuid4())),(b,str(uuid4()))]
+    # Owner is FORCE-RLS-subject too; each insert sets its own context.
+    for tenant,user in rows:
+        owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,user))
+        owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,user))
+        owner.execute("INSERT INTO learning.learning_progress(tenant_id,user_id,concept_id,progress_version,derived_state) VALUES(%s,%s,'saved-successor',1,'activity-opened')",(tenant,user))
+    owner.commit();return rows
+
+
+def test_database_cross_user_tenant_and_no_context(identities):
+    import psycopg
+    for tenant,user in identities:
+        with open_db('runtime') as db:
+            assert db.execute('SELECT * FROM learning.learning_progress').fetchall()==[]
+            db.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,user))
+            rows=db.execute('SELECT tenant_id::text,user_id::text FROM learning.learning_progress').fetchall()
+            assert rows==[{'tenant_id':tenant,'user_id':user}]
+            other=next(x for x in identities if x!=(tenant,user))
+            with pytest.raises(psycopg.errors.InsufficientPrivilege):
+                with db.transaction():db.execute("INSERT INTO learning.learning_progress(tenant_id,user_id,concept_id,progress_version,derived_state) VALUES(%s,%s,'foreign',1,'activity-opened')",other)
+            assert db.execute('DELETE FROM learning.learning_progress WHERE tenant_id=%s AND user_id=%s',other).rowcount==0
+
+
+def test_pool_local_context_reset(identities):
+    from app.learning_sync.postgres import PostgresDatabase
+    from app.learning_sync.service import Principal
+    pool=PostgresDatabase('',size=1,connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
+    try:
+        for tenant,user in identities:
+            with pool.transaction(Principal(tenant,user)) as db:
+                assert db.execute('SELECT count(*) n FROM learning_progress').fetchone()['n']==1
+            with pool.transaction() as db:assert db.execute('SELECT count(*) n FROM learning_progress').fetchone()['n']==0
+    finally:pool.close()
+
+
+@pytest.fixture
+def account():
+    import httpx,jwt
+    from cryptography.fernet import Fernet
+    from cryptography.hazmat.primitives.asymmetric import rsa
+    from fastapi import FastAPI
+    from fastapi.testclient import TestClient
+    from app.learning_sync.postgres import PostgresDatabase
+    from app.learning_sync.account_repository import AccountLearningService
+    from app.learning_sync.oidc import GoogleOIDC,ISSUER,DISCOVERY,AUTHORIZATION,TOKEN,JWKS,challenge
+    from app.learning_sync.bff import BFFIdentity,router as auth_router,email_hash
+    from app.learning_sync.api import router,LearningBodyBoundary
+    from app.learning_sync.runtime import LearningRuntime
+    tenant=str(uuid4());key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
+    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()));jwk.update(kid='b1-synthetic',alg='RS256',use='sig')
+    s={'tenant':tenant,'sub':str(uuid4()),'email':str(uuid4())+'@example.invalid','claims':{}}
+    def transport(req):
+        if str(req.url)==DISCOVERY:return httpx.Response(200,json=dict(issuer=ISSUER,authorization_endpoint=AUTHORIZATION,token_endpoint=TOKEN,jwks_uri=JWKS))
+        if str(req.url)==JWKS:return httpx.Response(200,json={'keys':[jwk]})
+        if str(req.url)==TOKEN:
+            form=parse_qs(req.content.decode())
+            if challenge(form['code_verifier'][0])!=s['challenge']:return httpx.Response(400,json={})
+            now=int(time.time());claims=dict(iss=ISSUER,aud='b1-synthetic',sub=s['sub'],iat=now,exp=now+3600,nonce=s['nonce'],email=s['email'],email_verified=True);claims.update(s['claims'])
+            return httpx.Response(200,json={'id_token':jwt.encode(claims,key,algorithm='RS256',headers={'kid':'b1-synthetic'})})
+        raise AssertionError('unexpected mock IdP URL')
+    provider=GoogleOIDC('b1-synthetic','synthetic-only','http://testserver/api/auth/google/callback',httpx.MockTransport(transport))
+    db=PostgresDatabase('',size=4,connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
+    identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin='http://testserver',backend_origin='http://testserver',encryption_key=Fernet.generate_key())
+    runtime=LearningRuntime(identity,AccountLearningService(db));app=FastAPI();app.include_router(router,prefix='/api');app.include_router(auth_router,prefix='/api');app.add_middleware(LearningBodyBoundary);app.state.learning_runtime=runtime
+    def invite():
+        with open_db('inviter') as c:c.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+interval '1 day','b1-synthetic')",(uuid4(),tenant,email_hash(s['email'])))
+    invite()
+    with TestClient(app) as client:
+        def begin():
+            response=client.get('/api/auth/google/start',follow_redirects=False);assert response.status_code==302
+            params=parse_qs(urlparse(response.headers['location']).query);s.update(nonce=params['nonce'][0],challenge=params['code_challenge'][0]);return params['state'][0]
+        def login():return client.get('/api/auth/google/callback',params={'state':begin(),'code':'synthetic'},follow_redirects=False)
+        def headers():return {'Origin':'http://testserver','X-CSRF-Token':client.get('/api/auth/me').json()['csrfToken']}
+        s.update(client=client,login=login,begin=begin,headers=headers,identity=identity,service=runtime.learning,db=db,invite=invite)
+        yield s
+    runtime.close()
+
+
+def create(s,activity='reverse-linked-list'):
+    body=dict(version=2,sessionId=str(uuid4()),generation=s['client'].get('/api/auth/me').json()['generation'],activityId=activity,contentRevision='1',assessmentRevision='1')
+    response=s['client'].post('/api/v1/learning/sessions',json=body,headers=s['headers']());assert response.status_code==200
+    return body
+
+def event(kind,payload=None):return dict(id=str(uuid4()),idempotencyKey=str(uuid4()),eventVersion=2,eventType=kind,occurredAt=int(time.time()*1000),payload=payload or {})
+def send(s,b,events,revision=0,progress=0):return s['client'].post('/api/v1/learning/events',headers=s['headers'](),json=dict(version=2,sessionId=b['sessionId'],generation=b['generation'],expectedRevision=revision,progressRevision=progress,events=events))
+
+CPS=[('ml-attention',dict(q=[1,0,0,1],k=[1,0,0,1],v=[1,2,3,4],causal=False,row=0)),('math-derivatives',dict(model=dict(family='quadratic',amplitude=1,scale=1,shift=0,offset=0),a=1,h=.1,probe=1)),('uniform-electric-field',dict(parameters=dict(charge=-2e-9,mass=1e-6,field=dict(x=0,y=200),initialPosition=dict(x=0,y=0),initialVelocity=dict(x=5,y=0)))),('reverse-linked-list',dict(values=[1,2,3],step=0))]
+
+
+@pytest.mark.parametrize('activity,cp',CPS)
+def test_four_activity_evidence_export(account,activity,cp):
+    from app.learning_sync.account_contracts import expected_answer
+    s=account;assert s['login']().status_code==303;b=create(s,activity)
+    first=[event('lesson_started',{'checkpoint':cp}),event('stage_completed',{'stage':1}),event('stage_completed',{'stage':2})]
+    r=send(s,b,first);assert r.status_code==200;assert send(s,b,first).json()==r.json()
+    e=event('prediction_submitted',{'checkpoint':cp,'answer':expected_answer(activity,cp)})
+    assert send(s,b,[e],3,3).json()['progress']['prediction_correct']
+    export=s['client'].get('/api/v1/learning/export').json();assert set(export)=={'version','generation','data','authority'}
+    assert export['version']==1 and len(export['data']['learning_sessions'])==1
+    row=export['data']['learning_sessions'][0];assert row['content_revision']==row['assessment_revision']=='1'
+    attempt=export['data']['assessment_attempts'][0];assert attempt['authority']=='server-validated-formative' and attempt['assessment_version']==1
+
+
+def test_invalid_batch_rolls_back_all_facts(account):
+    s=account;s['login']();b=create(s);cp=CPS[-1][1]
+    r=send(s,b,[event('lesson_started',{'checkpoint':cp}),event('stage_completed',{'stage':6})]);assert r.status_code==422
+    export=s['client'].get('/api/v1/learning/export').json();assert not export['data']['learning_events'] and not export['data']['lesson_progress']
+
+
+def test_duplicate_digest_conflict_and_revision_conflict(account):
+    s=account;s['login']();b=create(s);e=event('lesson_started',{'checkpoint':CPS[-1][1]})
+    assert send(s,b,[e]).status_code==200
+    altered=copy.deepcopy(e);altered['payload']['checkpoint']['values']=[9]
+    assert send(s,b,[altered]).status_code==409
+    assert send(s,b,[event('stage_completed',{'stage':1})],0,0).status_code==409
+
+
+def test_concurrent_events_one_revision_winner(account):
+    from app.learning_sync.account_contracts import BatchV2
+    s=account;s['login']();a=create(s);b=create(s)
+    identity=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
+    def run(body):
+        dto=BatchV2.model_validate(dict(version=2,sessionId=body['sessionId'],generation=0,expectedRevision=0,progressRevision=0,events=[event('lesson_started',{'checkpoint':CPS[-1][1]})]))
+        try:s['service'].ingest(identity.principal,dto);return 'ok'
+        except Exception as e:return getattr(e,'code','unexpected')
+    with concurrent.futures.ThreadPoolExecutor(2) as pool:results=list(pool.map(run,[a,b]))
+    assert sorted(results)==['ok','revision_conflict']
+
+
+def test_delete_replay_generation_and_identity_retention(account):
+    s=account;s['login']();b=create(s);assert send(s,b,[event('lesson_started',{'checkpoint':CPS[-1][1]})]).status_code==200
+    who=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
+    from app.learning_sync.contracts import Deletion
+    body=Deletion.model_validate(dict(version=1,requestId=str(uuid4()),expectedGeneration=0))
+    # Direct injected authenticated service repeats the receipt; HTTP old cookie
+    # must become401 after generation increment, which is separately asserted.
+    assert s['service'].erase(who.principal,body)['generation']==1
+    assert s['client'].get('/api/auth/me').status_code==401
+    assert s['login']().status_code==303
+    newwho=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
+    assert s['service'].erase(newwho.principal,body)['generation']==1
+    assert send(s,b,[event('lesson_started',{'checkpoint':CPS[-1][1]})]).status_code==410
+    assert s['client'].get('/api/v1/learning/export').json()['data']['learning_sessions']==[]
+
+
+def test_bff_csrf_cookie_logout_denial_and_expiry(account):
+    s=account;s['claims']={'email_verified':False};assert s['login']().headers['location'].endswith('denied');s['claims']={}
+    assert s['login']().status_code==303;c=s['client']
+    from starlette.responses import Response
+    response=Response();s['identity'].cookie_set(response,'vl_session','synthetic-only',60)
+    cookie=response.headers['set-cookie'];assert 'HttpOnly' in cookie and 'SameSite=lax' in cookie and 'Path=/' in cookie and 'Domain=' not in cookie
+    assert c.post('/api/auth/logout').status_code==403
+    assert c.post('/api/auth/logout',headers={**s['headers'](),'Origin':'https://invalid.example'}).status_code==403
+    assert c.post('/api/auth/logout',headers=s['headers']()).status_code==200
+    assert c.get('/api/auth/me').status_code==401
+    assert s['login']().status_code==303
+    with open_db('migration') as db:db.execute("UPDATE learning.app_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE tenant_id=%s",(s['tenant'],))
+    assert c.get('/api/auth/me').status_code==401
+
+
+def test_production_target_guard_still_rejects_disposable():
+    from app.learning_sync.local_gate import connection_parameters,GateError
+    with pytest.raises(GateError):connection_parameters(dict(host=str(SOCKET),port=str(PORT),dbname=DB,user=ROLES['runtime']),'runtime',{})
+
+
+def test_missing_and_future_head_and_extra_registry_rejected(owner):
+    from app.learning_sync.runtime import LearningRuntime
+    from app.learning_sync.postgres import PostgresDatabase
+    from app.learning_sync.account_repository import AccountLearningService
+    from app.learning_sync.service import SyncError
+    db=PostgresDatabase('',connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
+    runtime=LearningRuntime(SimpleNamespace(authenticate_request=None),AccountLearningService(db))
+    try:
+        for head in ('002','004'):
+            owner.execute('UPDATE public.alembic_version SET version_num=%s',(head,));owner.commit()
+            with pytest.raises(SyncError) as e:runtime.readiness()
+            assert e.value.code=='migration_required'
+        owner.execute('DELETE FROM public.alembic_version');owner.commit()
+        with pytest.raises(SyncError):runtime.readiness()
+        owner.execute("INSERT INTO public.alembic_version(version_num) VALUES('003')");owner.commit()
+        owner.execute("INSERT INTO learning.content_revisions VALUES('b1-extra','1','1','b1-extra-lesson','b1-synthetic')");owner.commit()
+        with pytest.raises(SyncError) as e:runtime.readiness()
+        assert e.value.code=='content_registry_unavailable'
+    finally:
+        owner.execute('DELETE FROM public.alembic_version');owner.execute("INSERT INTO public.alembic_version(version_num) VALUES('003')")
+        owner.execute("DELETE FROM learning.content_revisions WHERE activity_id='b1-extra'");owner.commit();db.close()
+
+
+def test_concurrent_delete_and_ingest_no_resurrection(account):
+    from app.learning_sync.account_contracts import BatchV2
+    from app.learning_sync.contracts import Deletion
+    s=account;s['login']();b=create(s)
+    who=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
+    batch=BatchV2.model_validate(dict(version=2,sessionId=b['sessionId'],generation=0,expectedRevision=0,progressRevision=0,events=[event('lesson_started',{'checkpoint':CPS[-1][1]})]))
+    deletion=Deletion.model_validate(dict(version=1,requestId=str(uuid4()),expectedGeneration=0))
+    def task(kind):
+        try:return s['service'].erase(who.principal,deletion) if kind=='delete' else s['service'].ingest(who.principal,batch)
+        except Exception as e:return getattr(e,'code','unexpected')
+    with concurrent.futures.ThreadPoolExecutor(2) as pool:results=list(pool.map(task,['delete','event']))
+    assert isinstance(results[0],dict) and results[0]['generation']==1
+    assert isinstance(results[1],dict) or results[1] in ('session_expired','generation_invalidated')
+    assert s['login']().status_code==303
+    export=s['client'].get('/api/v1/learning/export').json()
+    assert export['generation']==1 and not export['data']['learning_events'] and not export['data']['learning_sessions']
+
+
+def test_owner_qualified_session_invitation_fk(owner):
+    import psycopg
+    tenant,user,other,invite=map(str,(uuid4(),uuid4(),uuid4(),uuid4()))
+    with rollback(owner):
+        for u in (user,other):
+            owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,u))
+            owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,u))
+        owner.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by,accepted_at,user_id,subject_hash) VALUES(%s,%s,%s,now()+interval '1 day','b1-synthetic',now(),%s,%s)",(invite,tenant,'b'*64,user,'c'*64))
+        with pytest.raises(psycopg.errors.ForeignKeyViolation):
+            with owner.transaction():owner.execute("INSERT INTO learning.app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,expires_at) VALUES(%s,%s,%s,%s,0,now()+interval '1 hour')",('d'*64,tenant,other,invite))
+
+
+def test_bff_rotation_uninvited_and_revocation(account):
+    s=account;c=s['client'];assert s['login']().status_code==303
+    first=c.cookies.get('vl_session');assert s['login']().status_code==303
+    assert c.cookies.get('vl_session')!=first
+    old=s['email'];s['email']=str(uuid4())+'@example.invalid'
+    assert s['login']().headers['location'].endswith('denied');s['email']=old
+    with open_db('inviter') as db:db.execute('UPDATE learning.invitations SET revoked_at=now() WHERE tenant_id=%s',(s['tenant'],))
+    assert c.get('/api/auth/me').status_code==401
+
+
+def test_two_account_users_owner_export_and_no_cross_delete(account):
+    s=account;s['login']();b=create(s)
+    assert send(s,b,[event('lesson_started',{'checkpoint':CPS[-1][1]})]).status_code==200
+    first=(s['sub'],s['email']);s.update(sub=str(uuid4()),email=str(uuid4())+'@example.invalid');s['invite']()
+    assert s['login']().status_code==303
+    c=s['client'];assert c.get('/api/v1/learning/sessions/'+b['sessionId']).status_code==404
+    assert c.get('/api/v1/learning/export').json()['data']['learning_sessions']==[]
+    response=c.request('DELETE','/api/v1/learning/account-data',headers=s['headers'](),json=dict(version=1,requestId=str(uuid4()),expectedGeneration=0))
+    assert response.status_code==200
+    s.update(sub=first[0],email=first[1]);assert s['login']().status_code==303
+    export=c.get('/api/v1/learning/export').json();assert len(export['data']['learning_sessions'])==1 and export['generation']==0
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1/prepared/readiness_unit.py
@@ -0,0 +1,50 @@
+"""Pure readiness checks only. Blocks all process/network/database execution."""
+import ast,hashlib,importlib.util,json,sys,unittest
+from pathlib import Path
+
+def deny(event,args):
+    if event in ('socket.connect','socket.bind','socket.getaddrinfo','subprocess.Popen','os.system','os.posix_spawn','os.exec'):raise RuntimeError('b1_readiness_external_execution_forbidden')
+sys.addaudithook(deny)
+HERE=Path(__file__).resolve().parent;REPO=HERE.parents[3]
+spec=importlib.util.spec_from_file_location('b1_target',HERE/'target.py');target=importlib.util.module_from_spec(spec);spec.loader.exec_module(target)
+
+class Readiness(unittest.TestCase):
+    def test_exact_isolated_target(self):
+        self.assertEqual(target.PORT,55434);self.assertEqual(target.DB,'vl_m52_b1')
+        self.assertNotIn(str(target.ROOT),['/Users/mingyi/.local/share/vibelearning-ai/postgres17','/Users/mingyi/.local/share/vibelearning-academic/part3/postgres17'])
+        self.assertEqual(len(set(target.ROLES.values())),4)
+    def test_no_production_guard_mutation_or_import(self):
+        source=(HERE/'execute_plan.py').read_text()
+        self.assertNotIn('patch.object',source);self.assertNotIn('monkeypatch',source)
+        self.assertNotIn('configured_runtime(',source)
+    def test_grant_derivation_only_exact_identifiers(self):
+        source=(REPO/'docs/M52_ACTIVATION_GRANTS.sql').read_text()
+        mapping=json.loads((HERE.parent/'GRANT_DERIVATION.json').read_text())['only_replacements']
+        for old,new in mapping.items():source=source.replace(old,new)
+        self.assertEqual(source,(HERE/'disposable_grants.sql').read_text())
+    def test_grant_security_clauses_preserved(self):
+        sql=(HERE/'disposable_grants.sql').read_text()
+        for clause in ('BEGIN;','COMMIT;','relforcerowsecurity','pg_auth_members','pg_shdepend','pg_default_acl','UPDATE(state_version,state,ended_at)',"IS DISTINCT FROM '003'","current_setting('port')<>'55434'",'has_any_column_privilege'):
+            self.assertIn(clause,sql)
+    def test_all_prepared_python_syntax(self):
+        for p in HERE.glob('*.py'):ast.parse(p.read_text(),filename=str(p))
+    def test_no_destructive_filesystem_cleanup(self):
+        source=(HERE/'execute_plan.py').read_text();tree=ast.parse(source)
+        called={n.func.attr for n in ast.walk(tree) if isinstance(n,ast.Call) and isinstance(n.func,ast.Attribute)}
+        self.assertFalse(called&{'rmtree','unlink','kill','killpg'})
+        self.assertNotIn('DROP DATABASE',source);self.assertNotIn('DROP ROLE',source)
+    def test_no_db_or_lifecycle_at_import(self):
+        for name in ('target.py','execute_plan.py','integration_tests.py'):
+            t=ast.parse((HERE/name).read_text())
+            # Calls at top level are static Path construction, decorators and
+            # sys.path insertion only. Driver connects live inside functions.
+            for node in t.body:
+                if isinstance(node,ast.Expr) and isinstance(node.value,ast.Call):
+                    self.assertNotIn(ast.unparse(node.value.func),('psycopg.connect','subprocess.run','main'))
+    def test_matrix_prepared_functions_exist(self):
+        tree=ast.parse((HERE/'integration_tests.py').read_text())
+        funcs={n.name for n in tree.body if isinstance(n,ast.FunctionDef)}
+        for name in ('test_database_cross_user_tenant_and_no_context','test_pool_local_context_reset','test_concurrent_delete_and_ingest_no_resurrection','test_four_activity_evidence_export','test_production_target_guard_still_rejects_disposable'):
+            self.assertIn(name,funcs)
+
+if __name__=='__main__':unittest.main()
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1/prepared/target.py
@@ -0,0 +1,67 @@
+"""Test-only exact target, never imported by the application. Inert at import."""
+import hashlib,json,os,stat
+from pathlib import Path
+
+REPO=Path('/Users/mingyi/Projects/vibelearning-ai')
+HERE=REPO/'docs/data-intelligence-integration/m52-b1'
+ROOT=Path('/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1')
+DATA=ROOT/'data'
+SOCKET=Path('/Users/mingyi/.local/run/vl-m52b1-20261207-v1')
+PRIVATE=ROOT/'private'
+STATE=ROOT/'state.json'
+DB='vl_m52_b1'
+PORT=55434
+BIN=Path('/opt/homebrew/Cellar/postgresql@17/17.11/bin')
+ROLES={'bootstrap':'vl_m52b1_bootstrap','migration':'vl_m52b1_migrator','runtime':'vl_m52b1_app','inviter':'vl_m52b1_inviter'}
+PLAN_ID='m52-b1-disposable-20261207-v1'
+
+
+def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
+def private(p,directory=False):
+    p=Path(p)
+    for n in (*reversed(p.parents),p):
+        if n.is_symlink():raise ValueError('test_symlink_refused')
+        if n.exists():
+            s=n.lstat()
+            if s.st_uid not in (0,os.getuid()) or stat.S_IMODE(s.st_mode)&0o022:raise ValueError('test_unsafe_ancestor')
+    s=p.lstat()
+    if s.st_uid!=os.getuid() or stat.S_IMODE(s.st_mode)!=(0o700 if directory else 0o600):raise ValueError('test_private_mode_required')
+    if not directory and (not stat.S_ISREG(s.st_mode) or s.st_nlink!=1):raise ValueError('test_regular_file_required')
+    if directory and not stat.S_ISDIR(s.st_mode):raise ValueError('test_directory_required')
+
+
+def state():
+    private(ROOT,True);private(STATE)
+    s=json.loads(STATE.read_text());info=ROOT.stat()
+    if (s['plan']!=PLAN_ID or s['uid']!=os.getuid() or s['root_inode']!=info.st_ino or s['root_device']!=info.st_dev):raise ValueError('test_root_identity_mismatch')
+    return s
+
+
+def connargs(profile):
+    if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
+    if profile not in ROLES:raise ValueError('test_profile_refused')
+    s=state()
+    if not s.get('system_id'):raise ValueError('test_system_identity_missing')
+    private(DATA,True);private(SOCKET,True);private(PRIVATE,True)
+    private(PRIVATE/(profile+'.pgpass'))
+    return dict(host=str(SOCKET),hostaddr='',port=PORT,dbname=DB,user=ROLES[profile],passfile=str(PRIVATE/(profile+'.pgpass')),connect_timeout=2,application_name='m52-b1-'+profile)
+
+
+def connection_guard(db,profile):
+    """Distinct disposable guard; does not alter/impersonate local_gate v2."""
+    s=state();private(DATA/'postmaster.pid');pid=(DATA/'postmaster.pid').read_text().splitlines()
+    if pid[1]!=str(DATA) or pid[3]!=str(PORT) or pid[4]!=str(SOCKET) or int(pid[0])!=s['pid']:raise ValueError('test_pid_identity_mismatch')
+    lock=SOCKET/f'.s.PGSQL.{PORT}.lock';private(lock)
+    if lock.read_text().splitlines()[:5]!=pid[:5]:raise ValueError('test_socket_lock_mismatch')
+    sock=(SOCKET/f'.s.PGSQL.{PORT}').lstat()
+    if not stat.S_ISSOCK(sock.st_mode) or sock.st_uid!=os.getuid() or stat.S_IMODE(sock.st_mode)!=0o700:raise ValueError('test_socket_refused')
+    row=db.execute("SELECT current_database() AS database,current_user AS role,inet_server_addr() AS tcp,current_setting('port') AS port,current_setting('listen_addresses') AS listeners,current_setting('server_version_num') AS version,floor(extract(epoch FROM pg_postmaster_start_time()))::bigint AS started").fetchone()
+    if (row['database']!=DB or row['role']!=ROLES[profile] or row['tcp'] is not None or row['port']!=str(PORT) or row['listeners']!='' or row['version']!='170011' or row['started']!=int(pid[2])):raise ValueError('test_connected_identity_refused')
+
+
+def safe_parent(p):
+    p=Path(p)
+    if not p.is_dir() or p.is_symlink():raise ValueError('test_parent_required')
+    for n in (*reversed(p.parents),p):
+        info=n.lstat()
+        if n.is_symlink() or info.st_uid not in (0,os.getuid()) or stat.S_IMODE(info.st_mode)&0o022:raise ValueError('test_unsafe_parent')
```

## Actual pure readiness result

```text
test_all_prepared_python_syntax (__main__.Readiness.test_all_prepared_python_syntax) ... ok
test_exact_isolated_target (__main__.Readiness.test_exact_isolated_target) ... ok
test_grant_derivation_only_exact_identifiers (__main__.Readiness.test_grant_derivation_only_exact_identifiers) ... ok
test_grant_security_clauses_preserved (__main__.Readiness.test_grant_security_clauses_preserved) ... ok
test_matrix_prepared_functions_exist (__main__.Readiness.test_matrix_prepared_functions_exist) ... ok
test_no_db_or_lifecycle_at_import (__main__.Readiness.test_no_db_or_lifecycle_at_import) ... ok
test_no_destructive_filesystem_cleanup (__main__.Readiness.test_no_destructive_filesystem_cleanup) ... ok
test_no_production_guard_mutation_or_import (__main__.Readiness.test_no_production_guard_mutation_or_import) ... ok

----------------------------------------------------------------------
Ran 8 tests in 0.013s

OK
```
