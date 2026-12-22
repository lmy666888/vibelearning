# Developer ML Lab

This local-only workspace inspects the ten existing Part III research models inside the Vibe Learning AI React application. It does not train models, import academic users, update learning progress, connect to PostgreSQL, use Azure, or call AI providers. It is not an end-user prediction service.

## Start locally

Keep the academic directory and its original `.venv` intact. No new dependencies are required. From the application repository:

```sh
cd /Users/mingyi/Projects/vibelearning-ai
umask 077
mkdir -p "$HOME/.local/share/vibelearning-ai/ml-lab"
chmod 700 "$HOME/.local/share/vibelearning-ai/ml-lab"
backend/.venv/bin/python scripts/ml_lab/serve.py \
  --academic-root /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3 \
  --port 8012 \
  --frontend-origin http://127.0.0.1:5173 \
  --token-file "$HOME/.local/share/vibelearning-ai/ml-lab/session.capability"
```

In a second terminal:

```sh
cd /Users/mingyi/Projects/vibelearning-ai/frontend
npm run dev
```

Open `http://127.0.0.1:5173/?view=developer-ml`. Copy the process capability locally and paste it into the protected access form:

```sh
pbcopy < "$HOME/.local/share/vibelearning-ai/ml-lab/session.capability"
```

Do not paste the capability into chat, URLs, screenshots, Git, or shell command arguments. Clear the clipboard after pasting (`printf '' | pbcopy`). The application clears the input after unlocking. Capability and model responses remain in component memory; refresh or **Lock and clear session** clears them. Browser extensions and a compromised local machine are outside this protection boundary.

Stop the developer backend and Vite with Ctrl-C. The launcher removes its own capability file on normal shutdown. A force-killed process may leave a stale file: confirm that process is stopped before manually removing that single stale capability file. The launcher intentionally refuses to overwrite it. Never delete academic artifacts or initialize databases to recover the lab.

Other frontend ports require the exact `--frontend-origin`; other developer backend ports require `ML_LAB_BACKEND_URL=http://127.0.0.1:<port>` when starting Vite. The ordinary `/api` proxy still points to the existing product backend. The more specific ML proxy points only to the isolated ML backend.

## Access and isolation

- The normal FastAPI app does not register these routes. Only the explicit launcher installs them in a separate FastAPI instance, without the product lifespan, account runtime, databases or AI providers.
- The launcher binds only `127.0.0.1`, disables proxy-header trust and access logs, and refuses `AI_ENV=production`.
- Every ML request requires an exact loopback host/server/peer, the explicitly allowed browser Origin, no forwarded headers, and a random process-specific bearer capability. No product login or developer-role claim is inferred from a URL.
- A private directory (0700) outside the repository and exclusively created capability file (0600) are mandatory. No cookies or persistent frontend stores hold the capability.
- The production frontend compile condition removes the ML UI import. This does not constitute a public multi-user authorization system. A public deployment would need a separate authorization and serving design.
- Requests and outputs use no-store; request bodies are bounded at 4096 bytes, predictions are serialized with a single concurrency slot, and subprocess execution has a 30-second timeout with termination on timeout/cancellation. There is no arbitrary model upload, path parameter, Python code or raw text execution endpoint.
- The worker runs in the existing academic interpreter with `-I -B`, a minimal environment, and constrained numerical-library thread counts. This is dependency isolation for trusted models, not an untrusted pickle sandbox. Hash verification only authorizes the specific reviewed artifacts; Joblib remains an executable serialization format.

## Artifact trust and provenance

`backend/app/ml_lab/contract.json` pins all ten model SHA-256 hashes and the evaluation, teaching-text, source, fixture and dependency-lock hashes. It records the actual original Python patch version and exact Joblib, NumPy, SciPy, scikit-learn and threadpoolctl versions. Every request verifies compatibility and all pinned bytes before scientific imports and model deserialization. The verified bytes are deserialized from memory, avoiding a model-file reopen race. Missing, modified or incompatible artifacts fail closed with sanitized errors; no fallback predictions are supplied.

The displayed release version is the inspection contract version plus the model content hash; it is not a claim that Joblib embeds a release tag. Fitted sample counts come from each loaded scaler.

The application does not copy the academic model binaries, fixture rows, student IDs or event records into product data stores. It reads the explicitly selected academic root. The worker returns model metadata and aggregate evaluation only. Original academic artifacts are never rewritten or retrained. Supporting a new model release requires review of the feature contract, dependency compatibility, integrity pins and model semantics; changing a root path is not a trust override.

## Actual feature contract

The source is Part III `src/experiment.py:NUMERIC/generate` and `src/train.py:matrix/pipeline`. The matrix has seven columns, in this exact order:

| Order | Feature | Meaning and unit |
|---|---|---|
| 0 | prior_attempts | Integer prior attempt count for the current concept/activity |
| 1 | prior_accuracy | Correct fraction over that prior history; empty-history default 0.5 |
| 2 | recent_failure_rate | Failure fraction over the latest five prior attempts; default 0.5 |
| 3 | gap_days | Nonnegative days since the last observed attempt for the concept; initial default 7 |
| 4 | difficulty | Synthetic ordinal input, exactly 0.25, 0.5 or 0.75 |
| 5 | prior_hints | Integer hint count over the latest five prior attempts, 0 through 5 |
| 6 | educational_text | Frozen problem title/description plus common related hash-table background, selected by a known problem ID |

Individual numerical bounds are pinned from the actual synthetic Silver corpus and displayed by the UI. These are conservative UI acceptance bounds, not real-world validity claims or guarantees of joint feature consistency. No current outcome, student identity, latent ability/mastery or future label enters inference. Free-form text is deliberately not accepted; comparisons reuse the exact problem text contract.

All models standardize the six behavior inputs with their own fitted StandardScaler. Behavior variants drop text. Hybrid variants concatenate TF-IDF (max_features=150, ngram_range=(1,2)) fitted on their training partition. There are five estimators per split: prior DummyClassifier, behavioral/hybrid LogisticRegression, and behavioral/hybrid RandomForestClassifier. The two evaluations use disjoint student groups and a separate future-time cutoff with a one-hour label gap. Each prediction request runs all ten against the same feature/text snapshot; selecting a split changes the comparison view.

## Inspection and interpretation

The UI exposes every model's actual architecture, estimator hyperparameters, fitted scaling, transformed feature order, LR coefficients/intercept, RF impurity importances, and depth/node/leaf counts for all 70 trees. Coefficients and importances describe associations, not causal teaching effects.

Saved ROC-AUC, precision, recall, F1, confusion matrix, Brier score and five-bin reliability are read from the pinned evaluation artifact. `pr_auc` is **average precision**, not trapezoidal PR area. Positive class 1 means synthetic next-exercise failure. Matrix rows are actual [0,1], columns predicted [0,1], with threshold 0.5. Calibration is descriptive; there is no separately fitted calibrator. Interactive predictions do not recompute holdout metrics.

Backend policy matches the academic advisory rules: risk >=0.65 → Foundation; >=0.40 → Visualization; otherwise Mastery. Suggested difficulty is introductory at risk >=0.40, otherwise intermediate. The mode descriptions are educational previews; no authoritative grade, mastery level, next activity or user learning record is changed. Boundary tests exercise all three modes. Changing input features and running inference tests actual policy decisions; previously returned results are marked stale when inputs change.

## Reproduce tests

```sh
cd /Users/mingyi/Projects/vibelearning-ai
VL_TEST_ACADEMIC_ROOT=/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3 \
  backend/.venv/bin/python -m pytest backend/tests/test_ml_lab.py -q
npm --prefix frontend test
npm --prefix frontend run build
backend/.venv/bin/python scripts/ml_lab/check_browser.py \
  --academic-root /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3
```

The browser runner owns temporary capabilities and server processes on ports 18112 and 18113, runs Chromium against real model inference, and removes the temporary capability directory afterward. Do not run it against existing services on those ports. The full product backend suite must run its standalone Gate DB audit test in a separate process; that test intentionally installs a process-global execution-denial hook. See `docs/ML_LAB_TEST_RESULTS.md` for actual results and existing M5.2 integration failures.

## Implemented data flow

```mermaid
flowchart LR
    B[React developer workspace\ncomponent memory only] --> V[Vite specific ML proxy]
    V --> G[Loopback FastAPI\ncapability and Origin boundary]
    G --> W[Bounded Python subprocess\noriginal academic interpreter]
    C[Application trust contract\nSHA-256 and dependency pins] --> W
    A[Read-only academic models\nevaluation and frozen text] --> W
    W --> R[Actual predict_proba\nmodel inspection and advisory policy]
    R --> B
    P[Existing product learning API\naccounts and data stores]
```

The existing product API remains independently configured. The developer ML path has no connection to product learner records or academic PostgreSQL.
