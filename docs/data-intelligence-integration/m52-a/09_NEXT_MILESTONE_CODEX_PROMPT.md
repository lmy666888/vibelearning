# Proposed next task — owner review required

This prompt is not authorization. Do not execute it automatically.

Read docs/data-intelligence-integration/m52-a/REVIEW_PACKET.md, ACCEPTANCE.json, SOURCE_CHANGE_RECEIPT.json and the unchanged authoritative M52 v2 activation/grant/preflight documents. Reinspect actual Git state and preserve existing owner changes.

Goal: prepare the next exact PostgreSQL integration/activation review after M5.2-A, without broadening schema admission, content release or model domain. Choose only the scope the owner explicitly approves:

A. Prepare a disposable PostgreSQL test plan: exact new cluster path, database, role set, version/hash probes, private transport/port, synthetic authentication, lifecycle, output/cleanup and recovery. Separate generic repository tests from v2 real target-boundary tests. Stop for approval before creating or connecting. Do not patch guards, mint fake receipts or reuse old trust/default-port main/CLI fixtures as activation proof.

B. Review persistent m52-local-activation-v2 with current source closure (including schema_contract.py and account_repository.py) and original SQL/grants. Persistent activation, real Google credential use, invitations, real sessions, deletion and any service startup each remain separately authorized. No receipt or source hash is approval by itself.

Before implementation, list unresolved target/credential/source-hash and test assumptions and obtain the exact applicable scope. Do not install dependencies, access academic55433 or5432/5433, import anonymous history, load frozen models, connect shadow inference to real learners, activate analytics/official Judge/cloud or add any new migration. Preserve Phase0 and M5.2-A as historical evidence. Do not automatically start M5.3.

Deliver actual source/read-only findings or separately approved empirical test receipts, with PASS/PARTIAL/BLOCKED and all unexecuted checks clearly identified.
