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
