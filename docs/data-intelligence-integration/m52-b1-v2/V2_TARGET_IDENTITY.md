# V2 exact fresh target — no creation or credentials yet

|Dimension|Proposed exact value|
|---|---|
|Plan ID|m52-b1-v2-cleanroom-20261208-v1|
|PostgreSQL|17.11, existing /opt/homebrew/Cellar/postgresql@17/17.11/bin|
|Port marker|55435; Unix socket only, listen_addresses=''|
|Root|/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1|
|Data|/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1/data|
|Socket|/Users/mingyi/.local/run/vl-m52b1-v2-20261208-v1|
|Private credentials|root/private, newly generated only after execution approval|
|Evidence/state|root/evidence and root/state.json, V2-only|
|Database|vl_m52_b1_v2, fresh template0|
|Bootstrap|vl_m52b1v2_bootstrap: privileged only in this new isolated cluster|
|Migrator|vl_m52b1v2_migrator: owner, no SUPERUSER/BYPASSRLS/CREATEDB/CREATEROLE/replication/memberships|
|Runtime|vl_m52b1v2_app: nonowner, unchanged equivalent RLS/table/column rights|
|Inviter|vl_m52b1v2_inviter: separate narrow invitation capability|
|System ID|UNASSIGNED; must be actual new control ID, explicitly not7716719885741437435|

Both new namespace paths are currently absent. OS TCP/Unix metadata shows no55435 conflict, but no port is reserved; repeat before creation and stop if unknown/occupied. Existing safe parents are not chmodded. New target dirs0700; state/credentials/log evidence0600 under process umask077. No Homebrew/launchctl service, autostart or host network change.

initdb config starts SCRAM for local/host; before first start HBA becomes exact bootstrap/postgres + V2 DB/four roles SCRAM, other local/host reject. No trust. Generated passwords are strong independent tokens and explicitly compared against the known deliberately incorrect V2 test password; a collision fails the stage rather than accepting an invalid negative test. Credential-file fingerprints remain private in V2 state and are checked before later connects; no actual credential generated/read during preparation.

Actual new control ID, inode/device, uid, config hashes, PID/lock/socket/start time and live bootstrap SQL identity are required before writes. V2 identity cannot reuse V1. No V1 restart/connect/state edit/credential reuse occurs. Same-OS-user private directories are not malicious-process/RCE isolation; tests do not claim that protection.
