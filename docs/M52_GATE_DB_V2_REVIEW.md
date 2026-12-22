# M5.2 Gate DB v2 Security Review

Date: 2026-11-23. Plan: **m52-local-activation-v2**.
Repository: `/Users/mingyi/Projects/vibelearning-ai`.
Branch: `feat/release-hardening-scientific-qa`.
HEAD: `2f21b19f5ea413a7e781939c8911c711f9b5da0f` (unchanged).

## A. Executive Summary

The five pre-approval findings are addressed at the code, isolated-test and
procedure-design levels. This is an engineering approval package, **not a
completed database activation**. No PostgreSQL connection, PostgreSQL command,
migration, secret read, Google authentication, invitation, service start, Azure
operation, installation, commit, push or deployment was performed.

The implementation adds a standard-library-only local boundary module and
optional per-transaction guards in the existing PostgreSQL repository. Only the
M5.2 local composition opts into the strict profile; the generic repository API
remains usable by existing separately configured callers. Account composition
requires a private owner-verified identity receipt and runtime-only credential
file before pool creation; the first verified transaction precedes IdP discovery.
Invitation administration uses hidden TTY password entry and verifies its live
target before writes. Failures do not choose a different database.

The authoritative grants now use column-level UPDATE, preserve row-locking
permissions, reject ambiguous existing ACLs/ownership/memberships and check
negative effective privileges plus 12 owner tables' FORCE RLS flags. The new
fresh-catalog SQL is inspection-only. Neither SQL script was executed or validated
by a PostgreSQL server in this task. No dependency or migration was changed.

The activation guide deliberately replaces v1's ready-to-paste write commands
with a staged procedure and mandatory stop conditions. It is not an automatic
activation/recovery executor. Owner approval and later real target diagnostics
remain necessary before any persistent operation.

## B. Five-Finding Closure Matrix

| Original finding | Fix | Evidence | Residual risk | Status |
|---|---|---|---|---|
| Shared app/inviter passfile | Four distinct reserved paths; Web receives only one exact app row; administrators default to hidden interactive entry | `local_gate.credential_path`; `invite_admin.main`; guide C4; credential/path tests | Same OS UID can read/replace owner files or processes; split files are not an RCE boundary | Addressed in code/design; real authentication NOT EXECUTED |
| Incomplete preflight and ambiguous partial setup | One ordered version/binary/path/config/catalog preflight; exclusive creation requirement; FRESH/PARTIAL/RESTART/UNKNOWN; A–G recovery table | `filesystem_preflight`, `checked_path`, `classify_state`; guide C2/C3/C5 | Binary evidence must be obtained honestly later; filesystem checks cannot establish catalog emptiness; no automated recovery | Addressed in design and isolated filesystem tests |
| libpq redirection / weak cluster identity | Reject all inherited PG names; exact four-field profiles before connecting; private receipt/data inode/PID/socket/start-time checks; first SQL verification before writes | `connection_parameters`, `validate_live_files`, `verify_connection`; account composition and optional repository guard | Post-connect verification is defense in depth; same-UID malicious replacement and privileged concurrent administration remain outside this boundary | Addressed in code/design; real server identity NOT EXECUTED |
| Broad grants / inconsistent minimum-grant docs | Narrow UPDATE columns; lock capabilities retained; invitation INSERT/revoke excluded from Web; ownership/membership/PUBLIC/column/default ACL review; old broad example withdrawn | Sole `M52_ACTIVATION_GRANTS.sql`; matrix below; `M52_DATABASE_MIGRATION.md` | Actual PostgreSQL permission behavior/negative cases must be verified after separate approval; trusted BFF can select owner context | Addressed statically; real ACL/RLS tests NOT EXECUTED |
| pg_tables-only empty check / inadequate recovery | Ownership-dependency inventory, namespaces, relations, routines, types, extension members and additional object catalogs; any history stops; controlled forward-only recovery | `M52_GATE_DB_PREFLIGHT.sql`; guide C2/C5; static coverage tests | Stock template0/plpgsql baseline must be checked on actual PG17; modified system templates/catalogs are not silently adopted | Addressed in proposed SQL/procedure; actual inventory NOT EXECUTED |

“Addressed” means reviewable engineering remediation, not proof that a persistent
installation has passed. No prior disposable test count is presented as v2 evidence.

## C. Exact Approved-Target Proposal

The heading denotes the target proposed for approval; **it is not approved**.

| Item | Exact proposal |
|---|---|
| PostgreSQL | Major 17; previously reported 17.11, actual binary/version probe deferred |
| Binary prefix | `/opt/homebrew/opt/postgresql@17/bin`; resolve/pin a verified version under `/opt/homebrew/Cellar/postgresql@17/<version>/bin` |
| Data directory | `/Users/mingyi/.local/share/vibelearning-ai/postgres17` |
| Data parent | `/Users/mingyi/.local/share/vibelearning-ai` |
| Unix socket directory | `/Users/mingyi/.local/run/vibelearning-ai` |
| Port | 55432 socket identifier; listen_addresses empty; no TCP |
| Log | `/Users/mingyi/.local/share/vibelearning-ai/postgresql17.log` |
| Private directory | `/Users/mingyi/.config/vibelearning-ai/m52` |
| Owner-reviewed receipt | `/Users/mingyi/.config/vibelearning-ai/m52/cluster-identity.json` |
| Optional later Web configuration | `/Users/mingyi/.config/vibelearning-ai/m52/runtime.env`; separate Google gate |
| Database / owner | `vibelearning_beta` / `vl_migrator` |
| Bootstrap connection | Explicit same socket/port, database `postgres`, role `vl_bootstrap` |
| Migration/runtime/inviter | Explicit same socket/port, database `vibelearning_beta`, roles `vl_migrator` / `vl_beta_app` / `vl_beta_inviter` |
| Migration target | Explicit revision `003`; graph 001→002→003 |

No contact with existing 5432/5433 instances is necessary or permitted. Path state,
server status, actual installed binary version, roles and database existence were
not probed in this remediation. Prior observations of absence are not reused as
current preflight PASS. Owner configuration of Google Console is reported, not
independently verified authentication.

001 uses owner RLS on nine tables; 002 adds revoked_tokens/rate_counters owner
RLS and creates ai_operations; 003 adds FORCE RLS lesson_progress, account lookup
tables, content revisions and additive learning constraints. All three SQL files
are byte-identical to the start of this remediation. 003 changes learning only;
the full fresh chain also creates ai_operations, without granting runtime access
or enabling external AI. Alembic requires an injected connection and transactional
DDL; there is no environment-driven implicit migration connection.

## D. Credential Boundary

| Process/profile | Authentication material permitted | Not passed / not created by default |
|---|---|---|
| Web runtime | `.../m52/runtime.pgpass`, one exact vl_beta_app row; private receipt; later separately approved runtime.env | No inviter/migrator/bootstrap credential, no PG environment variables |
| Invitation CLI | Hidden interactive vl_beta_inviter password; non-secret exact profile | `.../m52/inviter.pgpass` reserved only; no Web config or stored administrator password |
| Migration operator | Separately authorized hidden vl_migrator entry | `.../m52/migration.pgpass` reserved only; no app or invitation credential |
| Bootstrap operator | Hidden entry for the new cluster's vl_bootstrap | `.../m52/bootstrap.pgpass` reserved only; never delivered to Web |

All four full paths are under `/Users/mingyi/.config/vibelearning-ai/m52/`.
The helper refuses stored operator-profile credential access. The old combined
`pgpass` is not read, converted, removed or trusted. No current secret file was
opened; only synthetic test fixtures were read in credential tests.

Future creation must reject existing files and symlinks, require private parent
ownership/modes, and use exclusive no-follow dirfd creation (guide C4). No real
credential writer was run. No password manager dependency is introduced.

This separation prevents accidental handoff and ambient credential selection.
It does **not** prevent arbitrary execution under the same OS account, malicious
owner processes, memory inspection or a compromised bootstrap administrator.
The identity receipt is local attestation, not a signed external identity proof.
Bootstrap must verify actual system identifier and data_directory before issuing
it. Runtime binds that trusted setup to private files, data device/inode,
matching PID/socket locks, server start time and SQL properties. It does not
obtain superuser/pg_read_all_settings merely to inspect control data. Stronger
OS service-account separation remains a future independently reviewed option.

## E. Privilege Matrix

Abbreviations: S=SELECT, I=INSERT, U=UPDATE, D=DELETE. `all` describes a table-level
capability; protected owner fields are still controlled by RLS where applicable.
Column U lists are exact; privileged operator capability is not a Web permission.

| Role | Schema | Table | Operation / required columns | Current code reference |
|---|---|---|---|---|
| app | public | alembic_version | S(version_num) | `runtime.LearningRuntime.readiness` |
| app | learning | content_revisions | S(activity_id, content_revision, assessment_revision, lesson_id, release_id) | `runtime.readiness`, `account_repository.AccountLearningService` |
| app | learning | identity_bindings | S/I(subject_hash, tenant_id, user_id); no U/D | `bff.BFFIdentity.callback` |
| app | learning | users | S; I(tenant_id,id); U(status,generation) | `bff.callback`; `postgres.PostgresLearningService.transaction/erase`; `identity.IdentityService.delete_account` |
| app | learning | invitations | S; U(accepted_at,user_id,subject_hash); **no I/D/revoked_at U** | `bff.callback`, `authenticate_request`; `account_repository.transaction` |
| app | learning | app_sessions | S/I/D; U(expires_at) for shared row lock | `bff.callback/authenticate_request/signout`; `account_repository.transaction` |
| app | learning | login_transactions | S/I/D; no U | `bff.start/callback` single-use consume |
| app | learning | learning_sessions | S/I/D; U(state_version,state,ended_at) | `postgres.create/ingest/erase`; `account_repository.create/ingest` |
| app | learning | learning_events | S/I/D; no U | `postgres.ingest/export/erase`; `account_repository.ingest` |
| app | learning | assessment_attempts | S/I/D; no U | `account_repository.ingest/export/erase` |
| app | learning | learning_progress | S/I/D; U(progress_version,last_activity_at,derived_state) | `postgres.ingest/export/erase` |
| app | learning | lesson_progress | S/I/D; U(stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at) | `account_repository.ingest/dashboard/export/erase` |
| app | learning | rate_counters | S/I/D; U(count) | `postgres.transaction` admission counter UPSERT/expiry cleanup |
| app | learning | user_preferences | S/I/D; U(language,updated_at) | `postgres.preferences/export/erase` |
| app | learning | feedback | S/I/D; no U | `postgres.feedback/export/erase` |
| app | learning | deletion_receipts | S/I; no U/D | `postgres.erase` generation receipt |
| inviter | learning | invitations | S; I(id,tenant_id,email_hash,expires_at,created_by); U(revoked_at) only | `invite_admin.main` create/revoke |
| inviter | learning | app_sessions | S/D only | `invite_admin.main` revoke sessions |
| inviter | learning | users | S; U(generation) for row lock | `invite_admin.main` matching user lock |
| migrator | public/learning/ai_operations | Migration-owned objects | Owner DDL, migration metadata and explicit grant stage only | `migrations.migrate`, Alembic env, 001–003; never Web |
| bootstrap | dedicated cluster only | Roles/database/config/catalog | Administrative privilege under approved setup/lifecycle only | Guide C2/C3, not an HTTP route |

`app` = vl_beta_app; `inviter` = vl_beta_inviter. Nonowner runtime roles have
CONNECT only at database level, USAGE on required schemas, no CREATE/TEMP,
TRUNCATE, REFERENCES, TRIGGER, migration writes or ai_operations grants. The
BFF role does not need legacy bearer revoked_tokens privileges: BFF has its own
opaque-session signout. Neither role receives ai_usage_ledger access.

The SQL SELECT grants are table-level for these backend-only reads (thus broader
than individual listed read columns); INSERT is table-level except users and
inviter invitations. No unsupported claim of per-query/per-column read isolation
is made. Column-level UPDATE removes unused mutation of IDs/ownership/revisions.
The named lock columns remain actual write capabilities; PostgreSQL does not
provide a lock-only grant. They are not described as physically read-only.

The grant script checks role presence/LOGIN/privileged flags; any membership;
application ownership through pg_shdepend; clean table/column/schema/database ACL
baseline and default ACLs; effective CREATE/TEMP and forbidden table/column rights;
12 owner tables' RLS/FORCE flags. PUBLIC database privileges and public schema
privileges are deliberately removed only on the verified new target. Unexpected
existing grants are rejected, not silently revoked into compliance. Operator
receipts must also record complete expected-versus-actual privileges/policies,
including denied tables, functions, schema ownership and default grants. Actual
catalog and permission tests remain NOT EXECUTED.

Authentication lookup tables (identity_bindings, invitations, app_sessions,
login_transactions) intentionally remain trusted-backend global lookups. They
are not client DB APIs or owner-RLS tables. The 12 owner tables retain existing
USING/WITH CHECK owner policies and FORCE RLS. Trusted backend compromise can
select another owner context: RLS is not a defense against arbitrary BFF SQL.

## F. Preflight and Recovery

The authoritative ordered procedure is guide C2–C5. Filesystem checks precede
connections; strong bootstrap identity and catalog checks precede writes.
Database emptiness is checked in the same held migration connection before
migration, not inferred from paths or a connection to another database.

- FRESH: none of the dedicated resources exists; expected ancestors/binaries
  verified. Role/database absence and catalog checks are still pending.
- PARTIAL: some resources exist, or a complete-looking tree lacks a verified
  activation. **Stop**, preserve evidence, require manual diagnosis.
- RESTART: completed prior owner-verified identity/config/catalog/ACL receipts,
  exact unchanged target, explicit known running/stopped state. No initdb.
- UNKNOWN: symlink, wrong owner/mode/binary/config/socket/PID/identity or conflicting
  state. **Stop**; no fallback or automatic deletion/permission repair.

`filesystem_preflight` intentionally cannot mark an existing tree RESTART.
The pure state helper tests the classification rules; actual RESTART requires
separately authorized inspection of the prior verified receipts and live state.
Binary evidence validation is not a binary probe. No real preflight PASS is claimed.

Fresh SQL inventories owned objects through pg_shdepend and explicitly checks
schemas, all relation kinds (including views/matviews/sequences), routines,
types, extensions/default plpgsql membership, default ACLs, event triggers,
FDWs/servers, publications/subscriptions, large objects, labels and DB role
settings. Default public namespace and stock plpgsql objects are explicit
exceptions; migration history is not. A changed template, unsupported baseline
or lack of catalog visibility fails closed, with no repair/import.

A–G failure-specific evidence, stop rules and owner approvals are tabulated in
guide C5. All can be candidates for **reviewed forward** recovery, not automatic
retry. Interrupted migration must be inspected for its committed outcome; do not
stamp history or replay raw SQL. No transaction spans initdb, role creation,
CREATE DATABASE, migrations and grants. Existing cluster/data/roles/passwords
are never recreated merely because a later stage failed.

## G. Test Evidence

Only isolated/static checks were run. Exact command (repository root):

```sh
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -m unittest discover -s backend/tests -p test_m52_gate_v2_unit.py -v
```

Final isolated-suite result: **42 tests passed, 0 failed, 0 skipped**. Initial
38-test run also passed; it is a development checkpoint, not another 38 final
tests. Expanded cases cover four profiles, inherited libpq variables, wrong
socket/port/database/role, redaction, no implicit defaults, credential separation,
0600/0700 permissions, wrong owner, symlinks/dangling/ancestor links, hard links,
existing-path refusal, single-role passfile, FRESH/PARTIAL/UNKNOWN state behavior,
restart attestation requirement, evidence shape, fake SQL target/privilege checks,
pre-write guard ordering, dynamic lesson-update column consistency and SQL
inventory coverage. Tests explicitly prove a Unix socket connection and child
process launch are rejected by the installed audit hook.

The test module loads only local_gate by file; it does not import app.main,
psycopg, pytest conftest, PostgreSQL fixtures, dotenv or an identity provider.
Mock connections return in-memory rows. The module's runtime code uses only
stdlib and does not start processes/connections or write files. Filesystem tests
create/remove private temporary **synthetic placeholders**, not real credentials
or PostgreSQL clusters. These are not live identity or SCRAM tests.

| Check | Actual status | Scope / limits |
|---|---|---|
| Isolated suite above | PASS — 42/42 | No external network/process execution permitted |
| AST syntax | PASS — 10 Python files | Five changed/new Python files, runner, env, three revision wrappers; no imports executed |
| `git diff --check` | PASS — exit 0 | Tracked worktree whitespace; untracked files separately reviewed |
| Migration 001/002/003 SHA-256 | PASS — unchanged | Compared against start-of-task snapshot |
| Unrelated tracked/untracked file integrity | PASS | Before/after snapshot comparison; no unrelated hash changed |
| Source secret-pattern review | PASS — 0 scoped pattern matches; 0 trailing-whitespace lines | Scoped source/document checks only, not proof that arbitrary secrets cannot exist; real secret files not read |
| Real binary version / dedicated filesystem state | NOT EXECUTED | No PostgreSQL binary or live target probe |
| Fresh SQL / grants syntax and execution on PostgreSQL | NOT EXECUTED | Static review only, no server parser/permission claim |
| Real cluster/SCRAM/migrations/ACL/RLS/locking | NOT EXECUTED | Requires future separate authorization |
| Historical full backend/frontend/E2E suites | NOT EXECUTED | May start DB/browser services; cannot run under this task |
| Real Google authentication / invitations | NOT EXECUTED | Console setup is not credential-use authorization |
| Azure / academic / 5432 / 5433 | NOT EXECUTED | No access permitted or performed |

Reproducible static syntax/whitespace commands (no application import):

```sh
PYTHONDONTWRITEBYTECODE=1 python3 - <<'STATIC'
import ast
from pathlib import Path
files = [Path('backend/app/learning_sync') / (n + '.py') for n in
         ('local_gate','account_config','postgres','invite_admin','migrations')]
files += [Path('backend/tests/test_m52_gate_v2_unit.py'), Path('backend/alembic/env.py')]
files += sorted(Path('backend/alembic/versions').glob('00*.py'))
for p in files:
    ast.parse(p.read_text(), filename=str(p))
print('AST PASS:', len(files), 'files')
STATIC
git diff --check
```

The existing disposable activation-grant fixture uses another temporary port and
CLI target. The new exact-target guards intentionally reject those old inputs.
Those historical passing counts are not carried forward. A future approved
integration harness must explicitly separate real target-boundary checks from
business/ACL tests with synthetic temporary target injection; production guards
must never be disabled to activate an unverified service. This task does not
assert the old PostgreSQL integration suite passes unchanged.

## H. Source Integrity

Start-of-task worktree was already dirty with M5.2 implementation and untracked
screenshots. It was not reset or committed. Only the following files were added
or edited by this remediation:

1. `backend/app/learning_sync/local_gate.py` — new pure guards.
2. `backend/app/learning_sync/account_config.py` — guarded local composition.
3. `backend/app/learning_sync/postgres.py` — optional guard/driver keyword injection.
4. `backend/app/learning_sync/invite_admin.py` — exact-profile interactive authentication.
5. `backend/tests/test_m52_gate_v2_unit.py` — new isolated suite.
6. `docs/M52_GUIDED_LOCAL_ACTIVATION.md` — replaces unsafe v1 procedure.
7. `docs/M52_ACTIVATION_READINESS.md` — v2 scope/evidence/approval checklist.
8. `docs/M52_ACTIVATION_GRANTS.sql` — narrow sole grant authority.
9. `docs/M52_DATABASE_MIGRATION.md` — withdraws broad minimum-grant example.
10. `docs/M52_GATE_DB_PREFLIGHT.sql` — new inspection-only inventory.
11. `docs/M52_GATE_DB_V2_REVIEW.md` — this review.

Approval-critical SHA-256 values are recorded below. The report does not embed
its own checksum (self-reference). Hash it externally when approving. A hash
change requires review; no permission to execute is implied by matching hashes.

| File | SHA-256 |
|---|---|
| `backend/app/learning_sync/local_gate.py` | `c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4` |
| `backend/app/learning_sync/account_config.py` | `ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51` |
| `backend/app/learning_sync/postgres.py` | `a8e526295fdf1a160ccb86ce901b4de91f9a72bb8012c00f037beb11abc6453c` |
| `backend/app/learning_sync/invite_admin.py` | `13752f208bd03fb0df7208b2975b24090e453051e0a11315bf2e6239f6fea44e` |
| `backend/tests/test_m52_gate_v2_unit.py` | `d49cf7bf5e7860d589db466c8a10803a724e7b1a0554e5da02da833e0a1a7751` |
| `docs/M52_GUIDED_LOCAL_ACTIVATION.md` | `505a3b7891b70c0702f975d1965cc634f327c8eb38100681b7407d8d94526075` |
| `docs/M52_ACTIVATION_READINESS.md` | `06ec253319eadef515960cd78ac926db9fa262ba1296198157bd447f5fa05de5` |
| `docs/M52_ACTIVATION_GRANTS.sql` | `36fd7fe9d0b55f33cd33d17253afb33469b47a06ffd332bbafffbb72b8331dd3` |
| `docs/M52_DATABASE_MIGRATION.md` | `05a4a34e2c57eb137885349a428e718037e37d31ea2003ca4d60dae48f3f0b50` |
| `docs/M52_GATE_DB_PREFLIGHT.sql` | `bf1d4f95848d7c0e99cd3f81b75a83d6351a725687ecdc93e7b4ba93ace9b7ee` |
| `backend/app/learning_sync/migrations.py` | `01acfc810d9239c5d2c292f42fb6390f7ddd9d17d3a2bdf287345114bb8f7c9c` |
| `backend/alembic/env.py` | `7f72e5fe13242e28ece30a675075b8603f9f1de8033b74d2a722e6ea31a7fe72` |
| `backend/migrations/001_learning.up.sql` | `c75fa6a6950e325e242ab19bec4b300bfa44385706f0723afe892b0b5bc5a7e9` |
| `backend/migrations/002_operations.up.sql` | `28082ecad42a56ac408f61c92f00a51d65ccb422eef32764ae86e8209f11e7e5` |
| `backend/migrations/003_account_learning.up.sql` | `dadd926aee7c5d4759d3b6e6b8728807478a597b94840df7a16073262ffc155f` |
| `backend/alembic/versions/001_foundation.py` | `caea9f46ffca7a34075a088ac004e9261e81e7889709f28d6e7eea60d685d0ee` |
| `backend/alembic/versions/002_operations.py` | `ad0eeec126d10c0b98a32d2b13ecc92b7e78d514237933296a3de80897c5b8c9` |
| `backend/alembic/versions/003_account_learning.py` | `cd09b1bb3cffeaf1c1f9ed8af76903dd611543cd485206842dd96d2e4f169d32` |

## I. Remaining Owner Decisions

1. Review and explicitly authorize, or reject, **m52-local-activation-v2** and
   its exact hashes/target. No prior v1 proposal is treated as approval.
2. Decide on versioned binary/hash inspection, exclusive dedicated directory and
   credential creation, bootstrap hidden-entry auth and private cluster lifecycle.
3. Authorize verified bootstrap catalog/config/system-identifier diagnostics,
   role absence checks, atomic role creation, separate database creation, fresh
   migration to 003, sole grant script and actual privilege/locking/identity tests.
4. Review actual template0/plpgsql baseline and catalog visibility on PG17; stop
   if it differs. Require verified receipts before classifying RESTART.
5. Approve a specific forward-recovery plan if ANY partial/unknown state exists;
   neither old v1 nor a general DB approval permits overwriting existing state.
6. Separately authorize future adapted disposable integration tests if desired;
   no such tests were run in this remediation.
7. Real Google credential/configuration use, Web sessions, named invitations,
   deletion, AI/Judge execution, cloud resources and deployment remain separate
   gates. Owner Console setup does not authorize any of these operations.

## J. Final Verdict

**READY FOR OWNER APPROVAL** — for review of the v2 engineering/procedure
package only. **Gate DB remains unapproved and unexecuted.** This is not a
production-readiness or real-PostgreSQL PASS.

All five findings have explicit code/design remedies and isolated evidence.
Remaining empirical validation (actual PG17 baseline, SCRAM, SQL execution,
effective grants, RLS/locking, live identity and recovery) requires the later
approved environment. A failing real check must stop activation; do not weaken
checks or substitute old historical results. No new dependency, migration edit,
production configuration change, database change, secret read, mutating Git operation or
deployment was used to obtain this verdict.
