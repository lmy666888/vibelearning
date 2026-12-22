# M5.2-B.1-V2 — self-contained clean-room execution review

**READY FOR V2 EXECUTION APPROVAL**, not actual integration acceptance. Original V1 PARTIAL and R1 offline29PASS are unchanged. No cluster/credentials exist for V2. This packet embeds exact target/scope, actual offline results, original27+additional1 inventory, every source change, manifest/hash and owner gate. No actual credentials or private records are included.


---

<!-- V2_READINESS_REPORT.md -->

# M5.2-B.1-V2 clean-room readiness

Date:2026-12-08. **READY FOR V2 EXECUTION APPROVAL.** No actual V2 integration PASS: no cluster/database, credentials, start/connect/SQL/migration/grant/restart was performed during preparation.

## Actual engineering result

A new isolated fresh target and explicit14-stage operator candidate replace the abandoned V1 continuation approach. All candidate writes are under docs/data-intelligence-integration/m52-b1-v2; production source, V1/R1 source/receipts/JUnit/cluster remain unchanged. Branch feat/release-hardening-scientific-qa and HEAD2f21b19f5ea413a7e781939c8911c711f9b5da0f remain.

The actual production BFF statements are untouched: expired login/session cleanup, rotation/logout/invitation/expiry run normally on V2 synthetic records. No transaction proxy or housekeeping interception. Exact target-specific SQL changes only database/role/port literals; production SQL/admission/guards are unmodified. Fresh V2 no longer needs retained-V1 data-preserving fixture compromises or a continuation journal/adapter.

## Adopted and authorized changes

- Strict R1 password diagnostic helper unchanged; positive correct credentials and independent live guard retained. Generator explicitly rejects wrong-password equality and seals private credential hashes; no secrets generated now.
- Exact expected-row Alembic transitions/rowcount1/verification/guarded003 restoration, retained real missing/stale/future negative cases. Run-specific sentinel and exact owned cleanup; original four registry rows compared unchanged. Narrow denied invitation UPDATE predicate, actual permission denial retained.
- Original27 case names retained plus one separately named housekeeping correctness case. Offline collection confirms28 names; future acceptance requires every one PASS with zero errors/skips/deselections.
- Runner drains both streams with32KiB retained each, stores safe numeric failure receipts/JUnit metadata before propagation; raw XML remains private. Exact child timeout signals do not constitute arbitrary PostgreSQL process termination.
- Restart compares all22 operational/framework tables in UTC using full-row SHA256 and sorted digest multisets; no raw rows saved. Checks no other client backends, verifies live identity/head003 after restart; private secrets not shared and no application/service launched. Cannot defeat malicious same-UID actors.

## Current verification

Original R1 offline29/29 PASS. New V2 offline27/27 PASS. Actual offline collection28/0executed. Syntax/import, source/grant diff, binary/dependency metadata, target-path/listener snapshot and preservation checks passed; final receipts accompany this report. These are distinct scopes, not56+28 integration passes.

## Plan integrity

Plan `m52-b1-v2-cleanroom-20261208-v1` SHA-256 `8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319`.

Source manifest SHA-256 `31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118`.

Manifest pins 180 first-party source/test/safety/reference files,6 binary/interpreter fingerprints and10 installed Python dependency versions. Binary/source hashes do not attest every OS/shared-library runtime property. Actual PG17.11/SCRAM/HBA/grants/constraints/RLS/concurrency/BFF/housekeeping/restart remain unexecuted.

## Remaining limits and stop rules

Actual Google, HTTPS/browser/default main configured_runtime55432 gate, public deployment, long-lived production concurrency/performance, user privacy effectiveness and model integration are not covered. Missing-SQLSTATE fallback is intentionally format-specific/conservative. Known source/tests can still fail empirically; stop on any failure, retain evidence and use only identity-verified V2 failure-stop. Ambiguous start or changed input requires targeted recovery review, no forced action. No directory/credential deletion occurs.

All changed files, exact diff, mandatory inventory, stdout/return-code strategy and exclusions are in the review packet. Stop now for explicit owner approval of these exact hashes.

---

<!-- V2_TARGET_IDENTITY.md -->

# V2 exact fresh target — no creation or credentials yet

|Dimension|Proposed exact value|
|---|---|
|Plan ID|m52-b1-v2-cleanroom-20261208-v1|
|PostgreSQL|17.11, existing /opt/homebrew/Cellar/postgresql@17/17.11/bin|
|Port marker|55435; Unix socket only, listen_addresses=''|
|Root|/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1|
|Data|/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1/data|
|Socket|/Users/mingyi/.local/run/vl-m52b1-v2-20261208-v1|
|Private credentials|root/private, newly generated only after execution approval|
|Evidence/state|root/evidence and root/state.json, V2-only|
|Database|vl_m52_b1_v2, fresh template0|
|Bootstrap|vl_m52b1v2_bootstrap: privileged only in this new isolated cluster|
|Migrator|vl_m52b1v2_migrator: owner, no SUPERUSER/BYPASSRLS/CREATEDB/CREATEROLE/replication/memberships|
|Runtime|vl_m52b1v2_app: nonowner, unchanged equivalent RLS/table/column rights|
|Inviter|vl_m52b1v2_inviter: separate narrow invitation capability|
|System ID|UNASSIGNED; must be actual new control ID, explicitly not7716719885741437435|

Both new namespace paths are currently absent. OS TCP/Unix metadata shows no55435 conflict, but no port is reserved; repeat before creation and stop if unknown/occupied. Existing safe parents are not chmodded. New target dirs0700; state/credentials/log evidence0600 under process umask077. No Homebrew/launchctl service, autostart or host network change.

initdb config starts SCRAM for local/host; before first start HBA becomes exact bootstrap/postgres + V2 DB/four roles SCRAM, other local/host reject. No trust. Generated passwords are strong independent tokens and explicitly compared against the known deliberately incorrect V2 test password; a collision fails the stage rather than accepting an invalid negative test. Credential-file fingerprints remain private in V2 state and are checked before later connects; no actual credential generated/read during preparation.

Actual new control ID, inode/device, uid, config hashes, PID/lock/socket/start time and live bootstrap SQL identity are required before writes. V2 identity cannot reuse V1. No V1 restart/connect/state edit/credential reuse occurs. Same-OS-user private directories are not malicious-process/RCE isolation; tests do not claim that protection.

---

<!-- V2_TEST_INVENTORY.md -->

# Exact V2 mandatory test inventory

**Actual offline collection:28 cases; zero executed.** Original27 security/functional cases retained. Extra1 explicitly tests production housekeeping. Actual future collection names must match V2_TEST_INVENTORY.json exactly; mandatory execution requires28PASS,0failure/error/skip/deselection/not-executed and numeric pytest exit0.

|#|Case|Origin|
|---|---|---|
|1|test_migration_registry|Original27|
|2|test_exact_registry_and_constraints|Original27|
|3|test_duplicate_registry_primary_key_rejected|Original27|
|4|test_invalid_revision_fk_and_check_rejected|Original27|
|5|test_registry_lesson_unique_rejected|Original27|
|6|test_actual_roles_and_scram|Original27|
|7|test_wrong_password_rejected|Original27|
|8|test_runtime_denied_ddl_and_invitations|Original27|
|9|test_inviter_denied_unrelated_tables|Original27|
|10|test_twelve_force_rls_tables|Original27|
|11|test_database_cross_user_tenant_and_no_context|Original27|
|12|test_pool_local_context_reset|Original27|
|13|test_four_activity_evidence_export[ml-attention-cp0]|Original27|
|14|test_four_activity_evidence_export[math-derivatives-cp1]|Original27|
|15|test_four_activity_evidence_export[uniform-electric-field-cp2]|Original27|
|16|test_four_activity_evidence_export[reverse-linked-list-cp3]|Original27|
|17|test_invalid_batch_rolls_back_all_facts|Original27|
|18|test_duplicate_digest_conflict_and_revision_conflict|Original27|
|19|test_concurrent_events_one_revision_winner|Original27|
|20|test_delete_replay_generation_and_identity_retention|Original27|
|21|test_bff_csrf_cookie_logout_denial_and_expiry|Original27|
|22|test_production_target_guard_still_rejects_disposable|Original27|
|23|test_missing_and_future_head_and_extra_registry_rejected|Original27|
|24|test_concurrent_delete_and_ingest_no_resurrection|Original27|
|25|test_owner_qualified_session_invitation_fk|Original27|
|26|test_bff_rotation_uninvited_and_revocation|Original27|
|27|test_two_account_users_owner_export_and_no_cross_delete|Original27|
|28|test_production_housekeeping_removes_only_expired_v2_records|Additional1: expiry cleanup correctness|

## Authorized corrections to existing cases

- Wrong password: correct-credential guarded positive control, strict R1 diagnostic classifier and independently attested V2 role/socket. Generated-secret distinction is checked at creation, sealed into V2 state and checked in the test. pytest.raises still rejects unexpected success.
- Missing/stale/future migration head: require exact003 initially, acquire dedicated advisory lock, move only exact expected row with affected-rowcount1 and verify each state; finally restore from known current state to003 and verify. No unqualified head DELETE or broad repair of unexpected rows.
- Registry: unique V2 run ID for mutation/duplicate sentinels; reject preexisting conflicts, delete only the exact5-field sentinel created by this case, verify the original four rows unchanged. No delete of another test's row to make the suite pass.
- Inviter denied UPDATE: actual42501 assertion retained but statement narrowed by a bound absent/current-test UUID predicate. No permission widening.
- Mock namespace/target bindings use V2 synthetic labels and dedicated new roles/paths; no real credentials or production target changes.

## Actual BFF behavior, no proxy

The fixture composes unmodified BFFIdentity/GoogleOIDC/AccountLearningService/Runtime/PostgresDatabase/API methods with actual PostgreSQL and httpx.MockTransport. There is no SQL interception, cleanup rewrite, monkeypatched production guard or public fake-login route. Because all records will be born in a new V2 database, global normal expiration cleanup is legitimate application behavior on V2 records; it is distinct from operator TRUNCATE/DROP/reset/blanket data cleanup, which is absent and prohibited.

The additional test explicitly seeds expired and unexpired login/session records in its own V2 synthetic fixture, invokes actual start/callback production statements, then checks expired rows gone and live rows retained. Existing rotation/logout/admission/expiry/revocation cases keep their assertions. A pass will establish those bounded scenarios only: not scheduler retention, every boundary, malicious OS actor or real Google/HTTPS behavior.

Future execution uses -x: first failure halts the child and the stage fails; remaining cases are NOT_EXECUTED, never silently counted skipped/passed. All28 remain collected/mandatory. Parent Pytest conftest/config/third-party plugin defaults are excluded. Explicit local inventory plugin writes actual collection/deselection/report/error counts; JUnit is independently checked. No framework hook fabricates an outcome.

---

<!-- V2_OFFLINE_TEST_RESULTS.md -->

# Actual V2 preparation checks — not integration results

Date:2026-12-08. Final unique offline unit results: **R1 original29/29 PASS + V2 new27/27 PASS =56**; zero final failures/errors/skips/deselections. Repeated development runs are not added. Existing V1 actual26/27 and R1 source-only status remain historical, not V2 acceptance.

Commands from /Users/mingyi/Projects/vibelearning-ai:

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-r1/candidate/offline_unit.py -v
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/offline_v2_unit.py -v
```

The unchanged R1 script tests its original candidate without starting/connecting to V1; all29 are retained, not renamed/replaced. V2 helper is byte-identical to R1 auth_diagnostics. New tests additionally exercise the actual V2 negative-test AST with mocked connects, so V2-specific role/socket and successful-wrong-password rejection are checked.

V2 coverage includes bounded expected-row head mutation/restoration/rowcount failure; run-specific sentinel/exact5-column deletion; original27 preservation; no BFF proxy; new expired/live housekeeping assertions; independent target/credential policy; syntax/import-only checks; fake-child two-pipe bounded drain and exact-child timeout; numeric/signal/nonzero receipts before raise; secret/numeric-row suppression; exclusive evidence files; exact28/zero-error-skip-deselection gate; real XML failure/missing rejection; plugin teardown-error precedence; all22-table restart scope/quiescence; no operator database/role/directory deletion or V1 continuation imports.

Both standalone unit processes install network/process audit hooks before imports. Fake subprocess tests use local pipes/threads, no child process; temporary synthetic evidence files are outside any database tree. psycopg exception objects/imports do not connect. No pytest DB fixtures, real OAuth, model packages or app.main startup are executed.

## Actual offline collection

V2_COLLECTION.log records **28 collected,0 executed**, exit0 under a socket/DNS/process-blocking audit hook. Pytest was invoked with --collect-only, explicit V2 file, -c /dev/null, --confcutdir V2 candidate, no cache and plugin autoload disabled. The future target-writing inventory plugin was not used for this offline check. Names match the pinned original27 plus exactly one additional test. This is collection evidence, not28 PASS.

Python AST/import consistency, exact grant derivation and source diffs were checked. Production TypeScript/build/E2E and any SQL parser/runtime integration are NOT EXECUTED. Source import smoke check mocks psycopg.connect as forbidden.

## Development correction disclosed

The first V2 offline run had22PASS/1FAIL because a naive text assertion rejected the word “continuation” inside a generic failed-state error code. Replaced that check with AST detection of actual continuation imports; no V1 continuation mechanism exists or was added. Final27 all pass. Earlier25-test/interim runs are superseded, not summed. No production/source security guard was relaxed.

## Limits

No V2 initialization, credential generation, server start, SQL, migration/grant execution, actual SCRAM/RLS/role/housekeeping/restart test occurred. Diagnostic missing-SQLSTATE fallback intentionally accepts only the observed exact English single-target shape; different libpq formatting/localization may fail conservatively and require renewed review, never broad OperationalError acceptance. Installed dependency metadata10 packages and6 binary pins were inspected offline; this is not proof of every OS/shared-library compatibility property.

---

<!-- V1_PRESERVATION_REPORT.md -->

# V1 and academic preservation — actual offline checks

Date:2026-12-08. **PASS within captured filesystem/source scope.**

- 1202 existing nonsecret source/reference/artifact files unchanged, including the original approved B.1 inputs, V1 execution/JUnit/shutdown receipts and all captured R1 candidates/reports.
- 1401 V1 root/data/socket/private entries match inode/device/owner/mode/size/mtime metadata. Credential file values and database row contents were not read; no V1 lifecycle/connection/SQL or control-binary probe was run. Original failed/stopped state and known system identity remain original immutable evidence.
- 38 indexed external academic files match SHA-256. Hashing frozen artifact bytes is preservation only; no model deserialization/import/training/inference. This is not an unrestricted filesystem or live database audit.
- Branch `feat/release-hardening-scientific-qa` / HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f` unchanged. Production application source unchanged. No commit/push/deploy.
- New V2 root/socket do not exist, no credentials generated, no database created/started/connected or SQL executed. All writes are this separate preparation directory and temporary synthetic unit artifacts.

V1 remains PARTIAL permanently for this milestone; R1 original29/29 offline evidence remains unchanged. The new V2 runner can only target its own new namespace, rejects V1 system identity and uses V1 metadata only for read-only preservation checks. There is no retained-V1 continuation operator/adapter or edited state receipt. Final metadata equality records observed preservation, not protection against malicious same-UID manipulation or unrelated concurrent actors.

---

<!-- V2_EXECUTION_PLAN.md -->

# V2 exact execution plan — NOT EXECUTED

Plan ID `m52-b1-v2-cleanroom-20261208-v1`. Plan SHA-256 `8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319`. Source manifest SHA-256 `31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118`. Owner execution approval is pending; this preparation task does not permit running any stage. Commands are from `/Users/mingyi/Projects/vibelearning-ai` and require the exact final hash, not historical V1/R1 approval.

## 1. preflight

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py preflight --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Read-only code/bin/dependency/preservation/path/listener checks.

Guard/stop: Unknown/mismatched pin, occupied55435 or existing target stops before creation.

## 2. directories

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py directories --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Only fresh V2 root/socket/private/evidence/state; independent synthetic secrets0700/0600; collision check with wrong-password marker and private credential fingerprints.

Guard/stop: Exclusive no-follow paths; never reuse a prior partial namespace/credentials.

## 3. init

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py init --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Existing pinned17.11 initdb on new V2 data only; actual control ID captured, must differ from V1.

Guard/stop: No existing data directory, no reset/reconstruction; fail/retain on any error.

## 4. configure

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py configure --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Only new cluster include/HBA: no TCP, socket0700, SCRAM/exact role allowlist, host/local reject outside scope, quiet credential-safe logs.

Guard/stop: Bind actual ID/inode/config hashes; do not change any existing cluster/host config.

## 5. start

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py start --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Only V2 pg_ctl startup, private log; record and verify actual PID/UID/command/config/data identity.

Guard/stop: No service registration/autostart; ambiguous start never leads to generic kill/automatic retry.

## 6. validate

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py validate --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Read-only independent bootstrap SQL systemID/data_directory/version/db/role/no TCP after local identity guard.

Guard/stop: Any mismatch closes connection and stops before bootstrap writes.

## 7. bootstrap

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py bootstrap --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Create only3 V2 unprivileged roles and one vl_m52_b1_v2 DB from template0; bootstrap role is new cluster admin.

Guard/stop: Roles/DB must be absent; no memberships/privileged runtime flags; preserve partial outcomes.

## 8. migrate

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py migrate --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Unchanged001→002→003 via explicit current runner and V2 migrator; no004, stamp or replay.

Guard/stop: Exact verified new target and fresh learning/ai_operations namespaces; fail closed.

## 9. grants

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py grants --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Exact target-rebound copy of production grant definitions and verification, own BEGIN/COMMIT.

Guard/stop: Only5 approved identifier substitutions; source/derived bytes pinned; no production grant edit.

## 10. tests

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py tests --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Separate exact collect28 then run all mandatory cases with fail-fast; actual numeric code, bounded sanitized process receipts, real private JUnit/counts persisted.

Guard/stop: Require original27+extra1 exact names; exit0/28PASS/zero errors/skips/deselections/not-executed and independently clean XML.

## 11. restart

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py restart --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Quiescent client check; deterministic22-table before snapshot persisted; exact verified stop/start; live ID/head003, quiescence and after snapshot; exact equality.

Guard/stop: No other clients; no app/service background process. Difference or unknown identity fails, never reseeds or repairs.

## 12. evidence

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py evidence --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Actual all-scope constraints/indexes/policies/RLS flags, roles/memberships/table+column/schema privileges/HBA/SCRAM booleans; counts/digests only.

Guard/stop: No password/token/DSN/raw row output. Require12 FORCE RLS owner tables and unprivileged app/inviter/migrator flags.

## 13. stop

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py stop --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Exact verified normal shutdown; control state shut down, same ID, PID/socket/lock and TCP listener absent; retain private directories.

Guard/stop: No broad signal/delete. Stop only independently owned exact V2 process.

## 14. preserve

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py preserve --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Side effects: Offline hash/metadata recheck original source, V1/R1 evidence, indexed academic assets and Git branch/HEAD; private final receipt.

Guard/stop: Any drift means FAIL; no commit/deploy/data deletion or next milestone.

## Authorized failure branch proposed

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py failure-stop --approved-plan-sha256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319
```

Only after future approval and complete V2 identity checks. A changed pin or ambiguous start blocks normal operations; no guessed shutdown, auto retry, init/reset or directory removal. Preserve numeric exits and actual JUnit. All14 commands are individual stages, not an automatic all-stage loop.

## Restart comparison scope and exclusion of unrelated writers

All18learning+3ai_operations tables plus public.alembic_version=22. Same UTC serialization; SHA256 per full row, sorted row hashes then table digest and counts. All pools/child terminated; reject other client backends before comparison. No app/Homebrew service started; private credentials not distributed. Same-UID malicious actors remain outside isolation guarantee.

Background autovacuum is not treated as an application writer; logical contents are compared. SHA digests do not prove protection from a malicious same-UID process. Stage11 persists before data before stop, after data before equality assertion and a PASS/FAIL comparison receipt. Stage12 exports metadata, never row content. All source/academic/V1 checks are read-only; there is no connection to any protected target to “prove” preservation.

---

<!-- OWNER_V2_EXECUTION_APPROVAL.md -->

# Owner V2 execution approval gate — PENDING

Readiness: **READY FOR V2 EXECUTION APPROVAL**, not actual integration PASS.

Plan ID: `m52-b1-v2-cleanroom-20261208-v1`

V2_EXECUTION_PLAN.json SHA-256: `8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319`

V2_SOURCE_MANIFEST.json SHA-256: `31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118`

Proposed authorization is exactly the14 stages and identity/failure rules in V2_EXECUTION_PLAN.md for only new55435 Unix-only PostgreSQL17.11 / vl_m52_b1_v2 / new private root and socket. It includes independently generated synthetic credentials, fresh001–003, equivalent target-specific privileges, original27+explicit additional housekeeping case1 (28 total), actual bounded failure evidence, quiescent22-table restart comparison, catalog/security verification and normal/failure shutdown with private retention. No deletion is included.

Suggested explicit response: “I approve plan m52-b1-v2-cleanroom-20261208-v1, plan SHA-256 8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319, source manifest SHA-256 31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118, for exactly the V2 target and14 stages, original27+additional1 mandatory cases, and verified stop/private retention only.”

V1 remains permanently preserved/stopped for this milestone; its PARTIAL is not changed. R1 stays29/29 offline PASS, no continuation operator is developed. Persistent product DB, real IdP/invitations/cloud/models/dependency installation/004/production behavior/Git/deployment/M5.2-B.2/C/M5.3 are excluded. Different paths/roles/binaries/inputs or test changes require new review/hashes. Matching CLI hashes alone cannot grant owner authorization.

## V2_PREPARATION_ACCEPTANCE.json

```json
{
  "verdict": "READY FOR V2 EXECUTION APPROVAL",
  "scope": "Offline preparation only; not real integration PASS",
  "plan_id": "m52-b1-v2-cleanroom-20261208-v1",
  "plan_sha256": "8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319",
  "source_manifest_sha256": "31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118",
  "offline_units": {
    "R1_original": 29,
    "V2_new": 27,
    "unique_total": 56,
    "failed": 0,
    "errors": 0,
    "skipped": 0,
    "deselected": 0,
    "exit_status": 0
  },
  "offline_collection": {
    "collected": 28,
    "executed": 0,
    "exit_status": 0,
    "matches_original27_plus1": true
  },
  "mandatory_future_tests": 28,
  "mandatory_stages": 14,
  "V1_verdict": "PARTIAL_UNCHANGED",
  "R1_verdict": "historical offline29PASS; continuation abandoned",
  "actual_V2_integration": "NOT_EXECUTED",
  "source_and_binary_manifest_pins": "MATCH",
  "preservation_receipt": "V2_PRESERVATION_ACCEPTANCE.json",
  "new_credentials_or_cluster": false,
  "owner_execution_approval": "PENDING",
  "limitations": [
    "No actual SQL/SCRAM/RLS/grants/BFF/restart result yet",
    "No real IdP/HTTPS/default persistent product composition",
    "Diagnostic missing-state fallback is strict format-specific",
    "Same OS UID is not adversarial process isolation; active client checks plus private fresh namespace prevent normal unrelated writers",
    "Failure/ambiguous identity requires preserved state and targeted review, no automatic reset/retry/deletion"
  ]
}
```

## V2_READ_ONLY_PREFLIGHT.json

```json
{
  "status": "PASS_OFFLINE_METADATA_ONLY",
  "postgres_version": "postgres (PostgreSQL) 17.11 (Homebrew)",
  "six_approved_binary_pins_match": true,
  "new_root_absent": true,
  "new_socket_absent": true,
  "safe_existing_parents": true,
  "port55435_observed_unused": true,
  "port_reserved": false,
  "tcp_probe_exit": 1,
  "unix_probe_exit": 0,
  "kernel_tcp_probe_exit": 0,
  "V2_private_credentials_generated": false,
  "V2_cluster_created": false,
  "V1_database_operations": 0
}
```

## V2_PRESERVATION_ACCEPTANCE.json

```json
{
  "status": "PASS_OFFLINE_PRESERVATION",
  "baseline_source_reference_files_checked": 1202,
  "changed_files": [],
  "V1_filesystem_metadata_entries_checked": 1401,
  "V1_metadata_drift": [],
  "indexed_academic_assets_checked": 38,
  "academic_drift": [],
  "branch_HEAD_unchanged": true,
  "production_application_files_modified": false,
  "V1_R1_files_modified": false,
  "V1_database_operations": 0,
  "V2_database_operations": 0,
  "private_credential_values_read": false,
  "V2_credentials_generated": false,
  "V2_namespace_created": false,
  "candidate_sources_match_manifest": true,
  "binary_pins_match": true,
  "AST_files": 9,
  "git_diff_check_exit": 0
}
```

## V2_EXECUTION_PLAN.json

```json
{
  "plan_id": "m52-b1-v2-cleanroom-20261208-v1",
  "status": "PENDING_EXPLICIT_OWNER_EXECUTION_APPROVAL",
  "source_manifest_sha256": "31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118",
  "date": "2026-12-08",
  "target": {
    "version": "17.11",
    "port_marker": 55435,
    "root": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1",
    "data": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1/data",
    "socket": "/Users/mingyi/.local/run/vl-m52b1-v2-20261208-v1",
    "private": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1/private",
    "database": "vl_m52_b1_v2",
    "roles": {
      "bootstrap": "vl_m52b1v2_bootstrap",
      "migration": "vl_m52b1v2_migrator",
      "runtime": "vl_m52b1v2_app",
      "inviter": "vl_m52b1v2_inviter"
    },
    "TCP": false,
    "system_identifier": "NEW_UNASSIGNED; must not equal7716719885741437435"
  },
  "stages": [
    {
      "number": 1,
      "stage": "preflight",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py preflight --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Read-only code/bin/dependency/preservation/path/listener checks.",
      "mandatory_guard_or_stop": "Unknown/mismatched pin, occupied55435 or existing target stops before creation.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 2,
      "stage": "directories",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py directories --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Only fresh V2 root/socket/private/evidence/state; independent synthetic secrets0700/0600; collision check with wrong-password marker and private credential fingerprints.",
      "mandatory_guard_or_stop": "Exclusive no-follow paths; never reuse a prior partial namespace/credentials.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 3,
      "stage": "init",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py init --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Existing pinned17.11 initdb on new V2 data only; actual control ID captured, must differ from V1.",
      "mandatory_guard_or_stop": "No existing data directory, no reset/reconstruction; fail/retain on any error.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 4,
      "stage": "configure",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py configure --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Only new cluster include/HBA: no TCP, socket0700, SCRAM/exact role allowlist, host/local reject outside scope, quiet credential-safe logs.",
      "mandatory_guard_or_stop": "Bind actual ID/inode/config hashes; do not change any existing cluster/host config.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 5,
      "stage": "start",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py start --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Only V2 pg_ctl startup, private log; record and verify actual PID/UID/command/config/data identity.",
      "mandatory_guard_or_stop": "No service registration/autostart; ambiguous start never leads to generic kill/automatic retry.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 6,
      "stage": "validate",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py validate --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Read-only independent bootstrap SQL systemID/data_directory/version/db/role/no TCP after local identity guard.",
      "mandatory_guard_or_stop": "Any mismatch closes connection and stops before bootstrap writes.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 7,
      "stage": "bootstrap",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py bootstrap --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Create only3 V2 unprivileged roles and one vl_m52_b1_v2 DB from template0; bootstrap role is new cluster admin.",
      "mandatory_guard_or_stop": "Roles/DB must be absent; no memberships/privileged runtime flags; preserve partial outcomes.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 8,
      "stage": "migrate",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py migrate --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Unchanged001\u2192002\u2192003 via explicit current runner and V2 migrator; no004, stamp or replay.",
      "mandatory_guard_or_stop": "Exact verified new target and fresh learning/ai_operations namespaces; fail closed.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 9,
      "stage": "grants",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py grants --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Exact target-rebound copy of production grant definitions and verification, own BEGIN/COMMIT.",
      "mandatory_guard_or_stop": "Only5 approved identifier substitutions; source/derived bytes pinned; no production grant edit.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 10,
      "stage": "tests",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py tests --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Separate exact collect28 then run all mandatory cases with fail-fast; actual numeric code, bounded sanitized process receipts, real private JUnit/counts persisted.",
      "mandatory_guard_or_stop": "Require original27+extra1 exact names; exit0/28PASS/zero errors/skips/deselections/not-executed and independently clean XML.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 11,
      "stage": "restart",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py restart --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Quiescent client check; deterministic22-table before snapshot persisted; exact verified stop/start; live ID/head003, quiescence and after snapshot; exact equality.",
      "mandatory_guard_or_stop": "No other clients; no app/service background process. Difference or unknown identity fails, never reseeds or repairs.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 12,
      "stage": "evidence",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py evidence --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Actual all-scope constraints/indexes/policies/RLS flags, roles/memberships/table+column/schema privileges/HBA/SCRAM booleans; counts/digests only.",
      "mandatory_guard_or_stop": "No password/token/DSN/raw row output. Require12 FORCE RLS owner tables and unprivileged app/inviter/migrator flags.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 13,
      "stage": "stop",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py stop --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Exact verified normal shutdown; control state shut down, same ID, PID/socket/lock and TCP listener absent; retain private directories.",
      "mandatory_guard_or_stop": "No broad signal/delete. Stop only independently owned exact V2 process.",
      "execution_status": "NOT_EXECUTED"
    },
    {
      "number": 14,
      "stage": "preserve",
      "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py preserve --approved-plan-sha256 PLAN_SHA256",
      "side_effects": "Offline hash/metadata recheck original source, V1/R1 evidence, indexed academic assets and Git branch/HEAD; private final receipt.",
      "mandatory_guard_or_stop": "Any drift means FAIL; no commit/deploy/data deletion or next milestone.",
      "execution_status": "NOT_EXECUTED"
    }
  ],
  "mandatory_tests": {
    "original": 27,
    "additional": 1,
    "total": 28,
    "passed_required": 28,
    "errors_allowed": 0,
    "failures_allowed": 0,
    "skips_allowed": 0,
    "deselections_allowed": 0,
    "not_executed_allowed": 0,
    "collection_only_is_not_execution": true
  },
  "restart_comparison_scope": "All18learning+3ai_operations tables plus public.alembic_version=22. Same UTC serialization; SHA256 per full row, sorted row hashes then table digest and counts. All pools/child terminated; reject other client backends before comparison. No app/Homebrew service started; private credentials not distributed. Same-UID malicious actors remain outside isolation guarantee.",
  "capture": {
    "stream_memory_limit_bytes_each": 32768,
    "child_timeout_seconds": 180,
    "failed_code": "persist actual numeric code and sanitized bounded streams/JUnit presence hash before raising; never suppress",
    "raw_JUnit": "Retained only in new private V2 evidence, not automatically published",
    "stage_failure": "Safe category/SQLSTATE/numeric child code/category; mark V2 failed; no normal retry"
  },
  "failure_stop": {
    "command": "PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py failure-stop --approved-plan-sha256 PLAN_SHA256",
    "scope": "same independently attested V2 system/data/uid/config/PID only; no wildcard kill or V1 action",
    "if_unknown": "Stop normal operations, preserve safe evidence, seek targeted recovery approval"
  },
  "cleanup": "Verified stop/private retention only; no directory/database/role deletion",
  "exclusions": [
    "Any connection/lifecycle or mutation of5432/5433/55432/55433/55434 targets",
    "V1/R1 history/source/credentials/state modification",
    "Real Google/invitations/cloud/providers/models",
    "Dependencies/migration004/production guard changes/Git/deployment/next milestone"
  ],
  "owner_gate": "This JSON and matching CLI hash are not approval. Explicit owner approval of exact plan+manifest hashes required before even invoking operator stages."
}
```

## V2_SOURCE_MANIFEST.json

```json
{
  "status": "CANDIDATE_PENDING_OWNER_APPROVAL",
  "date": "2026-12-08",
  "files": [
    {
      "path": "backend/alembic/env.py",
      "sha256": "7f72e5fe13242e28ece30a675075b8603f9f1de8033b74d2a722e6ea31a7fe72",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/alembic/versions/001_foundation.py",
      "sha256": "caea9f46ffca7a34075a088ac004e9261e81e7889709f28d6e7eea60d685d0ee",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/alembic/versions/002_operations.py",
      "sha256": "ad0eeec126d10c0b98a32d2b13ecc92b7e78d514237933296a3de80897c5b8c9",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/alembic/versions/003_account_learning.py",
      "sha256": "cd09b1bb3cffeaf1c1f9ed8af76903dd611543cd485206842dd96d2e4f169d32",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/ai.py",
      "sha256": "13eea1e9a85a010af38db9af78c31dcbf114aaffe6669364e23a5192c6178b3f",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/assistant.py",
      "sha256": "a4dbd15d2c0e83b727b1390c4af87cafec40b18e7a04c97ade3dec6dd7d71a90",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/exercises.py",
      "sha256": "2752d25bdfc9d459b36d4f9acf4cb6e300085614945cf537973aad31e6be40ae",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/gemini_dev.py",
      "sha256": "7b42517da57ccec45030280dff176ffd0f5eb0af004a178c635b32d0c579da6d",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/health.py",
      "sha256": "f6fdb59560bd70a4faddcaf98e8bb0b30a21c381443051dea823092be18434b1",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/api/routes/learning_context.py",
      "sha256": "b18c7bbca468150d00153910ba4866f8a2e45339b742923bed6288ef3ec4bf51",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/__init__.py",
      "sha256": "06088dc9f6681a7fc9ed8fee9db66d034ef9ee2df607194f570b17c1629ef1cc",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/api.py",
      "sha256": "d99b5301ae153d900bc344bb98daffe24ad8c295dec2c07afd659ff8760c4f83",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/comparator.py",
      "sha256": "2e34080cc231c13abc7d7c9fff6b8a11d3df267eff4fb527fb71e4eca4541e4a",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/execution/base.py",
      "sha256": "2401ff4f499b48447d46eb679cc7ce8e2f0f3727d1bde8459904bc7db6941ce2",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/execution/capabilities.py",
      "sha256": "cc6257b840c0ba838dd72ec1a428f1176ba21e476f21ccf91e8a50eb84a8cd9c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/execution/judge0.py",
      "sha256": "1ab532e2de7ccc84821e0ebd4d95884b09fac739e6b12b7c480ed6c2ac6610c4",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/governance.py",
      "sha256": "87b8c9177db21def0b2ac447aa725f5701bb268dc21e12f87637c44b4a24d9b3",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/io_contract.py",
      "sha256": "b9b7180e764ca8e5edb1d895677a5657c226bb5160395b2befb5f9d4e213affe",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/judge.py",
      "sha256": "ec3f9b0b44289cd8de78d0c0000e7b64f35c2fabae0a386ce69e18bf4424e86b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/models.py",
      "sha256": "8c684a4f90271eb36b57303ce0ba617ee56d834b118fadd4f7c4b733428ec2f5",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/practice.py",
      "sha256": "bce851a1377cd4dbf22da1d560e39e1d6b91d279102915bb1794df4d604e7f99",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/problems/hidden.json",
      "sha256": "380c4abb03ce089eb8ac6802ebd01bc3481b5f97fda594faa7353fba94bf0ae8",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/readiness.py",
      "sha256": "6643f55b2a51d3d4f48f8178d6995efc10098b80a86f5153da0f44afbbc63d89",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/registry.py",
      "sha256": "5d54edc5a7e9cbbaa140c65e676354fa8746be0342f8d379c6b3cc45f556f6d9",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/cs/serialization.py",
      "sha256": "f5eb8eb14daf29a56e5e81790b1f781d7475ada1a9be7cc5d0ae32a49dcbb811",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/environment.py",
      "sha256": "46f44cb0a97a853986474fb2c8dee57a66d652eaae08f6eb198b7b363ffe663f",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/ai.py",
      "sha256": "5096185ba9f3546f83be69cd54e56af49f7f37629ff95d9eb4c59d4b519814ac",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/collisions.py",
      "sha256": "704e536d9ad0829497e81b46cccfe32ead14504d5c20d714ff6250a43444b01b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/context.py",
      "sha256": "95abb002c13e44173c14f745b4c94e418f5af88f17189f2dd272fcc314c3b076",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/kepler.py",
      "sha256": "1a74cfffec27ad89f43c77bfe54c252b7c63a9792e8b3b6b659163bc5807ccb1",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/lorentz.py",
      "sha256": "b6077aa07fbb8a49e9e8faf585cc41d7b121ae393e9eda5473aff267db665e2a",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/optics.py",
      "sha256": "dcfef204248b474fd378b2b851d89fe5f9fc1f9b44fb951f1f5501e246ec99ee",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/region_actions.py",
      "sha256": "09287a12b21f818931cc88766d111643a82c8e8de9d3baced2c1310f4134dba6",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/registry.py",
      "sha256": "159007c391e995758f5fbf5bffe07791b13a9c27c44f93894c4194236323474d",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/experiments/spatial.py",
      "sha256": "77e7cd748500b0ffd0c889d95b1455bef220b25ad78d45e2abc4412e0a15dce2",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/gemini_dev.py",
      "sha256": "644cfba31f74841ca7d1b13687d38c52ddb18b162a9f6e216a71689b85bcfbde",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/assistant_audit.py",
      "sha256": "80a434f18a3a9cdfe684f104e3e2f10455ff47c7af04f609d257ceee32c30d8b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/assistant_contract.py",
      "sha256": "e5e12b8d9150c3dd5c3d51727b4c6e5045204c5cde80adacd46476fd241b95b1",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/consent.py",
      "sha256": "f91471919fedfa2fb4bcd6dd5285903de5a6039a6c7c7267428484750c3c999a",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/exercises.py",
      "sha256": "1e73cbaed28477c0ed6063e19978d524cd0cf172258a748e0ee24f15e9ec4b92",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/external_budget.py",
      "sha256": "0c248d5e087c925d4eab31d3fa2471f631b22a7d57bbd77a362f936f8a155e47",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/external_provider.py",
      "sha256": "d0f3ffbf45ca5674d03d4565259268b46220cd835a440835914551bb5dae3b7a",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/gateway.py",
      "sha256": "b12717995c75a1283622278f32587220270df852a949d33469de238174dd0a0f",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/gemini_dev.py",
      "sha256": "79937961c55b24e7ff06ff21d9867cde7692c5a864bffde4bb6d6333119c3fce",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/learning_context.py",
      "sha256": "ec2099ed0443268bc606467a69d0807521fcddd8fc9117d0e362dc0590d7940d",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/middleware.py",
      "sha256": "ca2018bd37e45b0dbac5b092d95bc7582827f5022aeb9cd447b59fc46194ede2",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/mock_gateway.py",
      "sha256": "6c3dd365763bd730418732075bbb09960656eb98e8ada680f92afe69a7157feb",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/model_reference.py",
      "sha256": "6479d88da85ebd137079e2757433fbc29bdd1012a317d4323e0ec4a687515311",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/policy.py",
      "sha256": "d9630155f6b24d89281879ad6aac599a414d0f5ac6d1ef0f0f0285e620fa50f4",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/postgres_budget.py",
      "sha256": "e71d9255b999956ccd1525d494a728518d8c73f7e813abf350f89b23e29d4f27",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/pro_reference.py",
      "sha256": "c16c61e6b179e96af7d7b451ae761522b0d831c49dbe9e9f46515e3d9f1768c2",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/governance/quota.py",
      "sha256": "29cd87bd3ee64271134165ca5005c7bb9b9a8f975a01019fc65baca55d9e4200",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/account_config.py",
      "sha256": "ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/account_contracts.py",
      "sha256": "33f004cfa0be291eb760ebec3ab060ff59edad8976a49181e8214de18d773fce",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/account_repository.py",
      "sha256": "f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/api.py",
      "sha256": "67348ba0756af67448e360b08d454044c15b8d28d1399d80974b212c4fb76d80",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/bff.py",
      "sha256": "e4243412bd9a6188d6014afe415b883a0adfbe94ddec6162a42a134173a4889c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/contracts.py",
      "sha256": "0c32905dc86d3e9098569eb7e8a7e9bef709c4bdea346545fad67e7d51e38e9d",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/identity.py",
      "sha256": "d18f857812c6b2cf53c70b60f2f7f3558678e3107ce0a426607c0e0d23365957",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/invite_admin.py",
      "sha256": "13752f208bd03fb0df7208b2975b24090e453051e0a11315bf2e6239f6fea44e",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/local_gate.py",
      "sha256": "c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/migrations.py",
      "sha256": "01acfc810d9239c5d2c292f42fb6390f7ddd9d17d3a2bdf287345114bb8f7c9c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/oidc.py",
      "sha256": "09af8658f1b0ee0ca2e0e04de2b2db751614254441c1059f62ecc3d9a21b5ba0",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/postgres.py",
      "sha256": "a8e526295fdf1a160ccb86ce901b4de91f9a72bb8012c00f037beb11abc6453c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/runtime.py",
      "sha256": "1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/schema_contract.py",
      "sha256": "20438950f40450d378cff2ca4109e2851dbad161a1c320d19a3861a9ab98ae38",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/learning_sync/service.py",
      "sha256": "677a91c0b1dcbdb3ffe8748337a825669d33dab7ef7e00f6b0e95adbf3331445",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/main.py",
      "sha256": "0e90c66b75d781bfecdcc1463ebeda2bb75fa71b765a8a555b498d1cb2150e4a",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/ml_lab/api.py",
      "sha256": "8c7aefbe61657230db9c6dea7ea376e8fa6a93d0f11b5b7b246ab8f96771e78a",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/ml_lab/contract.json",
      "sha256": "13a0bc915ee5e8daf29cc75be6d803eca59a4a60630049ad819d9baf57e121fe",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/ml_lab/worker.py",
      "sha256": "61b9ef94efcb6c97ddaa56b475c0c659ba149d944798f8591dbba115a9fcd478",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/mock_dev.py",
      "sha256": "6c010c57d3d4a76bc84b8ce4b3610db854543cd73e4d9c60e5380b2d99c8b23d",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/observability.py",
      "sha256": "97f93add425fac7b99ee6bbb33e81abd1d00e9427bf62d0afa3fab54a6f5bf60",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/operations.py",
      "sha256": "e7d0105a8ad24c2a5728eb81cb4aee0c22a2b07f651839a9135b3ff4c77fb560",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/preflight.py",
      "sha256": "edb133f2e0dc839bd1971b214632524e6773e9f667dcb8d63c3886c2e8ac80c4",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/readiness.py",
      "sha256": "6025fd97c530ff5bd3c45249cab4562b0b643d2ffe6fcdd1d07b6f39ec649081",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/request_limits.py",
      "sha256": "3ca2be65e13bd23dc6235912fdc1f66ed3d2639a2fc1f73c9873c553c10ae3b7",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/schemas/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/schemas/actions.py",
      "sha256": "4811449c82f833cfb246fca0715881a359337852cb2f1d0534743adeb8c35b2c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/schemas/ai.py",
      "sha256": "6c0421956ef81bfec89c4518a025df07b24c91a1ff49d6fb09b297cbdcd0ba8b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/schemas/learning.py",
      "sha256": "2a43e215b3afd881b371805fbd96a425988a16863e737a604f2f57f9117d4241",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/action_planner.py",
      "sha256": "2370bfca1bd3503e88917d261ff350a9c64706598ad2523ed1ab6109826093be",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/config.py",
      "sha256": "765a6ad9d5a89d2fd272fb6a4ab20d0f5806166466238fd6434fa6b265920063",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/language.py",
      "sha256": "80a18dba9614537111318ff0ce4e835cfafd65cdcc73e0a0405c5f105b7d4057",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/learning_service.py",
      "sha256": "bb39a94784ba3b1fbbd1b01789ba34281ca5ebf7d6e4edeaa7b7d3056a0e4bad",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/prompt_builder.py",
      "sha256": "135f44222170674984bacdcae50874f4862a110a83deef82eb588b770317a4b8",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/provider.py",
      "sha256": "e9c34b0fa5985119e2fddca366bee156539bab8078b4724bf7f3bca304d087f2",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/ai/tutor_service.py",
      "sha256": "aa06d13241de566b376f528b845eb5dcd0409d5bb4d8053fd09b996d80419b63",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/physics/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/physics/actions.py",
      "sha256": "e3472a5413578a0d8f66f76cbb2d60c1d7b803fa7cd73aa3180c45083c2b46c2",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/app/services/physics/context_validator.py",
      "sha256": "47596f729c83250a1dc86ac27449e3d949a807e67af4badfab94cc6755661ec8",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/migrations/001_learning.down.sql",
      "sha256": "1d03e3e1749d504b604b1ca84f926398c3d94e92a36c8599222115ffca3445ab",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/migrations/001_learning.up.sql",
      "sha256": "c75fa6a6950e325e242ab19bec4b300bfa44385706f0723afe892b0b5bc5a7e9",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/migrations/002_operations.up.sql",
      "sha256": "28082ecad42a56ac408f61c92f00a51d65ccb422eef32764ae86e8209f11e7e5",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/migrations/003_account_learning.up.sql",
      "sha256": "dadd926aee7c5d4759d3b6e6b8728807478a597b94840df7a16073262ffc155f",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/pyproject.toml",
      "sha256": "6798c7e14b5f8e516868c30f5ff10094a2fde226a5a2966405846a3956d2ffcb",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/conftest.py",
      "sha256": "64b3541b0222be4fc53631b0c1e70ebbd71f31ba82622b5a9b7fbd5110dd41b0",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/m52_foundation_unit.py",
      "sha256": "68e5502f6be44af0b66b7635d254277e93bd6c25ba4a04ca4fb3d57faf97be67",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/test_m48_postgres.py",
      "sha256": "1163f09a465a54bbd1cc54c48c9d1f154c59d0c49d8cc8f0c7d94a21759efe23",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/test_m52_account.py",
      "sha256": "16288680916c9ad79b51d7146be02bbf6ce427c9b959a767a876a2b8d2a57a3d",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/test_m52_activation_grants.py",
      "sha256": "b0e963775cec0b11c787c6fecd76b7d10fc827158802ffb896dcb0e967cfbb0b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/test_m52_browser.py",
      "sha256": "fe2155c24983db2f2f7b00c2703ae9b859d5d76396604d83d5d332ee158d19a7",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "backend/tests/test_m52_gate_v2_unit.py",
      "sha256": "d49cf7bf5e7860d589db466c8a10803a724e7b1a0554e5da02da833e0a1a7751",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_ACTIVATION_GRANTS.sql",
      "sha256": "36fd7fe9d0b55f33cd33d17253afb33469b47a06ffd332bbafffbb72b8331dd3",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_ACTIVATION_READINESS.md",
      "sha256": "06ec253319eadef515960cd78ac926db9fa262ba1296198157bd447f5fa05de5",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_AUTH_SECURITY.md",
      "sha256": "b75775908d84b807e66c2424d2adb76900254218958890338584b1af7ec85e22",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_BETA_READINESS.md",
      "sha256": "952eb1317e0a65a8d09007e56a7c4fcd6ca49cf1a98f72fa128e307e26263427",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_DATABASE_MIGRATION.md",
      "sha256": "05a4a34e2c57eb137885349a428e718037e37d31ea2003ca4d60dae48f3f0b50",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_GATE_DB_PREFLIGHT.sql",
      "sha256": "bf1d4f95848d7c0e99cd3f81b75a83d6351a725687ecdc93e7b4ba93ace9b7ee",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_GATE_DB_V2_REVIEW.md",
      "sha256": "27216fff762beac0f0f9fe0c78b7c330de0ab39916906b850a1fccdcc3e29691",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_GUIDED_LOCAL_ACTIVATION.md",
      "sha256": "505a3b7891b70c0702f975d1965cc634f327c8eb38100681b7407d8d94526075",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_IMPLEMENTATION.md",
      "sha256": "145e170d02e34274757ce994e982d712c388b09b482ad2266e1bc594557f6a34",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_OWNER_SETUP.md",
      "sha256": "9c60ea71ef5415f30420b88fae6b6c218af0adb95a31ca8d3f08ef73f576d351",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_SYNC_CONTRACT.md",
      "sha256": "0c5c028cdc811eb91882c432f24ba975080118106944d200b8df042541c4b920",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/M52_TEST_RESULTS.md",
      "sha256": "76e70c6fb662385659750f47e71f59a4a2bfe54b8273d34a8b210720e48e5e25",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/CONTINUATION_EXECUTION_PLAN.json",
      "sha256": "9dba0f15acf4f0f97262b563e65d81bea80fdd256395a816ec9180448866522d",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/CONTINUATION_SOURCE_HASH_CANDIDATE.json",
      "sha256": "af094290a030392ba6104524dbe5cdfa8f785e69dd6427c0368da9052dcc231c",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/OFFLINE_UNIT.log",
      "sha256": "1eb439bf6edb4aca307f3342f29ee0a69c2f0f082c9a95c50ddc0f1d6feed2de",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/INSTALLED_DEPENDENCY_METADATA.json",
      "sha256": "6d0ddafb1cf0ac3ebc5dcea66d8fe37e128c1dfee8821de1e20b6aec10005f65",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/PRESERVATION_BASELINE.json",
      "sha256": "5837d1ba89195f995f40aaf172bbae87ad6a2d6be30c3eb752d9a5c0c3b1be22",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/V1_FILESYSTEM_BASELINE.json",
      "sha256": "2795a0189a2173ca4baa31cd64ec53f10153f95beb41033bf5bc181fa306ace5",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/V2_TEST_INVENTORY.json",
      "sha256": "1ed75e98af7dc9bc8ea51f013fb32719be24e454c985c6ae1ffa6ae6f2f9c25b",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/auth_diagnostics.py",
      "sha256": "2ba28b0711fff90c8c7849f97841d75f59005946341a35d036f33f890384d07d",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/disposable_grants.sql",
      "sha256": "fd4b594cffef57c2f2ab57db361bed1914e0905673691a5e8306db9b8244e3ec",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py",
      "sha256": "85ee8b88a56a8b1b733a64d255d596b254dab1e376bf10cc1b8d36b38d457aa9",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/fixture_guards.py",
      "sha256": "8cb34255b2cef1993f17ed9d093d13ee8f0addd972c99f11a48e154f9e85efa7",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/integration_tests.py",
      "sha256": "d705d33c5ce243589888a0d406666e86b566736610097ed0f8983d778d1655e1",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/offline_v2_unit.py",
      "sha256": "bdb71794545d608b7798aab01847ccffdc8b39a18c572eb1fc9641cd6bead541",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/preservation.py",
      "sha256": "e1d18fd4464f1169482af32482aa8cdcb6b02bb6359d6284b394b9ce804cb860",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/process_evidence.py",
      "sha256": "7edfa27e72d1782f0ddc44bafd22128515de4f3f73eefc3c347ae3ab9ed0dd61",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/target.py",
      "sha256": "c61a11acf6c94634f79e7b3a5c44e4eee0fffb5c5b612336b9264f3f473c1de0",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-v2/candidate/test_inventory_plugin.py",
      "sha256": "8a5bc8c10931f377d5bacb5089bdfa44dc27cad13fd20464af225d8c9ad62da0",
      "kind": "V2_candidate_or_safety_input"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/EXECUTION_PLAN.json",
      "sha256": "68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/SOURCE_HASH_CANDIDATE.json",
      "sha256": "065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/execution-20261207-v1/FAILURE_SHUTDOWN_RECEIPT.json",
      "sha256": "9d1c205e908543e1bc3b55849e6e018e1699fc873321325ec213c105a0209ae1",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/execution-20261207-v1/integration.xml",
      "sha256": "9238ee410cf3cd94a1ffeacd2e02364ac9579065898cc197931b1a2ae1e8e87c",
      "kind": "immutable_historical_reference_not_execution_authority"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/disposable_grants.sql",
      "sha256": "8e8b870313f8f8736420620486213c20335a6e8ef2d503a200e8c0bacb1f5982",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py",
      "sha256": "0650e2d62cd48c1e7796fdd6e24fd020f8e7a7c9f420606d955ae239e9c75766",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py",
      "sha256": "cbba85cb466038911108367030fcdecaaa0839779af3ed5859ab742b9a4e205e",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/readiness_unit.py",
      "sha256": "45b33ece006b3015917df743d469c882b5a03465f2c724085b4ad0fabe3a434c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/target.py",
      "sha256": "a5232b7ad9af7aa3c832b6a88b01c70ea8ae84852a561d405c9999cd20dfab97",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/assistant-policy.json",
      "sha256": "ba22ab5e11497addb672f8381dc3b79cf3e649ebd54799c03474cb1bae93b659",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/io-contract-v1.json",
      "sha256": "cc3fbf0933b14b811e4bcb7747ff7bff8f78afb2c713897a103256464e840975",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/io-templates/min-heap.py",
      "sha256": "b6ba4bd02d4556c076516b86fb453694abc78d6f7f1ca30197b4779549faffa6",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/io-templates/reverse-linked-list.py",
      "sha256": "eca356a5a1cb7f0476bbad1c2e769fdc3b4f2a069d4129993503f1e24fe1a1d5",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/io-templates/tree-inorder.py",
      "sha256": "9878cc8ab73d9f594a5447fc3e669a1999196053bcfb192452c72b2ce67fbc90",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/io-templates/tree-postorder.py",
      "sha256": "4d1ac5822a6ff7331c2f2e6567643deceb6d173f06bac1a2cc5c6f76d393e1dc",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/io-templates/tree-preorder.py",
      "sha256": "b00a86b882f2d9b3cbe01d4f9f8a3a0613d94e44434eda997c495c177c3923d9",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/cs/problems.json",
      "sha256": "d23763f43cb57d626e3a72a361514c27e59438c9d8210a57e798037449520cde",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/education.json",
      "sha256": "cb24adb3c5ddf2d30748b87eed7eed68f853ff40ee17bbdfa1cdba730955735b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/exercise-policy.json",
      "sha256": "112dff128b0ae534e134732beeb3c24283c1dc7be541d8d9e1a4c78e571b2df6",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/experiments.json",
      "sha256": "7c6851c3fbf74e96e1291d1895c64dd3fbaea901b8d583874394aba0a4d42aba",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/collision-contexts.json",
      "sha256": "2f83f747e09bc4a9ca0f9a0f79dff671b0798d19be9e34eec647df5f469802aa",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/experiment-contexts.json",
      "sha256": "51fdae4fa09f28258411be02a2f4e813d3cca2ee13730ca352759f19aa91251b",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/kepler-contexts.json",
      "sha256": "b8ada39070ac08b2289470c9cda4a3a571d274f33287c3112eb3ee709b0453cf",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/m43-subject-probes.json",
      "sha256": "7fec6645a16801646e61e0dee10a61d91b9cbb232b75345cf06f191ed7fc682c",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/m44-derivative-golden.json",
      "sha256": "122693c06134e86fb575fdd13772b2732e7b80ca8a07c3babd7ad51f4022edb7",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/m44-ios-learning-session.json",
      "sha256": "5653d86074f99fc3c463ddb044b3a652af908888336594b42d45d825fadca937",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/optics-contexts.json",
      "sha256": "72c97906cf992141774fdacda83fb0e6a148743ff3b690d91c520321167f7bb6",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/fixtures/spatial-contexts.json",
      "sha256": "b7a6ccaf641b71b198b5782a4139433ac54cdd2797a5684b0f29c2e3bd2c9c48",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/learning-context-policy.json",
      "sha256": "1a651d925304867fa997d153ada912492b20b9be49455042f8ca9c605eafc150",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/learning-domain.schema.json",
      "sha256": "75d41c90bf1127f8b08e8a2623cf61517836d46eee0fb6e0953e1af70421b968",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/learning-sync-contract.json",
      "sha256": "f0a0c2823c5b07871e1efdf1d2e75360bf7847eca46e9720b8a31ac48e55c61f",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/learning-sync-v2.json",
      "sha256": "8abfc00a17fade640e4c07becccacea7881e617befd2f6cae9f9ee5cd2691290",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/pro-curriculum.json",
      "sha256": "9e1926650548dab9bd06d688432a08d29e291d366100f197487633a7ff3cc5cf",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/pro-readings.json",
      "sha256": "14fd66f3c283c1eaa939195be5094ddbc3f62c93d2cef401517a76553f428fc1",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/scientific/double-slit-interference.json",
      "sha256": "8542687ba5c6addafd5a654984bd773a62557b0b21b4b000275fcfa4400712c3",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/scientific/kepler-orbital-mechanics.json",
      "sha256": "254f5d0fce9eadc5c4410bcac7921abb425b6c4968494168cfd74d8aec1603a7",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/scientific/lorentz-force-2d.json",
      "sha256": "1b339170c0d24f85924171f9a02732ebc19b8717cb052cdb5dc5d50a90f775b4",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/scientific/momentum-collisions.json",
      "sha256": "6d1e8fe137f3389e018c745cb3e359b0ff34207a05d35def16ac365c2e001d68",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/scientific/multi-zone-em.json",
      "sha256": "996b6f84c4d863341e67dc80441f7865c6af40da10d7fb92852a90cd11aaf6fa",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/scientific/uniform-electric-field.json",
      "sha256": "d22a472eda63af5815183e961bf38fa98c30d14c950e86429e4eb40772f22790",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/security/release-evaluation.json",
      "sha256": "0f384a9291c495821fb359cd61293cc2f58924b64c5b7bf74d65f57812994372",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/security/scope-evaluation.json",
      "sha256": "e92f8fa52531ccdb44199d2f1481ecec368149731a1b6224f4c44b18d9696306",
      "kind": "unchanged_prior_source"
    },
    {
      "path": "shared/simulation-controls.json",
      "sha256": "c87c305844597f4572db672144e0871399c4195b20aa7fd90d5849a431f0f80b",
      "kind": "unchanged_prior_source"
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
  "python_distributions": {
    "psycopg": "3.3.7",
    "psycopg-pool": "3.3.3",
    "SQLAlchemy": "2.1.8",
    "alembic": "1.20.1",
    "fastapi": "0.143.0",
    "httpx": "0.28.1",
    "cryptography": "50.0.2",
    "PyJWT": "2.15.1",
    "pydantic": "2.14.1",
    "pytest": "9.1.1"
  },
  "source_scope": "Conservative original backend/shared/migration source superset plus all V2 operator/tests/evidence/guard/plugin source and exact inventory/preservation inputs. Does not authorize old V1 operator.",
  "production_source_changes": false,
  "V1_or_R1_changes": false,
  "actual_ML_deserialization": false,
  "credentials": "No private credential file values included; no V2 credentials exist",
  "self_reference": "Execution plan pins this manifest; explicit owner approval pins plan bytes. Neither JSON includes its own hash."
}
```

## Complete V2 candidate source diff (not applied to originals)

```diff
--- docs/data-intelligence-integration/m52-b1/prepared/disposable_grants.sql
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/disposable_grants.sql
@@ -4,11 +4,11 @@
 BEGIN;
 DO $guard$
 BEGIN
- IF current_database()<>'vl_m52_b1' OR current_user<>'vl_m52b1_migrator' THEN
+ IF current_database()<>'vl_m52_b1_v2' OR current_user<>'vl_m52b1v2_migrator' THEN
   RAISE EXCEPTION 'dedicated_migration_target_required';
  END IF;
  -- Filesystem/socket/system-identifier attestation is additionally mandatory.
- IF inet_server_addr() IS NOT NULL OR current_setting('port')<>'55434'
+ IF inet_server_addr() IS NOT NULL OR current_setting('port')<>'55435'
     OR current_setting('listen_addresses')<>''
     OR current_setting('server_version_num')::integer/10000<>17 THEN
   RAISE EXCEPTION 'exact_private_cluster_required';
@@ -16,22 +16,22 @@
  IF (SELECT version_num FROM public.alembic_version) IS DISTINCT FROM '003' THEN
   RAISE EXCEPTION 'migration_003_required';
  END IF;
- IF (SELECT count(*) FROM pg_roles WHERE rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter'))<>3 THEN
+ IF (SELECT count(*) FROM pg_roles WHERE rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter'))<>3 THEN
   RAISE EXCEPTION 'all_three_roles_required';
  END IF;
- IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter') AND (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)) THEN
+ IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter') AND (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)) THEN
   RAISE EXCEPTION 'unprivileged_roles_required';
  END IF;
- IF EXISTS(SELECT FROM pg_roles WHERE rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter') AND NOT rolcanlogin) THEN
+ IF EXISTS(SELECT FROM pg_roles WHERE rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter') AND NOT rolcanlogin) THEN
   RAISE EXCEPTION 'login_roles_required';
  END IF;
  IF EXISTS(SELECT FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member
-    WHERE r.rolname IN ('vl_m52b1_migrator','vl_m52b1_app','vl_m52b1_inviter')) THEN
+    WHERE r.rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter')) THEN
   RAISE EXCEPTION 'role_memberships_forbidden';
  END IF;
  IF EXISTS(SELECT FROM pg_shdepend d JOIN pg_roles r ON r.oid=d.refobjid
     WHERE d.refclassid='pg_authid'::regclass AND d.deptype='o'
-    AND r.rolname IN ('vl_m52b1_app','vl_m52b1_inviter')) THEN
+    AND r.rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter')) THEN
   RAISE EXCEPTION 'runtime_object_ownership_forbidden';
  END IF;
  -- Only objects owned by the migrator may be touched. A DBA-created object
@@ -48,53 +48,53 @@
     LATERAL aclexplode(c.relacl) a
     WHERE n.nspname IN ('learning','ai_operations','public')
     AND (a.grantee=0 OR a.grantee IN
-       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter'))))
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter'))))
  OR EXISTS(SELECT FROM pg_attribute att JOIN pg_class c ON c.oid=att.attrelid
     JOIN pg_namespace n ON n.oid=c.relnamespace, LATERAL aclexplode(att.attacl) a
     WHERE n.nspname IN ('learning','ai_operations','public') AND (a.grantee=0 OR a.grantee IN
-       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter'))))
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter'))))
  OR EXISTS(SELECT FROM pg_namespace n,LATERAL aclexplode(n.nspacl) a
     WHERE n.nspname IN ('learning','ai_operations','public') AND a.grantee IN
-       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter')))
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter')))
  OR EXISTS(SELECT FROM pg_database d,LATERAL aclexplode(d.datacl) a
     WHERE d.datname=current_database() AND a.grantee IN
-       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1_app','vl_m52b1_inviter')))
+       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter')))
  OR EXISTS(SELECT FROM pg_default_acl) THEN
   RAISE EXCEPTION 'clean_acl_baseline_required';
  END IF;
 END $guard$;
-REVOKE ALL ON DATABASE vl_m52_b1 FROM PUBLIC;
-GRANT CONNECT ON DATABASE vl_m52_b1 TO vl_m52b1_app,vl_m52b1_inviter;
+REVOKE ALL ON DATABASE vl_m52_b1_v2 FROM PUBLIC;
+GRANT CONNECT ON DATABASE vl_m52_b1_v2 TO vl_m52b1v2_app,vl_m52b1v2_inviter;
 REVOKE ALL ON SCHEMA public FROM PUBLIC;
-GRANT USAGE ON SCHEMA public,learning TO vl_m52b1_app;
-GRANT USAGE ON SCHEMA learning TO vl_m52b1_inviter;
-GRANT SELECT ON public.alembic_version,learning.content_revisions TO vl_m52b1_app;
-GRANT SELECT,INSERT ON learning.identity_bindings TO vl_m52b1_app;
-GRANT SELECT,INSERT(tenant_id,id),UPDATE(status,generation) ON learning.users TO vl_m52b1_app;
-GRANT SELECT,UPDATE(accepted_at,user_id,subject_hash) ON learning.invitations TO vl_m52b1_app;
+GRANT USAGE ON SCHEMA public,learning TO vl_m52b1v2_app;
+GRANT USAGE ON SCHEMA learning TO vl_m52b1v2_inviter;
+GRANT SELECT ON public.alembic_version,learning.content_revisions TO vl_m52b1v2_app;
+GRANT SELECT,INSERT ON learning.identity_bindings TO vl_m52b1v2_app;
+GRANT SELECT,INSERT(tenant_id,id),UPDATE(status,generation) ON learning.users TO vl_m52b1v2_app;
+GRANT SELECT,UPDATE(accepted_at,user_id,subject_hash) ON learning.invitations TO vl_m52b1v2_app;
 -- PostgreSQL row locking (FOR SHARE) requires an UPDATE column privilege.
-GRANT SELECT,INSERT,DELETE,UPDATE(expires_at) ON learning.app_sessions TO vl_m52b1_app;
-GRANT SELECT,INSERT,DELETE ON learning.login_transactions TO vl_m52b1_app;
+GRANT SELECT,INSERT,DELETE,UPDATE(expires_at) ON learning.app_sessions TO vl_m52b1v2_app;
+GRANT SELECT,INSERT,DELETE ON learning.login_transactions TO vl_m52b1v2_app;
 GRANT SELECT,INSERT,DELETE ON learning.learning_sessions,learning.learning_progress,
- learning.lesson_progress,learning.rate_counters,learning.user_preferences TO vl_m52b1_app;
-GRANT UPDATE(state_version,state,ended_at) ON learning.learning_sessions TO vl_m52b1_app;
-GRANT UPDATE(progress_version,last_activity_at,derived_state) ON learning.learning_progress TO vl_m52b1_app;
+ learning.lesson_progress,learning.rate_counters,learning.user_preferences TO vl_m52b1v2_app;
+GRANT UPDATE(state_version,state,ended_at) ON learning.learning_sessions TO vl_m52b1v2_app;
+GRANT UPDATE(progress_version,last_activity_at,derived_state) ON learning.learning_progress TO vl_m52b1v2_app;
 GRANT UPDATE(stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,
- practice_correct,explored,completed,checkpoint,revision,last_activity_at) ON learning.lesson_progress TO vl_m52b1_app;
-GRANT UPDATE(count) ON learning.rate_counters TO vl_m52b1_app;
-GRANT UPDATE(language,updated_at) ON learning.user_preferences TO vl_m52b1_app;
-GRANT SELECT,INSERT,DELETE ON learning.learning_events,learning.assessment_attempts,learning.feedback TO vl_m52b1_app;
-GRANT SELECT,INSERT ON learning.deletion_receipts TO vl_m52b1_app;
+ practice_correct,explored,completed,checkpoint,revision,last_activity_at) ON learning.lesson_progress TO vl_m52b1v2_app;
+GRANT UPDATE(count) ON learning.rate_counters TO vl_m52b1v2_app;
+GRANT UPDATE(language,updated_at) ON learning.user_preferences TO vl_m52b1v2_app;
+GRANT SELECT,INSERT,DELETE ON learning.learning_events,learning.assessment_attempts,learning.feedback TO vl_m52b1v2_app;
+GRANT SELECT,INSERT ON learning.deletion_receipts TO vl_m52b1v2_app;
 -- Owner-only CLI; no public administrator endpoint or schema privileges.
-GRANT SELECT,INSERT(id,tenant_id,email_hash,expires_at,created_by),UPDATE(revoked_at) ON learning.invitations TO vl_m52b1_inviter;
-GRANT SELECT,DELETE ON learning.app_sessions TO vl_m52b1_inviter;
+GRANT SELECT,INSERT(id,tenant_id,email_hash,expires_at,created_by),UPDATE(revoked_at) ON learning.invitations TO vl_m52b1v2_inviter;
+GRANT SELECT,DELETE ON learning.app_sessions TO vl_m52b1v2_inviter;
 -- FOR UPDATE user-row lock used by revoke; owner RLS context remains enforced.
-GRANT SELECT,UPDATE(generation) ON learning.users TO vl_m52b1_inviter;
+GRANT SELECT,UPDATE(generation) ON learning.users TO vl_m52b1v2_inviter;
 -- Effective checks include PUBLIC, inheritance and ownership, not only ACL rows.
 DO $verify$
 DECLARE r text; tab record;
 BEGIN
- FOREACH r IN ARRAY ARRAY['vl_m52b1_app','vl_m52b1_inviter'] LOOP
+ FOREACH r IN ARRAY ARRAY['vl_m52b1v2_app','vl_m52b1v2_inviter'] LOOP
   IF has_database_privilege(r,current_database(),'CREATE')
      OR has_database_privilege(r,current_database(),'TEMP') THEN
    RAISE EXCEPTION 'runtime_database_creation_forbidden';
@@ -105,17 +105,17 @@
   FOR tab IN SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
     WHERE n.nspname='ai_operations' OR (n.nspname='learning' AND
       (c.relname IN ('schema_migrations','revoked_tokens','ai_usage_ledger') OR
-       (r='vl_m52b1_inviter' AND c.relname NOT IN ('users','invitations','app_sessions')))) LOOP
+       (r='vl_m52b1v2_inviter' AND c.relname NOT IN ('users','invitations','app_sessions')))) LOOP
    IF has_table_privilege(r,tab.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
       OR has_any_column_privilege(r,tab.oid,'SELECT,INSERT,UPDATE,REFERENCES') THEN
     RAISE EXCEPTION 'unexpected_runtime_table_privilege';
    END IF;
   END LOOP;
  END LOOP;
- IF has_table_privilege('vl_m52b1_app','learning.invitations','INSERT,DELETE,TRUNCATE')
-    OR has_any_column_privilege('vl_m52b1_app','learning.invitations','INSERT')
-    OR has_column_privilege('vl_m52b1_app','learning.invitations','revoked_at','UPDATE')
-    OR has_column_privilege('vl_m52b1_inviter','learning.invitations','accepted_at','UPDATE') THEN
+ IF has_table_privilege('vl_m52b1v2_app','learning.invitations','INSERT,DELETE,TRUNCATE')
+    OR has_any_column_privilege('vl_m52b1v2_app','learning.invitations','INSERT')
+    OR has_column_privilege('vl_m52b1v2_app','learning.invitations','revoked_at','UPDATE')
+    OR has_column_privilege('vl_m52b1v2_inviter','learning.invitations','accepted_at','UPDATE') THEN
   RAISE EXCEPTION 'invitation_capability_separation_failed';
  END IF;
  IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
--- docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/execute_plan.py
@@ -9,10 +9,27 @@
 
 STAGES=('preflight','directories','init','configure','start','validate','bootstrap','migrate','grants','tests','restart','evidence','stop','preserve','failure-stop')
 
+CURRENT_STAGE='unassigned'
+INPUTS_VALID=False
+
 def child(args,**kwargs):
     env={k:os.environ[k] for k in ('PATH','LANG','LC_ALL','TMPDIR') if k in os.environ}
     env.update(PYTHONDONTWRITEBYTECODE='1',PYTHON_DOTENV_DISABLED='1',PYTEST_DISABLE_PLUGIN_AUTOLOAD='1')
-    return subprocess.run([str(x) for x in args],env=env,check=True,capture_output=True,text=True,timeout=180,**kwargs)
+    from process_evidence import bounded_capture,persist_child,ChildFailed
+    env['PYTHONPATH']=str(HERE/'candidate')
+    result=bounded_capture(args,env=env,**kwargs)
+    # No raw child output is persisted. All captures are bounded at read time.
+    if ROOT.exists() and STATE.is_file():
+        state();private(ROOT/'evidence',True)
+        if CURRENT_STAGE=='tests':
+            xml=ROOT/'evidence/integration.xml'
+            result['junit_phase']='collection' if '--collect-only' in args else 'execution'
+            result['junit_present']=xml.is_file() and not xml.is_symlink()
+            if result['junit_present']:result['junit_sha256']=digest(xml)
+        persist_child(ROOT/'evidence'/('process-'+str(__import__('time').monotonic_ns())+'.json'),result,program=Path(str(args[0])).name,stage=CURRENT_STAGE)
+    elif result['returncode']!=0 or result['category']!='SUCCESS':raise ChildFailed(result['returncode'],result['category'])
+    return subprocess.CompletedProcess([str(x) for x in args],result['returncode'],result['stdout'].decode('utf-8','replace'),result['stderr'].decode('utf-8','replace'))
+
 
 
 def exclusive(p,text):
@@ -53,10 +70,12 @@
     import psycopg
     from psycopg.rows import dict_row
     s=filesystem_identity(True);private(PRIVATE/'bootstrap.pgpass')
+    if digest(PRIVATE/'bootstrap.pgpass')!=s['credential_hashes']['bootstrap']:raise ValueError('test_credential_changed')
     db=psycopg.connect(host=str(SOCKET),hostaddr='',port=PORT,dbname=database,user=ROLES['bootstrap'],passfile=str(PRIVATE/'bootstrap.pgpass'),connect_timeout=2,row_factory=dict_row,autocommit=True)
     try:
         row=db.execute("SELECT current_database() AS database,current_user AS role,inet_server_addr() AS tcp,current_setting('port') AS port,current_setting('listen_addresses') AS listeners,current_setting('data_directory') AS directory,current_setting('server_version_num') AS version,(SELECT system_identifier::text FROM pg_control_system()) AS system_id").fetchone()
         if row!=dict(database=database,role=ROLES['bootstrap'],tcp=None,port=str(PORT),listeners='',directory=str(DATA),version='170011',system_id=s['system_id']):raise ValueError('test_bootstrap_identity_refused')
+        db.execute("SET TIME ZONE 'UTC'")
         return db
     except Exception:db.close();raise
 
@@ -71,12 +90,15 @@
 
 
 def assert_approved_sources(plan):
-    candidate=HERE/'SOURCE_HASH_CANDIDATE.json'
+    candidate=HERE/'V2_SOURCE_MANIFEST.json'
     if digest(candidate)!=plan['source_manifest_sha256']:raise ValueError('test_source_manifest_changed')
     m=json.loads(candidate.read_text())
     for item in m['files']:
         p=REPO/item['path']
         if p.is_symlink() or digest(p)!=item['sha256']:raise ValueError('test_source_changed')
+    import importlib.metadata
+    for name,version in m['python_distributions'].items():
+        if importlib.metadata.version(name)!=version:raise ValueError('test_dependency_version_changed')
     for item in m['binaries']:
         if Path(item['resolved_path']).is_symlink() or digest(Path(item['resolved_path']))!=item['sha256']:raise ValueError('test_binary_changed')
 
@@ -84,13 +106,18 @@
 def main():
     parser=argparse.ArgumentParser(description=__doc__)
     parser.add_argument('stage',choices=STAGES);parser.add_argument('--approved-plan-sha256',required=True)
-    args=parser.parse_args();planfile=HERE/'EXECUTION_PLAN.json'
+    args=parser.parse_args();
+    global CURRENT_STAGE,INPUTS_VALID
+    CURRENT_STAGE=args.stage
+    planfile=HERE/'V2_EXECUTION_PLAN.json'
     if args.approved_plan_sha256!=digest(planfile):raise ValueError('test_plan_hash_not_approved')
     plan=json.loads(planfile.read_text())
     os.umask(0o077)
     if plan['plan_id']!=PLAN_ID:raise ValueError('test_plan_id_refused')
     if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
     assert_approved_sources(plan)
+    verify_preserved_references()
+    INPUTS_VALID=True
     if args.stage=='preflight':
         if ROOT.exists() or ROOT.is_symlink() or SOCKET.exists() or SOCKET.is_symlink():raise ValueError('test_namespace_not_fresh')
         for p in (ROOT.parent,SOCKET.parent):safe_parent(p)
@@ -110,21 +137,29 @@
         passwords={key:secrets.token_urlsafe(36) for key in ROLES}
         for key,role in ROLES.items():
             exclusive(PRIVATE/(key+'.pgpass'),''.join(f'{SOCKET}:{PORT}:{database}:{role}:{passwords[key]}\n' for database in (('postgres',DB) if key=='bootstrap' else (DB,))))
-        exclusive(PRIVATE/'init-password',passwords['bootstrap']+'\n');print('PRIVATE synthetic target prepared');return
+        exclusive(PRIVATE/'init-password',passwords['bootstrap']+'\n')
+        if any(p==WRONG_PASSWORD for p in passwords.values()):raise ValueError('test_wrong_password_collision')
+        s=state();s['wrong_password_distinct']=True;s['run_id']=__import__('uuid').uuid4().hex
+        s['credential_hashes']={key:digest(PRIVATE/(key+'.pgpass')) for key in ROLES};save(s)
+        print('PRIVATE synthetic V2 target prepared');return
     s=state()
     if s['approved_plan_sha256']!=args.approved_plan_sha256:raise ValueError('test_approval_identity_changed')
+    if s.get('failed_execution') and args.stage!='failure-stop':raise ValueError('test_failed_state_no_normal_continuation')
     if args.stage=='failure-stop':
         filesystem_identity(True)
         child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
         if (DATA/'postmaster.pid').exists():raise ValueError('test_shutdown_not_confirmed')
         s.update(stage='stop',pid=None,failed_execution=True);save(s)
+        exclusive(ROOT/'evidence'/'failure-shutdown.json',json.dumps(shutdown_proof(s['system_id'])))
         print('Verified dedicated cluster stopped after failure; all evidence retained');return
     previous={'init':'directories','configure':'init','start':'configure','validate':'start','bootstrap':'validate','migrate':'bootstrap','grants':'migrate','tests':'grants','restart':'tests','evidence':'restart','stop':'evidence','preserve':'stop'}
     if s['stage']!=previous[args.stage]:raise ValueError('test_stage_order_or_partial_state')
     if args.stage=='init':
         if DATA.exists() or DATA.is_symlink():raise ValueError('test_data_exists')
         child([BIN/'initdb','-D',DATA,'-U',ROLES['bootstrap'],'--auth-local=scram-sha-256','--auth-host=scram-sha-256','--pwfile='+str(PRIVATE/'init-password'),'--no-locale','-E','UTF8'])
-        info=DATA.stat();s.update(system_id=control_id(),data_inode=info.st_ino,data_device=info.st_dev)
+        info=DATA.stat();system_id=control_id()
+        if system_id==V1_SYSTEM_ID:raise ValueError('test_v2_identity_reuses_v1')
+        s.update(system_id=system_id,data_inode=info.st_ino,data_device=info.st_dev)
     elif args.stage=='configure':
         filesystem_identity()
         exclusive(DATA/'m52-b1.conf',f"listen_addresses = ''\nport = {PORT}\nunix_socket_directories = '{SOCKET}'\nunix_socket_permissions = 0700\npassword_encryption = 'scram-sha-256'\nmax_connections = 30\nshared_buffers = '32MB'\nlog_statement = 'none'\nlog_min_error_statement = 'panic'\nlog_parameter_max_length_on_error = 0\n")
@@ -170,33 +205,57 @@
         counts={old:source.count(old) for old in mapping}
         derived=source
         for old,new in mapping.items():derived=derived.replace(old,new)
-        if derived!=(HERE/'prepared/disposable_grants.sql').read_text():raise ValueError('test_grant_derivation_changed')
-        with profile_connection('migration') as db:db.execute(derived)
+        if derived!=(HERE/'candidate/disposable_grants.sql').read_text():raise ValueError('test_grant_derivation_changed')
+        with profile_connection('migration') as db:
+            db.commit();db.autocommit=True;db.execute(derived)
         exclusive(ROOT/'evidence'/'grant-derivation.json',json.dumps({'sourceSHA256':digest(REPO/'docs/M52_ACTIVATION_GRANTS.sql'),'derivedSHA256':hashlib.sha256(derived.encode()).hexdigest(),'replacementCounts':counts}))
     elif args.stage=='tests':
         filesystem_identity(True)
-        result=child([REPO/'backend/.venv/bin/python','-B','-m','pytest','-p','no:cacheprovider','--confcutdir='+str(HERE/'prepared'),str(HERE/'prepared/integration_tests.py'),'-q','--tb=short','--junitxml='+str(ROOT/'evidence'/'integration.xml')],cwd=REPO)
-        exclusive(ROOT/'evidence'/'integration.log',result.stdout+result.stderr)
+        common=[REPO/'backend/.venv/bin/python','-B','-m','pytest','-c','/dev/null','-p','no:cacheprovider','-p','test_inventory_plugin','--confcutdir='+str(HERE/'candidate'),str(HERE/'candidate/integration_tests.py'),'-q']
+        child([*common,'--collect-only'],cwd=REPO)
+        inventory=json.loads((HERE/'V2_TEST_INVENTORY.json').read_text())['mandatory_cases']
+        collected=json.loads((ROOT/'evidence/collection.json').read_text())
+        names=[x.split('::')[-1] for x in collected['nodeids']]
+        if sorted(names)!=sorted(inventory) or collected['deselected']!=0:raise ValueError('test_inventory_mismatch')
+        child([*common,'-x','--tb=short','--junitxml='+str(ROOT/'evidence/integration.xml')],cwd=REPO)
+        counts=json.loads((ROOT/'evidence/test-counts.json').read_text())
+        require_counts(counts,len(inventory))
+        verify_junit(ROOT/'evidence/integration.xml',len(inventory))
     elif args.stage=='restart':
         filesystem_identity(True)
+        assert_quiescent()
         with bootstrap_connection(DB) as db:before=snapshot(db)
+        exclusive(ROOT/'evidence'/'restart-before.json',json.dumps(before))
         child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
         filesystem_identity()
         child([BIN/'pg_ctl','-D',DATA,'-l',ROOT/'postgres.log','-w','start'])
         s['pid']=int((DATA/'postmaster.pid').read_text().splitlines()[0]);save(s)
-        with bootstrap_connection(DB) as db:after=snapshot(db)
+        assert_quiescent()
+        with bootstrap_connection(DB) as db:
+            if db.execute('SELECT version_num FROM public.alembic_version').fetchall()!=[{'version_num':'003'}]:raise ValueError('test_post_restart_head_mismatch')
+            after=snapshot(db)
+        exclusive(ROOT/'evidence'/'restart-after.json',json.dumps(after))
         exclusive(ROOT/'evidence'/'restart.json',json.dumps({'status':'PASS' if before==after else 'FAIL','before':before,'after':after}))
         if before!=after:raise ValueError('test_restart_persistence_mismatch')
     elif args.stage=='evidence':
         filesystem_identity(True)
         with bootstrap_connection(DB) as db:
-            data=snapshot(db);data['constraints']=db.execute("SELECT conname,contype,conrelid::regclass::text AS table_name,pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace='learning'::regnamespace ORDER BY conname").fetchall()
+            data=snapshot(db);data['constraints']=db.execute("SELECT conname,contype,conrelid::regclass::text AS table_name,pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace IN ('learning'::regnamespace,'ai_operations'::regnamespace) OR conrelid='public.alembic_version'::regclass ORDER BY conname").fetchall()
             data['policies']=db.execute("SELECT schemaname,tablename,policyname,qual,with_check FROM pg_policies WHERE schemaname='learning' ORDER BY tablename").fetchall()
-            data['indexes']=db.execute("SELECT indexname,indexdef FROM pg_indexes WHERE schemaname='learning' ORDER BY indexname").fetchall()
+            data['indexes']=db.execute("SELECT indexname,indexdef FROM pg_indexes WHERE schemaname IN ('learning','ai_operations') OR (schemaname='public' AND tablename='alembic_version') ORDER BY indexname").fetchall()
             data['hba']=db.execute("SELECT type,database,user_name,address,auth_method,error FROM pg_hba_file_rules ORDER BY rule_number").fetchall()
             if any(row['error'] or row['auth_method'] not in ('reject','scram-sha-256') for row in data['hba']):raise ValueError('test_hba_policy_mismatch')
             data['scram_roles']=db.execute("SELECT rolname,rolpassword LIKE 'SCRAM-SHA-256$%' AS is_scram FROM pg_authid WHERE rolname=ANY(%s) ORDER BY rolname",(list(ROLES.values()),)).fetchall()
             if len(data['scram_roles'])!=4 or not all(row['is_scram'] for row in data['scram_roles']):raise ValueError('test_scram_storage_mismatch')
+            data['owner_rls']=db.execute("SELECT c.relname,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='learning' AND c.relrowsecurity ORDER BY c.relname").fetchall()
+            if len(data['owner_rls'])!=12 or not all(row['relforcerowsecurity'] for row in data['owner_rls']):raise ValueError('test_force_rls_catalog_mismatch')
+            data['roles']=db.execute("SELECT rolname,rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,rolreplication,rolcanlogin,EXISTS(SELECT 1 FROM pg_auth_members m WHERE m.member=r.oid) AS memberships FROM pg_roles r WHERE rolname=ANY(%s) ORDER BY rolname",(list(ROLES.values()),)).fetchall()
+            for row in data['roles']:
+                if row['rolname']!=ROLES['bootstrap'] and (not row['rolcanlogin'] or any(row[k] for k in ('rolsuper','rolbypassrls','rolcreatedb','rolcreaterole','rolreplication','memberships'))):raise ValueError('test_unprivileged_roles_mismatch')
+            data['effective_table_privileges']=db.execute("SELECT r.rolname,n.nspname,c.relname,has_table_privilege(r.oid,c.oid,'SELECT') AS can_select,has_table_privilege(r.oid,c.oid,'INSERT') AS can_insert,has_table_privilege(r.oid,c.oid,'UPDATE') AS can_update_table,has_any_column_privilege(r.oid,c.oid,'UPDATE') AS can_update_some_column,has_table_privilege(r.oid,c.oid,'DELETE') AS can_delete,has_table_privilege(r.oid,c.oid,'TRUNCATE') AS can_truncate FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE r.rolname=ANY(%s) AND c.relkind='r' AND (n.nspname IN ('learning','ai_operations') OR (n.nspname='public' AND c.relname='alembic_version')) ORDER BY r.rolname,n.nspname,c.relname",([ROLES['runtime'],ROLES['inviter']],)).fetchall()
+            data['effective_column_privileges']=db.execute("SELECT r.rolname,n.nspname,c.relname,a.attname,has_column_privilege(r.oid,c.oid,a.attnum,'SELECT') AS can_select,has_column_privilege(r.oid,c.oid,a.attnum,'INSERT') AS can_insert,has_column_privilege(r.oid,c.oid,a.attnum,'UPDATE') AS can_update FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_attribute a ON a.attrelid=c.oid WHERE r.rolname=ANY(%s) AND c.relkind='r' AND a.attnum>0 AND NOT a.attisdropped AND (n.nspname IN ('learning','ai_operations') OR (n.nspname='public' AND c.relname='alembic_version')) ORDER BY r.rolname,n.nspname,c.relname,a.attnum",([ROLES['runtime'],ROLES['inviter']],)).fetchall()
+            data['schema_database_privileges']=db.execute("SELECT rolname,has_database_privilege(oid,current_database(),'CREATE') AS can_create_db_objects,has_database_privilege(oid,current_database(),'TEMP') AS can_temp,has_schema_privilege(oid,'learning','CREATE') AS can_create_learning,has_schema_privilege(oid,'public','CREATE') AS can_create_public FROM pg_roles WHERE rolname=ANY(%s) ORDER BY rolname",([ROLES['runtime'],ROLES['inviter']],)).fetchall()
+            if any(any(row[k] for k in ('can_create_db_objects','can_temp','can_create_learning','can_create_public')) for row in data['schema_database_privileges']):raise ValueError('test_runtime_creation_privileges')
         exclusive(ROOT/'evidence'/'database-summary.json',json.dumps(data))
         exclusive(ROOT/'evidence'/'execution-summary.json',json.dumps({'plan':PLAN_ID,'system_id':s['system_id'],'source_manifest':plan['source_manifest_sha256'],'config_hashes':s['config_hashes'],'privacy':'synthetic only; no passwords or raw row exports'}))
     elif args.stage=='stop':
@@ -204,28 +263,79 @@
         child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
         if (DATA/'postmaster.pid').exists():raise ValueError('test_shutdown_not_confirmed')
         s['pid']=None
+        exclusive(ROOT/'evidence'/'normal-shutdown.json',json.dumps(shutdown_proof(s['system_id'])))
     elif args.stage=='preserve':
         filesystem_identity()
         # No deletion, unlink, DROP, recursive rm or signal to arbitrary PID.
         baseline=json.loads((HERE/'PRESERVATION_BASELINE.json').read_text())
         if any(digest(REPO/path)!=sha for path,sha in baseline['files'].items()):raise ValueError('test_owner_source_changed')
+        verify_preserved_references()
+        if child(['/usr/bin/git','rev-parse','HEAD'],cwd=REPO).stdout.strip()!=baseline['head'] or child(['/usr/bin/git','branch','--show-current'],cwd=REPO).stdout.strip()!=baseline['branch']:raise ValueError('test_git_identity_changed')
         exclusive(ROOT/'evidence'/'preservation.json',json.dumps({'status':'PASS','checked_files':len(baseline['files']),'cleanup':'dedicated cluster stopped; all directories retained private; deletion not approved'}))
     s['stage']=args.stage;save(s);print('STAGE '+args.stage+' COMPLETE; synthetic evidence only')
 
 
+def verify_preserved_references():
+    from preservation import verify_metadata,verify_files
+    baseline=json.loads((HERE/'PRESERVATION_BASELINE.json').read_text())
+    verify_files(REPO,baseline['files'])
+    verify_metadata(json.loads((HERE/'V1_FILESYSTEM_BASELINE.json').read_text()))
+    for item in baseline['academic_index']:
+        path=Path(item['path'])
+        if not str(path).startswith(str(REPO)+'/') and digest(path)!=item['sha256']:raise ValueError('academic_asset_changed')
+
+
+def shutdown_proof(expected_id):
+    text=child([BIN/'pg_controldata','-D',DATA]).stdout
+    if control_id()!=expected_id or not re.search(r'Database cluster state:\s*shut down\s*$',text,re.M):raise ValueError('test_shutdown_control_mismatch')
+    if (DATA/'postmaster.pid').exists() or (SOCKET/('.s.PGSQL.'+str(PORT))).exists() or (SOCKET/('.s.PGSQL.'+str(PORT)+'.lock')).exists():raise ValueError('test_shutdown_files_remain')
+    probe=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{PORT}','-sTCP:LISTEN'],capture_output=True,text=True)
+    if probe.returncode!=1 or probe.stdout.strip():raise ValueError('test_shutdown_listener_unverifiable')
+    return dict(status='PASS',system_id=expected_id,control_state='shut down',pid_absent=True,socket_and_lock_absent=True,tcp_listener_absent=True,directories_retained=True)
+
+
+def assert_quiescent():
+    # No client process should be using this private fresh target while comparing.
+    with bootstrap_connection(DB) as db:
+        if db.execute("SELECT 1 FROM pg_stat_activity WHERE datname=%s AND pid<>pg_backend_pid() AND backend_type='client backend'",(DB,)).fetchone():raise ValueError('test_unrelated_active_connection')
+
+
 def snapshot(db):
-    tables=db.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='learning' AND table_type='BASE TABLE' ORDER BY table_name").fetchall()
-    # Multiset row digests (including all columns) verify persistence; no private row output.
+    from psycopg import sql
+    # All21 operational tables plus framework metadata, not only learning tables.
+    tables=db.execute("SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND (n.nspname IN ('learning','ai_operations') OR (n.nspname='public' AND c.relname='alembic_version')) ORDER BY n.nspname,c.relname").fetchall()
     result={}
-    from psycopg import sql
     for item in tables:
-        name=item['table_name'];rows=db.execute(sql.SQL('SELECT md5(row_to_json(t)::text) AS h FROM learning.{} t ORDER BY h').format(sql.Identifier(name))).fetchall()
-        result[name]={'rows':len(rows),'sha256':hashlib.sha256(json.dumps([r['h'] for r in rows]).encode()).hexdigest()}
+        rows=db.execute(sql.SQL('SELECT row_to_json(t)::text AS value FROM {}.{} t').format(sql.Identifier(item['nspname']),sql.Identifier(item['relname']))).fetchall()
+        # Hash in memory only; never persist/print raw rows (including credential hashes).
+        hashes=sorted(hashlib.sha256(row['value'].encode()).hexdigest() for row in rows)
+        result[item['nspname']+'.'+item['relname']]={'rows':len(hashes),'sha256':hashlib.sha256(json.dumps(hashes,separators=(',',':')).encode()).hexdigest()}
     return result
+
+
+def require_counts(counts,expected):
+    for key,value in dict(collected=expected,passed=expected,failed=0,errors=0,skipped=0,deselected=0,not_executed=0,child_pytest_exit=0).items():
+        if type(counts.get(key)) is not int or counts[key]!=value:raise ValueError('test_exact_mandatory_counts_required')
+
+
+def verify_junit(path,expected):
+    import xml.etree.ElementTree as ET
+    if not path.is_file() or path.is_symlink() or path.stat().st_size>8*1024*1024:raise ValueError('test_junit_missing_or_unsafe')
+    data=path.read_bytes()
+    if b'<!DOCTYPE' in data or b'<!ENTITY' in data:raise ValueError('test_junit_unsafe_xml')
+    tree=ET.fromstring(data);cases=list(tree.iter('testcase'))
+    if len(cases)!=expected or any(c.find(x) is not None for c in cases for x in ('failure','error','skipped')):raise ValueError('test_junit_not_all_pass')
+
 
 if __name__=='__main__':
     try:main()
     except Exception as exc:
+        try:
+            if INPUTS_VALID and ROOT.exists() and STATE.exists():
+                failed=state();failed['failed_execution']=True;failed['failed_stage']=CURRENT_STAGE;save(failed)
+                private(ROOT/'evidence',True)
+                exclusive(ROOT/'evidence'/('stage-failure-'+str(__import__('time').monotonic_ns())+'.json'),json.dumps(dict(stage=CURRENT_STAGE,category=type(exc).__name__,sqlstate=getattr(exc,'sqlstate',None),child_returncode=getattr(exc,'returncode',None),child_category=getattr(exc,'category',None))))
+        except Exception:pass  # No write into an unverified or unsafe namespace.
         # Stage/safe SQLSTATE only, never arbitrary exception strings/parameters.
         print('Failure category: '+type(exc).__name__+' SQLSTATE: '+str(getattr(exc,'sqlstate',None)),file=sys.stderr)
         print('STOP: stage failed; preserved exact namespace, no automatic retry/cleanup. No credential details emitted.',file=sys.stderr)
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/fixture_guards.py
@@ -0,0 +1,41 @@
+"""Test-only bounded SQL probes; no connection or migration at import."""
+import re
+
+
+def require_head(db,expected):
+    rows=db.execute('SELECT version_num FROM public.alembic_version').fetchall()
+    if rows!=([{'version_num':expected}] if expected is not None else []):raise AssertionError('unexpected_exact_head')
+
+
+def move_head(db,expected,new):
+    if expected not in (None,'002','003','004') or new not in (None,'002','003','004') or expected==new:raise AssertionError('unsupported_head_probe')
+    try:
+        require_head(db,expected)
+        if expected is None:
+            cursor=db.execute('INSERT INTO public.alembic_version(version_num) VALUES(%s)',(new,))
+        elif new is None:
+            cursor=db.execute('DELETE FROM public.alembic_version WHERE version_num=%s',(expected,))
+        else:
+            cursor=db.execute('UPDATE public.alembic_version SET version_num=%s WHERE version_num=%s',(new,expected))
+        if cursor.rowcount!=1:raise AssertionError('head_probe_rowcount_mismatch')
+        require_head(db,new);db.commit()
+    except Exception:
+        db.rollback();raise
+
+
+def registry_rows(db):
+    return db.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions ORDER BY activity_id,content_revision,assessment_revision').fetchall()
+
+
+def sentinel_values(run_id):
+    if not isinstance(run_id,str) or not re.fullmatch('[0-9a-f]{32}',run_id):raise ValueError('invalid_v2_run_id')
+    return ('v2-probe-'+run_id,'1','1','v2-probe-lesson-'+run_id,'v2-test-release-'+run_id)
+
+
+def remove_owned_sentinel(db,values):
+    try:
+        cursor=db.execute('DELETE FROM learning.content_revisions WHERE activity_id=%s AND content_revision=%s AND assessment_revision=%s AND lesson_id=%s AND release_id=%s',values)
+        if cursor.rowcount!=1:raise AssertionError('registry_probe_rowcount_mismatch')
+        db.commit()
+    except Exception:
+        db.rollback();raise
--- docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/integration_tests.py
@@ -11,7 +11,7 @@
 
 HERE=Path(__file__).resolve().parent
 sys.path.insert(0,str(HERE));sys.path.insert(0,str(HERE.parents[3]/'backend'))
-from target import REPO,ROOT,DB,PORT,ROLES,SOCKET,PRIVATE,connargs,connection_guard,state
+from target import REPO,ROOT,DB,PORT,ROLES,SOCKET,PRIVATE,WRONG_PASSWORD,connargs,connection_guard,state
 # All driver operations below are inside fixtures/test functions, never import.
 
 
@@ -77,7 +77,7 @@
 def test_registry_lesson_unique_rejected(owner):
     import psycopg
     with pytest.raises(psycopg.errors.UniqueViolation):
-        with rollback(owner):owner.execute("INSERT INTO learning.content_revisions VALUES('duplicate-lesson','1','1','pro:lesson:reverse-linked-list','m52-2026-11-23')")
+        with rollback(owner):owner.execute("INSERT INTO learning.content_revisions VALUES(%s,'1','1','pro:lesson:reverse-linked-list','m52-2026-11-23')",('v2-dupe-'+state()['run_id'],))
 
 
 def test_actual_roles_and_scram(owner):
@@ -93,9 +93,12 @@
 
 def test_wrong_password_rejected():
     import psycopg
-    args=connargs('runtime');args.pop('passfile');args['password']='synthetic-deliberately-incorrect'
+    args=connargs('runtime');args.pop('passfile');args['password']=WRONG_PASSWORD
+    assert state()['wrong_password_distinct'] is True
+    with open_db('runtime'):pass
     with pytest.raises(psycopg.OperationalError) as exc:psycopg.connect(**args)
-    assert exc.value.sqlstate=='28P01'
+    from auth_diagnostics import is_password_rejection
+    assert is_password_rejection(exc.value,role=ROLES['runtime'],socket_path=str(SOCKET / ('.s.PGSQL.'+str(PORT))),target_attested=True)
 
 
 def test_runtime_denied_ddl_and_invitations():
@@ -108,10 +111,11 @@
 
 def test_inviter_denied_unrelated_tables():
     import psycopg
+    sentinel=str(uuid4())
     with open_db('inviter') as db:
-        for sql in ('SELECT * FROM learning.learning_events','CREATE TABLE public.m52_forbidden(id int)','UPDATE learning.invitations SET accepted_at=now()'):
+        for sql,args in [('SELECT * FROM learning.learning_events',()),('CREATE TABLE public.m52_forbidden(id int)',()),('UPDATE learning.invitations SET accepted_at=now() WHERE id=%s',(sentinel,))]:
             with pytest.raises(psycopg.errors.InsufficientPrivilege):
-                with db.transaction():db.execute(sql)
+                with db.transaction():db.execute(sql,args)
 
 
 def test_twelve_force_rls_tables(owner):
@@ -171,7 +175,7 @@
     from app.learning_sync.api import router,LearningBodyBoundary
     from app.learning_sync.runtime import LearningRuntime
     tenant=str(uuid4());key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
-    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()));jwk.update(kid='b1-synthetic',alg='RS256',use='sig')
+    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()));jwk.update(kid='v2-synthetic',alg='RS256',use='sig')
     s={'tenant':tenant,'sub':str(uuid4()),'email':str(uuid4())+'@example.invalid','claims':{}}
     def transport(req):
         if str(req.url)==DISCOVERY:return httpx.Response(200,json=dict(issuer=ISSUER,authorization_endpoint=AUTHORIZATION,token_endpoint=TOKEN,jwks_uri=JWKS))
@@ -179,15 +183,15 @@
         if str(req.url)==TOKEN:
             form=parse_qs(req.content.decode())
             if challenge(form['code_verifier'][0])!=s['challenge']:return httpx.Response(400,json={})
-            now=int(time.time());claims=dict(iss=ISSUER,aud='b1-synthetic',sub=s['sub'],iat=now,exp=now+3600,nonce=s['nonce'],email=s['email'],email_verified=True);claims.update(s['claims'])
-            return httpx.Response(200,json={'id_token':jwt.encode(claims,key,algorithm='RS256',headers={'kid':'b1-synthetic'})})
+            now=int(time.time());claims=dict(iss=ISSUER,aud='v2-synthetic',sub=s['sub'],iat=now,exp=now+3600,nonce=s['nonce'],email=s['email'],email_verified=True);claims.update(s['claims'])
+            return httpx.Response(200,json={'id_token':jwt.encode(claims,key,algorithm='RS256',headers={'kid':'v2-synthetic'})})
         raise AssertionError('unexpected mock IdP URL')
-    provider=GoogleOIDC('b1-synthetic','synthetic-only','http://testserver/api/auth/google/callback',httpx.MockTransport(transport))
+    provider=GoogleOIDC('v2-synthetic','v2-synthetic-only','http://testserver/api/auth/google/callback',httpx.MockTransport(transport))
     db=PostgresDatabase('',size=4,connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
     identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin='http://testserver',backend_origin='http://testserver',encryption_key=Fernet.generate_key())
     runtime=LearningRuntime(identity,AccountLearningService(db));app=FastAPI();app.include_router(router,prefix='/api');app.include_router(auth_router,prefix='/api');app.add_middleware(LearningBodyBoundary);app.state.learning_runtime=runtime
     def invite():
-        with open_db('inviter') as c:c.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+interval '1 day','b1-synthetic')",(uuid4(),tenant,email_hash(s['email'])))
+        with open_db('inviter') as c:c.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+interval '1 day','v2-synthetic')",(uuid4(),tenant,email_hash(s['email'])))
     invite()
     with TestClient(app) as client:
         def begin():
@@ -271,7 +275,7 @@
     s=account;s['claims']={'email_verified':False};assert s['login']().headers['location'].endswith('denied');s['claims']={}
     assert s['login']().status_code==303;c=s['client']
     from starlette.responses import Response
-    response=Response();s['identity'].cookie_set(response,'vl_session','synthetic-only',60)
+    response=Response();s['identity'].cookie_set(response,'vl_session','v2-synthetic-only',60)
     cookie=response.headers['set-cookie'];assert 'HttpOnly' in cookie and 'SameSite=lax' in cookie and 'Path=/' in cookie and 'Domain=' not in cookie
     assert c.post('/api/auth/logout').status_code==403
     assert c.post('/api/auth/logout',headers={**s['headers'](),'Origin':'https://invalid.example'}).status_code==403
@@ -291,23 +295,39 @@
     from app.learning_sync.runtime import LearningRuntime
     from app.learning_sync.postgres import PostgresDatabase
     from app.learning_sync.account_repository import AccountLearningService
+    from app.learning_sync.account_contracts import CATALOG
+    from app.learning_sync.schema_contract import REGISTRY_COLUMNS,expected_registry_rows
     from app.learning_sync.service import SyncError
+    from fixture_guards import require_head,move_head,registry_rows,sentinel_values,remove_owned_sentinel
+    require_head(owner,'003')
+    baseline=registry_rows(owner)
+    assert len(baseline)==4 and {tuple(row[k] for k in REGISTRY_COLUMNS) for row in baseline}==expected_registry_rows(CATALOG)
+    assert owner.execute('SELECT pg_try_advisory_lock(520035) AS locked').fetchone()['locked']
+    values=sentinel_values(state()['run_id']);created=False;current='003'
+    assert not owner.execute('SELECT 1 FROM learning.content_revisions WHERE activity_id=%s OR lesson_id=%s',(values[0],values[3])).fetchone()
+    owner.commit()
     db=PostgresDatabase('',connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
     runtime=LearningRuntime(SimpleNamespace(authenticate_request=None),AccountLearningService(db))
     try:
         for head in ('002','004'):
-            owner.execute('UPDATE public.alembic_version SET version_num=%s',(head,));owner.commit()
+            move_head(owner,current,head);current=head
             with pytest.raises(SyncError) as e:runtime.readiness()
             assert e.value.code=='migration_required'
-        owner.execute('DELETE FROM public.alembic_version');owner.commit()
+        move_head(owner,current,None);current=None
         with pytest.raises(SyncError):runtime.readiness()
-        owner.execute("INSERT INTO public.alembic_version(version_num) VALUES('003')");owner.commit()
-        owner.execute("INSERT INTO learning.content_revisions VALUES('b1-extra','1','1','b1-extra-lesson','b1-synthetic')");owner.commit()
+        move_head(owner,current,'003');current='003'
+        cursor=owner.execute('INSERT INTO learning.content_revisions(activity_id,content_revision,assessment_revision,lesson_id,release_id) VALUES(%s,%s,%s,%s,%s)',values)
+        assert cursor.rowcount==1;owner.commit();created=True
         with pytest.raises(SyncError) as e:runtime.readiness()
         assert e.value.code=='content_registry_unavailable'
     finally:
-        owner.execute('DELETE FROM public.alembic_version');owner.execute("INSERT INTO public.alembic_version(version_num) VALUES('003')")
-        owner.execute("DELETE FROM learning.content_revisions WHERE activity_id='b1-extra'");owner.commit();db.close()
+        # Never erase an unexpected head or another test's sentinel to repair state.
+        if current!='003':move_head(owner,current,'003')
+        require_head(owner,'003')
+        if created:remove_owned_sentinel(owner,values)
+        assert registry_rows(owner)==baseline
+        assert owner.execute('SELECT pg_advisory_unlock(520035) AS unlocked').fetchone()['unlocked']
+        owner.commit();db.close()
 
 
 def test_concurrent_delete_and_ingest_no_resurrection(account):
@@ -335,7 +355,7 @@
         for u in (user,other):
             owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,u))
             owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,u))
-        owner.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by,accepted_at,user_id,subject_hash) VALUES(%s,%s,%s,now()+interval '1 day','b1-synthetic',now(),%s,%s)",(invite,tenant,'b'*64,user,'c'*64))
+        owner.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by,accepted_at,user_id,subject_hash) VALUES(%s,%s,%s,now()+interval '1 day','v2-synthetic',now(),%s,%s)",(invite,tenant,'b'*64,user,'c'*64))
         with pytest.raises(psycopg.errors.ForeignKeyViolation):
             with owner.transaction():owner.execute("INSERT INTO learning.app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,expires_at) VALUES(%s,%s,%s,%s,0,now()+interval '1 hour')",('d'*64,tenant,other,invite))
 
@@ -361,3 +381,23 @@
     assert response.status_code==200
     s.update(sub=first[0],email=first[1]);assert s['login']().status_code==303
     export=c.get('/api/v1/learning/export').json();assert len(export['data']['learning_sessions'])==1 and export['generation']==0
+
+
+def test_production_housekeeping_removes_only_expired_v2_records(account):
+    from app.learning_sync.oidc import sha
+    s=account;c=s['client'];assert s['login']().status_code==303
+    expired,live,expired_session,live_session=[sha(str(uuid4())) for _ in range(4)]
+    with open_db('migration') as db:
+        for key,is_expired in [(expired,True),(live,False)]:
+            db.execute("INSERT INTO learning.login_transactions(state_hash,browser_hash,nonce_hash,verifier_encrypted,return_path,created_at,expires_at) VALUES(%s,%s,%s,'v2-synthetic-unused','/',now()-interval '2 days',CASE WHEN %s THEN now()-interval '1 day' ELSE now()+interval '1 day' END)",(key,sha(str(uuid4())),sha(str(uuid4())),is_expired))
+        owner=db.execute('SELECT tenant_id,user_id,invitation_id,generation FROM learning.app_sessions WHERE tenant_id=%s',(s['tenant'],)).fetchone()
+        for key,is_expired in [(expired_session,True),(live_session,False)]:
+            db.execute("INSERT INTO learning.app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,created_at,expires_at) VALUES(%s,%s,%s,%s,%s,now()-interval '2 days',CASE WHEN %s THEN now()-interval '1 day' ELSE now()+interval '1 day' END)",(key,owner['tenant_id'],owner['user_id'],owner['invitation_id'],owner['generation'],is_expired))
+    state_value=s['begin']()  # Actual unmodified BFF.start cleanup SQL.
+    with open_db('migration') as db:
+        assert db.execute('SELECT state_hash FROM learning.login_transactions WHERE state_hash=%s',(expired,)).fetchone() is None
+        assert db.execute('SELECT state_hash FROM learning.login_transactions WHERE state_hash=%s',(live,)).fetchone() is not None
+    assert c.get('/api/auth/google/callback',params={'state':state_value,'code':'synthetic'},follow_redirects=False).status_code==303
+    with open_db('migration') as db:
+        assert db.execute('SELECT token_hash FROM learning.app_sessions WHERE token_hash=%s',(expired_session,)).fetchone() is None
+        assert db.execute('SELECT token_hash FROM learning.app_sessions WHERE token_hash=%s',(live_session,)).fetchone() is not None
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/offline_v2_unit.py
@@ -0,0 +1,181 @@
+"""V2 offline only. Blocks network/process launches before candidate imports."""
+import ast,copy,importlib.util,json,os,sys,tempfile,threading,unittest
+from pathlib import Path
+from types import SimpleNamespace
+from unittest.mock import patch
+
+def prohibit(event,args):
+    if event in ('socket.connect','socket.bind','socket.getaddrinfo','subprocess.Popen','os.system','os.posix_spawn','os.exec'):raise RuntimeError('v2_offline_external_execution_forbidden')
+sys.addaudithook(prohibit)
+import execute_plan as operator
+import target,fixture_guards as guards,process_evidence as evidence,test_inventory_plugin as plugin
+HERE=Path(__file__).resolve().parent
+
+class FakeDB:
+    def __init__(self,head='003',rowcount=1):self.head=head;self.rowcount=rowcount;self.calls=[];self.commits=0;self.rollbacks=0
+    def execute(self,sql,args=()):
+        self.calls.append((sql,args));self.rows=[]
+        if sql.startswith('SELECT version_num'):self.rows=[] if self.head is None else [{'version_num':self.head}]
+        elif sql.startswith('UPDATE public.alembic_version'):self.head=args[0]
+        elif sql.startswith('DELETE FROM public.alembic_version'):self.head=None
+        elif sql.startswith('INSERT INTO public.alembic_version'):self.head=args[0]
+        return self
+    def fetchall(self):return self.rows
+    def commit(self):self.commits+=1
+    def rollback(self):self.rollbacks+=1
+
+class Fixtures(unittest.TestCase):
+    def test_original27_functions_retained(self):
+        old=ast.parse((target.REPO/'docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py').read_text());new=ast.parse((HERE/'integration_tests.py').read_text())
+        names=lambda t:{n.name for n in t.body if isinstance(n,ast.FunctionDef) and n.name.startswith('test_')}
+        self.assertTrue(names(old)<names(new));self.assertEqual(len(names(old)),24);self.assertEqual(names(new)-names(old),{'test_production_housekeeping_removes_only_expired_v2_records'})
+    def test_guarded_head_expected_before_mutation(self):
+        db=FakeDB('004')
+        with self.assertRaises(AssertionError):guards.move_head(db,'003','002')
+        self.assertFalse(any(s.startswith(('UPDATE','DELETE','INSERT')) for s,_ in db.calls))
+    def test_head_delete_has_predicate(self):
+        db=FakeDB();guards.move_head(db,'003',None)
+        self.assertIn(('DELETE FROM public.alembic_version WHERE version_num=%s',('003',)),db.calls)
+        self.assertEqual(db.commits,1)
+    def test_missing_stale_future_and_restored_head(self):
+        db=FakeDB()
+        for old,new in [('003','002'),('002','004'),('004',None),(None,'003')]:guards.move_head(db,old,new)
+        self.assertEqual(db.head,'003');self.assertEqual(db.commits,4)
+    def test_affected_rowcount_required(self):
+        db=FakeDB(rowcount=0)
+        with self.assertRaises(AssertionError):guards.move_head(db,'003',None)
+        self.assertEqual(db.commits,0)
+    def test_unique_registry_sentinel(self):
+        a=guards.sentinel_values('a'*32);b=guards.sentinel_values('b'*32)
+        self.assertNotEqual(a[0],b[0]);self.assertNotEqual(a[3],b[3])
+        with self.assertRaises(ValueError):guards.sentinel_values('old-unscoped')
+    def test_sentinel_delete_all_five_identifiers(self):
+        db=FakeDB();values=guards.sentinel_values('a'*32);guards.remove_owned_sentinel(db,values)
+        self.assertEqual(db.calls[0][1],values);self.assertEqual(db.calls[0][0].count('%s'),5)
+    def test_denied_invitation_update_scoped(self):
+        s=(HERE/'integration_tests.py').read_text();self.assertIn('UPDATE learning.invitations SET accepted_at=now() WHERE id=%s',s)
+        self.assertNotIn('DELETE FROM public.alembic_version\'',s)
+    def test_no_bff_housekeeping_proxy(self):
+        s=(HERE/'integration_tests.py').read_text()
+        self.assertNotIn('patch.object',s);self.assertNotIn('monkeypatch',s);self.assertNotIn('transaction_proxy',s)
+        self.assertIn('BFFIdentity(db,provider',s);self.assertIn('httpx.MockTransport',s)
+    def test_new_housekeeping_asserts_expired_and_live(self):
+        s=(HERE/'integration_tests.py').read_text().split('def test_production_housekeeping_',1)[1]
+        self.assertGreaterEqual(s.count('is None'),2);self.assertGreaterEqual(s.count('is not None'),2)
+    def test_new_target_isolated(self):
+        self.assertEqual(target.PORT,55435);self.assertEqual(target.DB,'vl_m52_b1_v2');self.assertNotEqual(str(target.ROOT),'/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1')
+        self.assertEqual(len(set(target.ROLES.values())),4);self.assertIn('v2',str(target.PRIVATE))
+    def test_credentials_different_and_identity_new_guard(self):
+        s=(HERE/'execute_plan.py').read_text();self.assertIn('any(p==WRONG_PASSWORD for p in passwords.values())',s);self.assertIn('system_id==V1_SYSTEM_ID',s)
+        self.assertIn('credential_hashes',(HERE/'target.py').read_text())
+    def test_ast_syntax_and_import_only(self):
+        for p in HERE.glob('*.py'):ast.parse(p.read_text(),filename=str(p))
+        with patch('psycopg.connect',side_effect=AssertionError('offline connection forbidden')):
+            spec=importlib.util.spec_from_file_location('v2_import_check',HERE/'integration_tests.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
+            self.assertTrue(callable(m.test_wrong_password_rejected))
+
+    def test_v2_wrong_password_success_still_fails(self):
+        import pytest,psycopg
+        from contextlib import contextmanager
+        tree=ast.parse((HERE/'integration_tests.py').read_text());fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
+        attested=[]
+        @contextmanager
+        def control(profile):attested.append(profile);yield object()
+        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=control,state=lambda:dict(wrong_password_distinct=True),WRONG_PASSWORD=target.WRONG_PASSWORD,ROLES=target.ROLES,SOCKET=target.SOCKET,PORT=target.PORT)
+        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<v2-isolated-test>','exec'),ns)
+        with patch.object(psycopg,'connect',return_value=object()):
+            with self.assertRaises(pytest.fail.Exception):ns[fn.name]()
+        self.assertEqual(attested,['runtime'])
+    def test_v2_none_diagnostic_uses_exact_v2_target(self):
+        import pytest,psycopg
+        from contextlib import contextmanager
+        tree=ast.parse((HERE/'integration_tests.py').read_text());fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
+        @contextmanager
+        def control(_):yield object()
+        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=control,state=lambda:dict(wrong_password_distinct=True),WRONG_PASSWORD=target.WRONG_PASSWORD,ROLES=target.ROLES,SOCKET=target.SOCKET,PORT=target.PORT)
+        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<v2-isolated-test>','exec'),ns)
+        message='connection failed: connection to server on socket "'+str(target.SOCKET/('.s.PGSQL.'+str(target.PORT)))+'" failed: FATAL:  password authentication failed for user "'+target.ROLES['runtime']+'"'
+        with patch.object(psycopg,'connect',side_effect=psycopg.OperationalError(message)) as connect:ns[fn.name]()
+        self.assertEqual(connect.call_args.kwargs['password'],target.WRONG_PASSWORD)
+
+class FakeProcess:
+    def __init__(self,args,**kw):
+        self.stdout_w=None;self.returncode=None
+        a,b=os.pipe();c,d=os.pipe();self.stdout=os.fdopen(a,'rb',buffering=0);self.stderr=os.fdopen(c,'rb',buffering=0)
+        def write():
+            for _ in range(20):os.write(b,b'x'*1000);os.write(d,b'y'*1000)
+            os.close(b);os.close(d);self.returncode=0
+        self.thread=threading.Thread(target=write);self.thread.start()
+    def poll(self):return self.returncode
+    def wait(self,timeout=None):self.thread.join(timeout);return self.returncode
+    def terminate(self):raise AssertionError('unexpected timeout')
+    def kill(self):raise AssertionError('unexpected kill')
+
+class Evidence(unittest.TestCase):
+    def test_capture_drains_both_pipes_with_bounded_memory(self):
+        result=evidence.bounded_capture(['synthetic-no-process'],env={},limit=128,popen=FakeProcess,timeout=3)
+        self.assertEqual(result['returncode'],0);self.assertEqual(len(result['stdout']),128);self.assertEqual(len(result['stderr']),128)
+        self.assertEqual(result['stdout_bytes'],20000);self.assertTrue(result['stderr_truncated'])
+    def test_failure_receipt_before_propagation(self):
+        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
+            p=Path(tmp)/'result.json';result=dict(returncode=1,category='CHILD_NONZERO',stdout=b'password=synthetic-private\n27 passed, 1 failed in 1.0s',stderr=b'Authorization: Bearer synthetic-private')
+            with self.assertRaises(evidence.ChildFailed) as e:evidence.persist_child(p,result,program='python',stage='tests')
+            self.assertEqual(e.exception.returncode,1);saved=json.loads(p.read_text());self.assertEqual(saved['returncode'],1);self.assertNotIn('synthetic-private',p.read_text());self.assertEqual(p.stat().st_mode&0o777,0o600)
+    def test_never_overwrite_earlier_evidence(self):
+        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
+            p=Path(tmp)/'x';p.write_text('original')
+            with self.assertRaises(FileExistsError):evidence.persist_child(p,dict(returncode=0,category='SUCCESS',stdout=b'',stderr=b''),program='fake',stage='tests')
+            self.assertEqual(p.read_text(),'original')
+    def test_signal_and_timeout_not_success(self):
+        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
+            for i,(code,kind) in enumerate([(-9,'CHILD_NONZERO'),(0,'TIMEOUT')]):
+                with self.assertRaises(evidence.ChildFailed) as e:evidence.persist_child(Path(tmp)/str(i),dict(returncode=code,category=kind,stdout=b'',stderr=b''),program='fake',stage='tests')
+                self.assertEqual(e.exception.returncode,code)
+    def test_timeout_terminates_only_supplied_child(self):
+        import itertools
+        made=[]
+        class TimeoutChild:
+            def __init__(self,args,**kw):
+                a,self.b=os.pipe();c,self.d=os.pipe();self.stdout=os.fdopen(a,'rb',buffering=0);self.stderr=os.fdopen(c,'rb',buffering=0);self.returncode=None;self.signals=[];made.append(self)
+            def poll(self):return self.returncode
+            def terminate(self):self.signals.append('terminate');self.returncode=-15;os.close(self.b);os.close(self.d)
+            def kill(self):self.signals.append('kill');self.returncode=-9
+            def wait(self,timeout=None):return self.returncode
+        clock=itertools.count()
+        result=evidence.bounded_capture(['fake'],env={},timeout=0,popen=TimeoutChild,clock=lambda:next(clock))
+        self.assertEqual(result['category'],'TIMEOUT');self.assertEqual(result['returncode'],-15);self.assertEqual(made[0].signals,['terminate'])
+    def test_grant_byte_derivation_only_target_changes(self):
+        original=(target.REPO/'docs/M52_ACTIVATION_GRANTS.sql').read_text()
+        for old,new in {'vibelearning_beta':target.DB,'vl_migrator':target.ROLES['migration'],'vl_beta_app':target.ROLES['runtime'],'vl_beta_inviter':target.ROLES['inviter'],'55432':str(target.PORT)}.items():original=original.replace(old,new)
+        self.assertEqual(original,(HERE/'disposable_grants.sql').read_text())
+    def test_raw_numeric_and_secret_rows_omitted(self):
+        self.assertEqual(evidence.safe_output('12345\nDSN=synthetic\npassword=synthetic')['text'],'')
+    def test_exact28_and_zero_errors_skips_deselections(self):
+        good=dict(collected=28,passed=28,failed=0,errors=0,skipped=0,deselected=0,not_executed=0,child_pytest_exit=0);operator.require_counts(good,28)
+        for key in good:
+            with self.assertRaises(ValueError):operator.require_counts({**good,key:999},28)
+    def test_junit_required_and_real_failure_not_ignored(self):
+        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
+            p=Path(tmp)/'j.xml'
+            with self.assertRaises(ValueError):operator.verify_junit(p,1)
+            p.write_text('<testsuites><testcase name="test_fake"><failure/></testcase></testsuites>')
+            with self.assertRaises(ValueError):operator.verify_junit(p,1)
+            p.write_text('<testsuites><testcase name="test_fake"/></testsuites>');operator.verify_junit(p,1)
+    def test_plugin_reports_actual_error_priority(self):
+        plugin._reports={};plugin._deselected=0
+        plugin.pytest_runtest_logreport(SimpleNamespace(nodeid='x',when='call',failed=False,skipped=False))
+        plugin.pytest_runtest_logreport(SimpleNamespace(nodeid='x',when='teardown',failed=True,skipped=False))
+        plugin.pytest_deselected(['x'])
+        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
+            root=Path(tmp);(root/'evidence').mkdir()
+            session=SimpleNamespace(testscollected=2,config=SimpleNamespace(option=SimpleNamespace(collectonly=False)),items=[SimpleNamespace(nodeid='x'),SimpleNamespace(nodeid='y')])
+            with patch.object(plugin,'ROOT',root):plugin.pytest_sessionfinish(session,1)
+            receipt=json.loads((root/'evidence/test-counts.json').read_text());self.assertEqual(receipt['errors'],1);self.assertEqual(receipt['passed'],0);self.assertEqual(receipt['deselected'],1);self.assertEqual(receipt['not_executed'],1)
+    def test_snapshot_scope_all22_tables_and_quiescence(self):
+        s=(HERE/'execute_plan.py').read_text();self.assertIn("n.nspname IN ('learning','ai_operations')",s);self.assertIn("c.relname='alembic_version'",s);self.assertIn("backend_type='client backend'",s);self.assertIn('restart-before.json',s)
+    def test_no_operator_level_deletion_or_v1_continuation(self):
+        s=(HERE/'execute_plan.py').read_text();tree=ast.parse(s)
+        calls={n.func.attr for n in ast.walk(tree) if isinstance(n,ast.Call) and isinstance(n.func,ast.Attribute)}
+        self.assertFalse(calls&{'unlink','rmtree','killpg'});self.assertNotIn('DROP DATABASE',s);self.assertNotIn('DROP ROLE',s);self.assertFalse(any(isinstance(n,(ast.Import,ast.ImportFrom)) and 'continuation' in ast.unparse(n).lower() for n in ast.walk(tree)))
+
+if __name__=='__main__':unittest.main()
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/preservation.py
@@ -0,0 +1,22 @@
+"""Read-only source/reference hashes and V1 filesystem metadata. No DB API."""
+import hashlib,stat
+from pathlib import Path
+
+def sha256(path):
+    out=hashlib.sha256()
+    with Path(path).open('rb') as f:
+        for part in iter(lambda:f.read(1024*1024),b''):out.update(part)
+    return out.hexdigest()
+
+def verify_metadata(entries):
+    for name,expected in entries.items():
+        s=Path(name).lstat()
+        if stat.S_ISLNK(s.st_mode):raise ValueError('v1_preservation_symlink')
+        observed=dict(inode=s.st_ino,device=s.st_dev,uid=s.st_uid,mode=stat.S_IMODE(s.st_mode),size=s.st_size,mtime_ns=s.st_mtime_ns)
+        if observed!=expected:raise ValueError('v1_preservation_metadata_changed')
+
+
+def verify_files(root,entries):
+    for name,expected in entries.items():
+        p=Path(name) if Path(name).is_absolute() else Path(root)/name
+        if p.is_symlink() or sha256(p)!=expected:raise ValueError('preservation_hash_changed')
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/process_evidence.py
@@ -0,0 +1,55 @@
+"""Bounded child capture and safe receipts. Inert at import; no auth/lifecycle API."""
+import hashlib,json,os,re,selectors,subprocess,time
+from pathlib import Path
+
+class ChildFailed(RuntimeError):
+    def __init__(self,returncode,category):self.returncode=returncode;self.category=category;super().__init__('v2_child_failed')
+
+def safe_output(raw):
+    if isinstance(raw,bytes):raw=raw.decode('utf-8','replace')
+    kept=[];omitted=0
+    for line in raw.splitlines():
+        s=line.strip()
+        if re.fullmatch(r'collected [0-9]+ items?',s) or re.fullmatch(r'[0-9]+ tests? collected in [0-9.]+s',s):kept.append(s)
+        elif re.fullmatch(r'(?:[0-9]+ (?:passed|failed|errors?|skipped|deselected)(?:, )?)+(?: in [0-9.]+s)?',s):kept.append(s)
+        elif re.fullmatch(r'[.FEs]+(?:[ \t]+\[[ \t]*[0-9]{1,3}%\])?',s):kept.append(s)
+        else:omitted+=1
+    return dict(text='\n'.join(kept)[:32768],omitted_lines=omitted)
+
+def bounded_capture(args,*,env,cwd=None,timeout=180,limit=32768,popen=subprocess.Popen,clock=time.monotonic):
+    """Drain both pipes; retain only limit bytes/stream. Signal only owned child.
+
+    No process runs until this function is explicitly called after plan approval.
+    PostgreSQL daemon stop is separately identity-guarded by the operator.
+    """
+    p=popen([str(a) for a in args],env=env,cwd=cwd,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
+    captures={'stdout':bytearray(),'stderr':bytearray()};sizes={'stdout':0,'stderr':0};deadline=clock()+timeout;timed_out=False
+    with selectors.DefaultSelector() as select:
+        for key,pipe in [('stdout',p.stdout),('stderr',p.stderr)]:select.register(pipe,selectors.EVENT_READ,key)
+        while select.get_map():
+            if clock()>deadline and p.poll() is None:
+                timed_out=True;p.terminate()
+                try:p.wait(timeout=2)
+                except subprocess.TimeoutExpired:p.kill();p.wait(timeout=2)
+                deadline=clock()+2
+            events=select.select(.1)
+            for event,_ in events:
+                part=os.read(event.fileobj.fileno(),65536);key=event.data
+                if not part:select.unregister(event.fileobj);event.fileobj.close();continue
+                sizes[key]+=len(part);remaining=limit-len(captures[key]);captures[key].extend(part[:max(0,remaining)])
+            if p.poll() is not None and not events and clock()>deadline:
+                # No hanging on pipe holders; receipt records timeout/truncation.
+                timed_out=True;break
+    code=p.wait(timeout=2)
+    return dict(returncode=code,category='TIMEOUT' if timed_out else 'SUCCESS' if code==0 else 'CHILD_NONZERO',stdout=bytes(captures['stdout']),stderr=bytes(captures['stderr']),stdout_bytes=sizes['stdout'],stderr_bytes=sizes['stderr'],stdout_truncated=sizes['stdout']>limit,stderr_truncated=sizes['stderr']>limit)
+
+def persist_child(path,result,*,program,stage):
+    if type(result['returncode']) is not int:raise ValueError('v2_numeric_child_code_required')
+    receipt={k:v for k,v in result.items() if k not in ('stdout','stderr')}
+    receipt.update(program=program,stage=stage,stdout=safe_output(result['stdout']),stderr=safe_output(result['stderr']))
+    fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
+    with os.fdopen(fd,'w') as f:json.dump(receipt,f,indent=2);f.write('\n');f.flush();os.fsync(f.fileno())
+    # Callers may inspect raw bounded outputs only for fixed metadata parsing,
+    # never publish them or arbitrary exceptions. Failed codes always propagate.
+    if result['returncode']!=0 or result['category']!='SUCCESS':raise ChildFailed(result['returncode'],result['category'])
+    return receipt
--- docs/data-intelligence-integration/m52-b1/prepared/target.py
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/target.py
@@ -3,17 +3,17 @@
 from pathlib import Path
 
 REPO=Path('/Users/mingyi/Projects/vibelearning-ai')
-HERE=REPO/'docs/data-intelligence-integration/m52-b1'
-ROOT=Path('/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1')
+HERE=REPO/'docs/data-intelligence-integration/m52-b1-v2'
+ROOT=Path('/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1')
 DATA=ROOT/'data'
-SOCKET=Path('/Users/mingyi/.local/run/vl-m52b1-20261207-v1')
+SOCKET=Path('/Users/mingyi/.local/run/vl-m52b1-v2-20261208-v1')
 PRIVATE=ROOT/'private'
 STATE=ROOT/'state.json'
-DB='vl_m52_b1'
-PORT=55434
+DB='vl_m52_b1_v2'
+PORT=55435
 BIN=Path('/opt/homebrew/Cellar/postgresql@17/17.11/bin')
-ROLES={'bootstrap':'vl_m52b1_bootstrap','migration':'vl_m52b1_migrator','runtime':'vl_m52b1_app','inviter':'vl_m52b1_inviter'}
-PLAN_ID='m52-b1-disposable-20261207-v1'
+ROLES={'bootstrap':'vl_m52b1v2_bootstrap','migration':'vl_m52b1v2_migrator','runtime':'vl_m52b1v2_app','inviter':'vl_m52b1v2_inviter'}
+PLAN_ID='m52-b1-v2-cleanroom-20261208-v1'
 
 
 def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
@@ -41,10 +41,11 @@
     if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
     if profile not in ROLES:raise ValueError('test_profile_refused')
     s=state()
-    if not s.get('system_id'):raise ValueError('test_system_identity_missing')
+    if not s.get('system_id') or s['system_id']==V1_SYSTEM_ID:raise ValueError('test_system_identity_missing')
     private(DATA,True);private(SOCKET,True);private(PRIVATE,True)
     private(PRIVATE/(profile+'.pgpass'))
-    return dict(host=str(SOCKET),hostaddr='',port=PORT,dbname=DB,user=ROLES[profile],passfile=str(PRIVATE/(profile+'.pgpass')),connect_timeout=2,application_name='m52-b1-'+profile)
+    if digest(PRIVATE/(profile+'.pgpass'))!=s['credential_hashes'][profile]:raise ValueError('test_credential_changed')
+    return dict(host=str(SOCKET),hostaddr='',port=PORT,dbname=DB,user=ROLES[profile],passfile=str(PRIVATE/(profile+'.pgpass')),connect_timeout=2,application_name='m52-b1-v2-'+profile)
 
 
 def connection_guard(db,profile):
@@ -65,3 +66,6 @@
     for n in (*reversed(p.parents),p):
         info=n.lstat()
         if n.is_symlink() or info.st_uid not in (0,os.getuid()) or stat.S_IMODE(info.st_mode)&0o022:raise ValueError('test_unsafe_parent')
+
+WRONG_PASSWORD='synthetic-deliberately-incorrect-v2'
+V1_SYSTEM_ID='7716719885741437435'
--- /dev/null
+++ docs/data-intelligence-integration/m52-b1-v2/candidate/test_inventory_plugin.py
@@ -0,0 +1,26 @@
+"""Explicit local pytest plugin: actual inventory/count receipts, no connection."""
+import json,os
+from target import ROOT
+_reports={};_deselected=0
+
+def pytest_deselected(items):
+    global _deselected
+    _deselected+=len(items)
+
+def pytest_runtest_logreport(report):
+    key=report.nodeid
+    if report.failed:status='ERROR' if report.when!='call' else 'FAIL'
+    elif report.skipped:status='SKIPPED'
+    elif report.when=='call':status='PASS'
+    else:return
+    priority={'PASS':0,'SKIPPED':1,'FAIL':2,'ERROR':3}
+    if key not in _reports or priority[status]>priority[_reports[key]]:_reports[key]=status
+
+def pytest_sessionfinish(session,exitstatus):
+    collect=session.config.option.collectonly
+    receipt=dict(collected=session.testscollected,deselected=_deselected,child_pytest_exit=int(exitstatus),nodeids=[item.nodeid for item in session.items])
+    if not collect:
+        receipt.update(passed=sum(v=='PASS' for v in _reports.values()),failed=sum(v=='FAIL' for v in _reports.values()),errors=sum(v=='ERROR' for v in _reports.values()),skipped=sum(v=='SKIPPED' for v in _reports.values()),not_executed=session.testscollected-len(_reports),cases=_reports)
+    path=ROOT/'evidence'/('collection.json' if collect else 'test-counts.json')
+    fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
+    with os.fdopen(fd,'w') as f:json.dump(receipt,f,indent=2);f.write('\n')
```

## Actual R1_REGRESSION.log

```text
test_accept_28p01_with_attested_context (__main__.Diagnostics.test_accept_28p01_with_attested_context) ... ok
test_accept_actual_shaped_none_sqlstate (__main__.Diagnostics.test_accept_actual_shaped_none_sqlstate) ... ok
test_actual_candidate_test_accepts_observed_rejection_without_connecting (__main__.Diagnostics.test_actual_candidate_test_accepts_observed_rejection_without_connecting) ... ok
test_actual_candidate_test_rejects_wrong_password_success (__main__.Diagnostics.test_actual_candidate_test_rejects_wrong_password_success) ... ok
test_bounds (__main__.Diagnostics.test_bounds) ... ok
test_missing_socket (__main__.Diagnostics.test_missing_socket) ... ok
test_no_error_is_not_rejection (__main__.Diagnostics.test_no_error_is_not_rejection) ... ok
test_require_actual_operational_error_type (__main__.Diagnostics.test_require_actual_operational_error_type) ... ok
test_require_independent_attestation (__main__.Diagnostics.test_require_independent_attestation) ... ok
test_substring_spoof_or_multiple_target_lines (__main__.Diagnostics.test_substring_spoof_or_multiple_target_lines) ... ok
test_timeout (__main__.Diagnostics.test_timeout) ... ok
test_unexpected_sqlstate (__main__.Diagnostics.test_unexpected_sqlstate) ... ok
test_unreachable (__main__.Diagnostics.test_unreachable) ... ok
test_unrelated_operational_error (__main__.Diagnostics.test_unrelated_operational_error) ... ok
test_wrong_role (__main__.Diagnostics.test_wrong_role) ... ok
test_wrong_role_even_with_28p01 (__main__.Diagnostics.test_wrong_role_even_with_28p01) ... ok
test_wrong_socket (__main__.Diagnostics.test_wrong_socket) ... ok
test_wrong_socket_even_with_28p01 (__main__.Diagnostics.test_wrong_socket_even_with_28p01) ... ok
test_blocked_fixture_review_cannot_start (__main__.Protocol.test_blocked_fixture_review_cannot_start) ... ok
test_exact27_required (__main__.Protocol.test_exact27_required) ... ok
test_failed_attempt_cannot_resume_as_pass (__main__.Protocol.test_failed_attempt_cannot_resume_as_pass) ... ok
test_identity_no_unrelated_targets (__main__.Protocol.test_identity_no_unrelated_targets) ... ok
test_missing_junit_does_not_lose_child_code (__main__.Protocol.test_missing_junit_does_not_lose_child_code) ... ok
test_no_execution_approval (__main__.Protocol.test_no_execution_approval) ... ok
test_nonzero_code_persisted_before_raise_and_junit_kept (__main__.Protocol.test_nonzero_code_persisted_before_raise_and_junit_kept) ... ok
test_numeric_row_is_not_logged (__main__.Protocol.test_numeric_row_is_not_logged) ... ok
test_output_redaction_and_bounds (__main__.Protocol.test_output_redaction_and_bounds) ... ok
test_reject_out_of_order_stage (__main__.Protocol.test_reject_out_of_order_stage) ... ok
test_signal_code_not_suppressed (__main__.Protocol.test_signal_code_not_suppressed) ... ok

----------------------------------------------------------------------
Ran 29 tests in 0.008s

OK
```

## Actual V2_OFFLINE_UNIT.log

```text
test_capture_drains_both_pipes_with_bounded_memory (__main__.Evidence.test_capture_drains_both_pipes_with_bounded_memory) ... ok
test_exact28_and_zero_errors_skips_deselections (__main__.Evidence.test_exact28_and_zero_errors_skips_deselections) ... ok
test_failure_receipt_before_propagation (__main__.Evidence.test_failure_receipt_before_propagation) ... ok
test_grant_byte_derivation_only_target_changes (__main__.Evidence.test_grant_byte_derivation_only_target_changes) ... ok
test_junit_required_and_real_failure_not_ignored (__main__.Evidence.test_junit_required_and_real_failure_not_ignored) ... ok
test_never_overwrite_earlier_evidence (__main__.Evidence.test_never_overwrite_earlier_evidence) ... ok
test_no_operator_level_deletion_or_v1_continuation (__main__.Evidence.test_no_operator_level_deletion_or_v1_continuation) ... ok
test_plugin_reports_actual_error_priority (__main__.Evidence.test_plugin_reports_actual_error_priority) ... ok
test_raw_numeric_and_secret_rows_omitted (__main__.Evidence.test_raw_numeric_and_secret_rows_omitted) ... ok
test_signal_and_timeout_not_success (__main__.Evidence.test_signal_and_timeout_not_success) ... ok
test_snapshot_scope_all22_tables_and_quiescence (__main__.Evidence.test_snapshot_scope_all22_tables_and_quiescence) ... ok
test_timeout_terminates_only_supplied_child (__main__.Evidence.test_timeout_terminates_only_supplied_child) ... ok
test_affected_rowcount_required (__main__.Fixtures.test_affected_rowcount_required) ... ok
test_ast_syntax_and_import_only (__main__.Fixtures.test_ast_syntax_and_import_only) ... ok
test_credentials_different_and_identity_new_guard (__main__.Fixtures.test_credentials_different_and_identity_new_guard) ... ok
test_denied_invitation_update_scoped (__main__.Fixtures.test_denied_invitation_update_scoped) ... ok
test_guarded_head_expected_before_mutation (__main__.Fixtures.test_guarded_head_expected_before_mutation) ... ok
test_head_delete_has_predicate (__main__.Fixtures.test_head_delete_has_predicate) ... ok
test_missing_stale_future_and_restored_head (__main__.Fixtures.test_missing_stale_future_and_restored_head) ... ok
test_new_housekeeping_asserts_expired_and_live (__main__.Fixtures.test_new_housekeeping_asserts_expired_and_live) ... ok
test_new_target_isolated (__main__.Fixtures.test_new_target_isolated) ... ok
test_no_bff_housekeeping_proxy (__main__.Fixtures.test_no_bff_housekeeping_proxy) ... ok
test_original27_functions_retained (__main__.Fixtures.test_original27_functions_retained) ... ok
test_sentinel_delete_all_five_identifiers (__main__.Fixtures.test_sentinel_delete_all_five_identifiers) ... ok
test_unique_registry_sentinel (__main__.Fixtures.test_unique_registry_sentinel) ... ok
test_v2_none_diagnostic_uses_exact_v2_target (__main__.Fixtures.test_v2_none_diagnostic_uses_exact_v2_target) ... ok
test_v2_wrong_password_success_still_fails (__main__.Fixtures.test_v2_wrong_password_success_still_fails) ... ok

----------------------------------------------------------------------
Ran 27 tests in 0.074s

OK
```

## Actual V2_COLLECTION.log

```text
::test_migration_registry
::test_exact_registry_and_constraints
::test_duplicate_registry_primary_key_rejected
::test_invalid_revision_fk_and_check_rejected
::test_registry_lesson_unique_rejected
::test_actual_roles_and_scram
::test_wrong_password_rejected
::test_runtime_denied_ddl_and_invitations
::test_inviter_denied_unrelated_tables
::test_twelve_force_rls_tables
::test_database_cross_user_tenant_and_no_context
::test_pool_local_context_reset
::test_four_activity_evidence_export[ml-attention-cp0]
::test_four_activity_evidence_export[math-derivatives-cp1]
::test_four_activity_evidence_export[uniform-electric-field-cp2]
::test_four_activity_evidence_export[reverse-linked-list-cp3]
::test_invalid_batch_rolls_back_all_facts
::test_duplicate_digest_conflict_and_revision_conflict
::test_concurrent_events_one_revision_winner
::test_delete_replay_generation_and_identity_retention
::test_bff_csrf_cookie_logout_denial_and_expiry
::test_production_target_guard_still_rejects_disposable
::test_missing_and_future_head_and_extra_registry_rejected
::test_concurrent_delete_and_ingest_no_resurrection
::test_owner_qualified_session_invitation_fk
::test_bff_rotation_uninvited_and_revocation
::test_two_account_users_owner_export_and_no_cross_delete
::test_production_housekeeping_removes_only_expired_v2_records

28 tests collected in 0.02s
```
