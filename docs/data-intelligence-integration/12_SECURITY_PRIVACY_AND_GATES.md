# Security, privacy and owner gates

## This phase's hard boundary

Phase0 allows source inspection and planning documents only inside docs/data-intelligence-integration. It does not authorize any service start/stop, PostgreSQL connection (including5432/5433/55432/55433), initdb, migration, SQL write, credential file read, real Google request, invitation/session creation, anonymous-history import, official Judge execution, paid API/search, cloud operation, dependency installation, Git operation or deployment. No such action was performed. Original academic files/models/manifests and existing owner work remain untouched.

M5.2 Gate DB v2 remains the governing proposal, not an approved execution. Its exact proposed target is PostgreSQL major17, data `/Users/mingyi/.local/share/vibelearning-ai/postgres17`, private socket `/Users/mingyi/.local/run/vibelearning-ai`, port identifier55432 with **no TCP**, database vibelearning_beta, owner vl_migrator, runtime vl_beta_app, inviter vl_beta_inviter and dedicated bootstrap vl_bootstrap. Runtime roles are NOSUPERUSER/NOBYPASSRLS/NOCREATEDB/NOCREATEROLE/NOREPLICATION, no extra memberships. Existing5432/5433 and academic databases are not fallback targets.

Source-only local_gate review preserves: reject all inherited PG variables and ambiguous DSNs; exact explicit connection profile; no credential material in DSN/log/history; secure owner/mode/no-follow path checks; separate runtime/operator profiles; owner-verified identity receipt; actual socket/PID/start-time/SQL identity before permitted operations; stop for partial/unknown/preexisting state. Do not create a 'verified=true' escape hatch. Filesystem presence does not prove empty catalog or roles. This phase does not inspect current secret or cluster paths to claim activation readiness.

## Approval gates and exact boundaries

| Gate | What can be prepared now | What needs explicit later approval |
|---|---|---|
| Architecture | These documents, static schemas, feature/metric/event definitions, source hashes | Coding any proposed milestone; no implied execution permission from roadmap |
| M5.2 test reconciliation | Identify stale disposable fixtures and v2 mismatch | Source/test implementation scope; a separate exact disposable DB/service/credential plan before process/SQL integration tests |
| Gate DB | Exact-target plan, current code/grants review and stop conditions | Binary probes/preflight, private directories/credentials, cluster lifecycle, role/database creation, migration through003, ACL/RLS and backup/restore tests as an approved package |
| Identity | Read source and official setup documents | Real Google credential use, actual account admission, invitations, session creation, consent/privacy policy activation |
| M5.3+ schema | Proposed additive ER and dependency/lock/compatibility plan | Exact migration hash/target/backup/acceptance/rollback; revised grants/readiness/activation receipts must be re-reviewed |
| Analytics/events | Contract/fixture/metric design preserving disabled default | New collection/consent/retention behavior, admin aggregate access and real-user data processing |
| ETL / storage | Local provider-neutral design and minimized fixture schemas | New local persistent worker/store configuration; cloud writes/deletes/RBAC/resources separately named and approved |
| ML | Model hashes/contracts and existing receipt review | Actual learner shadow processing, research consent, loading new artifacts, real-data training/evaluation/promotion or new serving infrastructure |
| Adaptive learning | Deterministic rule and user-control design | Product-facing unvalidated risk exposure or intervention experiments; no automatic grades/mastery |
| Deployment / paid services | Cost drivers and review plan | New resource/identity/network/billing/AI/search/official Judge execution/deployment; never bundled into a model or DB flag |

## Trust boundaries and residual risks

- Client state, code/stdout, free text and navigation clicks are untrusted. A client-provided evidence_authority, tenant or event time cannot become trusted merely by passing JSON shape validation.
- BFF/backend selects owner context; FORCE RLS constrains accidental SQL scope but does not defend against a fully compromised trusted service that may choose GUC context. No runtime role may be superuser/BYPASSRLS. Separate administrative capability, allowlisted queries and audit are necessary; invitation management is not generic analytics administration.
- M5.2 identity_bindings and invitation/session lookup tables are non-owner-RLS by design. Preserve constrained ACLs and binding checks. Adding global analytics readers is a distinct sensitive access expansion, not a SELECT grant to normal users.
- Same-OS-user private file separation is not RCE isolation; any future worker principal/OS split needs review. No actual credentials are duplicated into planning material.
- Hash verification does not make arbitrary Joblib safe. Only reviewed bytes and exact environments may deserialize; reject path aliases/symlinks, byte drift and model/environment mismatch before import/load. New public model uploads are out of scope.
- A native browser Python worker is not a production isolation boundary or hard RAM quota. Official Judge remains blocked until independent sandbox/trusted-I/O acceptance; frozen hidden cases never enter analytics/lake/UI.
- Academic 150 forecasts selected/frozen with synthetic Gold references are not product evidence. Do not use them to seed real accounts, label live outcomes or claim fairness/educational effectiveness.

## Data ownership and lifecycle requirements

Operational identity/acknowledged events stay authoritative. Anonymous records are never auto-imported on sign-in. Account progress is purpose-limited; optional analytics and research/training need separate consent and policy versions. Proposed retention periods in05 are not enacted defaults; obtain owner/privacy review before collecting anything new. Pseudonymous identifiers and hashes remain personal where linkable; do not call them anonymous.

Preserve existing record-erase vs account-suspend distinction. Current erase advances generation and preserves login identity; account deletion suspends the product user and retains minimal operational/ownership tombstones; external IdP deletion is not connected. Explain retained billing/security metadata and backup-expiry limits honestly. New tables and exports must extend export_columns/erase_tables and per-owner session/queue invalidation. No stale offline batch or restored backup may resurrect an erased generation.

New outbox, lake, metrics, model features/predictions and recommendation feedback must be registered in an erasure coverage matrix with owner/purpose, physical locations, propagation status/deadline, failure recovery and backup policy. Administrative aggregates require separate access review, minimal cohorts, complementary suppression and protections against repeated-query differencing. Do not expose student rows in an owner dashboard by convenience.

## Stop conditions / decisions still required

Stop an affected later operation on unexpected source hash or role/cluster identity, partial migration, missing backup/restore evidence, secret leakage, unknown consent, unsupported feature range, cross-tenant reference, source/hash mismatch, unreviewed privilege increase, cloud prefix/resource/cost change or security-gate rejection. Do not auto-repair by resetting data, broad grants or switching database. Preserve sanitized error code/evidence and seek a narrowly scoped owner decision.

Owner decisions: approve architecture/next code scope; resolve Part II receipt-named ZIP location if archive custody matters (final payload is verified); review exact v2 disposable-test plan; authorize persistent M5.2 separately; decide optional analytics/research consent and retention; define administrative audience/cohort privacy; choose rule-only goals/plans scope; define valid assessment/hint semantics for real-data features; set SLO/budgets after measurements; approve any future cloud target. No insurance-domain approval remains outstanding; VibeLearning AI is the chosen domain throughout.
