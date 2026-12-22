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
