# M5.2-B.1-R1 source-only continuation review

**NEEDS CHANGES — NOT execution-ready.** Original real B.1 remains PARTIAL. Applied candidate correction and29 offline tests are distinct from unapproved fixture/operator changes and unexecuted database operations. No cluster startup, connection, SQL or lifecycle occurred.


---

<!-- ROOT_CAUSE_ANALYSIS.md -->

# R1 root cause and authorized source-only correction

Date:2026-12-07. Original B.1 verdict remains **PARTIAL**: actual27 collected/26PASS/1FAIL/0errors/0skipped/0deselected. Stages1–9 passed; stage10 failed;11–14 did not execute. Authorized failure-stop succeeded. No original result, manifest, receipt or JUnit is rewritten here.

The actual failure was prepared/integration_tests.py:test_wrong_password_rejected line98. The server rejected the deliberately incorrect password on the exact55434 Unix socket/runtime role. The actual psycopg.OperationalError carried sqlstate=None; the fixture unconditionally required28P01. This was a diagnostic assertion mismatch in this observed connection-establishment path, not successful unauthorized authentication. Original server-rejection and JUnit evidence are in execution-20261207-v1; no missing historical stdout is reconstructed.

## Applied only in a separately versioned candidate

candidate/integration_tests.py is a copy of the original with only this test changed: add a correct-credential open_db('runtime') check (existing independent connection guard), retain pytest.raises(psycopg.OperationalError), and delegate diagnostic classification to candidate/auth_diagnostics.py. Original prepared/integration_tests.py is unchanged. candidate/target.py is a byte-identical reference copy, **not** an activated continuation guard.

The pure classifier requires an actual OperationalError and target_attested is True. It admits authoritative28P01 only in that independently attested context, rejecting any explicit contradictory socket/role. When SQLSTATE is None it requires a full anchored match of the observed password-rejection message for exactly the expected socket/role; missing socket, unrelated message, timeout/unreachable/wrong role/path/multiple lines/unexpected SQLSTATE rejects. No input clamping, exception suppression, HBA/auth/role/RLS or production guard change.

Successful connection with the deliberately wrong password still fails pytest.raises. An offline test executes that actual candidate function through its AST with fake connection functions to verify it fails; no integration fixture or real connection is imported/executed for that check. This is stronger than treating any OperationalError as an expected password failure.

## Scope distinctions

- Applied candidate: diagnostic helper, one test correction and its positive-control check; standalone offline tests.
- Applied offline protocol candidate: pure state-transition/identity-data predicates and bounded safe child-result persistence, with no process/database/lifecycle APIs. This is not an executable continuation operator.
- Unapplied proposals requiring separate approval: data-preserving isolation of BFF cleanup, bounded catalog mutation probes, new attempt journal/live guard adapter and actual start/restart/stop integration.
- Database/roles/credentials/data: no writes or lifecycle; existing stopped cluster only revalidated by metadata and offline pg_controldata.

---

<!-- OFFLINE_REGRESSION_RESULTS.md -->

# Actual offline regression evidence

Command, from /Users/mingyi/Projects/vibelearning-ai:

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-r1/candidate/offline_unit.py -v
```

Final actual result: **29 PASS,0FAIL,0ERROR,0SKIPPED,0DESELECTED; exit0**. Unittest standalone execution installs an audit hook rejecting socket/DNS/process execution before imports. It does not load Pytest conftest or collect integration fixtures. psycopg exception objects are constructed locally; connect is mocked when the single AST-extracted candidate test is exercised. Other tests run pure functions or use automatically cleaned temporary synthetic evidence files, never a database directory.

Coverage:28P01/observed None rejection; mandatory target attestation/type; absent/wrong socket/role; unreachable/timeout; unexpected SQLSTATE; unrelated exception; message spoof/size bound; successful wrong-password connection rejected; actual candidate function accepts the observed failure with mocked connector. Additional protocol tests reject absent approval/fixture blockers/out-of-order/failed-attempt resumption/identity mismatch; require exact27/zero errors/skips/deselections; preserve nonzero/signal numeric return code before raising; bound/redact output; preserve actual local fake JUnit bytes and hash while excluding raw failure payloads; missing JUnit cannot lose the child code.

These29 are **offline unit tests**, not another run of the27 real PostgreSQL cases. Initial27-unit development checkpoint was superseded by29; do not sum reruns. The original real-database result is still26/27. No database, network, model, cloud, provider, migration or service execution occurred in R1 preparation.

Offline metadata revalidation: original plan/manifest hashes and159 source/6 binary pins match; original failed/stopped receipt, expected system ID7716719885741437435, data/root inode/device/UID/config hashes,0700 target dirs/0600 synthetic credential-file metadata all match. Credential contents were not read. pg_controldata is an offline control-file read, not a start/connect/SQL operation; state remains shut down. No production/academic database target was inspected or contacted.

---

<!-- TEST_REPEATABILITY_AUDIT.md -->

# Retained-data repeatability audit — no live SQL

**Conclusion: the full unchanged suite is NOT approved/safe for a strict all-historical-records-preserving rerun.** Fresh UUIDs avoid most collisions, but global operational cleanup and catalog mutations require additional fixture design decisions. This is source/JUnit evidence, not a claim that current rows were queried.

## Every identifier and state assumption

- account fixture: uuid4 tenant per test, uuid4 subject/email/invite; session/event/idempotency/request IDs are uuid4. Four parameterized cases each get their own fixture. New identifiers do not authorize global cleanup.
- identities fixture: two uuid4 tenants and three uuid4 users; same-tenant pair plus cross-tenant user, new saved-successor progress rows. SELECT count1 relies on actual owner context and known new rows. Old users remain separate.
- Fixed failed-permission INSERT:11111111-1111-4111-8111-111111111111 tenant/invite and repeated a hash; fixed m52_forbidden object names. Intended failure before writes; rollback if any unexpected effect. Do not delete old conflicts to pass.
- Fixed FK probe: repeated b/c/d email/subject/token hashes with new UUID users/invite, inside rollback. A persisted unexpected sentinel would invalidate assumptions; only later authorized read-only diagnostics may verify absence.
- Fixed registry probes: duplicate-lesson rollback and b1-extra commit/delete. Existing four release rows are assumed exact. The previous registry-negative test passed and its finally restored003/removed its row; this is historical evidence, not current query proof.
- Revision/generation expectations0, first event revision1 and local progression are safe only for newly generated owners/sessions. Deletion receipt keys are uuid4; learning-data deletion operates on the current newly created owner. No old receipts/learning rows need cleanup.
- Concurrency: same new owner/activity serializes through actual users row; stale revision expects409, deletion serializes before/after ingest. Isolated run must exclusively control metadata probes; old unrelated users must never be touched.

## Confirmed preservation blockers

1. `backend/app/learning_sync/bff.py:41`: DELETE FROM login_transactions WHERE expires_at<now(). No tenant column/filter. A new login can remove old expired login rows.
2. Same file:75: DELETE FROM app_sessions WHERE expires_at<now(). No tenant filter. New callback can remove prior-run expired sessions; the previous expiry test intentionally created expired rows.
3. Original integration_tests.py:302/309: DELETE FROM public.alembic_version has no WHERE, alongside committed002/004/missing head probes. This is existing scratch catalog behavior, but cannot be silently accepted under the new no-bulk-deletion boundary.
4. The old state receipt is stop/failed_execution=True/pid=None. Original target.connection_guard consults that PID. Restarting the same server without a new journal/adapter cannot make that old guard pass, and editing the old receipt is forbidden.

## Proposed additional fixture changes — NOT APPLIED, OWNER REVIEW REQUIRED

A. Test-only transaction/execute proxy for the BFF fixture: intercept only the two exact housekeeping DELETE strings; login cleanup restricted to an in-memory allowlist of state_hash values inserted by this fixture; app-session cleanup restricted to its new fixture tenant. Empty allowlist means no deletion. All other SQL delegated unchanged. This protects historical operational records but changes housekeeping coverage: original global-cleanup semantics become explicitly UNVERIFIED in continuation, not called production-equivalent cleanup. No production source/guard patch.

B. Bound metadata probes: before any mutation require exactly the known003 head and absence of current run's registry sentinel; take one dedicated test advisory lock; use a unique run sentinel. Replace blanket head deletion with an exact expected-row predicate and verify rowcount1; restore only recorded prior head. Require no older content row is deleted. Even temporary metadata mutation requires explicit owner approval of these additional test changes. Do not silently drop the negative tests or pass missing-head checks through mocks.

C. Narrow the denied UPDATE probe to an absent/new run sentinel (still tests column permission), and record attempted/affected counts. Fixed constraint sentinels can remain rollback-only if read-only preflight proves no unexpected conflicts; otherwise stop, not cleanup.

D. New continuation-only live guard reads an independently validated new attempt PID journal and original immutable cluster identity. Candidate target.py remains the original helper until this adapter is separately approved. Do not edit old state or add an unrestricted environment override.

Alternative if production global-cleanup SQL must remain literally unchanged: owner must explicitly reconcile historical ephemeral-record preservation with that behavior or approve a different isolated data target/design. No such scope is assumed. A per-run UUID namespace alone does not solve global DELETE.

## All27 prior case identities

|Prior case|Repeatability disposition|Reason|
|---|---|---|
|test_migration_registry|READ-ONLY|Schema/role/flag/production-target rejection probe; no intended persisted fixture data.|
|test_exact_registry_and_constraints|READ-ONLY|Schema/role/flag/production-target rejection probe; no intended persisted fixture data.|
|test_duplicate_registry_primary_key_rejected|READ-MOSTLY/ROLLBACK|Copies existing published row only to trigger23505 inside rollback; no cleanup. Requires intact003 constraints.|
|test_invalid_revision_fk_and_check_rejected|READ-ONLY|Schema/role/flag/production-target rejection probe; no intended persisted fixture data.|
|test_registry_lesson_unique_rejected|FIXED-SENTINEL/ROLLBACK|duplicate-lesson is fixed, attempted only inside rollback. Later preflight must reject unexpected persisted sentinel rather than delete it.|
|test_actual_roles_and_scram|READ-ONLY|Schema/role/flag/production-target rejection probe; no intended persisted fixture data.|
|test_wrong_password_rejected|DIAGNOSTIC-CANDIDATE|Newly generated retained credentials unchanged; known wrong string. Corrected only in candidate, no actual rerun.|
|test_runtime_denied_ddl_and_invitations|DENIED-PROBE|Fixed1111 UUID/a hash/object names; expected permission denial with rollback. Must stop if privileges differ, never clean conflicting existing objects.|
|test_inviter_denied_unrelated_tables|BROAD-NEGATIVE-PROBE|Unqualified UPDATE invitations SET accepted_at=now() is expected denied, but is a broad attempted mutation. Propose per-run/absent sentinel WHERE for defense in depth, separately approved.|
|test_twelve_force_rls_tables|READ-ONLY|Schema/role/flag/production-target rejection probe; no intended persisted fixture data.|
|test_database_cross_user_tenant_and_no_context|NEW-UUID-SCOPED|New module identities use uuid4 tenants/users; foreign INSERT denied/DELETE0. Old identities are not reused.|
|test_pool_local_context_reset|NEW-UUID-SCOPED|Fresh identities add three users/rows; owner context isolates old users. Current offline audit cannot query old data.|
|test_four_activity_evidence_export[ml-attention-cp0]|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_four_activity_evidence_export[math-derivatives-cp1]|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_four_activity_evidence_export[uniform-electric-field-cp2]|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_four_activity_evidence_export[reverse-linked-list-cp3]|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_invalid_batch_rolls_back_all_facts|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_duplicate_digest_conflict_and_revision_conflict|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_concurrent_events_one_revision_winner|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_delete_replay_generation_and_identity_retention|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_bff_csrf_cookie_logout_denial_and_expiry|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_production_target_guard_still_rejects_disposable|READ-ONLY|Schema/role/flag/production-target rejection probe; no intended persisted fixture data.|
|test_missing_and_future_head_and_extra_registry_rejected|BLOCKED-ADDITIONAL-APPROVAL|Commits global head changes and unqualified DELETE FROM public.alembic_version; fixed b1-extra insert/delete. Propose bounded guarded head mutation and unique run sentinel; not applied.|
|test_concurrent_delete_and_ingest_no_resurrection|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_owner_qualified_session_invitation_fk|FIXED-HASH/ROLLBACK|New UUID owners/invite; fixed b/c/d hashes in rollback. Global email-hash uniqueness can collide if unexpected residue exists. Requires future read-only sentinel check, no automatic cleanup.|
|test_bff_rotation_uninvited_and_revocation|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|
|test_two_account_users_owner_export_and_no_cross_delete|BLOCKED-GLOBAL-HOUSEKEEPING|Fresh account tenant/user/session/event/idempotency/deletion IDs, but BFF.start/callback may delete expired records from earlier runs globally. Per-run UUIDs alone do not preserve those historical records.|

---

<!-- CONTINUATION_STATE_MACHINE.md -->

# R1 continuation state machine — proposed, no lifecycle execution

Original execution remains failed/stopped. Original root/state.json and all B.1 receipts are immutable inputs. Never rewrite stage=tests or clear failed_execution to make the old attempt look successful. No --force/skip-failed/unrestricted environment switch is proposed.

## Separate identity and attempt records

An authorized future operator must verify original approved plan/source hashes, original failure/shutdown receipt SHA, original state SHA, expected system ID7716719885741437435, exact paths/55434/no TCP, UID/root+data inode/device, config/binary pins, stopped control state and absent PID/socket. The new approved continuation manifest must cover the entire new source closure and any separately reviewed fixture changes.

After that future approval only, create an exclusive new attempt journal under a new private root/evidence/r1-<attempt-id> namespace. It references original plan/failure/state hashes and new plan/hash, expected immutable cluster identity, new attempt ID, stage outcomes and current process attestation. It does not replace or mutate old state. No new cluster/database/role/password/config/grant is created.

## State transitions

PENDING_REVIEW → INPUTS_VERIFIED → STOPPED_ATTESTED → EXISTING_STARTED → LIVE_IDENTITY_HEAD_VERIFIED → SECURITY_VERIFIED → TEST_CHILD_RECORDED → ALL27_VERIFIED → BEFORE_SNAPSHOT_RECORDED → RESTARTED → AFTER_MATCHED → CATALOG_RECORDED → STOPPED_VERIFIED → PRESERVATION_VERIFIED → ACCEPTANCE.

Any mandatory failure transitions only the **new attempt** to FAILED and records stage/numeric code/safe evidence before exit. FAILED cannot transition back to PASS by editing a receipt. A separately identified new attempt is needed after renewed review. No continuation is allowed while blocking fixture decisions remain.

Failure-stop is a side branch from a running failed attempt only: exact system/root/data/config/PID/UID/socket and new attempt process must be independently attested. It may fast-stop only that known existing cluster. Missing or mismatched identity means no kill/stop; retain evidence and request specific recovery review. No recursive delete, wildcard PID action or shutdown of another port. Interrupted start before PID attestation requires diagnosis, not inferred ownership.

## New versus original guard

Original target.connection_guard reads original state['pid'], now None. That must remain unchanged. A continuation-only guard adapter must instead bind the new journal PID/start time to the original immutable cluster identity, corroborate live server system ID/data_directory through the approved bootstrap, and validate each runtime/migrator/inviter connection's role/db/port/no TCP/flags. It must reject other paths, IDs, roles, unknown journals, changed hashes and failed state without a reviewed new attempt.

candidate/continuation_protocol.py provides only pure state/identity predicates and safe evidence persistence. Offline tests prove ordering/failure/approval/identity-data rejection; they do not prove OS/server identity. The actual lifecycle/journal/live guard adapter is **not implemented or activated**, pending the additional fixture design decisions. candidate/target.py remains byte-identical to the original; it cannot serve as a ready resumed live guard.

## Preservation before testing

Future approved execution must snapshot preexisting row memberships and row digests in private evidence before any tests, then require all old keys/values to remain identical afterward. New run-owned records may be added, exercised and deleted only within that new namespace. Whole-table after-test counts alone cannot prove old-row preservation when new rows are added. No raw records, credential hashes or membership lists should be published; expose aggregate comparisons/checksums only.

---

<!-- EVIDENCE_COLLECTION_PROPOSAL.md -->

# Minimal evidence collection improvement — candidate only

The old runner used subprocess.run(check=True); a nonzero result raised before integration.log was written. Historical JUnit survives, but the numeric child code/stdout were not retained by that runner. Do not reconstruct them. Original operator and historical evidence remain untouched.

Future continuation runner should run the fixed approved child command with check=False, bounded output capture and explicit timeout. Record its actual integer returncode (negative signal codes retained), sanitized/bounded stdout and stderr, actual JUnit presence/hash, safe case status summary and failure stage/category **before** raising ChildStageFailed. Never convert a nonzero result to success. Timeout/launch failure is a distinct category; returncode is null if no actual child code exists, never invented.

candidate/continuation_protocol.record_child_result is an offline-tested small evidence sink, not an executable subprocess operator. It accepts an already observed numeric code, allowlists only pytest summary/progress lines, clips32KiB per stream and omits arbitrary tracebacks/DSNs/rows/tokens. Actual original JUnit stays byte-identical in its new private attempt location; public receipt contains only SHA/status/case names, not raw failure payloads. Missing/invalid/unsafe JUnit is recorded and must fail the mandatory acceptance gate even if child exit0.

The future actual process reader must bound captured bytes while draining both pipes (not only truncate after an unbounded communicate), enforce timeout, record child termination code when obtainable, and write private0600 attempt artifacts exclusively/atomically before propagating failure. Raw JUnit is excluded from public packets unless separately reviewed/redacted. Evidence I/O failure itself must fail loudly without implying a successful child stage.

Offline tests demonstrate nonzero1 and signal−9 retained before raise, missing JUnit preserving code2, fake actual XML unchanged and hashable, numeric raw rows/secret-like lines omitted. These are **synthetic unit evidence**, not historical child output or a verified real continuation process capture.

---

<!-- CONTINUATION_EXECUTION_PLAN.md -->

# R1 proposed continuation sequence — NEEDS CHANGES

Plan m52-b1-r1-continuation-candidate-20261207-v1 SHA-256 `9dba0f15acf4f0f97262b563e65d81bea80fdd256395a816ec9180448866522d`. Source manifest SHA-256 `af094290a030392ba6104524dbe5cdfa8f785e69dd6427c0368da9052dcc231c`. These identify a **blocked candidate**, not execution authorization or a runnable approved operator.

All14 steps below are proposed and NOT EXECUTED. No initialization, schema/grants replay, credential regeneration or historical state edit is permitted. New attempt must reference and preserve the original failed/stopped attempt.

|#|Step|Required behavior|
|---|---|---|
|1|verify-inputs|Verify new separately approved source/plan hashes plus original immutable source/plan/failure/state references. Refuse unresolved fixture decisions.|
|2|attest-stopped|Offline control ID7716719885741437435, exact data/root inode/device/uid/config/bin/private modes, absent PID/socket and available55434 metadata.|
|3|start-existing|New approved operator starts only existing exact pg_ctl -D; no init/config rewrite or credentials/roles/database changes. Record new journal PID; old receipt remains stopped/failed.|
|4|attest-live-head|Bootstrap read-only actual system ID/data_directory/db/version/no TCP and head003; save historical-row baseline privately before any test writes.|
|5|verify-security|Actual existing role flags/memberships/ACL/RLS policies, SCRAM boolean/HBA rules; no grants replay or repairs.|
|6|run27|Run all27 candidate integration cases only after separately approved isolation/target adapter; preserve actual numeric code, bounded sanitized streams and original private JUnit before propagating failure.|
|7|require27|Require collected27/passed27/failed0/errors0/skipped0/deselected0 from actual process and actual JUnit; no prospective counts.|
|8|snapshot-before|Snapshot deterministic per-table counts/row digest multisets after tests; independently compare preserved historical memberships to pre-test private baseline.|
|9|restart-existing|Close pools and perform exact verified stop/start of same cluster; no data import/rebuild/reseed. Record new PID in new attempt only.|
|10|compare-after|Revalidate live identity/head/security as required, compare all before/after table counts/digests and old-row preservation.|
|11|collect-safe-evidence|Actual complete constraints/PK/FK/UQ/CHECK/index/policy/role/HBA/SCRAM metadata, no passwords, tokens, DSNs or raw rows.|
|12|stop-existing|Normal verified shutdown of exact new-attempt process; confirm stopped control/PID/socket/listener state; retain all files.|
|13|preserve|Rehash source/binaries/original evidence and academic indexed assets; no original receipt/history edits; no other DB operations.|
|14|acceptance|New self-contained actual acceptance packet with numeric exits/JUnit/restart/shutdown/preservation evidence. Original B.1 PARTIAL stays historical; no onward milestone.|

Do not run the original execute_plan start/tests against its old stopped state and do not edit old state to satisfy stage order. The corrected candidate alone is insufficient: its copied original target guard still reads the original pid=None, and its unchanged BFF fixtures still have global cleanup. The actual continuation operator and fixture isolation must be approved/versioned before this plan becomes executable.

Any later source, adapter or fixture approval must produce new final manifest/plan hashes. No operator start command is supplied as executable now because that would bypass unresolved safety design. Failure-stop is always exact-identity-only with no wildcard or data deletion.

---

<!-- OWNER_CONTINUATION_APPROVAL.md -->

# Owner continuation review gate

**Readiness: NEEDS CHANGES. Do not approve/run this candidate as database execution.**

Current candidate plan ID: m52-b1-r1-continuation-candidate-20261207-v1

Plan SHA-256: `9dba0f15acf4f0f97262b563e65d81bea80fdd256395a816ec9180448866522d`

Source manifest SHA-256: `af094290a030392ba6104524dbe5cdfa8f785e69dd6427c0368da9052dcc231c`

Authorized work completed: separate diagnostic test correction,29 offline unit passes, repeatability audit and offline retained-cluster attestation. No actual27 rerun/start/connect/SQL occurred; original PARTIAL is unchanged.

## Decisions required before a final execution approval package

1. Review proposed test-only scoping of BFF expiration cleanup so old operational records survive; acknowledge global housekeeping production-equivalence remains unverified in that scoped fixture. Alternative preservation policy/target needs explicit new scope.
2. Approve exact bounded head/registry/denied UPDATE probe changes and a read-only conflict preflight; no blanket DELETE, old-row cleanup or dropping tests to get a pass.
3. Approve separately versioned new-attempt lifecycle/journal/live-target adapter. Preserve original state/failure history; never reset original pid/failed flag. Actual bounded child capture/timeout/receipt behavior still needs integration into that adapter.
4. After those code changes are explicitly authorized and reviewed, generate final replacement source/plan hashes, repeat offline tests and request exact existing-cluster execution approval. This source-only authorization is not that approval.

Only the retained cluster7716719885741437435 / vl_m52_b1 /55434 Unix socket can be a future target. No reinit, new cluster, credential reset, roles/database recreation, migration/grant replay, production activation, real IdP/cloud/models/dependency/Git/deployment or next milestone. Stop now at review; do not interpret these hashes as an execution grant.

## TEST_CORRECTION.diff

```diff
--- original-approved/prepared/integration_tests.py
+++ R1-candidate/integration_tests.py
@@ -94,8 +94,11 @@
 def test_wrong_password_rejected():
     import psycopg
     args=connargs('runtime');args.pop('passfile');args['password']='synthetic-deliberately-incorrect'
+    # Confirm correct credentials and existing independent server identity first.
+    with open_db('runtime'):pass
     with pytest.raises(psycopg.OperationalError) as exc:psycopg.connect(**args)
-    assert exc.value.sqlstate=='28P01'
+    from auth_diagnostics import is_password_rejection
+    assert is_password_rejection(exc.value,role=ROLES['runtime'],socket_path=str(SOCKET / ('.s.PGSQL.'+str(PORT))),target_attested=True)
 
 
 def test_runtime_denied_ddl_and_invitations():
--- /dev/null
+++ R1-candidate/auth_diagnostics.py
@@ -0,0 +1,21 @@
+"""Pure diagnostic classification; never opens a connection or changes auth."""
+import re
+from psycopg import OperationalError
+
+_SOCKET=re.compile(r'\bon socket "([^"\r\n]+)"')
+_ROLE=re.compile(r'\bfor user "([^"\r\n]+)"')
+_REJECTION=re.compile(r'connection failed: connection to server on socket "([^"\r\n]+)" failed: FATAL:[ \t]+password authentication failed for user "([^"\r\n]+)"\n?')
+
+
+def is_password_rejection(error, *, role, socket_path, target_attested):
+    if target_attested is not True or not isinstance(error,OperationalError):return False
+    if not isinstance(role,str) or not role or not isinstance(socket_path,str) or not socket_path.startswith('/'):return False
+    code=error.sqlstate
+    if code not in (None,'28P01'):return False
+    text=str(error)
+    if len(text)>4096:return False
+    sockets=_SOCKET.findall(text);roles=_ROLE.findall(text)
+    if any(p!=socket_path for p in sockets) or any(r!=role for r in roles):return False
+    if code=='28P01':return True  # authoritative code, only after independent target attestation
+    match=_REJECTION.fullmatch(text)
+    return bool(match and match.groups()==(socket_path,role))
```

## Candidate source: auth_diagnostics.py

```python
"""Pure diagnostic classification; never opens a connection or changes auth."""
import re
from psycopg import OperationalError

_SOCKET=re.compile(r'\bon socket "([^"\r\n]+)"')
_ROLE=re.compile(r'\bfor user "([^"\r\n]+)"')
_REJECTION=re.compile(r'connection failed: connection to server on socket "([^"\r\n]+)" failed: FATAL:[ \t]+password authentication failed for user "([^"\r\n]+)"\n?')


def is_password_rejection(error, *, role, socket_path, target_attested):
    if target_attested is not True or not isinstance(error,OperationalError):return False
    if not isinstance(role,str) or not role or not isinstance(socket_path,str) or not socket_path.startswith('/'):return False
    code=error.sqlstate
    if code not in (None,'28P01'):return False
    text=str(error)
    if len(text)>4096:return False
    sockets=_SOCKET.findall(text);roles=_ROLE.findall(text)
    if any(p!=socket_path for p in sockets) or any(r!=role for r in roles):return False
    if code=='28P01':return True  # authoritative code, only after independent target attestation
    match=_REJECTION.fullmatch(text)
    return bool(match and match.groups()==(socket_path,role))
```

## Candidate source: continuation_protocol.py

```python
"""Offline protocol/evidence candidate. No process, database or lifecycle API.

An actual operator adapter and any fixture-isolation changes require separate
review/approval. These functions cannot start or connect to a cluster.
"""
import hashlib,json,re,xml.etree.ElementTree as ET
from pathlib import Path

STEPS=('verify-inputs','attest-stopped','start-existing','attest-live-head','verify-security','run27','require27','snapshot-before','restart-existing','compare-after','collect-safe-evidence','stop-existing','preserve','acceptance')


def require_target(actual,expected,*,running):
    keys=('system_id','root','data','socket','port','database','uid','root_inode','root_device','data_inode','data_device','config_hashes','binary_hashes')
    if any(actual.get(k)!=expected.get(k) or k not in expected for k in keys):raise ValueError('continuation_identity_mismatch')
    if actual.get('tcp_enabled') is not False or actual.get('running') is not running:raise ValueError('continuation_transport_or_state_mismatch')
    if running and (type(actual.get('pid')) is not int or actual['pid']<=0 or actual.get('process_owned') is not True):raise ValueError('continuation_process_identity_mismatch')


def initial_attempt(*,original_plan_sha,original_failure_sha,continuation_plan_sha,attempt_id):
    for sha in (original_plan_sha,original_failure_sha,continuation_plan_sha):
        if not re.fullmatch('[0-9a-f]{64}',sha):raise ValueError('continuation_reference_required')
    if not re.fullmatch('r1-[a-z0-9-]{1,60}',attempt_id):raise ValueError('continuation_attempt_id_required')
    return dict(attempt_id=attempt_id,original_plan_sha=original_plan_sha,original_failure_sha=original_failure_sha,continuation_plan_sha=continuation_plan_sha,next_step=0,status='PENDING',history=[])


def advance(attempt,step,*,passed,execution_approved,blocking_decisions):
    if execution_approved is not True or blocking_decisions:raise ValueError('continuation_approval_or_fixture_review_required')
    if attempt['status']=='FAIL' or attempt['next_step']>=len(STEPS) or STEPS[attempt['next_step']]!=step:raise ValueError('continuation_failed_or_out_of_order')
    result={**attempt,'history':[*attempt['history'],{'step':step,'status':'PASS' if passed else 'FAIL'}]}
    result['status']='PASS' if passed and result['next_step']==len(STEPS)-1 else 'IN_PROGRESS' if passed else 'FAIL'
    if passed:result['next_step']+=1
    return result


def require_all27(counts):
    expected=dict(collected=27,passed=27,failed=0,errors=0,skipped=0,deselected=0)
    if counts!=expected:raise ValueError('continuation_all27_required')


def sanitize_output(raw,limit=32768):
    if not isinstance(raw,(str,bytes)):raise TypeError('child_output_type')
    raw=raw.encode() if isinstance(raw,str) else raw
    clipped=raw[:limit].decode('utf-8','replace');safe=[];omitted=0
    for line in clipped.splitlines():
        # Summaries only; no arbitrary traceback/message/DSN/row/token content.
        if re.fullmatch(r'collected [0-9]+ items?',line.strip()):safe.append(line.strip())
        elif re.fullmatch(r'(?:[0-9]+ (?:passed|failed|errors?|skipped|deselected)(?:, )?)+(?: in [0-9.]+s)?',line.strip()):safe.append(line.strip())
        elif re.fullmatch(r'[.FEs]+(?:[ \t]+\[[ \t]*[0-9]{1,3}%\])?',line.strip()) and line.strip():safe.append(line.strip())
        else:omitted+=1
    return dict(text='\n'.join(safe)[:limit],omitted_lines=omitted,truncated=len(raw)>limit,input_bytes=len(raw))


class ChildStageFailed(RuntimeError):
    def __init__(self,code):self.returncode=code;super().__init__('continuation_child_failed')


def record_child_result(directory,*,returncode,stdout,stderr,junit_source):
    """Persist numeric failure before propagating. Future private destination only.

    Caller must independently validate exact target/source/parent/modes. The
    original JUnit stays in its original private location; only its hash, safe
    case names and statuses are exported. No historical log reconstruction.
    """
    if type(returncode) is not int:raise ValueError('numeric_child_returncode_required')
    directory=Path(directory)
    receipt=dict(returncode=returncode,stdout=sanitize_output(stdout),stderr=sanitize_output(stderr),stage='run27',category='SUCCESS' if returncode==0 else 'CHILD_NONZERO',junit_status='MISSING',junit_cases=[])
    if junit_source is not None:
        p=Path(junit_source)
        try:
            if not p.exists():receipt['junit_status']='MISSING'
            elif p.is_symlink() or p.stat().st_size>8*1024*1024:receipt['junit_status']='UNSAFE_OR_OVERSIZE'
            else:
                data=p.read_bytes();receipt['junit_sha256']=hashlib.sha256(data).hexdigest();receipt['junit_status']='PRESENT'
                try:
                    root=ET.fromstring(data)
                    for case in root.iter('testcase'):
                        name=case.get('name','')
                        receipt['junit_cases'].append({'name':name if re.fullmatch(r'test_[A-Za-z0-9_\[\]-]{1,160}',name) else 'REDACTED_CASE_NAME','status':'FAIL' if case.find('failure') is not None or case.find('error') is not None else 'SKIPPED' if case.find('skipped') is not None else 'PASS'})
                except ET.ParseError:receipt['junit_status']='INVALID_XML'
        except OSError:receipt['junit_status']='UNREADABLE'
    # Exclusive write; no overwrite of earlier attempts. No actual raw output saved.
    with (directory/'child-result.json').open('x') as f:json.dump(receipt,f,indent=2);f.write('\n')
    if returncode!=0:raise ChildStageFailed(returncode)
    return receipt
```

## Candidate source: offline_unit.py

```python
"""Standalone offline tests. No DB fixtures, sockets, processes or provider calls."""
import ast
from contextlib import contextmanager
import json
from pathlib import Path
import sys,tempfile,unittest
from unittest.mock import patch

def prohibit(event,args):
    if event in ('socket.connect','socket.bind','socket.getaddrinfo','subprocess.Popen','os.system','os.posix_spawn','os.exec'):raise RuntimeError('r1_offline_external_execution_forbidden')
sys.addaudithook(prohibit)
import psycopg,pytest
from auth_diagnostics import is_password_rejection
from continuation_protocol import *
ROLE='vl_m52b1_app';SOCK='/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434'
TEXT=f'connection failed: connection to server on socket "{SOCK}" failed: FATAL:  password authentication failed for user "{ROLE}"'

class Diagnostics(unittest.TestCase):
    def classify(self,error,attested=True):return is_password_rejection(error,role=ROLE,socket_path=SOCK,target_attested=attested)
    def test_accept_actual_shaped_none_sqlstate(self):self.assertTrue(self.classify(psycopg.OperationalError(TEXT)))
    def test_accept_28p01_with_attested_context(self):self.assertTrue(self.classify(psycopg.errors.InvalidPassword('password authentication failed')))
    def test_require_independent_attestation(self):self.assertFalse(self.classify(psycopg.errors.InvalidPassword(TEXT),False))
    def test_require_actual_operational_error_type(self):self.assertFalse(self.classify(ValueError(TEXT)))
    def test_missing_socket(self):self.assertFalse(self.classify(psycopg.OperationalError(f'FATAL: password authentication failed for user "{ROLE}"')))
    def test_unreachable(self):self.assertFalse(self.classify(psycopg.OperationalError(f'connection to server on socket "{SOCK}" failed: No such file or directory')))
    def test_timeout(self):self.assertFalse(self.classify(psycopg.OperationalError(f'connection to server on socket "{SOCK}" failed: timeout expired')))
    def test_wrong_socket(self):self.assertFalse(self.classify(psycopg.OperationalError(TEXT.replace(SOCK,SOCK+'.other'))))
    def test_wrong_role(self):self.assertFalse(self.classify(psycopg.OperationalError(TEXT.replace(ROLE,ROLE+'_other'))))
    def test_wrong_socket_even_with_28p01(self):self.assertFalse(self.classify(psycopg.errors.InvalidPassword(TEXT.replace(SOCK,SOCK+'.other'))))
    def test_wrong_role_even_with_28p01(self):self.assertFalse(self.classify(psycopg.errors.InvalidPassword(TEXT.replace(ROLE,ROLE+'_other'))))
    def test_unexpected_sqlstate(self):
        class Other(psycopg.OperationalError):sqlstate='08006'
        self.assertFalse(self.classify(Other(TEXT)))
    def test_unrelated_operational_error(self):self.assertFalse(self.classify(psycopg.OperationalError('unrelated error')))
    def test_no_error_is_not_rejection(self):self.assertFalse(self.classify(None))
    def test_substring_spoof_or_multiple_target_lines(self):self.assertFalse(self.classify(psycopg.OperationalError('prefix '+TEXT+'\n'+TEXT)))
    def test_bounds(self):self.assertFalse(self.classify(psycopg.OperationalError(TEXT+' '*5000)))
    def test_actual_candidate_test_rejects_wrong_password_success(self):
        # Execute only this AST-extracted test with all connection functions fake.
        tree=ast.parse(Path(__file__).with_name('integration_tests.py').read_text())
        fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
        checked=[]
        @contextmanager
        def fake_attestation(profile):checked.append(profile);yield object()
        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=fake_attestation,ROLES={'runtime':ROLE},SOCKET=Path(SOCK).parent,PORT=55434)
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<isolated-test-function>','exec'),ns)
        with patch.object(psycopg,'connect',return_value=object()) as connect:
            with self.assertRaises(pytest.fail.Exception):ns[fn.name]()
            connect.assert_called_once()
        self.assertEqual(checked,['runtime'])
    def test_actual_candidate_test_accepts_observed_rejection_without_connecting(self):
        tree=ast.parse(Path(__file__).with_name('integration_tests.py').read_text());fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
        @contextmanager
        def attest(_):yield object()
        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=attest,ROLES={'runtime':ROLE},SOCKET=Path(SOCK).parent,PORT=55434)
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<isolated-test-function>','exec'),ns)
        with patch.object(psycopg,'connect',side_effect=psycopg.OperationalError(TEXT)):ns[fn.name]()

class Protocol(unittest.TestCase):
    def initial(self):return initial_attempt(original_plan_sha='a'*64,original_failure_sha='b'*64,continuation_plan_sha='c'*64,attempt_id='r1-offline')
    def test_blocked_fixture_review_cannot_start(self):
        with self.assertRaises(ValueError):advance(self.initial(),STEPS[0],passed=True,execution_approved=True,blocking_decisions=['unapproved isolation'])
    def test_no_execution_approval(self):
        with self.assertRaises(ValueError):advance(self.initial(),STEPS[0],passed=True,execution_approved=False,blocking_decisions=[])
    def test_failed_attempt_cannot_resume_as_pass(self):
        x=advance(self.initial(),STEPS[0],passed=False,execution_approved=True,blocking_decisions=[])
        with self.assertRaises(ValueError):advance(x,STEPS[0],passed=True,execution_approved=True,blocking_decisions=[])
    def test_reject_out_of_order_stage(self):
        with self.assertRaises(ValueError):advance(self.initial(),STEPS[2],passed=True,execution_approved=True,blocking_decisions=[])
    def test_exact27_required(self):
        good=dict(collected=27,passed=27,failed=0,errors=0,skipped=0,deselected=0);require_all27(good)
        for k,v in [('passed',26),('failed',1),('skipped',1),('errors',1),('deselected',1)]:
            with self.assertRaises(ValueError):require_all27({**good,k:v})
    def test_identity_no_unrelated_targets(self):
        expected={k:k for k in ('system_id','root','data','socket','port','database','uid','root_inode','root_device','data_inode','data_device','config_hashes','binary_hashes')}
        actual={**expected,'tcp_enabled':False,'running':False};require_target(actual,expected,running=False)
        for key in expected:
            with self.assertRaises(ValueError):require_target({**actual,key:'other'},expected,running=False)
        with self.assertRaises(ValueError):require_target({**actual,'tcp_enabled':True},expected,running=False)
    def test_output_redaction_and_bounds(self):
        x=sanitize_output('password=synthetic-private\nAuthorization: Bearer synthetic-private\n26 passed, 1 failed in 1.2s\n'+('x'*50000))
        self.assertNotIn('synthetic-private',x['text']);self.assertTrue(x['truncated']);self.assertLessEqual(len(x['text']),32768)
    def test_nonzero_code_persisted_before_raise_and_junit_kept(self):
        with tempfile.TemporaryDirectory(prefix='r1-offline-unit-') as name:
            p=Path(name);xml=p/'actual.xml';xml.write_text('<testsuites><testsuite><testcase name="test_example"><failure message="synthetic-private"/></testcase></testsuite></testsuites>');before=xml.read_bytes()
            with self.assertRaises(ChildStageFailed) as e:record_child_result(p,returncode=1,stdout='26 passed, 1 failed in 1.2s',stderr='secret=synthetic-private',junit_source=xml)
            self.assertEqual(e.exception.returncode,1);receipt=json.loads((p/'child-result.json').read_text());self.assertEqual(receipt['returncode'],1)
            self.assertEqual(xml.read_bytes(),before);self.assertNotIn('synthetic-private',json.dumps(receipt));self.assertEqual(receipt['junit_cases'][0]['status'],'FAIL')
    def test_missing_junit_does_not_lose_child_code(self):
        with tempfile.TemporaryDirectory(prefix='r1-offline-unit-') as name:
            p=Path(name)
            with self.assertRaises(ChildStageFailed):record_child_result(p,returncode=2,stdout='',stderr='',junit_source=p/'absent.xml')
            self.assertEqual(json.loads((p/'child-result.json').read_text())['returncode'],2)
    def test_numeric_row_is_not_logged(self):
        self.assertEqual(sanitize_output('123456789')['text'],'')
    def test_signal_code_not_suppressed(self):
        with tempfile.TemporaryDirectory(prefix='r1-offline-unit-') as name:
            with self.assertRaises(ChildStageFailed) as e:record_child_result(Path(name),returncode=-9,stdout='',stderr='',junit_source=None)
            self.assertEqual(e.exception.returncode,-9)

if __name__=='__main__':unittest.main()
```

## Candidate source: target.py

```python
"""Test-only exact target, never imported by the application. Inert at import."""
import hashlib,json,os,stat
from pathlib import Path

REPO=Path('/Users/mingyi/Projects/vibelearning-ai')
HERE=REPO/'docs/data-intelligence-integration/m52-b1'
ROOT=Path('/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1')
DATA=ROOT/'data'
SOCKET=Path('/Users/mingyi/.local/run/vl-m52b1-20261207-v1')
PRIVATE=ROOT/'private'
STATE=ROOT/'state.json'
DB='vl_m52_b1'
PORT=55434
BIN=Path('/opt/homebrew/Cellar/postgresql@17/17.11/bin')
ROLES={'bootstrap':'vl_m52b1_bootstrap','migration':'vl_m52b1_migrator','runtime':'vl_m52b1_app','inviter':'vl_m52b1_inviter'}
PLAN_ID='m52-b1-disposable-20261207-v1'


def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def private(p,directory=False):
    p=Path(p)
    for n in (*reversed(p.parents),p):
        if n.is_symlink():raise ValueError('test_symlink_refused')
        if n.exists():
            s=n.lstat()
            if s.st_uid not in (0,os.getuid()) or stat.S_IMODE(s.st_mode)&0o022:raise ValueError('test_unsafe_ancestor')
    s=p.lstat()
    if s.st_uid!=os.getuid() or stat.S_IMODE(s.st_mode)!=(0o700 if directory else 0o600):raise ValueError('test_private_mode_required')
    if not directory and (not stat.S_ISREG(s.st_mode) or s.st_nlink!=1):raise ValueError('test_regular_file_required')
    if directory and not stat.S_ISDIR(s.st_mode):raise ValueError('test_directory_required')


def state():
    private(ROOT,True);private(STATE)
    s=json.loads(STATE.read_text());info=ROOT.stat()
    if (s['plan']!=PLAN_ID or s['uid']!=os.getuid() or s['root_inode']!=info.st_ino or s['root_device']!=info.st_dev):raise ValueError('test_root_identity_mismatch')
    return s


def connargs(profile):
    if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
    if profile not in ROLES:raise ValueError('test_profile_refused')
    s=state()
    if not s.get('system_id'):raise ValueError('test_system_identity_missing')
    private(DATA,True);private(SOCKET,True);private(PRIVATE,True)
    private(PRIVATE/(profile+'.pgpass'))
    return dict(host=str(SOCKET),hostaddr='',port=PORT,dbname=DB,user=ROLES[profile],passfile=str(PRIVATE/(profile+'.pgpass')),connect_timeout=2,application_name='m52-b1-'+profile)


def connection_guard(db,profile):
    """Distinct disposable guard; does not alter/impersonate local_gate v2."""
    s=state();private(DATA/'postmaster.pid');pid=(DATA/'postmaster.pid').read_text().splitlines()
    if pid[1]!=str(DATA) or pid[3]!=str(PORT) or pid[4]!=str(SOCKET) or int(pid[0])!=s['pid']:raise ValueError('test_pid_identity_mismatch')
    lock=SOCKET/f'.s.PGSQL.{PORT}.lock';private(lock)
    if lock.read_text().splitlines()[:5]!=pid[:5]:raise ValueError('test_socket_lock_mismatch')
    sock=(SOCKET/f'.s.PGSQL.{PORT}').lstat()
    if not stat.S_ISSOCK(sock.st_mode) or sock.st_uid!=os.getuid() or stat.S_IMODE(sock.st_mode)!=0o700:raise ValueError('test_socket_refused')
    row=db.execute("SELECT current_database() AS database,current_user AS role,inet_server_addr() AS tcp,current_setting('port') AS port,current_setting('listen_addresses') AS listeners,current_setting('server_version_num') AS version,floor(extract(epoch FROM pg_postmaster_start_time()))::bigint AS started").fetchone()
    if (row['database']!=DB or row['role']!=ROLES[profile] or row['tcp'] is not None or row['port']!=str(PORT) or row['listeners']!='' or row['version']!='170011' or row['started']!=int(pid[2])):raise ValueError('test_connected_identity_refused')


def safe_parent(p):
    p=Path(p)
    if not p.is_dir() or p.is_symlink():raise ValueError('test_parent_required')
    for n in (*reversed(p.parents),p):
        info=n.lstat()
        if n.is_symlink() or info.st_uid not in (0,os.getuid()) or stat.S_IMODE(info.st_mode)&0o022:raise ValueError('test_unsafe_parent')
```

## OFFLINE_CLUSTER_REVALIDATION.json

```json
{
  "status": "PASS_OFFLINE_ONLY",
  "original_approved_hashes_match": true,
  "159_source_and_6_binary_pins_match": true,
  "shutdown_receipt_matches": true,
  "root_and_data_inode_device_uid_match": true,
  "config_hashes_match": true,
  "private_modes_match": true,
  "credential_contents_read": false,
  "control_metadata": {
    "Database system identifier": "7716719885741437435",
    "Database cluster state": "shut down"
  },
  "pid_and_socket_absent": true,
  "database_connections": 0,
  "SQL": 0,
  "lifecycle": 0
}
```

## R1_PREPARATION_ACCEPTANCE.json

```json
{
  "verdict": "NEEDS CHANGES",
  "source_only_correction": "APPLIED_IN_SEPARATE_CANDIDATE_ONLY",
  "offline_tests": {
    "passed": 29,
    "failed": 0,
    "errors": 0,
    "skipped": 0,
    "deselected": 0,
    "exit_status": 0
  },
  "real_database_tests_this_task": "NOT_EXECUTED",
  "previous_real_database_result": {
    "collected": 27,
    "passed": 26,
    "failed": 1,
    "errors": 0,
    "skipped": 0,
    "deselected": 0
  },
  "old_B1_verdict": "PARTIAL_UNCHANGED",
  "baseline_files_unchanged": 1180,
  "original_test_AST_unchanged_except_wrong_password_function": true,
  "reference_target_byte_identical": true,
  "source_and_binary_candidate_pins_match": true,
  "retained_cluster": "offline same ID/config/inode/permissions/stopped; no startup/connect/SQL",
  "blocking_reviews": [
    "Approve a historical-data-preserving test-only BFF cleanup design or explicitly revise the preservation requirement; not silently applied",
    "Approve bounded catalog/denied-write probes and exclusive metadata-test strategy; no bulk deletion",
    "Review/approve versioned new-journal target adapter and actual bounded process/lifecycle operator; original state is immutable"
  ],
  "continuation_plan_sha256": "9dba0f15acf4f0f97262b563e65d81bea80fdd256395a816ec9180448866522d",
  "continuation_source_manifest_sha256": "af094290a030392ba6104524dbe5cdfa8f785e69dd6427c0368da9052dcc231c",
  "original_state_and_artifacts_edited": false,
  "production_code_modified": false
}
```

## CONTINUATION_EXECUTION_PLAN.json

```json
{
  "plan_id": "m52-b1-r1-continuation-candidate-20261207-v1",
  "status": "NEEDS_CHANGES_NOT_EXECUTION_READY",
  "execution_authorized": false,
  "source_only_authorization": "Diagnostic candidate correction and offline preparation only",
  "original_plan_id": "m52-b1-disposable-20261207-v1",
  "original_plan_sha256": "68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309",
  "original_source_manifest_sha256": "065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a",
  "original_shutdown_receipt_sha256": "9d1c205e908543e1bc3b55849e6e018e1699fc873321325ec213c105a0209ae1",
  "original_junit_sha256": "9238ee410cf3cd94a1ffeacd2e02364ac9579065898cc197931b1a2ae1e8e87c",
  "expected_system_identifier": "7716719885741437435",
  "target": {
    "postgres": "17.11",
    "port": 55434,
    "database": "vl_m52_b1",
    "root": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1",
    "data": "/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1/data",
    "socket": "/Users/mingyi/.local/run/vl-m52b1-20261207-v1",
    "tcp": false
  },
  "mandatory_blocking_decisions": [
    "Approve a historical-data-preserving test-only BFF cleanup design or explicitly revise the preservation requirement; not silently applied",
    "Approve bounded catalog/denied-write probes and exclusive metadata-test strategy; no bulk deletion",
    "Review/approve versioned new-journal target adapter and actual bounded process/lifecycle operator; original state is immutable"
  ],
  "steps": [
    {
      "order": 1,
      "stage": "verify-inputs",
      "required_behavior": "Verify new separately approved source/plan hashes plus original immutable source/plan/failure/state references. Refuse unresolved fixture decisions.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 2,
      "stage": "attest-stopped",
      "required_behavior": "Offline control ID7716719885741437435, exact data/root inode/device/uid/config/bin/private modes, absent PID/socket and available55434 metadata.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 3,
      "stage": "start-existing",
      "required_behavior": "New approved operator starts only existing exact pg_ctl -D; no init/config rewrite or credentials/roles/database changes. Record new journal PID; old receipt remains stopped/failed.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 4,
      "stage": "attest-live-head",
      "required_behavior": "Bootstrap read-only actual system ID/data_directory/db/version/no TCP and head003; save historical-row baseline privately before any test writes.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 5,
      "stage": "verify-security",
      "required_behavior": "Actual existing role flags/memberships/ACL/RLS policies, SCRAM boolean/HBA rules; no grants replay or repairs.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 6,
      "stage": "run27",
      "required_behavior": "Run all27 candidate integration cases only after separately approved isolation/target adapter; preserve actual numeric code, bounded sanitized streams and original private JUnit before propagating failure.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 7,
      "stage": "require27",
      "required_behavior": "Require collected27/passed27/failed0/errors0/skipped0/deselected0 from actual process and actual JUnit; no prospective counts.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 8,
      "stage": "snapshot-before",
      "required_behavior": "Snapshot deterministic per-table counts/row digest multisets after tests; independently compare preserved historical memberships to pre-test private baseline.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 9,
      "stage": "restart-existing",
      "required_behavior": "Close pools and perform exact verified stop/start of same cluster; no data import/rebuild/reseed. Record new PID in new attempt only.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 10,
      "stage": "compare-after",
      "required_behavior": "Revalidate live identity/head/security as required, compare all before/after table counts/digests and old-row preservation.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 11,
      "stage": "collect-safe-evidence",
      "required_behavior": "Actual complete constraints/PK/FK/UQ/CHECK/index/policy/role/HBA/SCRAM metadata, no passwords, tokens, DSNs or raw rows.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 12,
      "stage": "stop-existing",
      "required_behavior": "Normal verified shutdown of exact new-attempt process; confirm stopped control/PID/socket/listener state; retain all files.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 13,
      "stage": "preserve",
      "required_behavior": "Rehash source/binaries/original evidence and academic indexed assets; no original receipt/history edits; no other DB operations.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    },
    {
      "order": 14,
      "stage": "acceptance",
      "required_behavior": "New self-contained actual acceptance packet with numeric exits/JUnit/restart/shutdown/preservation evidence. Original B.1 PARTIAL stays historical; no onward milestone.",
      "execution_status": "NOT_EXECUTED",
      "mandatory_failure": "Persist safe evidence and stop normal progression; verified same-target failure-stop only if identity complete"
    }
  ],
  "prohibited": [
    "Cluster/database/role/credential recreation",
    "initdb/reconstruct/reset",
    "Migration/grant replay",
    "Original state or historical evidence mutation",
    "5432/5433/55432/55433 access",
    "Real Google/cloud/providers/models/dependencies/Git/deployment/new milestones"
  ],
  "candidate_operator_state": "Only offline protocol/evidence helper implemented; no start/connect/SQL/lifecycle executable prepared as ready",
  "acceptance_requirement": "All remaining conditions need actual separately approved execution. Offline29 tests cannot satisfy real27.",
  "source_manifest_sha256": "af094290a030392ba6104524dbe5cdfa8f785e69dd6427c0368da9052dcc231c"
}
```

## CONTINUATION_SOURCE_HASH_CANDIDATE.json

```json
{
  "status": "CANDIDATE_NOT_OWNER_APPROVAL",
  "files": [
    {
      "path": "backend/alembic/env.py",
      "sha256": "7f72e5fe13242e28ece30a675075b8603f9f1de8033b74d2a722e6ea31a7fe72",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/alembic/versions/001_foundation.py",
      "sha256": "caea9f46ffca7a34075a088ac004e9261e81e7889709f28d6e7eea60d685d0ee",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/alembic/versions/002_operations.py",
      "sha256": "ad0eeec126d10c0b98a32d2b13ecc92b7e78d514237933296a3de80897c5b8c9",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/alembic/versions/003_account_learning.py",
      "sha256": "cd09b1bb3cffeaf1c1f9ed8af76903dd611543cd485206842dd96d2e4f169d32",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/ai.py",
      "sha256": "13eea1e9a85a010af38db9af78c31dcbf114aaffe6669364e23a5192c6178b3f",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/assistant.py",
      "sha256": "a4dbd15d2c0e83b727b1390c4af87cafec40b18e7a04c97ade3dec6dd7d71a90",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/exercises.py",
      "sha256": "2752d25bdfc9d459b36d4f9acf4cb6e300085614945cf537973aad31e6be40ae",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/gemini_dev.py",
      "sha256": "7b42517da57ccec45030280dff176ffd0f5eb0af004a178c635b32d0c579da6d",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/health.py",
      "sha256": "f6fdb59560bd70a4faddcaf98e8bb0b30a21c381443051dea823092be18434b1",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/api/routes/learning_context.py",
      "sha256": "b18c7bbca468150d00153910ba4866f8a2e45339b742923bed6288ef3ec4bf51",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/__init__.py",
      "sha256": "06088dc9f6681a7fc9ed8fee9db66d034ef9ee2df607194f570b17c1629ef1cc",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/api.py",
      "sha256": "d99b5301ae153d900bc344bb98daffe24ad8c295dec2c07afd659ff8760c4f83",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/comparator.py",
      "sha256": "2e34080cc231c13abc7d7c9fff6b8a11d3df267eff4fb527fb71e4eca4541e4a",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/execution/base.py",
      "sha256": "2401ff4f499b48447d46eb679cc7ce8e2f0f3727d1bde8459904bc7db6941ce2",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/execution/capabilities.py",
      "sha256": "cc6257b840c0ba838dd72ec1a428f1176ba21e476f21ccf91e8a50eb84a8cd9c",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/execution/judge0.py",
      "sha256": "1ab532e2de7ccc84821e0ebd4d95884b09fac739e6b12b7c480ed6c2ac6610c4",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/governance.py",
      "sha256": "87b8c9177db21def0b2ac447aa725f5701bb268dc21e12f87637c44b4a24d9b3",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/io_contract.py",
      "sha256": "b9b7180e764ca8e5edb1d895677a5657c226bb5160395b2befb5f9d4e213affe",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/judge.py",
      "sha256": "ec3f9b0b44289cd8de78d0c0000e7b64f35c2fabae0a386ce69e18bf4424e86b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/models.py",
      "sha256": "8c684a4f90271eb36b57303ce0ba617ee56d834b118fadd4f7c4b733428ec2f5",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/practice.py",
      "sha256": "bce851a1377cd4dbf22da1d560e39e1d6b91d279102915bb1794df4d604e7f99",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/problems/hidden.json",
      "sha256": "380c4abb03ce089eb8ac6802ebd01bc3481b5f97fda594faa7353fba94bf0ae8",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/readiness.py",
      "sha256": "6643f55b2a51d3d4f48f8178d6995efc10098b80a86f5153da0f44afbbc63d89",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/registry.py",
      "sha256": "5d54edc5a7e9cbbaa140c65e676354fa8746be0342f8d379c6b3cc45f556f6d9",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/cs/serialization.py",
      "sha256": "f5eb8eb14daf29a56e5e81790b1f781d7475ada1a9be7cc5d0ae32a49dcbb811",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/environment.py",
      "sha256": "46f44cb0a97a853986474fb2c8dee57a66d652eaae08f6eb198b7b363ffe663f",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/ai.py",
      "sha256": "5096185ba9f3546f83be69cd54e56af49f7f37629ff95d9eb4c59d4b519814ac",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/collisions.py",
      "sha256": "704e536d9ad0829497e81b46cccfe32ead14504d5c20d714ff6250a43444b01b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/context.py",
      "sha256": "95abb002c13e44173c14f745b4c94e418f5af88f17189f2dd272fcc314c3b076",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/kepler.py",
      "sha256": "1a74cfffec27ad89f43c77bfe54c252b7c63a9792e8b3b6b659163bc5807ccb1",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/lorentz.py",
      "sha256": "b6077aa07fbb8a49e9e8faf585cc41d7b121ae393e9eda5473aff267db665e2a",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/optics.py",
      "sha256": "dcfef204248b474fd378b2b851d89fe5f9fc1f9b44fb951f1f5501e246ec99ee",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/region_actions.py",
      "sha256": "09287a12b21f818931cc88766d111643a82c8e8de9d3baced2c1310f4134dba6",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/registry.py",
      "sha256": "159007c391e995758f5fbf5bffe07791b13a9c27c44f93894c4194236323474d",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/experiments/spatial.py",
      "sha256": "77e7cd748500b0ffd0c889d95b1455bef220b25ad78d45e2abc4412e0a15dce2",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/gemini_dev.py",
      "sha256": "644cfba31f74841ca7d1b13687d38c52ddb18b162a9f6e216a71689b85bcfbde",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/assistant_audit.py",
      "sha256": "80a434f18a3a9cdfe684f104e3e2f10455ff47c7af04f609d257ceee32c30d8b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/assistant_contract.py",
      "sha256": "e5e12b8d9150c3dd5c3d51727b4c6e5045204c5cde80adacd46476fd241b95b1",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/consent.py",
      "sha256": "f91471919fedfa2fb4bcd6dd5285903de5a6039a6c7c7267428484750c3c999a",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/exercises.py",
      "sha256": "1e73cbaed28477c0ed6063e19978d524cd0cf172258a748e0ee24f15e9ec4b92",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/external_budget.py",
      "sha256": "0c248d5e087c925d4eab31d3fa2471f631b22a7d57bbd77a362f936f8a155e47",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/external_provider.py",
      "sha256": "d0f3ffbf45ca5674d03d4565259268b46220cd835a440835914551bb5dae3b7a",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/gateway.py",
      "sha256": "b12717995c75a1283622278f32587220270df852a949d33469de238174dd0a0f",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/gemini_dev.py",
      "sha256": "79937961c55b24e7ff06ff21d9867cde7692c5a864bffde4bb6d6333119c3fce",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/learning_context.py",
      "sha256": "ec2099ed0443268bc606467a69d0807521fcddd8fc9117d0e362dc0590d7940d",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/middleware.py",
      "sha256": "ca2018bd37e45b0dbac5b092d95bc7582827f5022aeb9cd447b59fc46194ede2",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/mock_gateway.py",
      "sha256": "6c3dd365763bd730418732075bbb09960656eb98e8ada680f92afe69a7157feb",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/model_reference.py",
      "sha256": "6479d88da85ebd137079e2757433fbc29bdd1012a317d4323e0ec4a687515311",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/policy.py",
      "sha256": "d9630155f6b24d89281879ad6aac599a414d0f5ac6d1ef0f0f0285e620fa50f4",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/postgres_budget.py",
      "sha256": "e71d9255b999956ccd1525d494a728518d8c73f7e813abf350f89b23e29d4f27",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/pro_reference.py",
      "sha256": "c16c61e6b179e96af7d7b451ae761522b0d831c49dbe9e9f46515e3d9f1768c2",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/governance/quota.py",
      "sha256": "29cd87bd3ee64271134165ca5005c7bb9b9a8f975a01019fc65baca55d9e4200",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/account_config.py",
      "sha256": "ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/account_contracts.py",
      "sha256": "33f004cfa0be291eb760ebec3ab060ff59edad8976a49181e8214de18d773fce",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/account_repository.py",
      "sha256": "f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/api.py",
      "sha256": "67348ba0756af67448e360b08d454044c15b8d28d1399d80974b212c4fb76d80",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/bff.py",
      "sha256": "e4243412bd9a6188d6014afe415b883a0adfbe94ddec6162a42a134173a4889c",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/contracts.py",
      "sha256": "0c32905dc86d3e9098569eb7e8a7e9bef709c4bdea346545fad67e7d51e38e9d",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/identity.py",
      "sha256": "d18f857812c6b2cf53c70b60f2f7f3558678e3107ce0a426607c0e0d23365957",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/invite_admin.py",
      "sha256": "13752f208bd03fb0df7208b2975b24090e453051e0a11315bf2e6239f6fea44e",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/local_gate.py",
      "sha256": "c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/migrations.py",
      "sha256": "01acfc810d9239c5d2c292f42fb6390f7ddd9d17d3a2bdf287345114bb8f7c9c",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/oidc.py",
      "sha256": "09af8658f1b0ee0ca2e0e04de2b2db751614254441c1059f62ecc3d9a21b5ba0",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/postgres.py",
      "sha256": "a8e526295fdf1a160ccb86ce901b4de91f9a72bb8012c00f037beb11abc6453c",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/runtime.py",
      "sha256": "1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/schema_contract.py",
      "sha256": "20438950f40450d378cff2ca4109e2851dbad161a1c320d19a3861a9ab98ae38",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/learning_sync/service.py",
      "sha256": "677a91c0b1dcbdb3ffe8748337a825669d33dab7ef7e00f6b0e95adbf3331445",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/main.py",
      "sha256": "0e90c66b75d781bfecdcc1463ebeda2bb75fa71b765a8a555b498d1cb2150e4a",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/ml_lab/api.py",
      "sha256": "8c7aefbe61657230db9c6dea7ea376e8fa6a93d0f11b5b7b246ab8f96771e78a",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/ml_lab/contract.json",
      "sha256": "13a0bc915ee5e8daf29cc75be6d803eca59a4a60630049ad819d9baf57e121fe",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/ml_lab/worker.py",
      "sha256": "61b9ef94efcb6c97ddaa56b475c0c659ba149d944798f8591dbba115a9fcd478",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/mock_dev.py",
      "sha256": "6c010c57d3d4a76bc84b8ce4b3610db854543cd73e4d9c60e5380b2d99c8b23d",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/observability.py",
      "sha256": "97f93add425fac7b99ee6bbb33e81abd1d00e9427bf62d0afa3fab54a6f5bf60",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/operations.py",
      "sha256": "e7d0105a8ad24c2a5728eb81cb4aee0c22a2b07f651839a9135b3ff4c77fb560",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/preflight.py",
      "sha256": "edb133f2e0dc839bd1971b214632524e6773e9f667dcb8d63c3886c2e8ac80c4",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/readiness.py",
      "sha256": "6025fd97c530ff5bd3c45249cab4562b0b643d2ffe6fcdd1d07b6f39ec649081",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/request_limits.py",
      "sha256": "3ca2be65e13bd23dc6235912fdc1f66ed3d2639a2fc1f73c9873c553c10ae3b7",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/schemas/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/schemas/actions.py",
      "sha256": "4811449c82f833cfb246fca0715881a359337852cb2f1d0534743adeb8c35b2c",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/schemas/ai.py",
      "sha256": "6c0421956ef81bfec89c4518a025df07b24c91a1ff49d6fb09b297cbdcd0ba8b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/schemas/learning.py",
      "sha256": "2a43e215b3afd881b371805fbd96a425988a16863e737a604f2f57f9117d4241",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/action_planner.py",
      "sha256": "2370bfca1bd3503e88917d261ff350a9c64706598ad2523ed1ab6109826093be",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/config.py",
      "sha256": "765a6ad9d5a89d2fd272fb6a4ab20d0f5806166466238fd6434fa6b265920063",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/language.py",
      "sha256": "80a18dba9614537111318ff0ce4e835cfafd65cdcc73e0a0405c5f105b7d4057",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/learning_service.py",
      "sha256": "bb39a94784ba3b1fbbd1b01789ba34281ca5ebf7d6e4edeaa7b7d3056a0e4bad",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/prompt_builder.py",
      "sha256": "135f44222170674984bacdcae50874f4862a110a83deef82eb588b770317a4b8",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/provider.py",
      "sha256": "e9c34b0fa5985119e2fddca366bee156539bab8078b4724bf7f3bca304d087f2",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/ai/tutor_service.py",
      "sha256": "aa06d13241de566b376f528b845eb5dcd0409d5bb4d8053fd09b996d80419b63",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/physics/__init__.py",
      "sha256": "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/physics/actions.py",
      "sha256": "e3472a5413578a0d8f66f76cbb2d60c1d7b803fa7cd73aa3180c45083c2b46c2",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/app/services/physics/context_validator.py",
      "sha256": "47596f729c83250a1dc86ac27449e3d949a807e67af4badfab94cc6755661ec8",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/migrations/001_learning.down.sql",
      "sha256": "1d03e3e1749d504b604b1ca84f926398c3d94e92a36c8599222115ffca3445ab",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/migrations/001_learning.up.sql",
      "sha256": "c75fa6a6950e325e242ab19bec4b300bfa44385706f0723afe892b0b5bc5a7e9",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/migrations/002_operations.up.sql",
      "sha256": "28082ecad42a56ac408f61c92f00a51d65ccb422eef32764ae86e8209f11e7e5",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/migrations/003_account_learning.up.sql",
      "sha256": "dadd926aee7c5d4759d3b6e6b8728807478a597b94840df7a16073262ffc155f",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/pyproject.toml",
      "sha256": "6798c7e14b5f8e516868c30f5ff10094a2fde226a5a2966405846a3956d2ffcb",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/conftest.py",
      "sha256": "64b3541b0222be4fc53631b0c1e70ebbd71f31ba82622b5a9b7fbd5110dd41b0",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/m52_foundation_unit.py",
      "sha256": "68e5502f6be44af0b66b7635d254277e93bd6c25ba4a04ca4fb3d57faf97be67",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/test_m48_postgres.py",
      "sha256": "1163f09a465a54bbd1cc54c48c9d1f154c59d0c49d8cc8f0c7d94a21759efe23",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/test_m52_account.py",
      "sha256": "16288680916c9ad79b51d7146be02bbf6ce427c9b959a767a876a2b8d2a57a3d",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/test_m52_activation_grants.py",
      "sha256": "b0e963775cec0b11c787c6fecd76b7d10fc827158802ffb896dcb0e967cfbb0b",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/test_m52_browser.py",
      "sha256": "fe2155c24983db2f2f7b00c2703ae9b859d5d76396604d83d5d332ee158d19a7",
      "kind": "unchanged_original"
    },
    {
      "path": "backend/tests/test_m52_gate_v2_unit.py",
      "sha256": "d49cf7bf5e7860d589db466c8a10803a724e7b1a0554e5da02da833e0a1a7751",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_ACTIVATION_GRANTS.sql",
      "sha256": "36fd7fe9d0b55f33cd33d17253afb33469b47a06ffd332bbafffbb72b8331dd3",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_ACTIVATION_READINESS.md",
      "sha256": "06ec253319eadef515960cd78ac926db9fa262ba1296198157bd447f5fa05de5",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_AUTH_SECURITY.md",
      "sha256": "b75775908d84b807e66c2424d2adb76900254218958890338584b1af7ec85e22",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_BETA_READINESS.md",
      "sha256": "952eb1317e0a65a8d09007e56a7c4fcd6ca49cf1a98f72fa128e307e26263427",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_DATABASE_MIGRATION.md",
      "sha256": "05a4a34e2c57eb137885349a428e718037e37d31ea2003ca4d60dae48f3f0b50",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_GATE_DB_PREFLIGHT.sql",
      "sha256": "bf1d4f95848d7c0e99cd3f81b75a83d6351a725687ecdc93e7b4ba93ace9b7ee",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_GATE_DB_V2_REVIEW.md",
      "sha256": "27216fff762beac0f0f9fe0c78b7c330de0ab39916906b850a1fccdcc3e29691",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_GUIDED_LOCAL_ACTIVATION.md",
      "sha256": "505a3b7891b70c0702f975d1965cc634f327c8eb38100681b7407d8d94526075",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_IMPLEMENTATION.md",
      "sha256": "145e170d02e34274757ce994e982d712c388b09b482ad2266e1bc594557f6a34",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_OWNER_SETUP.md",
      "sha256": "9c60ea71ef5415f30420b88fae6b6c218af0adb95a31ca8d3f08ef73f576d351",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_SYNC_CONTRACT.md",
      "sha256": "0c5c028cdc811eb91882c432f24ba975080118106944d200b8df042541c4b920",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/M52_TEST_RESULTS.md",
      "sha256": "76e70c6fb662385659750f47e71f59a4a2bfe54b8273d34a8b210720e48e5e25",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/disposable_grants.sql",
      "sha256": "8e8b870313f8f8736420620486213c20335a6e8ef2d503a200e8c0bacb1f5982",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py",
      "sha256": "0650e2d62cd48c1e7796fdd6e24fd020f8e7a7c9f420606d955ae239e9c75766",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py",
      "sha256": "cbba85cb466038911108367030fcdecaaa0839779af3ed5859ab742b9a4e205e",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/readiness_unit.py",
      "sha256": "45b33ece006b3015917df743d469c882b5a03465f2c724085b4ad0fabe3a434c",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/prepared/target.py",
      "sha256": "a5232b7ad9af7aa3c832b6a88b01c70ea8ae84852a561d405c9999cd20dfab97",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/assistant-policy.json",
      "sha256": "ba22ab5e11497addb672f8381dc3b79cf3e649ebd54799c03474cb1bae93b659",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/io-contract-v1.json",
      "sha256": "cc3fbf0933b14b811e4bcb7747ff7bff8f78afb2c713897a103256464e840975",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/io-templates/min-heap.py",
      "sha256": "b6ba4bd02d4556c076516b86fb453694abc78d6f7f1ca30197b4779549faffa6",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/io-templates/reverse-linked-list.py",
      "sha256": "eca356a5a1cb7f0476bbad1c2e769fdc3b4f2a069d4129993503f1e24fe1a1d5",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/io-templates/tree-inorder.py",
      "sha256": "9878cc8ab73d9f594a5447fc3e669a1999196053bcfb192452c72b2ce67fbc90",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/io-templates/tree-postorder.py",
      "sha256": "4d1ac5822a6ff7331c2f2e6567643deceb6d173f06bac1a2cc5c6f76d393e1dc",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/io-templates/tree-preorder.py",
      "sha256": "b00a86b882f2d9b3cbe01d4f9f8a3a0613d94e44434eda997c495c177c3923d9",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/cs/problems.json",
      "sha256": "d23763f43cb57d626e3a72a361514c27e59438c9d8210a57e798037449520cde",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/education.json",
      "sha256": "cb24adb3c5ddf2d30748b87eed7eed68f853ff40ee17bbdfa1cdba730955735b",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/exercise-policy.json",
      "sha256": "112dff128b0ae534e134732beeb3c24283c1dc7be541d8d9e1a4c78e571b2df6",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/experiments.json",
      "sha256": "7c6851c3fbf74e96e1291d1895c64dd3fbaea901b8d583874394aba0a4d42aba",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/collision-contexts.json",
      "sha256": "2f83f747e09bc4a9ca0f9a0f79dff671b0798d19be9e34eec647df5f469802aa",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/experiment-contexts.json",
      "sha256": "51fdae4fa09f28258411be02a2f4e813d3cca2ee13730ca352759f19aa91251b",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/kepler-contexts.json",
      "sha256": "b8ada39070ac08b2289470c9cda4a3a571d274f33287c3112eb3ee709b0453cf",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/m43-subject-probes.json",
      "sha256": "7fec6645a16801646e61e0dee10a61d91b9cbb232b75345cf06f191ed7fc682c",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/m44-derivative-golden.json",
      "sha256": "122693c06134e86fb575fdd13772b2732e7b80ca8a07c3babd7ad51f4022edb7",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/m44-ios-learning-session.json",
      "sha256": "5653d86074f99fc3c463ddb044b3a652af908888336594b42d45d825fadca937",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/optics-contexts.json",
      "sha256": "72c97906cf992141774fdacda83fb0e6a148743ff3b690d91c520321167f7bb6",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/fixtures/spatial-contexts.json",
      "sha256": "b7a6ccaf641b71b198b5782a4139433ac54cdd2797a5684b0f29c2e3bd2c9c48",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/learning-context-policy.json",
      "sha256": "1a651d925304867fa997d153ada912492b20b9be49455042f8ca9c605eafc150",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/learning-domain.schema.json",
      "sha256": "75d41c90bf1127f8b08e8a2623cf61517836d46eee0fb6e0953e1af70421b968",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/learning-sync-contract.json",
      "sha256": "f0a0c2823c5b07871e1efdf1d2e75360bf7847eca46e9720b8a31ac48e55c61f",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/learning-sync-v2.json",
      "sha256": "8abfc00a17fade640e4c07becccacea7881e617befd2f6cae9f9ee5cd2691290",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/pro-curriculum.json",
      "sha256": "9e1926650548dab9bd06d688432a08d29e291d366100f197487633a7ff3cc5cf",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/pro-readings.json",
      "sha256": "14fd66f3c283c1eaa939195be5094ddbc3f62c93d2cef401517a76553f428fc1",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/scientific/double-slit-interference.json",
      "sha256": "8542687ba5c6addafd5a654984bd773a62557b0b21b4b000275fcfa4400712c3",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/scientific/kepler-orbital-mechanics.json",
      "sha256": "254f5d0fce9eadc5c4410bcac7921abb425b6c4968494168cfd74d8aec1603a7",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/scientific/lorentz-force-2d.json",
      "sha256": "1b339170c0d24f85924171f9a02732ebc19b8717cb052cdb5dc5d50a90f775b4",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/scientific/momentum-collisions.json",
      "sha256": "6d1e8fe137f3389e018c745cb3e359b0ff34207a05d35def16ac365c2e001d68",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/scientific/multi-zone-em.json",
      "sha256": "996b6f84c4d863341e67dc80441f7865c6af40da10d7fb92852a90cd11aaf6fa",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/scientific/uniform-electric-field.json",
      "sha256": "d22a472eda63af5815183e961bf38fa98c30d14c950e86429e4eb40772f22790",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/security/release-evaluation.json",
      "sha256": "0f384a9291c495821fb359cd61293cc2f58924b64c5b7bf74d65f57812994372",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/security/scope-evaluation.json",
      "sha256": "e92f8fa52531ccdb44199d2f1481ecec368149731a1b6224f4c44b18d9696306",
      "kind": "unchanged_original"
    },
    {
      "path": "shared/simulation-controls.json",
      "sha256": "c87c305844597f4572db672144e0871399c4195b20aa7fd90d5849a431f0f80b",
      "kind": "unchanged_original"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/candidate/auth_diagnostics.py",
      "sha256": "2ba28b0711fff90c8c7849f97841d75f59005946341a35d036f33f890384d07d",
      "kind": "R1_candidate_only"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/candidate/continuation_protocol.py",
      "sha256": "12f2ab2a00458007f3ec3c07e8a1c8b30a7dab80dbc9b66457593b9e3a371af2",
      "kind": "R1_candidate_only"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/candidate/integration_tests.py",
      "sha256": "b364372b2782d6a9abeb7ca5c4dd6771c45f5d8883876ff100814b7b08d1de4a",
      "kind": "R1_candidate_only"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/candidate/offline_unit.py",
      "sha256": "2463213ff250f955536f0f5953e59e49205a75bbb6e469549a06b95abf7ab615",
      "kind": "R1_candidate_only"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/candidate/target.py",
      "sha256": "a5232b7ad9af7aa3c832b6a88b01c70ea8ae84852a561d405c9999cd20dfab97",
      "kind": "R1_candidate_only"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1-r1/TEST_CORRECTION.diff",
      "sha256": "d2e97b500bf422d08d60eb1ef01512336e1ddea2fa8ca2d29ce7937926c54497",
      "kind": "immutable_reference_or_review_diff"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/EXECUTION_PLAN.json",
      "sha256": "68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309",
      "kind": "immutable_reference_or_review_diff"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/SOURCE_HASH_CANDIDATE.json",
      "sha256": "065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a",
      "kind": "immutable_reference_or_review_diff"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/execution-20261207-v1/FAILURE_SHUTDOWN_RECEIPT.json",
      "sha256": "9d1c205e908543e1bc3b55849e6e018e1699fc873321325ec213c105a0209ae1",
      "kind": "immutable_reference_or_review_diff"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/execution-20261207-v1/PRESERVATION_ACCEPTANCE.json",
      "sha256": "7857d619778d8c9816076310b200d380038ac11c7f11d8e5f1261a3e93fae4c8",
      "kind": "immutable_reference_or_review_diff"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/execution-20261207-v1/integration.xml",
      "sha256": "9238ee410cf3cd94a1ffeacd2e02364ac9579065898cc197931b1a2ae1e8e87c",
      "kind": "immutable_reference_or_review_diff"
    },
    {
      "path": "docs/data-intelligence-integration/m52-b1/execution-20261207-v1/PROPOSED_TEST_CORRECTION.diff",
      "sha256": "c5f37482e3c2798d7a63618d81351178b9ed943a660ae0344f8f66f609ced345",
      "kind": "immutable_reference_or_review_diff"
    }
  ],
  "binary_pins": [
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
  "execution_ready": false,
  "actual_operator_adapter": "NOT_IMPLEMENTED; additional fixture review required",
  "credentials": "Not read, regenerated or included",
  "candidate_changes": "Only diagnostic test/helper is applied in candidate; offline protocol helper is separate proposed operator support, not an activated operator"
}
```

## Actual offline unit log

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
Ran 29 tests in 0.007s

OK
```
