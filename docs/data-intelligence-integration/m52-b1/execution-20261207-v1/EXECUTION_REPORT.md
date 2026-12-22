# M5.2-B.1 actual execution acceptance — PARTIAL

Date:2026-12-07. Executed the exact owner-approved plan and inputs; no pinned file changed. All evidence below is actual unless explicitly NOT EXECUTED. **No PostgreSQL integration PASS is claimed.**

## Approved identities

Plan m52-b1-disposable-20261207-v1. Plan SHA-25668ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309; manifest SHA-256065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a. Independent preflight verified159 source pins/6 binaries, exact17.11, safe/fresh target parents, no inherited PG* environment and unused55434 metadata. New system identifier7716719885741437435; database vl_m52_b1; Unix socket only.

## All14 mandatory stages

|#|Stage|Actual status|
|---|---|---|
|1|preflight|PASS|
|2|directories|PASS|
|3|init|PASS|
|4|configure|PASS|
|5|start|PASS|
|6|validate|PASS|
|7|bootstrap|PASS|
|8|migrate|PASS|
|9|grants|PASS|
|10|tests|FAIL|
|11|restart|NOT_EXECUTED|
|12|evidence|NOT_EXECUTED|
|13|stop|NOT_EXECUTED|
|14|preserve|NOT_EXECUTED|

Stage13 normal stop was not reached; the separately authorized **failure-stop PASS** is not substituted for completion of the normal pipeline. Final source/academic preservation was checked read-only outside the unexecuted normal stage14; it is labeled separately. No stage-level timestamps were instrumented; individual actual tool returns establish ordering. JUnit records actual test execution timestamp.

## Actual tests

Collected27, passed26, failed1, errors0, skipped0, deselected0. No prospective cases counted as execution. Actual JUnit is included byte-for-byte and hash-pinned. Wrapper exit1; child numeric return code was not retained by approved runner, so it is not inferred.

## Exact failure and diagnosis

Failed test: prepared/integration_tests.py:test_wrong_password_rejected, line98. The actual driver raised psycopg.OperationalError containing password authentication failed for the exact synthetic runtime role/socket. Its sqlstate property was None. The assertion required28P01 and failed. PostgreSQL server log independently records the rejection; SAFE_SERVER_DIAGNOSTIC.txt contains only the relevant safe rejection/shutdown lines. Thus password rejection worked, while the test wrongly assumed the client exposes a protocol SQLSTATE during connection establishment. No authentication/permission weakening is justified.

The approved operator uses subprocess check=True, so CalledProcessError interrupts before writing integration.log. JUnit was already written and preserved. The missing log is an evidence-collection limitation, not a reason to rerun or reconstruct output. Optional future improvement: privately persist bounded test stdout/stderr before re-raising a nonzero child status. This would change pinned operator source and needs renewed approval.

## Capability-specific actual evidence

|Area|Evidence / limitations|
|---|---|
|Migration/head/schema|Actual001→003 and registry1/2/3 passed.18learning/3operations table names and PK/FK/UQ/CHECK presence checked. Full catalog export stage12 not executed.|
|Roles/privileges|Actual unprivileged role flags/memberships and successful role connections passed; runtime/inviter denied operations and grant-stage assertions passed.|
|Wrong password|Connection actually rejected; test failed only at required SQLSTATE field (None versus28P01). Do not call the entire auth test PASS.|
|RLS/isolation|Actual runtime SQL across three synthetic users/two tenants passed; no-owner context and pool reset passed; all12 FORCE RLS flags passed. Not exhaustive row isolation probes for every owner table.|
|Transactions/concurrency|Real transaction rollback, duplicate digest/revision conflict, concurrent event and deletion/ingest tests passed.|
|Account learning/export|Four actual PostgreSQL-backed activities, independent numerical scoring/attempt persistence/progress and session export revisions passed; current scope only.|
|Deletion|Actual generation advance/receipt replay/stale event401/410 and two-account no-cross-delete tests passed. Learning-data deletion retains identity; no full account identity deletion test.|
|BFF/OIDC|Real local RSA signature validation and DB sessions, but Google HTTP is MockTransport; CSRF, cookie attributes, expiry, logout, rotation/uninvited/revocation passed. No real Google or production main/55432 composition.|
|Restart|No restart count/digest comparison because normal execution stopped at stage10.|
|Final evidence|Planned full live catalog/HBA/SCRAM verifier storage boolean stage12 not executed. No live query after stop.|
|Shutdown|Exact guard-verified shutdown succeeded; offline control state shut down; PID/socket/lock absent; no TCP55434 listener; all data/private credentials retained.|
|Preservation|Approved source/binary/plan hashes and all1145 baseline files/38 indexed academic hashes unchanged; no other DB target contacted.|

## Minimal proposed correction — NOT APPLIED

PROPOSED_TEST_CORRECTION.diff changes only the wrong-password assertion: accept28P01, or a missing SQLSTATE only when the actual error identifies password-authentication rejection for the exact test role AND exact socket. Other OperationalErrors (e.g. unreachable server), unexpected SQLSTATEs and wrong targets still fail. Correct-credential and HBA/target checks remain necessary. This changes test diagnostics, not any authentication/SQL/role/production guard.

The diff has not been applied. Do not modify/restart/run under the old approval. A follow-up owner authorization would need new input hashes plus a narrow continuation that preserves this existing stopped cluster, roles and data: no initdb, no new database/credential reset, no migration/grant replay. After approved correction and revalidated existing identity, rerun all27 tests, then complete actual restart/catalog evidence/normal shutdown acceptance. No such continuation is authorized or executed here.

## Safe final state

The dedicated cluster is stopped, not deleted. Offline pg_controldata reports shut down and the same system ID; postmaster.pid and socket/lock are absent. Private directories0700/secret files0600 were checked by metadata without reading their contents. Generated synthetic credentials/data remain only in the approved private root. Do not package those files or state internals as public evidence.

Production5432/5433/55432/55433 targets were not connected to, started/stopped or modified. No real Google/invitations/cloud/providers/models/dependencies/Git/deployment/M5.3 actions occurred. The application and all prior academic artifacts remain unchanged.
