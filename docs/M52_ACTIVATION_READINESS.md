# M5.2 Activation Readiness — m52-local-activation-v2

Date: 2026-11-23. Engineering remediation only. **Gate DB is NOT approved or
executed.** Google Console configuration is owner-reported complete; real Google
credentials/authentication have not been used or tested in this remediation.

## Review package and authority

- Detailed closure/evidence/privilege matrix: `docs/M52_GATE_DB_V2_REVIEW.md`.
- Sole local procedure: `docs/M52_GUIDED_LOCAL_ACTIVATION.md`, sections C–D.
- Sole authoritative grants: `docs/M52_ACTIVATION_GRANTS.sql`.
- Future empty-catalog check: `docs/M52_GATE_DB_PREFLIGHT.sql`.
- Connection/file guards: `backend/app/learning_sync/local_gate.py`.
- Existing migration runner: `backend/app/learning_sync/migrations.py` and
  `backend/alembic/env.py`; pinned sequence 001→002→003, not an implicit CLI.

The v1 shared passfile, broad grant example, pg_tables-only empty check and
interactive paste-and-continue role-creation procedure are withdrawn. Do not
combine v1 commands with v2. Approval applies to the final source hashes in the
v2 review, not to any historical plan or current unverified runtime.

## Exact proposed scope

PostgreSQL major 17; pinned resolved Homebrew version/binary hashes must be
verified later. Data `/Users/mingyi/.local/share/vibelearning-ai/postgres17`;
socket `/Users/mingyi/.local/run/vibelearning-ai`; port identifier **55432**, no
TCP; log `/Users/mingyi/.local/share/vibelearning-ai/postgresql17.log`.
Private configuration `/Users/mingyi/.config/vibelearning-ai/m52`.
Database `vibelearning_beta`, migration owner `vl_migrator`;
runtime `vl_beta_app`; invitation CLI `vl_beta_inviter`;
isolated-cluster administrator `vl_bootstrap` only. Never access 5432/5433.

Runtime receives only `runtime.pgpass`. Other three reserved credential paths
are separate and **not created by default**; operator authentication is hidden
interactive entry. Runtime additionally requires an owner-verified cluster
identity receipt, secure directory/files, matching socket/PID/start-time and
SQL target checks. These artifacts have NOT been created here. Same-OS-user
credential separation is not an RCE protection boundary.

## Verification layers

| Layer | This remediation result | Meaning |
|---|---|---|
| Isolated Gate DB unit/static tests | See exact final count in v2 review | Stdlib-only module; network/process audit hook; no DB fixtures |
| Python syntax / source integrity | See v2 review | AST parse/hash comparison only |
| Fresh PostgreSQL migration to 003 | NOT EXECUTED | Source chain inspected, no connection |
| Real SCRAM / grants / effective privileges / RLS | NOT EXECUTED | SQL prepared; execution requires separate approval |
| Real cluster identity / preflight inventory | NOT EXECUTED | No existing service or secret accessed |
| Mock Google or browser integration | NOT EXECUTED this remediation | Existing historical results are not v2 evidence |
| Real Google / accounts / invitations / deletion | NOT EXECUTED | Independently unapproved |
| Deployment / Azure / academic DB | NOT EXECUTED | Outside scope |

Historical M5.2 disposable-cluster and browser counts remain in
`docs/M52_TEST_RESULTS.md`. They were not rerun, and do not validate v2's exact
port/receipt/file restrictions. The historical activation-grants test fixture
uses a different temporary target; v2 intentionally rejects it. Adapting and
running isolated integration fixtures is a later explicit test gate, not an
assertion that the old full suite currently passes unchanged.

## Owner approval checklist

- [ ] Review all five closure rows, residual risks and approval-critical hashes.
- [ ] Approve exact dedicated target, no TCP and no 5432/5433/academic access.
- [ ] Approve major-17 version/hash probe and filesystem-only preflight.
- [ ] Require FRESH; stop on all PARTIAL/UNKNOWN states.
- [ ] Authorize dedicated cluster lifecycle and hidden operator authentication.
- [ ] Approve initial bootstrap identity/config/catalog diagnostics before writes.
- [ ] Require unified absence checks for roles/database before role transaction.
- [ ] Approve fresh template0 database, migration through 003 and exact grant file.
- [ ] Require full effective ACL/ownership/membership/default ACL and RLS checks.
- [ ] Approve only non-secret identity/verification receipts and runtime-only
      credential material; no password/DSN logs or history.
- [ ] Acknowledge stage boundaries and separately reviewed forward recovery.
- [ ] Keep real Google, real invitations, learning-data deletion, deployment,
      AI/Judge execution and cloud resources outside Gate DB authorization.

Do not interpret this checklist or a READY FOR OWNER APPROVAL verdict as owner
approval. Stop after reviewing the v2 package; do not activate it automatically.
