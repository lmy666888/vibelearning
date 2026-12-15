# M5.2 Database migration and ownership

## Scope and evidence

Additive Alembic revision `003` follows `002`. Historical `001_learning.up.sql` and `002_operations.up.sql` are unchanged. Tests migrate **disposable Unix-socket PostgreSQL only**. No personal, academic, or production database was migrated.

New relations:

| Table | Purpose / integrity |
|---|---|
| `learning.invitations` | Normalized email SHA-256, expiry/revocation/acceptance, operator attribution; stable subject binding after acceptance; accepted user and subject must coexist |
| `learning.app_sessions` | SHA-256 of random opaque cookie, generation/expiry; owner-qualified invitation FK; owner and expiry indexes |
| `learning.login_transactions` | Five-minute state/browser/nonce hashes and encrypted PKCE verifier; single-use atomic consume; expiry index |
| `learning.content_revisions` | Four immutable activity + content + assessment revision triples, unique lesson identity and release ID |
| `learning.lesson_progress` | Per-owner/per-version projection of the **existing** `learning_events`; not another event source; bounded checkpoint, stages, attempts and formative completion |

Existing sessions gain nullable content/assessment revisions and version-shape constraints. Existing events allow strict application-validated v2 facts alongside unchanged v1 empty-payload reports. Existing assessment attempts gain an explicit formative authority label. The projection is FORCE RLS; existing owner RLS and idempotency constraints remain. Authentication lookup tables are intentionally global within the trusted BFF service, as is the existing identity-binding lookup; they are never exposed as direct client database APIs.

All model event/projection/attempt writes serialize on the existing user row and commit together. Session admission is rechecked under a shared lock inside that same transaction, preventing revocation/deletion races. Admin revocation takes user then invitation locks. Admission also uses a beta advisory lock; the application role must not be superuser or BYPASSRLS.

Positional INSERTs in the existing PostgreSQL learning repository now name columns. Export DTOs use explicit column allowlists, with a bounded account projection and authority extension. Legacy resource-server readiness accepts 002/003; BFF readiness requires 003 and its registry. No runtime invokes Alembic.

## Operator-only installation (not executed against persistent databases)

Use a **separate application database named `vibelearning_beta`**. The composition guard rejects academic/personal database names. Keep PostgreSQL private; use Unix sockets locally or private TLS networking after separate deployment approval. Use a migration owner only for reviewed migrations. Do not place DSNs in command arguments, documentation, shell history, or tracked files.

With a migration connection supplied securely by the operator, the existing `app.learning_sync.migrations.migrate(connection)` upgrades to head in a SQLAlchemy transaction. Inspect backups, grants and the full diff first. Production application connections may not own schema/DDL or bypass RLS.

The **sole authoritative** future local grant plan is
`docs/M52_ACTIVATION_GRANTS.sql` (m52-local-activation-v2), with the connection,
identity, catalog and recovery conditions in `docs/M52_GUIDED_LOCAL_ACTIVATION.md`.
The previous broad SELECT/INSERT/UPDATE/DELETE example is withdrawn: it granted
invitation creation/revocation and excess UPDATE capabilities to the Web role.
Do not use or substitute it. Column-level UPDATE and a dedicated invitation
operator preserve row locking without granting schema ownership. No grants have
been applied in this remediation. Historical disposable-database results do not
validate the v2 target/identity guards; real v2 integration is NOT EXECUTED.

The app must have no grants on academic schemas or AI accounting tables. The BFF necessarily has admission/session mutation privileges; host/service compromise is outside RLS's protection of request ownership. Invitation creation/revocation is exposed only through the separately run local owner CLI. Split authentication service roles are a future hardening option, not a second identity architecture.

## Rollback and retention

Safe application rollback: disable `M52_ENABLED`, stop BFF traffic and retain additive tables. Original anonymous learning and v1 data remain readable by the compatible code. Existing pre-003 exports remain bounded and explicitly mapped.

Schema downgrade from003 deliberately raises an error. It would discard account sessions/versioned evidence; obtain a reviewed backup/retention and recovery plan first. No automatic down migration is supplied. Tests preserve the historical002 rollback/failure-recovery scenario in a separate synthetic database and verify003 refuses destructive downgrade.

Learning data is retained until authenticated deletion; beta limits are100 sessions,500 events/session and2000 total account events. Export is bounded to2000 records/table (legacy accounts above this receive an explicit pagination-required response). Deletion clears facts/projections/preferences/feedback, advances generation, and invalidates old login sessions/queues. Durable identity/invitation bindings and deletion/rate/security metadata remain; re-login starts a new empty generation. Full account suspension remains the existing explicit account-delete route. No claim of regulatory certification or automated retention worker is made.
