# Executive summary — Phase 0 architecture review

**Verdict: READY FOR ARCHITECTURE REVIEW.** This is approval readiness for a design discussion, not database activation, production readiness or authorization to implement M5.3.

Review date: 2026-12-07. Product branch `feat/release-hardening-scientific-qa`, HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f`. Existing dirty tracked and untracked owner work is preserved. Only this new documentation directory is written. No database, cloud, service, credential, migration, model deserialization or runtime test operation occurred.

## Actual academic authority

- Part I: owner confirms `/Users/mingyi/Documents/Codex/academic-deliverables/li_p2_su26/inputs/part1_original.drawio` is the final conceptual diagram. It contains18 entities and22 drawn relationship edges. No explicit ISA hierarchy or weak-entity notation was found; do not invent them.
- Part II: receipt-resolved final payload `/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-18-vibelearning-part2/submission-final-2026-11-19/li_p2_su26`. All134 payload checksum entries matched.20 relational tables,2 views,13 explicit additional indexes;5 datasets/63 registered assets and69 approved cloud content files. Historical64 positive/25 negative relational checks and10 injected fake-client storage tests are distinct from historical actual CLI-to-Azure integration. The receipt's final ZIP is currently absent at its named path; older ZIPs are not substituted. This custody issue does not prevent review of the verified final payload.
- Part III: frozen research root `/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3`, accepted raw-evidence V2 supplement `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-raw-evidence-repair-v2`, and actual cloud result supplement `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-cloud-analytics-execution-v2`. Latest reviewed report package `/Users/mingyi/Documents/Codex/academic-deliverables/2026-12-01-part3-final-revised-review-v1/li_p3_final_revised_review.zip`: archive hash/CRC and260 embedded checksum entries verified.33 academic tables include20 baseline and13 research tables. Ten current model hashes and supporting source pins match. Real cloud analytical receipts exist; they do not establish an active product integration.

## Capability accounting

| Academic Part | Traceability records |
|---|---:|
| I |20|
| II |34|
| III |45|
| Total |99|

| Explicit disposition | Count |
|---|---:|
| ALREADY INTEGRATED |3|
| ADAPT |71|
| REUSE DIRECTLY |3|
| REIMPLEMENT |1|
| RESEARCH ONLY |17|
| DEFERRED |3|
| NOT APPLICABLE |1|

These are scoped entities, tables, artifacts and independently testable capabilities, with intentional lineage overlap. They are **not99 distinct shipped features**. The3 integrated records are protected developer ML inspection/serving capabilities, not a student-data intelligence loop. The1 REIMPLEMENT record identifies a new product dashboard instead of copying the academic dashboard; many ADAPT records also require new modules. There are **zero verified end-to-end real-learner interaction→ML→feedback loops**. Deferred and non-applicable total4; research-only17 remain separate.

## Current product boundary

Static catalog inspection identifies50 declared academic course records,21 with activity placements and29 planned;47 activity placements (Math11, Physics7, CS19, ML10). A placement is not a distinct complete course. Seven-stage curated learning, deterministic simulations, formative assessment, browser Python practice, local feedback and owner-scoped account/sync source are present. Official Judge remains fail-closed; local browser practice is not a verified official verdict. Default public AI gateway is disabled; separate legacy/developer providers are not proof of current real-provider availability.

PostgreSQL migration source001–003 defines21 tables across `learning` and `ai_operations`, including the schema migration registry; Alembic's own version table is additional framework metadata. Conditional BFF/PostgreSQL wiring exists, but this phase did not inspect private configuration or connect to confirm activation. Persistent55432 activation remains independently gated. Academic55433 is never an application target. LocalStorage/React/Zustand and account-scoped caches are implemented; a real authenticated persistent session is not established by their presence.

## Main reconciliation findings

1. **Schema compatibility before expansion:** BFF requires exact head003 and an exact four-content registry. Other runtime paths recognize002/003. Adding004 or extra content without coordinated contracts fails closed. Migration-head, content version, export, grants and positional SQL writers must be reviewed together.
2. **Content and evidence identity:**50 course records/47 placements, generated lesson IDs, five legacy sync scopes and four M5.2 authoritative activities have different scopes. Preserve aliases and immutable revisions; do not silently rename or imply all47 have trusted server scoring.
3. **Export/privacy completeness:** current fixed export projections omit some v2 content/assessment revision fields. Any new catalog, events, predictions, plans or assets must extend owner/generation isolation, export, consent and deletion together.
4. **Research is not product inference:** synthetic-only next-assessment-failure models cover narrow CS tasks. Developer `prior_attempts` validation max14 conflicts with accepted future scenarios using15. Preserve both artifacts and explicitly decide supported domain/fallback; never silently clamp or relax a guard.
5. **Batch evidence is not a pipeline:** academic immutable releases and cloud SELECT receipts are verified historical demonstrations. Product outbox, incremental ETL, real-user feature service, learning-effectiveness analytics and adaptive feedback loop remain proposed.

## Recommended architecture and reusable foundations

Reuse existing users/identity bindings/app sessions, account repository, owner RLS, sync ACK/idempotency/generation, curated content registry, deterministic assessment oracles and teaching rules. Reuse academic asset metadata/checksum/lineage concepts and frozen model registry principles. Do not import synthetic identities, copy the entire academic schema or create parallel users/progress.

Introduce additive reviewed content projections, bounded versioned learning evidence, transactional outbox, local immutable Bronze/Silver/Gold publication, precise dashboards and deterministic recommendations in small stages. Keep optional Azure and model promotion separately gated. Do not require Synapse, Parquet engines or heavy infrastructure for a local-first beginning. Recommendations remain optional, explainable and distinct from prediction or certified mastery.

## Immediate next milestone and owner decisions

Recommend **M5.2-A: source/fixture and compatibility reconciliation**, after owner approval for that code slice. Keep pure static/unit contract work separate from any approved disposable database test, persistent Gate DB, real Google use or invitation. Do not activate persistent storage or begin M5.3 automatically.

Owner review decisions: accept canonical authority/ID mapping and event semantics; approve M5.2-A scope; separately choose persistent activation timing; review optional analytics consent/retention and owner-admin access; decide future raw-hint evidence semantics and model-domain support; retain/defer Azure and official Judge activation. Part I finality is resolved. Part II final ZIP location remains an archival question, not a new technical integration prerequisite.

## Verification and limits

Actual Phase0 checks: source/DDL/JSON/XML inspection, catalog cross-reference, ten model hashes and source pins, Part II134 checksum entries, Part III260 embedded entries plus archive SHA/CRC, documentation structure and preservation hashing. Exact final counts/results are in `VERIFICATION_LOG.json` and `PRESERVATION_ACCEPTANCE.json`.

No Vitest/Pytest/Playwright, build, live SQL, model inference, fresh rebuild, load test, cloud call or service activation was performed. Historical results are labeled as historical and are not current pass claims. Source test inventory is91 frontend unit files,42 backend test files and52 E2E files, not executed test counts. The proposed10/100/1,000/10,000 synthetic-user workloads are acceptance plans, not demonstrated capacity.

## Reading order

`REVIEW_PACKET.md` embeds all fifteen numbered documents for review without local file access. `03_ACADEMIC_PRODUCT_TRACEABILITY.md` and `CAPABILITY_TRACEABILITY.json` contain all99 records with explicit dispositions. `04` defines canonical ownership and additive boundaries; `05`–`10` cover evidence, ETL, ML, adaptive policy, verification and cloud. `11` provides every milestone's13 planning dimensions. `12` contains approval boundaries. `13` supplies113 source paths, hashes and line anchors. `14` is a proposed next-task prompt, not authorization to execute it.
