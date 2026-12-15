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
