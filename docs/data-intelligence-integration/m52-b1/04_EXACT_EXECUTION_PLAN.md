# Exact execution commands — NOT AUTHORIZED / NOT EXECUTED

Plan `m52-b1-disposable-20261207-v1`; SHA-256 `68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309`. All commands run from `/Users/mingyi/Projects/vibelearning-ai`. Do not run before explicit owner approval of both ID and hash. Matching a CLI hash is not owner approval. No stage ran in B.1.

The14 chronological stages below combine the requested preflight, target attestation, role bootstrap, migration, tests, lifecycle, evidence and preservation. Target validation occurs before every side effect; the explicit read-only SQL validate stage occurs after fresh startup and before role/database writes.

## 1. preflight

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py preflight --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Read binary hashes/version, safe parent metadata, missing namespace and OS listener metadata only.

**Guard:** Require approved hash, all source/binary pins unchanged, no PG* environment, exact17.11 and free55434.

**Failure stop:** Any inability to verify stops; no filesystem/SQL side effect.

## 2. directories

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py directories --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Create only exact root/socket/private/evidence directories0700; synthetic passfiles and init password0600; private state receipt.

**Guard:** Exact namespace absent, no symlinks and safe existing parents; exclusive no-follow file creation.

**Failure stop:** Partial creation retained; no retry, overwrite or removal.

## 3. init

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py init --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Initialize a new disposable17.11 cluster; write actual new system identifier/data device+inode into private state.

**Guard:** Exact prior stage directories, absent data directory, pinned binary and approved source.

**Failure stop:** Any error preserves partial state; no re-init/reconstruction.

## 4. configure

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py configure --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Write disposable-only include; append its include; replace newly created cluster HBA after preserving original. No TCP, socket0700, SCRAM, quiet credentials-safe logging.

**Guard:** Exact system identifier/data inode/uid; no existing include; only new cluster config.

**Failure stop:** Mismatch stops before startup; no production config edits.

## 5. start

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py start --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Start only new cluster using exact pg_ctl/data directory and dedicated log; record postmaster PID.

**Guard:** Verified source/config/system ID/data directory; TCP disabled in pinned config; PID command/UID checked afterward.

**Failure stop:** Ambiguous running state stops; no generic pkill or guessed stop.

## 6. validate

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py validate --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Read-only bootstrap SQL attestation of newly minted system identifier/data directory/version/role/port/no TCP.

**Guard:** Verified local system/PID/config and synthetic bootstrap passfile; exact postgres database only.

**Failure stop:** Any identity mismatch closes connection and stops before role/database writes.

## 7. bootstrap

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py bootstrap --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Connect only new Unix socket/55434 bootstrap postgres; create3 unprivileged test roles and one new test database from template0.

**Guard:** Filesystem/PID owner, server system identifier/data directory/port/no TCP/version/database/role; roles/database must not exist.

**Failure stop:** Role transaction rollback where supported; CREATE DATABASE separate. Partial outcome stops, never auto-recreates.

## 8. migrate

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py migrate --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Apply unchanged production001→002→003 via existing runner, explicit revision003 and test migrator.

**Guard:** Verified new cluster + new database/migrator; no learning/ai_operations schema; no persistent target allowed.

**Failure stop:** No stamp/downgrade/replay on failure; preserve actual safe SQLSTATE/stage.

## 9. grants

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py grants --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Execute reviewed disposable_grants.sql: same ACL and RLS assertions modulo fixed target/role/port literals.

**Guard:** Exact derived bytes/source hash, connected test target; unchanged production SQL itself refuses55434.

**Failure stop:** Transactional guard/ACL failure rolls back; do not weaken grants.

## 10. tests

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py tests --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Run only prepared real-DB tests and in-process Mock OIDC; write JUnit/aggregate test log.

**Guard:** Exact root/system/socket roles and caller-supplied connargs; no production configured_runtime override; no inherited DB defaults.

**Failure stop:** Nonzero exit halts normal progression; verified failure-stop may stop only this cluster.

## 11. restart

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py restart --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Snapshot per-table count and digest, stop/start this cluster, refresh PID, independently compare counts/digests.

**Guard:** Verify system/config/PID owner immediately before stop and after start; no other service.

**Failure stop:** Any mismatch stops and retains all evidence/data; never load/reseed.

## 12. evidence

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py evidence --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Read exact target catalog/constraints/indexes/policies/HBA and SCRAM booleans, aggregate checks, source/config receipt.

**Guard:** Bootstrap identity bound to same system/data/role; no raw password columns or learning rows output.

**Failure stop:** Any HBA/non-SCRAM mismatch stops; no successful integration claim before all tests pass.

## 13. stop

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py stop --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Fast controlled shutdown only this verified pg_ctl -D target. Retain all directories/credentials privately.

**Guard:** Revalidate exact PID UID/command, data inode, system ID and config before stop.

**Failure stop:** Unexpected identity means no stop or signal; escalate with safe metadata.

## 14. preserve

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py preserve --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

**Side effects:** Offline source-preservation verification and private evidence receipt; no delete.

**Guard:** Same stopped cluster/control identity and unchanged repository baseline hashes.

**Failure stop:** Mismatch FAIL; keep evidence. No rm -rf, role/database drop or wildcard termination.

## Verified failure-path shutdown only

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1/prepared/execute_plan.py failure-stop --approved-plan-sha256 68ef150e246ead8661ebd5e368817e8e251da538e0c6c2ccb06a79b8ca64b309
```

This command still requires unchanged approved source/binaries/config, actual system ID and exact PID/UID. It performs no data/role deletion. If startup failed before PID attestation, config changed, partial root identity is unknown or any guard fails, do not improvise cleanup: preserve state and obtain a specific recovery review.

No shell loop chains stages or automatically proceeds after a nonzero result. Python exceptions print a stable category/SQLSTATE, not arbitrary driver parameters or secret values. Runtime-generated receipts are evidence of stages actually reached, not renewed owner approvals.

The private test log/output directory is the new root/evidence. No source/test tool output should be copied into a historical academic release or production runtime configuration.
