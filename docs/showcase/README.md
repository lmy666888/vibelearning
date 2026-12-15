# VibeLearning AI internal technical showcase

Local route: **http://127.0.0.1:5173/lab/architecture**. English only; development build only. The regular product navigation has no new entry. Production bundles exclude the showcase import and evidence. This is an internal presentation surface, not an authentication boundary for a publicly hosted development server: bind only to loopback.

## Start / stop

Use the existing installed frontend environment; no installation or new dependency is necessary:

```sh
cd /Users/mingyi/Projects/vibelearning-ai/frontend
npm run dev
```

Open the URL above. The showcase requires **no backend, PostgreSQL, Judge worker, model server or Azure connection**. It reads only local curriculum declarations and a reviewed static evidence snapshot. Do not start or activate M5.2, the academic database or cloud resources for this page. The separately protected developer ML Lab retains its existing launcher and authorization requirements.

If port 5173 is occupied by your existing Vite service, use it if it serves this checkout, or choose a free loopback port (`npx --no-install vite --host 127.0.0.1 --port 5186`) and adjust the browser URL. Do not stop an unidentified service. Stop a foreground server with Ctrl-C; restart with the same command. The service started during this task is Vite on 127.0.0.1:5173. To identify it later: `lsof -nP -iTCP:5173 -sTCP:LISTEN`, inspect the command, then terminate only that confirmed Vite PID with `kill -TERM <PID>`.

## Record the demonstration

Use a 1920 × 1080 desktop viewport at 100% zoom. Click **Presentation mode** to hide long-form notes. The four views are System overview, CS visualization, Code Judge and Data & ML. Each native button opens its responsibility, inputs, outputs, status, future integration needs and source references in the inspector. The page also supports keyboard activation and a narrow-screen layout. Follow PRESENTATION_SCRIPT.md for a concise narration.

Status labels mean:

- **Implemented**: source implementation exists and has the stated scoped tests. Does not imply every external runtime is activated.
- **Academic Prototype**: isolated academic implementation with synthetic research evidence; not a product-user integration.
- **In Progress**: repository integration exists but activation/acceptance is not established.
- **Planned**: design/roadmap only.
- **Blocked**: an explicit safety/runtime acceptance requirement prevents execution.

## Read the evidence

- AUDIT_AND_VERIFICATION.md: repository findings, architecture/persistence boundaries and actual test results.
- VERIFICATION.json: compact machine-readable verification receipt and original academic source SHA-256 values.
- frontend/src/developer/architecture/evidence.json: the non-sensitive display snapshot; never claim it is live monitoring.
- showcase-1920.png and showcase-mobile.png: actual local Chromium captures, not generated UI mockups.

## Reproduce local checks

```sh
cd /Users/mingyi/Projects/vibelearning-ai/frontend
npm test
npm run typecheck
npm run build
npx --no-install playwright test --config playwright.architecture.config.ts
npx --no-install playwright test public-demo.spec.ts platform.spec.ts --project chromium
```

The dedicated browser config reuses or starts a loopback Vite service. Its tests use isolated browser contexts; they do not access your existing browser profile. Check output directories are free before rerunning in parallel with other browser tasks. Test outputs are isolated under /tmp/vibelearning-showcase-verification. The production build is a local artifact, not a deployment.

Backend command, from the existing backend virtual environment:

```sh
cd /Users/mingyi/Projects/vibelearning-ai/backend
.venv/bin/python -m pytest tests/test_cs_io_contract.py tests/test_cs_judge.py tests/test_cs_practice.py tests/test_cs_readiness.py tests/test_health.py tests/test_ml_lab.py -q -p no:cacheprovider
```

No real external provider, academic DB, training process or cloud analytics was invoked. Four model-integration tests correctly skip without their separate academic-root opt-in. The full backend suite has not been newly accepted by these checks.
