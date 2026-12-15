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

## INDEPENDENT_PREFLIGHT.json

```json
{
  "status": "PASS",
  "source_files": 159,
  "binary_pins": 6,
  "approved_plan_sha256": "68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309",
  "approved_manifest_sha256": "065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a",
  "postgres_version": "postgres (PostgreSQL) 17.11 (Homebrew)",
  "namespace_absent": true,
  "parents_safe": true,
  "port_marker_observed_unused": true,
  "inherited_PG_environment_absent": true,
  "production_guards_match_pins": true
}
```

## EXECUTION_ACCEPTANCE.json

```json
{
  "verdict": "PARTIAL",
  "reason": "Mandatory stage10 failed; normal stages11\u201314 not executed. Authorized failure-stop succeeded.",
  "plan_id": "m52-b1-disposable-20261207-v1",
  "stages": [
    {
      "order": 1,
      "stage": "preflight",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 2,
      "stage": "directories",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 3,
      "stage": "init",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 4,
      "stage": "configure",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 5,
      "stage": "start",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 6,
      "stage": "validate",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 7,
      "stage": "bootstrap",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 8,
      "stage": "migrate",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 9,
      "stage": "grants",
      "status": "PASS",
      "operator_exit": 0,
      "evidence": "Actual individual tool invocation and stage completion; source/identity gates enforced"
    },
    {
      "order": 10,
      "stage": "tests",
      "status": "FAIL",
      "operator_exit": 1,
      "evidence": "Actual JUnit27 cases/26PASS/1FAIL; wrapper CalledProcessError"
    },
    {
      "order": 11,
      "stage": "restart",
      "status": "NOT_EXECUTED",
      "operator_exit": null,
      "evidence": "Stopped after stage10 failure; no normal continuation"
    },
    {
      "order": 12,
      "stage": "evidence",
      "status": "NOT_EXECUTED",
      "operator_exit": null,
      "evidence": "Stopped after stage10 failure; no normal continuation"
    },
    {
      "order": 13,
      "stage": "stop",
      "status": "NOT_EXECUTED",
      "operator_exit": null,
      "evidence": "Stopped after stage10 failure; no normal continuation"
    },
    {
      "order": 14,
      "stage": "preserve",
      "status": "NOT_EXECUTED",
      "operator_exit": null,
      "evidence": "Stopped after stage10 failure; no normal continuation"
    }
  ],
  "extra_authorized_operation": {
    "stage": "failure-stop",
    "status": "PASS",
    "exit_status": 0,
    "receipt": "FAILURE_SHUTDOWN_RECEIPT.json"
  },
  "counts": {
    "collected": 27,
    "passed": 26,
    "failed": 1,
    "errors": 0,
    "skipped": 0,
    "deselected": 0
  },
  "production_activation": false,
  "source_changed_to_continue": false,
  "pinned_inputs_unchanged": true,
  "remaining_operations": "Require renewed owner approval after reviewing a minimally revised test and controlled existing-cluster continuation; no reinit, migration replay, role recreation or password reset."
}
```

## ACTUAL_TEST_RESULTS.json

```json
{
  "source": "actual JUnit, not prospective counts",
  "counts": {
    "collected": 27,
    "passed": 26,
    "failed": 1,
    "errors": 0,
    "skipped": 0,
    "deselected": 0
  },
  "cases": [
    {
      "name": "test_migration_registry",
      "status": "PASS",
      "seconds": "0.038",
      "failure": []
    },
    {
      "name": "test_exact_registry_and_constraints",
      "status": "PASS",
      "seconds": "0.049",
      "failure": []
    },
    {
      "name": "test_duplicate_registry_primary_key_rejected",
      "status": "PASS",
      "seconds": "0.000",
      "failure": []
    },
    {
      "name": "test_invalid_revision_fk_and_check_rejected",
      "status": "PASS",
      "seconds": "0.001",
      "failure": []
    },
    {
      "name": "test_registry_lesson_unique_rejected",
      "status": "PASS",
      "seconds": "0.000",
      "failure": []
    },
    {
      "name": "test_actual_roles_and_scram",
      "status": "PASS",
      "seconds": "0.012",
      "failure": []
    },
    {
      "name": "test_wrong_password_rejected",
      "status": "FAIL",
      "seconds": "0.003",
      "failure": [
        "assert None == '28P01'\n +  where None = OperationalError('connection failed: connection to server on socket \"/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434\" failed: FATAL:  password authentication failed for user \"vl_m52b1_app\"').sqlstate\n +    where OperationalError('connection failed: connection to server on socket \"/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434\" failed: FATAL:  password authentication failed for user \"vl_m52b1_app\"') = <ExceptionInfo OperationalError('connection failed: connection to server on socket \"/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434\" failed: FATAL:  password authentication failed for user \"vl_m52b1_app\"') tblen=2>.value"
      ]
    },
    {
      "name": "test_runtime_denied_ddl_and_invitations",
      "status": "PASS",
      "seconds": "0.018",
      "failure": []
    },
    {
      "name": "test_inviter_denied_unrelated_tables",
      "status": "PASS",
      "seconds": "0.004",
      "failure": []
    },
    {
      "name": "test_twelve_force_rls_tables",
      "status": "PASS",
      "seconds": "0.001",
      "failure": []
    },
    {
      "name": "test_database_cross_user_tenant_and_no_context",
      "status": "PASS",
      "seconds": "0.014",
      "failure": []
    },
    {
      "name": "test_pool_local_context_reset",
      "status": "PASS",
      "seconds": "0.012",
      "failure": []
    },
    {
      "name": "test_four_activity_evidence_export[ml-attention-cp0]",
      "status": "PASS",
      "seconds": "0.202",
      "failure": []
    },
    {
      "name": "test_four_activity_evidence_export[math-derivatives-cp1]",
      "status": "PASS",
      "seconds": "0.051",
      "failure": []
    },
    {
      "name": "test_four_activity_evidence_export[uniform-electric-field-cp2]",
      "status": "PASS",
      "seconds": "0.060",
      "failure": []
    },
    {
      "name": "test_four_activity_evidence_export[reverse-linked-list-cp3]",
      "status": "PASS",
      "seconds": "0.067",
      "failure": []
    },
    {
      "name": "test_invalid_batch_rolls_back_all_facts",
      "status": "PASS",
      "seconds": "0.064",
      "failure": []
    },
    {
      "name": "test_duplicate_digest_conflict_and_revision_conflict",
      "status": "PASS",
      "seconds": "0.040",
      "failure": []
    },
    {
      "name": "test_concurrent_events_one_revision_winner",
      "status": "PASS",
      "seconds": "0.048",
      "failure": []
    },
    {
      "name": "test_delete_replay_generation_and_identity_retention",
      "status": "PASS",
      "seconds": "0.057",
      "failure": []
    },
    {
      "name": "test_bff_csrf_cookie_logout_denial_and_expiry",
      "status": "PASS",
      "seconds": "0.060",
      "failure": []
    },
    {
      "name": "test_production_target_guard_still_rejects_disposable",
      "status": "PASS",
      "seconds": "0.001",
      "failure": []
    },
    {
      "name": "test_missing_and_future_head_and_extra_registry_rejected",
      "status": "PASS",
      "seconds": "0.006",
      "failure": []
    },
    {
      "name": "test_concurrent_delete_and_ingest_no_resurrection",
      "status": "PASS",
      "seconds": "0.051",
      "failure": []
    },
    {
      "name": "test_owner_qualified_session_invitation_fk",
      "status": "PASS",
      "seconds": "0.001",
      "failure": []
    },
    {
      "name": "test_bff_rotation_uninvited_and_revocation",
      "status": "PASS",
      "seconds": "0.038",
      "failure": []
    },
    {
      "name": "test_two_account_users_owner_export_and_no_cross_delete",
      "status": "PASS",
      "seconds": "0.107",
      "failure": []
    }
  ],
  "junit_sha256": "9238ee410cf3cd94a1ffeacd2e02364ac9579065898cc197931b1a2ae1e8e87c",
  "runner_test_stage_exit": 1,
  "test_process_exit": "nonzero (CalledProcessError); numeric child code not retained by approved runner",
  "integration_log": "NOT_CREATED: check=True raised before the runner wrote integration.log"
}
```

## FAILURE_SHUTDOWN_RECEIPT.json

```json
{
  "status": "PASS",
  "operation": "approved failure-stop, not normal stage13",
  "postmaster_pid_absent": true,
  "socket_and_lock_absent": true,
  "tcp55434_listener_absent": true,
  "control_metadata": {
    "Database system identifier": "7716719885741437435",
    "Database cluster state": "shut down"
  },
  "safe_state": {
    "plan": "m52-b1-disposable-20261207-v1",
    "approved_plan_sha256": "68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309",
    "uid": 501,
    "root_inode": 14112781,
    "root_device": 16777230,
    "system_id": "7716719885741437435",
    "data_inode": 14112801,
    "data_device": 16777230,
    "stage": "stop",
    "pid": null,
    "failed_execution": true,
    "config_hashes": {
      "m52-b1.conf": "c1a1a0175c70beac9a7f09f1fef978dbc309916ec556fd1849842d52973bcd6a",
      "postgresql.conf": "d75f72fb3ac9313e160d6f18492badb2ec5b2cdc2bd44a11c8cf0dbe2a4310f1",
      "pg_hba.conf": "a4db456903ff43507570a138e7880af73d1acd8917cb787010884db80e2d192f"
    }
  },
  "private_mode_checks": {
    "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1": "0700/current-owner",
    "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1/private": "0700/current-owner",
    "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1/data": "0700/current-owner",
    "/Users/mingyi/.local/run/vl-m52b1-20261207-v1": "0700/current-owner",
    "migration.pgpass": "0600/current-owner; contents not read",
    "init-password": "0600/current-owner; contents not read",
    "bootstrap.pgpass": "0600/current-owner; contents not read",
    "runtime.pgpass": "0600/current-owner; contents not read",
    "inviter.pgpass": "0600/current-owner; contents not read"
  },
  "directories_retained": true,
  "no_deletion": true
}
```

## PRESERVATION_ACCEPTANCE.json

```json
{
  "status": "PASS",
  "approved_plan_hash_matches": true,
  "approved_source_manifest_matches": true,
  "pinned_source_files": 159,
  "binary_pins": 6,
  "mismatches": [],
  "baseline_files_checked": 1145,
  "baseline_drift": [],
  "indexed_academic_files": 38,
  "academic_drift": [],
  "head_unchanged": true,
  "branch_unchanged": true,
  "excluded_database_targets_accessed": false
}
```

## Safe server rejection and shutdown evidence

```text
2026-12-07 19:15:00.080 EST [12961] FATAL:  password authentication failed for user "vl_m52b1_app"
2026-12-07 19:15:12.273 EST [12844] LOG:  database system is shut down
```

## Proposed correction, not applied

```diff
--- approved/prepared/integration_tests.py
+++ PROPOSED_NOT_APPLIED/prepared/integration_tests.py
@@ -95,7 +95,13 @@
     import psycopg
     args=connargs('runtime');args.pop('passfile');args['password']='synthetic-deliberately-incorrect'
     with pytest.raises(psycopg.OperationalError) as exc:psycopg.connect(**args)
-    assert exc.value.sqlstate=='28P01'
+    # libpq connection-establishment failures may omit SQLSTATE. Require
+    # either the exact auth SQLSTATE or the exact rejection on this socket/role.
+    assert exc.value.sqlstate=='28P01' or (
+        exc.value.sqlstate is None
+        and ('password authentication failed for user "'+ROLES['runtime']+'"') in str(exc.value)
+        and str(SOCKET / ('.s.PGSQL.'+str(PORT))) in str(exc.value)
+    )
 
 
 def test_runtime_denied_ddl_and_invitations():
```

## Actual JUnit (synthetic only)

```xml
<?xml version="1.0" encoding="utf-8"?><testsuites name="pytest tests"><testsuite name="pytest" errors="0" failures="1" skipped="0" tests="27" time="1.046" timestamp="2026-12-07T19:14:59.953064-05:00" hostname="MingyideMacBook-Pro.local"><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_migration_registry" time="0.038" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_exact_registry_and_constraints" time="0.049" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_duplicate_registry_primary_key_rejected" time="0.000" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_invalid_revision_fk_and_check_rejected" time="0.001" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_registry_lesson_unique_rejected" time="0.000" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_actual_roles_and_scram" time="0.012" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_wrong_password_rejected" time="0.003"><failure message="assert None == '28P01'&#10; +  where None = OperationalError('connection failed: connection to server on socket &quot;/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434&quot; failed: FATAL:  password authentication failed for user &quot;vl_m52b1_app&quot;').sqlstate&#10; +    where OperationalError('connection failed: connection to server on socket &quot;/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434&quot; failed: FATAL:  password authentication failed for user &quot;vl_m52b1_app&quot;') = &lt;ExceptionInfo OperationalError('connection failed: connection to server on socket &quot;/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434&quot; failed: FATAL:  password authentication failed for user &quot;vl_m52b1_app&quot;') tblen=2&gt;.value">docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py:98: in test_wrong_password_rejected
    assert exc.value.sqlstate=='28P01'
E   assert None == '28P01'
E    +  where None = OperationalError('connection failed: connection to server on socket "/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434" failed: FATAL:  password authentication failed for user "vl_m52b1_app"').sqlstate
E    +    where OperationalError('connection failed: connection to server on socket "/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434" failed: FATAL:  password authentication failed for user "vl_m52b1_app"') = &lt;ExceptionInfo OperationalError('connection failed: connection to server on socket "/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434" failed: FATAL:  password authentication failed for user "vl_m52b1_app"') tblen=2&gt;.value</failure></testcase><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_runtime_denied_ddl_and_invitations" time="0.018" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_inviter_denied_unrelated_tables" time="0.004" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_twelve_force_rls_tables" time="0.001" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_database_cross_user_tenant_and_no_context" time="0.014" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_pool_local_context_reset" time="0.012" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_four_activity_evidence_export[ml-attention-cp0]" time="0.202" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_four_activity_evidence_export[math-derivatives-cp1]" time="0.051" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_four_activity_evidence_export[uniform-electric-field-cp2]" time="0.060" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_four_activity_evidence_export[reverse-linked-list-cp3]" time="0.067" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_invalid_batch_rolls_back_all_facts" time="0.064" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_duplicate_digest_conflict_and_revision_conflict" time="0.040" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_concurrent_events_one_revision_winner" time="0.048" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_delete_replay_generation_and_identity_retention" time="0.057" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_bff_csrf_cookie_logout_denial_and_expiry" time="0.060" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_production_target_guard_still_rejects_disposable" time="0.001" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_missing_and_future_head_and_extra_registry_rejected" time="0.006" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_concurrent_delete_and_ingest_no_resurrection" time="0.051" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_owner_qualified_session_invitation_fk" time="0.001" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_bff_rotation_uninvited_and_revocation" time="0.038" /><testcase classname="docs.data-intelligence-integration.m52-b1.prepared.integration_tests" name="test_two_account_users_owner_export_and_no_cross_delete" time="0.107" /></testsuite></testsuites>
```
