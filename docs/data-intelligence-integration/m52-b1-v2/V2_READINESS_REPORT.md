# M5.2-B.1-V2 clean-room readiness

Date:2026-12-08. **READY FOR V2 EXECUTION APPROVAL.** No actual V2 integration PASS: no cluster/database, credentials, start/connect/SQL/migration/grant/restart was performed during preparation.

## Actual engineering result

A new isolated fresh target and explicit14-stage operator candidate replace the abandoned V1 continuation approach. All candidate writes are under docs/data-intelligence-integration/m52-b1-v2; production source, V1/R1 source/receipts/JUnit/cluster remain unchanged. Branch feat/release-hardening-scientific-qa and HEAD2f21b19f5ea413a7e781939c8911c711f9b5da0f remain.

The actual production BFF statements are untouched: expired login/session cleanup, rotation/logout/invitation/expiry run normally on V2 synthetic records. No transaction proxy or housekeeping interception. Exact target-specific SQL changes only database/role/port literals; production SQL/admission/guards are unmodified. Fresh V2 no longer needs retained-V1 data-preserving fixture compromises or a continuation journal/adapter.

## Adopted and authorized changes

- Strict R1 password diagnostic helper unchanged; positive correct credentials and independent live guard retained. Generator explicitly rejects wrong-password equality and seals private credential hashes; no secrets generated now.
- Exact expected-row Alembic transitions/rowcount1/verification/guarded003 restoration, retained real missing/stale/future negative cases. Run-specific sentinel and exact owned cleanup; original four registry rows compared unchanged. Narrow denied invitation UPDATE predicate, actual permission denial retained.
- Original27 case names retained plus one separately named housekeeping correctness case. Offline collection confirms28 names; future acceptance requires every one PASS with zero errors/skips/deselections.
- Runner drains both streams with32KiB retained each, stores safe numeric failure receipts/JUnit metadata before propagation; raw XML remains private. Exact child timeout signals do not constitute arbitrary PostgreSQL process termination.
- Restart compares all22 operational/framework tables in UTC using full-row SHA256 and sorted digest multisets; no raw rows saved. Checks no other client backends, verifies live identity/head003 after restart; private secrets not shared and no application/service launched. Cannot defeat malicious same-UID actors.

## Current verification

Original R1 offline29/29 PASS. New V2 offline27/27 PASS. Actual offline collection28/0executed. Syntax/import, source/grant diff, binary/dependency metadata, target-path/listener snapshot and preservation checks passed; final receipts accompany this report. These are distinct scopes, not56+28 integration passes.

## Plan integrity

Plan `m52-b1-v2-cleanroom-20261208-v1` SHA-256 `8882ed13e9c23912747977305395fbfc2faec255dd0fa6da5f75869540bc3319`.

Source manifest SHA-256 `31439cc02b35ce35fb332ac853fb4979dc780126eb4b86b5e0be0eab35fd1118`.

Manifest pins 180 first-party source/test/safety/reference files,6 binary/interpreter fingerprints and10 installed Python dependency versions. Binary/source hashes do not attest every OS/shared-library runtime property. Actual PG17.11/SCRAM/HBA/grants/constraints/RLS/concurrency/BFF/housekeeping/restart remain unexecuted.

## Remaining limits and stop rules

Actual Google, HTTPS/browser/default main configured_runtime55432 gate, public deployment, long-lived production concurrency/performance, user privacy effectiveness and model integration are not covered. Missing-SQLSTATE fallback is intentionally format-specific/conservative. Known source/tests can still fail empirically; stop on any failure, retain evidence and use only identity-verified V2 failure-stop. Ambiguous start or changed input requires targeted recovery review, no forced action. No directory/credential deletion occurs.

All changed files, exact diff, mandatory inventory, stdout/return-code strategy and exclusions are in the review packet. Stop now for explicit owner approval of these exact hashes.
