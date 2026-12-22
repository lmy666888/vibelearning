# M5.2 Owner setup — no deployment performed

## Current state

Source and disposable-database/mock-identity verification are implemented. The application remains account-disabled by default. No real credentials were accessed/generated, no persistent database migrated, no Google account enrolled, and no public beta deployed.

## Configuration template (names only; placeholders are not usable credentials)

Keep a private, permission-restricted configuration outside Git. Do not paste values into chat or command history.

```ini
M52_ENABLED=true
M52_DATABASE_DSN=<private DSN; database=vibelearning_beta; non-superuser/NOBYPASSRLS app role>
M52_GOOGLE_CLIENT_ID=<Google Web application client ID>
M52_GOOGLE_CLIENT_SECRET=<Google Web application client secret>
M52_GOOGLE_REDIRECT_URI=http://127.0.0.1:8000/api/auth/google/callback
M52_FRONTEND_ORIGIN=http://127.0.0.1:5173
M52_BACKEND_ORIGIN=http://127.0.0.1:8000
M52_SESSION_ENCRYPTION_KEY=<operator-managed Fernet key, never committed>
M52_BETA_TENANT_ID=<one stable owner-chosen beta tenant UUID>
```

Application startup loads its existing backend environment mechanism; process environment has priority. This change does not modify existing `.env` files. Use dedicated application DB credentials; the `vibelearning_beta` name guard rejects Part II/personal databases. Configuration validation never migrates. If disabled/misconfigured/not ready, landing/local learning remains usable and account APIs fail closed. Correct configuration and restart the service to retry bootstrap.

## Owner actions and approval gates

1. Review003, grants, schema backup/rollback and retention policy in `M52_DATABASE_MIGRATION.md`. Separately authorize provisioning/migration of a dedicated application database. Do not reuse the academic cluster, existing personal5432 instance or Azure lake credentials.
2. In the owner's Google Console, configure an OAuth consent screen and **Web application** OAuth client. Limit testing audience to owner-approved test users; do not request unnecessary API scopes. Do not activate billing or additional services for this feature.
3. Register the exact callback URI above for local use. For later HTTPS hosting, register the exact public same-origin `/api/auth/google/callback` URI, configure frontend/backend origins to that public origin, and separately review deployment/TLS/logging. Google external-testing audience configuration does not replace application invitations.
4. Supply secrets privately outside Git. Use a stable encryption key across backend restarts; rotating it invalidates pending login transactions and CSRF proofs and needs an explicit operational plan.
5. Run the reviewed additive migration with the separate migration role, then grant the limited application privileges. Never run app startup with migration/superuser credentials. Set one tenant UUID and use the local CLI to pre-invite verified emails:

```sh
cd /Users/mingyi/Projects/vibelearning-ai/backend
# M52_ADMIN_DSN must already be supplied by a private owner-managed mechanism.
.venv/bin/python -m app.learning_sync.invite_admin create --tenant <beta-tenant-uuid> --days 30
.venv/bin/python -m app.learning_sync.invite_admin revoke --tenant <beta-tenant-uuid>
```

6. After separately configuring only the dedicated application environment:

```sh
cd /Users/mingyi/Projects/vibelearning-ai/backend
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
# second terminal; /api is proxied to the loopback backend
cd /Users/mingyi/Projects/vibelearning-ai/frontend
npm run dev
```

7. Open `http://127.0.0.1:5173`, check account readiness and then explicitly sign in with an invited test account. Verify non-invited denial, logout, two browsers, offline replay, deletion, backend restart and credential-free logs. This **real Google acceptance is BLOCKED pending owner setup**, not claimed by mocked tests.
8. For public access, obtain separate deployment approval. Review HTTPS host cookies, same-origin proxy, database private access, role grants, backups, recovery, invitation administration, retention and secrets rotation. No cloud or networking changes are authorized by this implementation.

## Safe verification commands

These commands use synthetic identities and **new temporary Unix-socket clusters**, never an existing database. PostgreSQL CLI must already be available. Dependencies are already installed; no new dependency installation is required.

```sh
cd /Users/mingyi/Projects/vibelearning-ai
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/pytest -q -p no:cacheprovider backend/tests/test_m52_account.py backend/tests/test_m48_postgres.py
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/pytest -q -s -p no:cacheprovider backend/tests/test_m52_browser.py
cd /Users/mingyi/Projects/vibelearning-ai/frontend
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/vitest run
./node_modules/.bin/vite build --outDir /tmp/vibelearning-m52-review-build
```

The Python browser fixture owns local backend/Vite lifecycles and disposes its cluster. Its mock authorization route exists only in test code; never install it into a running application. Browser routes block external HTTPS and map the mocked Google authorization redirect locally. Ordinary Playwright runs skip the M52 fixture-dependent tests.
