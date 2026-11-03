# M4.6 Product and Authority Architecture

2026-11-03. Status: implementation in progress; production identity and Python PostgreSQL driver are approval-gated. No deployment, registration, live AI, external analytics or formal Judge activation is authorized.

|Data|Existing/new owner|Authority and durability|
|---|---|---|
|Ephemeral UI|original Lab stores/React|not synced|
|Editor drafts|original CS local storage|never implicitly uploaded|
|Anonymous progress|original journey/evidence/reassessment|unchanged, browser-local only|
|Authenticated learning events|new versioned ingestion service + repository port|client reports, validated owner/transition; not trusted grades|
|Cloud projection|backend folds accepted report events|only activity-opened/practice-attempted/user-reported-completion, never mastery|
|Trusted assessment|original local source-linked engine; future server grader requires separate review|new client report API cannot write assessment_attempts|
|AI suggestions|original deterministic tutor / disabled external gateway|informational only|
|Product analytics|original fourteen M45 event types|optional, production no-op; never progress input|
|Operational logs|metadata-only outcome/status/timing|no bodies, prompts, code, bearer credentials or complete URLs|

Anonymous learning remains the default. No automatic account linkage, localStorage mirroring or anonymous-history import. Future explicit account migration must show its scope and consent separately from optional analytics. Existing IDs/storage formats/scoring stay intact.

Production composition must deny writes until a reviewed mature identity verifier, PostgreSQL driver/repository and distributed admission implementation are approved and integrated. Tests may replace dependencies on a separately constructed test app with synthetic principals; no headers/env flags in main.py may activate such injection. SQLite may exercise service transactions only as an explicitly test-only repository, not silently replace PostgreSQL in production.

New wire reports are not copies of local assessment evidence. Their payload is closed and empty: no raw answers, correctness claims, arbitrary completion flags, code or questions. Per-session revision and account generation govern synchronization; server receive order wins, client clocks are metadata only. Whole bounded batch atomicity, DB uniqueness and ownership are required.

Deletion retains only a minimal account-generation tombstone and receipt to prevent old offline events reappearing. Export/deletion are principal-scoped; server grades cannot be manufactured from imported completion flags. Production database, actual cross-device authentication and distributed capacity remain unverified until gates are resolved.
