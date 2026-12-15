# Schema compatibility and evolution boundaries

## Implemented admission matrix

| Runtime |002|003 exact registry|003 missing/extra/wrong registry|004/unknown/missing head|
|---|---|---|---|---|
| Legacy bearer resource server |Accept|Accept|Does not consult account registry|Reject503 migration_required|
| Account BFF |Reject503|Accept|Reject503 content_registry_unavailable|Reject503 migration_required|
| v2 grant plan |Reject|Requires exact003 **plus target/ACL/role/RLS gates**|Grant SQL does not substitute for application registry readiness|Reject|

`backend/app/learning_sync/schema_contract.py` centralizes only the current Python admission definitions. SQL retains its independent literal003 guard to remain a standalone reviewable approval artifact; a static cross-check belongs in future migration review, not dynamic expansion. `runtime.py` selects the branch using existing authenticate_request capability detection. Unknown versions never use >= or lexicographic comparison.

Registry identity now reads explicit named fields, so equivalent mapping insertion order no longer causes a false-negative readiness check. For psycopg's actual ordered projection behavior this is equivalent. Four required rows/revision/release remain exact; tests reject missing/extra/wrong values. Changing a catalog revision alone does not widen admission.

## Complete dependency inventory

`SCHEMA_DEPENDENCY_INVENTORY.json` contains61 source references for head checks, fixed projections, erase inventories, grant boundaries and positional inserts. It scans backend/app, backend/alembic, backend/migrations and scripts, plus the two authoritative gate SQL documents. Historical tests/guide checks are classified in01, not counted as new live schema checks.

| Dependency | Source | Current impact / disposition |
|---|---|---|
| Schema heads / content readiness | learning_sync/runtime.py, new schema_contract.py | Centralized exact existing Python sets; SQL stays pinned003 |
| Runner / wrappers | learning_sync/migrations.py; backend/alembic/env.py; versions001–003 | Explicit caller-supplied connection; transactional DDL;003 destructive downgrade raises. No new migration authored/reserved. |
| Content session lookup | account_repository.create/progress_row/ingest | Four anchors; literal revision1 query/write paths; not generic publication support |
| Positional live bearer writer | learning_sync/identity.py:IdentityService.signout | `INSERT INTO revoked_tokens VALUES...`; unchanged, future explicit-column patch before table expansion |
| Positional test/reference writers | learning_sync/service.py | SQLite rate counters/events/progress/receipts/preferences/feedback; not PostgreSQL activation fallback |
| Positional operations seed | backend/migrations/002_operations.up.sql | Frozen historical migration; do not edit to prepare future columns |
| Fixed export | postgres.EXPORT_COLUMNS; account_repository.PROGRESS_COLUMNS/export_columns | Account sessions fixed here; base002 projection untouched |
| Fixed session read projection | postgres.session/create/read | Existing response omits two v2 revision fields; not expanded in this export-only patch. Future API version review needed if clients require them. |
| Erase coverage | postgres.erase_tables; AccountLearningService.erase_tables; identity.delete_account | Existing seven account learning tables; no future lake/assets/prediction deletion claimed |
| Grants / RLS / ownership | docs/M52_ACTIVATION_GRANTS.sql | Literal003, explicit12-owner-table inventory, clean ACL/default/membership checks and narrow column UPDATE. Unchanged. |
| Receipt/source hashes | docs/M52_GATE_DB_V2_REVIEW.md and local_gate.validate_live_files | Historical hashes not rewritten; new source dependency requires review before activation |
| Startup | account_config.configured_runtime; main lifespan; LearningRuntime.readiness | Explicit opt-in; checks precede IdP; no implicit migrations; failed account startup does not make anonymous data persistent |
| Fixtures | test_m48_postgres/test_m52_account/test_m52_activation_grants | Old temporary target assumptions incompatible with v2; empirical validation deferred, not bypassed |

## Proposed future additive protocol — NOT IMPLEMENTED

1. Version a compatibility manifest describing exact schema heads, capabilities, registry release/revisions, supported read/write/export shapes and grant fingerprints. No automatic adoption of a new head or catalog row.
2. Review migration transaction/locks/backfill, RLS/FK/owner/generation impact and operator authorization independently. Pin source/SQL/runner/grants plus dependency closure and binary evidence in an owner-reviewed approval receipt; do not let application code mint approval.
3. Test prior supported and new states in independently approved isolated databases. Verify known-old readers against explicit additive response fields, allowlisted export shape and unknown-version rejection.
4. Coordinate content publication and scoring coverage, revision registration, admission, application writer/reader changes, erase/export/retention, grants and rollback. Four-row exact readiness can change only after this review, not by appending catalog content.
5. Prefer disable-new-writes/feature rollback with preserved data.003 downgrade is intentionally not destructive automation; future schema rollback requires reviewed backup/restore or forward correction. No automatic downgrade of live learner data.

This is a design protocol, not a new version identifier, SQL migration or permission to activate any target.
