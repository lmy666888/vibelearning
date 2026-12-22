# M5.2-B.1 disposable integration readiness

Date:2026-12-07. **READY FOR EXECUTION APPROVAL** — planning/test-source readiness only. **Actual PostgreSQL integration: NOT EXECUTED.** No cluster/credential/role/database was created and no database connection or SQL/lifecycle command ran.

Owner currently authorizes source inspection, fixture preparation and a hashed exact execution plan. This does not authorize the14 proposed execution stages, even preflight via the operator tool. No production source file or historical M5.2-A artifact changed in B.1; all additions are under this new directory.

Repository branch feat/release-hardening-scientific-qa, HEAD2f21b19f5ea413a7e781939c8911c711f9b5da0f. Existing owner work preserved. Applicable ancestor/repository AGENTS.md files were checked; none found for this repository.

## Proposed exact target

- PostgreSQL17.11, existing resolved Homebrew binaries under /opt/homebrew/Cellar/postgresql@17/17.11/bin.
- Socket identifier55434; Unix socket /Users/mingyi/.local/run/vl-m52b1-20261207-v1; **no TCP**.
- Root /Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1; data root/data; private synthetic credentials root/private; evidence root/evidence.
- Database vl_m52_b1. Separate bootstrap/migrator/runtime/inviter roles vl_m52b1_bootstrap/vl_m52b1_migrator/vl_m52b1_app/vl_m52b1_inviter.
- Current OS metadata shows no TCP55434 listener or matching Unix socket; exact namespace paths absent. This is a snapshot, not a reservation. Parent directories already exist; no parent chmod or creation is proposed.

## Source and fixture findings

M5.2-A runtime/account export changes and schema_contract.py are preserved. All18 hashes explicitly listed in the historical Gate DB v2 report still match: those listed files were not changed by M5.2-A. However the old table omitted the now-changed runtime/account repository and new dependency, so it cannot approve the complete current source closure. Phase0/pre-A hashes for those two files are stale as current-source pins, still valid historical evidence. Candidate manifest contains159 first-party source/test/config-declaration files plus6 binary/interpreter pins, with no renewed owner approval.

The application still rejects temporary55434 under its production guard. Prepared test-only infrastructure uses explicit injection ports and an exact disposable guard; production configured_runtime and invitation CLI remain unexercised on this target. Production-equivalent repositories, migrations, ACL semantics, RLS, BFF/session/scoring code are exercised only after approval. Grant SQL is a separate reviewed copy with exactly5 fixed identifier substitutions; production guard source and SQL remain untouched.

Registry set equality collapses duplicate tuples, but the actual003 primary key prevents duplicate rows. Prepared tests verify real uniqueness/FK/CHECK and missing/extra/schema-head behavior separately; readiness alone is not catalog fingerprint proof. Account export adds only existing session revisions; base002 export remains unchanged.

## Prepared evidence versus executed evidence

Eight pure readiness tests pass, no network/process execution permitted in that test process. Syntax/derivation/preservation checks are static. Real integration tests are prepared source and **NOT EXECUTED**; expected matrix and lifecycle receipts are not fabricated outcomes. M5.2-A's97 tests are historical context, not new B.1 results.

## Owner approval needed

Plan ID: `m52-b1-disposable-20261207-v1`

EXECUTION_PLAN.json SHA-256: `68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309`

Candidate source manifest SHA-256: `065b0cf4a2d1c84a08b80be5c64b618d0d76d3448163cc6304fc9291d57a6a6a`

Approve exactly this temporary target, synthetic credentials/roles, unchanged001–003 migration, equivalent test ACL copy, prepared tests, controlled restart and verified shutdown/private retention. No deletion, persistent55432 activation, real Google, cloud, model or M5.3 scope. Review04/06 before approval. Stop here until explicit approval.
