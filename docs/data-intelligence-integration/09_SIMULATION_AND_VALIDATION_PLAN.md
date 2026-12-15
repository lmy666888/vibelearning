# Isolated simulation and verification plan — not executed

## Simulator design and purpose

Adapt the academic fixed-seed generator to the **product's accepted event contracts**, not to direct SQL inserts or fake trusted grades. All synthetic owners belong to a separately approved isolated test tenant/database/root, with a durable namespace/prefix and immutable seed/run ID. No existing real account, anonymous local cache, invitation or academic DB may be selected. Do not reuse academic role names, startup scripts or original reconstruction.py/recover_research.py. Generate in memory/file fixtures before any database authorization; database/load execution needs a separate exact-target test gate.

Configuration: seed and generator version; number of learners; finite course/lesson release selection; sessions/person; events/session; assessment attempts and supported engine revision; hidden simulator ability/forgetting/effort/hint propensity; client clock skew; visibility/activity intervals; offline periods; reconnect cadence; duplicate/digest-conflict frequency; out-of-order times; concurrent sessions/devices; provider/service/disk/DB failure schedule. Latent 'mastery' is a simulator control only, never a product ground-truth mastery label or an input feature. Preserve expected causal graph and independently calculated output oracle.

Use product numerical/reference validators for supported assessment cases. Browser results remain browser-practice authority. Unavailable official Judge produces unavailable events/capabilities, never synthetic ACCEPTED represented as execution. Generator records include is_synthetic/run namespace at test boundaries; that flag never permits ordinary runtime callers to inject fake identity.

## Representative workload matrix

Planning convention: 15 sessions/user, 10 behavioral events/session and three attempts/session. Attempts are evidence objects/links **within** the events as the chosen v3 contract specifies; do not accidentally count them as independent extra learning events without changing the denominator. Four current authenticated activities first; other curated activities require the separately accepted contract extension. Course count is configurable up to actually available activity/release bindings, not all50 declared courses.

| Synthetic users | Sessions | Behavioral events | Attempt observations | Suggested concurrency sweep |
|---:|---:|---:|---:|---|
| 10 | 150 | 1,500 | 450 | 1 / 2 clients |
| 100 | 1,500 | 15,000 | 4,500 | 1 / 5 / 10 clients |
| 1,000 | 15,000 | 150,000 | 45,000 | 1 / 10 / 25 clients |
| 10,000 | 150,000 | 1,500,000 | 450,000 | 1 / 25 / 50 clients |

These are **unexecuted workload definitions**, not verified capacity. Preserve per-owner60/min and account/session/queue/event limits unless a separately reviewed governance change permits a larger test. Rate-limit rejection is an expected result, not a reason to disable a security boundary. 10k learners does not imply10k simultaneous connections. Repeated sweeps use new disposable identities/run namespaces and must not collide with immutable old fixtures.

## Required acceptance suites

| Suite | Inputs / fault / oracle | Required result |
|---|---|---|
| Relational/version integrity | Every FK, composite problem/suite/revision, nullability, CHECK and catalog release; deliberate wrong parent/version | Valid fixture accepted; invalid cases rejected with expected stable SQLSTATE/API code; no partial progress |
| RLS/account isolation | Two users × two tenants, forged owner fields/context, privileged-role denial, expired/revoked invite, pool reuse | No cross-owner read/write/export, missing context denies, runtime never SUPERUSER/BYPASSRLS |
| Ingest identity/order | Identical replay, conflicting IDs/digest, mixed batch, concurrent device revisions, clock skew | One fact/outbox effect;409 conflict atomic; ACK sequence stable; unknown producer authority denied |
| Client recovery | Offline reconnect, storage failure, logout/switch mid-request, browser refresh, stale generations | Pending owner data preserved but not sent as another user; no false saved state; erased facts not resurrected |
| ETL reconciliation | Crash before/after commit/publication/ACK, late commit behind watermark, lease expiry, disk full | Eligible committed facts partition into published/pending/quarantine exactly; no double-counted Gold |
| Feature correctness | Empty/short history, hints absent vs zero, same timestamp tie, future label, late offline event | Deterministic seven-field contract or explicit unsupported state; no post-cutoff/received-after leakage |
| Trusted ML loading | Model/source/text/environment hash mismatch, arbitrary path, version warning, nonfinite/range input | Fail closed before deserialization; no placeholder probabilities or retraining |
| Frozen inference regression | Newly approved isolated replay fixture, verified text/models, DB-only prior behavior | Match150 academic references within1e-12 and decisions exactly; explicitly not real-user predictive validation |
| Policy | Below/equal/above.40/.65, 0/1, NaN/Inf/out-of-range, insufficient content/prerequisites | Research boundaries correct; product policy has explicit unknown/fallback and user control |
| Metric correctness | Hand-calculated tiny cohort, repeated attempts, visibility overlap, incomplete/censored cohort, no denominator | Exact count/rate/window/authority; null unsupported; completion never mastery |
| Admin/privacy | k suppression, complementary suppression, differencing queries, missing admin grant, raw prompt/code injection | No small identifiable cohort or raw text exposure; unauthorized admin request denied |
| Restart/restore | Stop worker/app; approved isolated DB restart; backup restore to new exact target | Committed facts/ACKs/leases recover; restore catalog/RLS/projections/erasure state checked |
| Deletion | Erase during lease/export/inference, retry old generation, restore old backup | Access immediately fenced; downstream status tracked; no regeneration from stale batches |
| Query/resource | EXPLAIN, actual latency under load, pool saturation, RSS/CPU/disk, write amplification | Compare against measured baseline and owner-approved SLO; report p50/p95/p99/errors/resources, not just means |

Separate code/unit tests, fake-client tests, real disposable PostgreSQL tests, browser mocks, real provider and persistent activation results. The current v2 audit-hook unit module must run in its documented standalone process; do not import it into a suite that launches processes/network. Do not run outdated M5.2 temporary-target fixtures and weaken exact-target guards to make them pass. Reconcile fixture authorization in a separately scoped test proposal.

## Measurement protocol and release decision

Record exact code/contract/seed/hardware/runtime, dataset/run manifests, admitted workload, concurrency, warmup vs cold runs, sample count, latency distributions, actual query plans, throughput = committed accepted distinct events/sec, errors/rejections by reason, queue and erasure lag, RSS/CPU/disk/backup sizes and restart recovery time. Account for rate limits and incomplete runs. Never claim cold-cache behavior if caches were not cleared, end-to-end UI improvement from SQL microseconds, or 10k-user support from small academic S2.

Define proposed acceptance SLOs at a separately approved benchmark baseline; initially all integrity/isolation/reconciliation failures are hard stops. Latency/memory thresholds cannot be honestly certified from existing academic measurements. ML educational effectiveness is a different human study with consent, validated outcomes and causal controls; synthetic engineering tests only establish software consistency under simulated conditions.

Phase0 actually executed only static source/manifest/hash/shape checks listed in VERIFICATION_LOG.json. No workloads, new tests, SQL, restart, restore, training or cloud analytics were run.
