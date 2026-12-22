# Failure, recovery and controlled cleanup

## State and identity

No existing target is adopted. Fresh root/socket must be absent. Exclusive file creation,0700 target dirs/0600 secrets, immutable source/binary hashes and fixed identifiers precede init. New system ID is captured from the actual new data directory; state binds uid/root inode/device and data inode/device. Every later lifecycle verifies pg_controldata, PG_VERSION/config hashes, actual postmaster.pid, process command/UID and exact target; SQL bootstrap also verifies current_database/current_user/server_version_num/data_directory/port/listeners/system ID before writes.

This is local owner attestation, not cryptographic proof against malicious same-UID processes. No production cluster receipt is copied or fabricated. A new port/path/role or recovery target requires a new hashed plan.

|Failure|Stop and preserve|Permitted planned recovery boundary|
|---|---|---|
|Port now occupied / listener visibility unknown|No directory/init/connect|No auto port selection; owner revises target plan|
|Existing root/socket, unsafe parent, symlink/hardlink/ownership mismatch|No adoption/chmod/overwrite|Specific owner diagnosis, no cleanup script against unknown directory|
|Partial directories/credential creation|Retain exclusive files; no secret values in logs|Do not rerun directories or replace passwords; separate recovery review|
|init/config fails|Never rerun initdb or replace data|Preserve state/config/log; no guessed start|
|start ambiguous or PID not attested|No generic kill/pg_ctl against guessed state|Read-only owner/process/control diagnosis then specific approval|
|Role/database partial bootstrap|Role creation is one SQL transaction; CREATE DATABASE separate; retain actual outcome|No DROP/recreate/password reset; stop and review|
|Migration/grant error|Stop exact stage; keep safe category/SQLSTATE; do not stamp/replay/relax SQL|Verified failure-stop only when identity complete; forward fix requires revised source/plan approval|
|Test failure/nonzero|No normal restart/evidence-as-success progression|Verified failure-stop preserves DB/evidence for diagnosis; no retry until assessed|
|Restart digest mismatch|FAIL; no reseeding or restore to conceal drift|Preserve before/after JSON, stop only verified target|
|Source/binary/config changed|Refuse further mutation, including automatic cleanup|Manual reviewed recovery using trustworthy exact identity; no wildcard signals|
|Successful execution|Fast pg_ctl stop, confirm postmaster.pid absent, offline control identity and preservation|Keep root/socket/private/evidence; no recursive deletion under plan|

## No-delete cleanup

This approval package proposes stopping and retaining the disposable namespace only. It does not remove directories, DROP roles/databases, unlink credentials or terminate arbitrary PIDs. Because private synthetic credential files remain, keep0700/0600 and never include them, state internals, database cluster or raw logs in a public submission. A separate explicit destruction plan may later delete only inventory-verified generated files after checksum/archive review; it is not part of this plan.

No Homebrew service is installed, so there is no service-manager cleanup. No external cloud cost is introduced. Local disk/RAM/runtime costs are bounded by a small synthetic workload but have not been benchmarked. A failure must be reported as actual FAIL/NOT EXECUTED; do not edit history or fill expected receipts with hypothetical results.
