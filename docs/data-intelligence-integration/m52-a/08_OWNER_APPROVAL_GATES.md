# Remaining owner gates

M5.2-A source/test hardening is authorized and complete at source level. Nothing below is implicitly approved.

| Gate | Exact later authorization needed | Mandatory evidence / stop rule |
|---|---|---|
| Source closure review | Review two modified existing sources, new schema-contract dependency, task-only diff and final hashes | Historical v2 hash receipt is not updated approval; preserve all owner changes |
| Disposable PostgreSQL tests | Explicit target/database/roles/path/port/binary/transport/auth/cleanup plan | No cluster created by this task. Stop before initdb/connect/lifecycle; do not reuse5432/5433/55432/55433 |
| Persistent Gate DB v2 | Exact dedicated55432 private target, new source dependency closure, bootstrap inventory/receipt, roles/database/migrations/grants/recovery | Fresh/partial/restart/unknown classification, no overwritten dirs/roles/passwords; actual privileges/RLS/SCRAM unverified |
| Real Google | Explicit credential use/test-account/callback audience approval | Owner-reported Console configuration does not prove authentication; no real credential read here |
| Invitations / real sessions / deletion | Named authorized test users and separate data behavior acceptance | No arbitrary real-user admission or deletion to complete testing |
| M5.3 / content/schema expansion | Separate exact code/migration/registry/export/erase/grants scope | No004 or capability negotiation implementation under M5.2-A |
| Analytics / hint collection | Semantics, minimization, consent, retention, access, export/erasure | No current analytics collection activated; unknown raw hints remain unknown |
| ML domain / real data | Keep max14 or approve versioned scenario15; task/label equivalence, privacy and serving evidence | No clamp/range relaxation, deserialization, training, real-learner connection or model promotion here |
| Judge / providers / cloud / deployment | Provider-specific safety, cost and infrastructure authorization | Existing fail-closed Judge/AI gates remain; no Azure or external network execution |

Recommended next action: owner review this self-contained packet and choose whether to prepare a separate exact disposable test plan or proceed to the independently governed persistent activation review. This report does not request approval to run anything as a side effect. Stop after M5.2-A.
