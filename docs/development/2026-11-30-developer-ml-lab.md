# Developer ML Lab — 2026-11-30

## Objective and delivered behavior

Inspect the original Part III ten-model research release within the existing React app using an explicitly activated local developer API. Inventory, architecture, fitted preprocessing, hyperparameters, LR coefficients, RF importances/tree statistics, feature contract, genuine inference comparison, saved evaluation/calibration, advisory modes, provenance and SHA-256 checks are implemented. Synthetic and experimental limitations are explicit.

## Architecture decisions

Use the original academic interpreter in a bounded subprocess rather than install scientific dependencies into the product backend. Keep a reviewed application-side trust contract, load verified bytes from memory, and refuse mismatched dependencies or artifacts. A separate loopback FastAPI process has a per-process capability, exact Origin/host checks, no proxy trust, no account/database lifespan and no cloud clients. React stores neither credentials nor predictions in persistent learning state. Production compilation excludes this UI.

The original source feature order is six concept-specific behavioral values followed by frozen teaching text. Saved metrics remain holdout evidence; interactive inputs never rewrite evaluation. Policy thresholds match the academic advisory implementation.

## Files and validation

See `../ML_LAB_TEST_RESULTS.md` for the file-by-file inventory, exact commands, failure diagnoses and non-overlapping interpretation of counts. Current focused verification: 34 backend tests, 4 actual Chromium ML acceptance tests, 1,299 frontend tests, 20 existing product Chromium checks, typecheck and production build pass. The larger backend regression retains 2 existing M5.2 fixture/guard failures (1,142 passed, 27 skipped); the standalone security hook suite has 42 passed.

All 44 frozen academic sources retain approved hashes and sizes. `../ML_LAB_INFERENCE_EVIDENCE.json` contains actual ten-model prediction outputs for three synthetic feature scenarios, collectively exercising all three advisory modes. Original models were read only, never retrained, copied into user data or rewritten.

## Issues fixed and limits

Fixed inherited mobile header geometry, isolated Playwright result directories, and kept Node-only test imports compatible with the existing frontend type configuration. Exact interpreter/dependency matching is intentionally strict. Academic paths must remain available, and each request starts an interpreter and loads the pinned models; this is a local developer tool rather than a public low-latency serving architecture. The developer workspace currently uses English labels. Illustrative policy modes do not certify mastery or validate teaching benefit.

No production activation, authentication changes, migrations, dependency installation, cloud operations, commits or pushes. Preserve the preexisting M5.2 worktree changes. Next priority is owner acceptance of the local lab; any public serving or connection to real learner evidence needs a separate design and review.
