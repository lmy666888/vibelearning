# M2.1 — Local Setup and Unblocking Runbook

> M2.2 update (2026-10-29): this is the historical M2.1 record. Current Judge0 function execution is hard-blocked as `result_unverified`, even after smoke; separate authorization tokens and configurable reviewed Python versions are supported. See [current trusted verdict design](CS_JUDGE_TRUSTED_VERDICT_DESIGN.md) and [M2.2 deployment/approval plan](CS_JUDGE_M22_DEPLOYMENT_PLAN.md).

Current state: **Partial Delivery / Secure Runtime Blocked**. No usable private Judge0 endpoint or Python 3.13 language ID is available. Keep execution disabled. This guide does not create a service, pull an image, grant privileges or change the host. Do not run upstream privileged Compose files without separate authorization and isolation review.

## Review without execution

Use the project's already-installed frontend and backend environments. Do not put execution tokens in chat, Git, frontend variables or command arguments. Backend startup loads its ignored `.env` normally; audit/test copies must exclude it. Existing `.env` has not been read or modified by this milestone.

From the backend directory, ordinary local startup is `./.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000`. From frontend, `npm run dev`. Existing ports/services must not be overwritten; choose free ports and set the allowed frontend origin / API base consistently if needed. With Judge unconfigured, Physics, reference traces and local Python editing remain usable; Run/Submit are disabled. No synthetic runtime result is substituted.

From project root:

```sh
backend/.venv/bin/python -B scripts/check_judge_runtime.py --base-url http://127.0.0.1:8000
```

This local FastAPI URL is not a Judge0 target. Exit 0 means current operational readiness only; exit 2 means not ready or backend unavailable. GET metadata sends no execution. `--probe` requests one server-controlled bounded smoke only when a real reviewed service is configured and attested. Neither mode certifies isolation.

## Concrete prerequisites to unblock

1. Obtain a dedicated disposable **reviewed private** execution environment. Record its isolation design, patch history, immutable image/runtime identity, auth enforcement, process/resource/filesystem/network controls and cleanup evidence. No fallback to host Python or unreviewed containers.
2. Obtain the actual FastAPI-reachable private Judge0 base URL and query its actual language metadata for Python 3.13.x; do not guess a language ID. Adapter currently accepts Judge0 1.13.1 plus Python `(3.13.patch)` metadata, and requires the restrictive config policy in `execution/judge0.py`. A different version needs an explicit compatibility/security review.
3. Store the real service token outside the repository in a mode-0600 private file. Supply only its absolute path as `JUDGE0_AUTH_TOKEN_FILE`. The current adapter sends the **same token** as X-Auth-Token and X-Auth-User; a service requiring distinct authentication/authorization tokens needs an adapter extension and tests before connection. Do not silently reuse the wrong credential.
4. Set process configuration outside Git: `JUDGE0_URL`, `JUDGE0_PYTHON_LANGUAGE_ID`, token file path. Set `JUDGE_ENABLED=true` only after real settings exist. Set `JUDGE_SANDBOX_VERIFIED=true` only after independent review; the flag itself is not verification. No values are provided here for unknown endpoint, ID or credential path. `deploy/judge-runtime.env.example` is default-off, not a deployment definition.
5. Start the existing local FastAPI service with that configuration; use `check_judge_runtime.py --probe`. Require configured/reachable/smokePassed/isolationAttested/ready true. Wrong credentials/version/policy/deadline must leave execution disabled. Readiness expires after 15 s; retry is limited to one shared probe per 10 s and deferred during student jobs.
6. Run actual correctness/error/security tests against the dedicated local API. Preserve quotas; tests do not bypass admission. Use small serial groups across cooldown windows, and fresh disposable sessions/service resets between daily-budget batches. Never reset a shared deployment. Provide `JUDGE_LIVE_CANARY_URL` only for an operator-controlled plain HTTP canary with observed egress/firewall evidence. The default suite otherwise skips; explicit opt-in without readiness fails.
7. Resolve every failing hard gate, especially same-interpreter harness output provenance. Verify actual cleanup and resource enforcement independently. Run real Monaco acceptance only after backend gates pass. Record verdicts, timings and worker observations rather than inferring them from flags.
8. Re-run full regressions; obtain separate approval before any future deployment or Git operation. This delivery performs none.

## Test commands and scope

Ordinary Pytest must run with cache/bytecode disabled in a **sanitized external copy of backend/app, backend/tests, shared and backend/pyproject.toml**, with no `.env`; use the existing absolute `.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked'`. The Git-dependent test must instead be checked against the actual repository via `git check-ignore backend/.env` and `git ls-files --error-unmatch backend/.env` (expected nonzero for the latter). Do not print env file contents.

Frontend commands (from frontend):

```sh
npm test
npm run typecheck
node node_modules/vite/bin/vite.js build --outDir /tmp/vibelearning-m21-build
node node_modules/@playwright/test/cli.js test --output=/tmp/vibelearning-m21-e2e
```

For future real tests only, export `JUDGE_LIVE_TESTS=1` and `JUDGE_LIVE_API_BASE` to the actual local FastAPI URL, then invoke the real backend module in the same sanitized external copy. For browser real tests, run `judge-live.spec.ts --project=chromium --workers=1`; configure a separate frontend/API instance with the matching origin, use `VITE_API_BASE_URL` for the actual local backend, and satisfy the existing Playwright webServer port expectation. Do not let its normal mock suite or an unrelated user server stand in for real execution. A complete live-suite run exceeds conservative per-session/day budgets; plan isolated batches and record failures rather than disabling quotas.

All real-runtime commands are **future acceptance instructions, NOT executed results**. Actual results and limits: [security verification](CS_JUDGE_RUNTIME_SECURITY_VERIFICATION.md). Architecture: [runtime architecture](CS_JUDGE_RUNTIME_ARCHITECTURE.md).
