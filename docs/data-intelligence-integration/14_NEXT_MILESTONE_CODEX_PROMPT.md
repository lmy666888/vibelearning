# Proposed next task — M5.2-A compatibility and test-readiness review

This is a **prepared prompt for owner review**, not execution authorization. Owner must explicitly approve a next code scope before it is used. It does not approve Gate DB, real credentials, invitations, analytics collection, migrations or deployment.

---

Act as the maintainer of the existing VibeLearning AI identity/persistence boundary. Read docs/data-intelligence-integration/REVIEW_PACKET.md and docs/M52_GATE_DB_V2_REVIEW.md. Preserve all owner work and the current exact-target guards.

Goal: make the next M5.2 acceptance step concrete without activating persistent infrastructure or starting M5.3. First inspect current Git/source hashes and identify the documented temporary-target fixture mismatch against Gate DB v2. Separate generic repository conformance tests, exact-target local_guard tests and actual configured_runtime composition tests; do not conflate them.

If the owner has approved code work, propose a minimal reviewable patch limited to isolated contract/test fixtures and their instructions. Reuse existing injected repository/identity composition ports for synthetic unit tests, with no runtime environment bypass or public fake-login endpoint. If a real disposable PostgreSQL fixture is required, prepare the exact database/cluster paths, names, transport, roles, binary/dependency evidence, lifecycle limits and backup/cleanup plan and stop for that separate approval before launching any process or SQL. Do not fabricate a cluster identity receipt or relax exact003/head/four-row checks to obtain a pass.

Document explicit test coverage for head compatibility, content revision anchors, export missing v2 session revision fields, positional INSERT/COPY inventory and erase/generation/session/account isolation. Do not implement the future004+ schema or broad47-activity backend scorer. A future compatibility change needs its own tested version matrix and security review; retain fail-closed behavior.

Current forbidden operations remain: connect5432/5433 or academic databases; initialize/activate55432; run persistent SQL/migrations; read real secret/passfiles; use Google credentials; create real invites/sessions; import anonymous history; launch paid providers/Judge/cloud; install packages; commit/push/deploy or overwrite academic artifacts. No 'test mode' that grants application production access or disables RLS. Prefer stdlib/pure contracts with outputs isolated to an explicitly approved temporary test directory.

Deliver the proposed narrow patch/fixture classification, actual safe test results (or NOT EXECUTED), source-level compatibility findings, remaining exact approval gates and rollback strategy. Stop before persistent activation. Do not automatically proceed to M5.3.

---

Immediate owner choice: approve only that code/test-preparation slice, or request changes to this architecture packet. Persistent DB and Google gates remain separate in either case.
