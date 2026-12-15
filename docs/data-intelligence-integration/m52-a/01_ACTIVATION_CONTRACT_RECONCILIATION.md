# Activation contract reconciliation

Date: 2026-12-07. Scope: source/pure/mock only. This supplement supersedes no historical authorization. The owner authorizes M5.2-A code/test hardening, **not Gate DB**. The Phase0 next-task prompt's request for code-scope approval is satisfied by the new attachment; all separate infrastructure/identity gates remain in force.

## Exact current contracts

| Dimension | Required contract and authority | This milestone |
|---|---|---|
| Database | `vibelearning_beta`, PostgreSQL major17; no current cluster identity asserted | No connection |
| Transport | Private Unix socket `/Users/mingyi/.local/run/vibelearning-ai`, explicit port identifier55432, TCP listen_addresses empty | Guard unchanged; synthetic unit inputs only |
| Data / log | `/Users/mingyi/.local/share/vibelearning-ai/postgres17`; sibling `postgresql17.log` | No inspection of private state or lifecycle |
| Bootstrap | `postgres` / `vl_bootstrap`; separately authorized isolated-cluster administrator | Not activated; not delivered to web |
| Migrator | `vibelearning_beta` / `vl_migrator`; non-superuser/non-BYPASSRLS/non-CREATEDB/non-CREATEROLE/non-replication, no memberships | No operator execution |
| Runtime | `vibelearning_beta` / `vl_beta_app`; nonowner, no privileged flags/memberships | Exact target rejected before pool construction for wrong DSN |
| Inviter | `vibelearning_beta` / `vl_beta_inviter`; distinct interactive operator, no web invitation creation | No CLI execution or invitation |
| Parameters | Exact four DSN keys host/port/dbname/user; no inherited PG*, password/service/options/hostaddr/multi-host/default target | Existing `local_gate.connection_parameters` unchanged |
| Files | Private directories0700/files0600, owner and ancestor checks, symlink/hardlink refusal | Existing42-test suite uses temporary synthetic placeholders |
| Identity | Private `cluster-identity.json`, plan `m52-local-activation-v2`, expected system ID from future verified bootstrap; data device/inode, PID/lock/socket/start-time match | No receipt minted; academic system ID is not reused |
| Credentials | Runtime-only exact one-row runtime.pgpass; operator hidden TTY entry, no shared/admin passfile | No private file read; tests mock file boundary with synthetic values |
| Schema | Legacy bearer002/003, account exact003; unknown004 rejected | Centralized Python admission constants; no expanded set |
| Registry | Exactly four revision1 rows, lesson IDs/release `m52-2026-11-23` | No extra activity/revision permitted |
| Grants | Sole `docs/M52_ACTIVATION_GRANTS.sql`, clean baseline, precise column UPDATE rights; separate inviter; no CREATE/TEMP/ai_operations access | SQL unchanged and not executed |
| RLS |12 owner tables FORCE RLS; tenant/user GUC and owner-bound SQL | Source/guard tests only, not live enforcement proof |
| Failure | Missing config returns no runtime; wrong target/files/identity before IdP; connected mismatch closes pool; no migration/SQLite fallback | Pure mocked rejection tests pass |

Role profiles are in `backend/app/learning_sync/local_gate.py:PROFILES`. Bootstrap setup is privileged and separately reviewed; `verify_connection` is used by web/inviter and is not a bootstrap privilege-grant API. Receipt data and binary fingerprints must be obtained by an approved future probe, not invented from source.

## Historical fixture mismatch and disposition

| Existing fixture | Actual behavior | Disposition |
|---|---|---|
| `backend/tests/test_m48_postgres.py:cluster` | Initializes temporary PostgreSQL with trust, default5432 socket identifier, roles m48_owner/m48_app | Not executed. Generic repository coverage is not Gate DB acceptance. No changes to hide this fact. |
| `backend/tests/test_m52_account.py:account` | Inherits cluster and constructs injected service/Mock IdP directly | Database-dependent; not a pure test merely because IdP is mocked. Not executed. |
| Same file `test_actual_main_composition_uses_dedicated_postgres` | Supplies temporary socket/m48_app, omits explicit55432, invokes configured_runtime and invitation CLI | Expected rejection under v2. A stale integration expectation, not evidence to loosen production guards. |
| `backend/tests/test_m52_activation_grants.py` | Applies grant SQL on wrong port/identity and runs CLI without real interactive contract | Must be redesigned under a separately approved exact disposable plan. Not executed or relabeled as passing. |
| `backend/tests/test_m52_browser.py` | DB and browser service lifecycle | Not executed. |
| `backend/tests/test_m52_gate_v2_unit.py` | Stdlib file/fake SQL tests, installed network/process audit hook | Current42 PASS in its own process. |
| New `m52_foundation_unit.py` | Real repository/runtime methods with minimal recording fakes, no app.main or DB fixtures | Current33 PASS; no substitution for SQL constraints/RLS. |

The old invalid-checkpoint pure functions inside the DB fixture module were not collected: importing that file pulls DB fixtures and other application modules. New independently scoped tests reuse actual contract functions without importing those fixtures.

## Changes and approval hashes

Two existing candidate files contained owner changes before this task: `runtime.py` (tracked dirty) and `account_repository.py` (preexisting untracked). Changes are surgical additions; `TASK_PATCH.diff` records this task only. `schema_contract.py` is new. No gate/SQL/grant/IdP/inviter source was edited.

Runtime is a new dependency of `schema_contract.py`; its new source hash must be reviewed for any later activation. The old v2 source-hash table remains historical, not silently reissued approval. `SOURCE_CHANGE_RECEIPT.json` gives before/after hashes and new dependencies. Even an unchanged grant hash does not authorize execution.

## Safe future integration-test proposal — not executed

A disposable cluster is not needed for M5.2-A source acceptance. If requested later, first approve a **new exact target profile** and scratch path/roles/version/transport/credential lifecycle. Keep generic repository tests on explicitly injected disposable connections; test v2 DSN/file/receipt guard behavior separately with pure fixtures. Do not run the old main/CLI fixture by monkeypatching away production guards. A true configured-runtime test must preserve verified target/identity/SCRAM/grants and use only an approved synthetic IdP transport. No paths, cluster or credentials are created by this proposal. Persistent55432 and unrelated5432/5433/55433 remain prohibited.
