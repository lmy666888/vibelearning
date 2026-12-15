# Local-first Data Lake and ETL — architecture only

## Existing academic assets to reuse carefully

Part II implements AssetStore, LocalAssetStore and a fake-client AzureBlobAssetStore, plus a separately live-verified Azure CLI implementation. Its dataset/catalog metadata connects SQL IDs to bytes and checks SHA before parsing. Part III adds versioned publication, sorted/validated Silver events, three-row concept Gold, held-out predictions, future recommendations and model manifests. Source assets are JSON/JSONL/CSV/Markdown and Joblib, not an existing Parquet/Spark pipeline. Some Part II Bronze/Silver inputs are byte-identical preservation, not transformations. Product backend has no operational outbox/ETL/lake exporter.

Do not import fixed academic roots, accounts, user IDs, synthetic authority flags, cloud prefixes or frozen manifests into application configuration. The academic LocalAssetStore handles bounded trusted demonstration inputs; production must add durable transaction/publication recovery, ancestor/symlink hardening and purpose/subject deletion semantics. Real Azure CLI proof does not validate an SDK-shaped fake-client adapter.

```mermaid
flowchart LR
  E[Authorized validated product facts] --> TX[Existing owner transaction]
  TX --> DB[(Operational event/progress tables)]
  TX --> O[(Proposed transactional outbox)]
  O --> B[Local batch exporter / manifest staging]
  B --> BR[Bronze immutable publication]
  BR --> SI[Silver validated deduplicated records]
  SI --> GO[Gold approved aggregates / features]
  GO --> MET[Owner-scoped analytics]
  GO --> SH[Shadow ML only after approval]
  DEL[Deletion generation/tombstone] --> O
  DEL --> ER[Restricted subject-asset membership / rebuild]
  ER --> BR
  ER --> SI
  ER --> GO
  BR -. future approved provider .-> AZ[Separate product Azure namespace]
```

All components after the current operational tables are **proposed**, not running services. A batch job is adequate initially; no Kafka/Spark/Airflow/Kubernetes requirement is demonstrated.

## Transactional export protocol

1. On a new accepted event/erasure command, insert outbox intent in the same DB transaction as the authoritative fact. Fixed unique `(tenant_id,user_id,generation,source_id,destination,export_schema_version)` prevents duplicate logical exports. Facts and outbox rollback together; old identical ingest replay returns original receipt and no extra intent. Never dual-write a file inside the web transaction.
2. A bounded single local worker leases eligible intents under a reviewed service role, SKIP LOCKED or equivalent, with max lease/attempts and statement timeouts. Across owners use scoped partitions and explicit allowed aggregate authority; a normal learner role cannot enumerate all tenants. Do not grant BYPASSRLS just to simplify export. Design the worker/service authorization separately from an ordinary BFF user context.
3. Extract repeatable, bounded source batches with deterministic ordering. **Do not treat max(bigserial/event UUID) as a safe global commit watermark**: transactions may allocate IDs and commit out of order. Pending committed outbox rows are the delivery authority; retain per-partition processed IDs/leases. An optimization watermark requires an overlap scan plus dedup and tests for late commits; never advance past invisible uncommitted lower IDs by assumption.
4. Write manifest+bytes to a private new staging path, verify schema/counts/hash/bytes, fsync, then atomically publish an immutable commit marker or no-overwrite object. Deterministic batch/object IDs derive from source membership and exporter/schema version. A partial file is not visible to consumers; manifest alone does not assert a completed publication.
5. Record registered dataset release/asset/member rows and outbox ACK only after verified publication; a crash after object publication but before ACK must detect and verify the same object and safely reconcile metadata, not overwrite/delete blindly. Crash before publication leaves retriable staged work; cleanup has its own retention and approval policy.
6. Checkpoints include worker/exporter version, source membership digest, counts and last committed publication ID, not merely wall time. Retries are bounded with backoff; poison records record sanitized code/reference and block only their appropriate partition while surfacing health. An unavailable destination never loses the authoritative DB fact.

Delivery is at least once; unique keys/digests provide exactly-once **effects**, not exactly-once network delivery. Export should not block foreground lesson completion. Reconciliation compares accepted eligible facts = published distinct members + committed pending/quarantined exclusions under the same scope/cutoff; duplicate/revoked/unknown authority totals are explicit, not silently dropped.

## Layer and manifest contracts

- Bronze: minimal accepted immutable fact envelope, original client and server receipt times, schema/consent/generation/authority. 'Raw' means minimized authoritative data, not raw prompts, source code, hidden cases or arbitrary client JSON.
- Silver: validate versioned catalog/assessment/owner references, deduplicate by canonical event identity, preserve rejected/late counts, derive UTC event-time ordering without changing operational ACK sequence, normalize units and attach source memberships. No guessed hints, imputed outcomes, synthetic users or forced mastery. Corrections produce a new derived release with supersession lineage.
- Gold: release-scoped aggregates with metric version/window/denominator/freshness and minimum-cell suppression; separately purpose-scoped point-in-time feature datasets and approved prediction-label joins. No self-fulfilling labels from recommendation outcomes or copied academic forecasts.

Dataset family ID is stable; release ID is immutable. Asset ID is stable per content/versioned object, not a URL containing credentials. Manifest fields: schema_version, dataset/release ID, layer, producer/code hash, schema fingerprint, ordered source refs and hash/cutoff, record count, byte count, SHA-256, media/codec, safe provider/container/object key, created/published times, data classification, purpose/consent policy, license, retention deadline, subject-membership index reference, status and superseded_by. Operational identity mapping and membership remain restricted; public or owner aggregate manifests contain no real subject IDs. Use explicit publication status separate from historically immutable cloud_status strings.

Storage port proposal: `put_if_absent(key, bytes_or_bounded_stream, expected_hash)`, `get_verified(asset_id, max_bytes)`, `stat`, `publish_manifest_if_absent`, plus separately authorized erasure/tombstone operations. SQL metadata resolves asset→provider/key; callers cannot bypass registry with arbitrary filesystem paths, fetch URLs or containers. Validate ancestors/no symlinks, no traversal, maximum bytes, MIME/schema and immutable hashes. Local filesystem first; Azure implementation later uses Entra/managed identity, restricted product prefix and conditional operations. Do not fetch account keys or reuse academic writer grants.

## Format and dependency decision

JSONL is the initial local append/batch interchange using existing Python json/csv/hashlib and strict schemas. It is human-reviewable and adequate at current bounded volumes. CSV suits small Gold tables but needs exact null/quote/Unicode/numeric policy. Parquet may later reduce repeated scan cost and support typed column pruning; it requires a separately approved pinned library (none found in current product dependencies), interoperability/Unicode/precision tests and dictionary/cardinality/resource measurements. Do not install pyarrow or migrate frozen academic assets in Phase0. Keep schema/version interfaces format-neutral.

## Deletion, consent, rollback and operational tests

Never put real learner data into the immutable academic release. Product raw exports need their own retention and erasure model: restricted membership index maps owner/generation to every Bronze/Silver/Gold/feature/prediction asset. A consent withdrawal stops future optional exports; erasure writes an atomic tombstone/outbox command, revokes reads and schedules deletion or safe batch rewrite. Shared partition rewrites publish a new manifest, suppress old read access, delete expired objects under an approved policy and invalidate cached aggregates. Hashes alone are not anonymization. Compaction must preserve delete state so late retries cannot resurrect old generations.

Restore tests apply deletion/consent ledger before worker resume or user reads. Retain minimum tombstones longer than permitted retries/backup recovery window, with approved purpose and expiry; backups are private/encrypted with tested restore and documented residual retention. Cloud old-generation removal requires its own approval because current authorization does not permit any cloud writes/deletes. No existing Azure object is changed.

Rollback disables exporter and consumer promotion, preserves DB outbox/facts, keeps published integrity evidence, and replays to a new reviewed destination/version; it never rewrites user progress from a Gold file. Before release test crash before/after DB commit, lease expiry, disk full, partial object, wrong hash/size, duplicate publication, late commit behind a watermark, consumer restart, quarantine, schema evolution, cross-tenant keys, deletion during export, consent withdrawal during lease and restore after erase. All are acceptance plans, not newly executed checks.
