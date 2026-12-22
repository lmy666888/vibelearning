# Exact disposable target

| Item | Proposed value |
|---|---|
| Plan | m52-b1-disposable-20261207-v1 |
| Root | /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1 |
| Data | /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1/data |
| Socket | /Users/mingyi/.local/run/vl-m52b1-20261207-v1 |
| Port marker |55434; never TCP bound |
| Database | vl_m52_b1, freshly created from template0 |
| Bootstrap | vl_m52b1_bootstrap, isolated-cluster superuser only; required to bootstrap roles/db/control identity |
| Migrator | vl_m52b1_migrator, DB/object owner, LOGIN but no SUPERUSER/BYPASSRLS/CREATEDB/CREATEROLE/REPLICATION/memberships |
| Runtime | vl_m52b1_app, nonowner, exact production-equivalent table/column rights under RLS |
| Inviter | vl_m52b1_inviter, separate operator; narrow invitations/session-revocation/user-lock rights |
| Auth files | root/private/{bootstrap,migration,runtime,inviter}.pgpass; root/private/init-password; all newly generated synthetic secrets0600, directory0700 |
| System identity | Unknown until approved fresh init; actual pg_controldata output journaled, then corroborated by bootstrap pg_control_system before SQL writes |
| Cluster configuration | listen_addresses='', explicit socket/55434/socket0700, SCRAM password encryption, bounded30connections/32MiB shared buffers |
| Service manager | None; exact pg_ctl only; no launchctl/Homebrew registration/autostart |
| Cleanup | Stop verified cluster and retain all private state; no database/role/directory deletion under plan |

Root and socket parents are existing owner-controlled non-writable-by-others directories. They need not both be0700; newly created target directories must be. Parent paths are checked component-by-component; no chmod of existing parents. Originally considered Codex/tmp parent does not exist and was discarded; the final plan avoids creating or changing it.

All scope is synthetic and separate from product55432, academic55433, Homebrew5432 and existing5433. No copy/restore/import from any existing database. Passwords are newly generated using secrets, never CLI args/logs/DSNs. Bootstrap passfile has only postgres and this scratch DB under one exact role/socket/port; each other file has one DB/role row. Web test pool receives only runtime file. Same-OS-user separation is not malicious-process/RCE isolation.

## HBA and privilege equivalence

Before the first start, HBA is restricted to bootstrap/postgres and the exact scratch DB/four roles using scram-sha-256; other local/host access rejects. initdb uses SCRAM for local and host initialization, then explicit host-reject rules replace newly created HBA before startup. No trust or TCP listener.

Prepared disposable_grants.sql is byte-for-byte derivable from unchanged authoritative M52_ACTIVATION_GRANTS.sql using only database vibelearning_beta→vl_m52_b1, role vl_migrator→vl_m52b1_migrator, vl_beta_app→vl_m52b1_app, vl_beta_inviter→vl_m52b1_inviter, and port55432→55434. Counts/source bytes are pinned in GRANT_DERIVATION.json and candidate source manifest. Every RLS/ACL/ownership/default-grant/forbidden-permission assertion remains; the normal production SQL itself is not run with disabled guards.

The bootstrap role is necessarily privileged, but **never** a runtime/migration/inviter test connection. Migrator remains owner and can perform DDL in its own test DB; its non-superuser status does not make it read-only. Authentication lookup tables retain existing trusted-backend global access. RLS flag/catalog checks cover all12 owner tables; direct row-isolation probes are representative users/progress and account data, not exhaustive for every table; direct SQL cross-user/tenant and no-context reads are distinguished from application-level rejection.

Current listener/path evidence in READ_ONLY_PREFLIGHT.json establishes no reservation or actual cluster state. Execute preflight again and stop if occupied/unknown; do not select another port or reuse a directory without revising the owner-approved plan.
