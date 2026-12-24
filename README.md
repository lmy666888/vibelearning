# VibeLearning

**An interactive learning site where you predict, experiment and get feedback, and where every reading comes from a tested model rather than a canned animation.**

[中文说明](README.zh-CN.md) · [Run it](#run-it) · [Architecture](#architecture) · [Tests and performance](#tests-and-performance)

![Charging a capacitor: the switch closes, current flows, and the oscilloscope draws the voltage](docs/screenshots/m6/m67-circuit.gif)

> **Static demo**: a free, browser-only version is ready to deploy but not online yet; its address will go here. The demo keeps data only in your browser. The full version (sign-in, sync, server-side learning loop) runs locally with `docker compose up`. How the demo is built and deployed: [static deployment](docs/m7/04_STATIC_DEPLOY.md) (Chinese).

## Run it

You need Docker with Compose. Nothing else, and no accounts or keys.

```bash
docker compose up --build
```

The first start downloads and builds everything (about two minutes here; longer on a slow connection). Later starts take seconds.

Open **http://localhost:8080** (use `localhost`, not `127.0.0.1`, or sign-in will be refused). To use another port: `VIBELEARNING_PORT=9000 docker compose up --build`.

Three things to try:

1. **Learn**: *Interactive → Stack vs heap*. Predict first, then step through a real program trace.
2. **Experiment**: *Experiments → DC and RC circuits → RC charging*. Close the switch and read the time constant off the scope.
3. **Review**: *Account → Continue with Google*. Locally this opens a pretend sign-in page that never contacts Google. Answer a question in a lesson, wait about 15 seconds, and open *Review*.

`Ctrl+C` stops it. `docker compose down` removes the containers and keeps your data; adding `-v` deletes the local database too.

## What is inside

| | |
|---|---|
| **Interactive lessons** | 46 available activities, including five lessons in a shared player: evaluation strategies, stack vs heap, garbage collection, dynamic dispatch and an Industrial Revolution timeline |
| **Experiments** | Acid–base titration, digital logic from NAND to a 4-bit adder, DC and RC circuits, and six physics simulations |
| **Review** | A short queue of what you are likely to forget, each item with its reason and an exam-date mode |
| **Everywhere** | English and Chinese, keyboard operation, reduced motion, phone layouts |

Topics that are not built are labelled *Coming soon*. Mastery percentages are model estimates used to choose what to practise. They are not grades, and the learning effect has not been measured with real students.

| Digital logic | Titration | Review |
|---|---|---|
| ![A 4-bit adder built from full adders](docs/screenshots/m6/m64-logic-4bit-adder.png) | ![Titration bench in the light theme](docs/screenshots/m6/m66-titration-light.png) | ![Review queue with a reason for each item](docs/screenshots/m6/m65-review-local.png) |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[React pages] --> Player[Lesson player<br/>teaching interpreter]
    UI --> Lab[Lab bench<br/>replayable engines]
    Player --> Ev[Learning events v3]
    Lab --> Ev
    Ev --> Local[(Local storage<br/>signed out)]
  end
  Ev -- signed in --> API[FastAPI<br/>sessions, CSRF, row-level security]
  API --> Outbox[(PostgreSQL<br/>event outbox)]
  Outbox --> ETL[ETL: bronze → silver → gold]
  ETL --> Model[Knowledge tracing<br/>+ forgetting]
  Model --> API
  API -- review queue with reasons --> UI
  Local -- same model, on the device --> UI
```

Design choices worth a look:

- **Engines are pure TypeScript, separate from React.** A run is a seed plus a list of actions, so undo, reload and lab reports all come from replay. pH solves the charge balance; circuits use modified nodal analysis with trapezoidal integration; logic is event-driven with gate delays. See [engine validation](docs/m6/ENGINE_VALIDATION.md).
- **One learner model, two runtimes.** The same Bayesian knowledge tracing and half-life model runs in Python on the server and TypeScript in the browser, checked against shared test vectors, so review works signed out. See [the learning loop](docs/m6/06_LEARNING_LOOP.md).
- **Events hold bounded, structured fields only.** No free text and no mouse tracks. The ETL is idempotent, and gold tables can be rebuilt from raw events.
- **Learning time means active time.** Idle and hidden tabs do not count, and several open tabs are not counted twice. See [learning time](docs/m6/04_LEARNING_TIME.md).

**Stack:** React 19, TypeScript, Vite, Zustand, Three.js · Python 3.13, FastAPI, PostgreSQL 17 · Vitest, Playwright, pytest

## Tests and performance

Measured on 2026-12-21 on one Apple silicon Mac; details and history are in [the baseline log](docs/m6/00_BASELINE.md).

| Suite | Result |
|---|---|
| Frontend unit tests | 1479 passed |
| Backend tests | 1159 passed, 32 skipped (optional local tools) |
| Browser tests, Chromium | 286 passed, 30 skipped, 4 failed: all need the separate machine-learning service |
| M6 browser tests on Chromium, Firefox and WebKit | 108 passed |
| Automated accessibility scan | No violations on 15 addresses, in both themes, at desktop and phone width |

| Lighthouse, local build, median of 3 | Mobile | Desktop |
|---|---|---|
| Performance, 8 main pages | 94–95 | 100 |
| Accessibility, 8 main pages | 100 | 100 |
| Largest contentful paint, home page | 2.9 s (simulated slow 4G) | 0.7 s |
| Layout shift, 8 main pages | 0 | 0 |

First-load JavaScript is 135 KB gzipped. The code editor, Python runtime, 3D and lab engines load only when needed.

## Development

Needs Node.js 24, Python 3.13 and [uv](https://docs.astral.sh/uv/).

```bash
cd frontend && npm ci && npm run dev
```

This serves http://127.0.0.1:5173. Lessons, experiments and signed-out review work without a backend. To add the API, run this in a second terminal:

```bash
cd backend && uv sync && uv run uvicorn app.main:app --port 8000
```

| Check | Command |
|---|---|
| Types, unit tests, build | `npm run typecheck && npm test && npm run build` in `frontend/` |
| Browser tests | `npx playwright install`, then `npm run test:e2e` in `frontend/` |
| Backend | `uv run pytest` in `backend/` (PostgreSQL tests need `initdb` and `pg_ctl` on the path) |
| The running Docker stack | `npm run test:local` in `frontend/` |

```
frontend/src/lab          experiment engines and the lab bench
frontend/src/interactive  lesson player, lessons, teaching interpreter
frontend/src/review       on-device learner model and review queue
backend/app/learning_loop events, ETL and learner model
shared/                   catalog and contracts used by both sides
deploy/local/             the local demo: setup, pretend sign-in, nginx
docs/m6/                  design, validation and measurement notes
```

## Current limits

- Not deployed. [Deployment preparation](docs/m6/08_DEPLOYMENT_PREP.md) lists what must change first.
- Live AI generation and official code judging are switched off. The tutor uses fixed local explanations; Python practice runs in a browser sandbox and does not issue verdicts.
- Lesson content has not had expert review.
- Code editors, 3D scenes and graph canvases stay dark in the light theme.
- The machine-learning lab needs a separate local service: see [its notes](docs/DEVELOPER_ML_LAB.md).

Earlier milestones and AI configuration are in [the previous README](docs/README_BEFORE_M6.md).
