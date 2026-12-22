# 2026-10-28 — Global localization and CS workspace UX

## Objective and baseline

Implement the attached global English/Simplified Chinese localization and coordinated CS learning workspace specification. Start: branch `feat/release-hardening-scientific-qa`, HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`. The uncommitted M1/M2 implementation and the pre-existing whitespace edit in `backend/app/experiments/lorentz.py` are retained. No commit, push, merge or deployment is authorized or performed.

A nonsecret SHA-256 baseline of 291 tracked/untracked files was stored outside the project at `/var/folders/nc/l5rs9vlx2tb3wdlsnqkyptz80000gn/T/vibelearning-localization-ukledpam/baseline.json`. Environment/credential files and dependency/build directories were excluded. Backend regression runs use a separate nonsecret project copy, avoiding import-time loading of the real backend environment.

## Implemented

- One persistent `en`/`zh-CN` locale authority: saved explicit preference, primary browser language, English fallback. Global accessible selector plus existing lab selectors share it. Physics restoration cannot overwrite it.
- i18next/react-i18next with bundled common/physics/cs/judge/tutor namespaces. Both locales cover navigation, modern/legacy Physics, six scientific manifests' display metadata, controls/presets/observables, local education, CS metadata/explanations/checkpoints, inspectors/playback, editor/Judge/service states and known error messages.
- Authored immutable metadata and deterministic trace prose are projected at presentation time; original algorithms, IDs, source, physics models, manifests, API schemas and verdict values are unchanged.
- Existing backend preferred-language instructions and language checks remain. Added explicit heuristic warning for wrong-language generated content and retained-language lesson warning; original generated prose and student code/output are preserved. No claim of prose scientific correctness or guaranteed language detection.
- CS diagram/source learning stage is adjacent on desktop/tablet with one shared selected snapshot. Source scrolling stays inside its code container. Variables, object references, frames, output, explanation and heap array/tree use that same snapshot.
- Responsive SVG bounds replace forced horizontal minimum width. Only sequential playback interpolates positions; seek immediately displays the target state. Reduced-motion remains supported.
- Mobile quick diagram/code tabs preserve replay. Playback is in normal flow to avoid obscuring the diagram; short screens require vertical scrolling. Existing Monaco, Python drafts, run/submit/cancel and result workflow retained. Real sandbox execution remains disabled/unverified.
- Actual screenshots: `docs/screenshots/localization/` (12 desktop/mobile English/Chinese captures).

## Files and architecture

New: `frontend/src/i18n/` (resources, source aliases, instance/projection, generated-language notice, completeness tests); `frontend/e2e/localization.spec.ts`; audit, architecture and this log; screenshots. Updated: shared language store/navigation, modern/legacy Physics presentation components, CS workspace/renderer/inspectors/tutor/Judge presentation, README and affected locale-specific regression selectors. Added i18next/react-i18next dependencies and lockfile entries, retaining existing Monaco and dependency overrides.

The existing backend CS implementation is not completed or replaced by this task. No real API credentials, LLM generation, user-code execution or deployment operations were used.

## Verification log

Final verification is recorded below after the last run. Earlier failures are retained as history, not claimed successes:

- First Vitest regression: 302/303, one missing recovery-component translation import; fixed. Next run: 317/319, identified missing event-replay translation and outdated mixed-language recovery selector; fixed. Later run: 319/319.
- First full Playwright: 213/216, all three failures were the same English Paused/paused mismatch in the classic time-status display. Display normalized and all three browser cases passed in the next full run.
- Screenshot review caught a mobile sticky bar covering the diagram and transitions briefly interpolating old positions after seeking. Playback now uses mobile normal flow; only active sequential playback animates. New screenshots replace preliminary captures.

### Reproducible commands

Run from `frontend/` unless indicated:

```sh
npm run typecheck
npm test -- --reporter=json --outputFile=/tmp/vibelearning-localization-delivery-vitest.json
node node_modules/@playwright/test/cli.js test --reporter=json --output=/tmp/vibelearning-localization-delivery-e2e
node node_modules/vite/bin/vite.js build --outDir /tmp/vibelearning-localization-delivery-build
npm audit --json
```

For backend verification, copy only `backend/app`, `backend/tests`, `backend/pyproject.toml`, `shared` and `scripts` outside the repository, excluding `.env`, caches and bytecode. Use the installed backend interpreter in a sanitized environment and the copy as cwd:

```sh
<original-root>/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=<external-temp>/pytest.xml
<original-root>/backend/.venv/bin/python -B scripts/validate_science.py --output=<external-temp>/science.json
<original-root>/backend/.venv/bin/python -B scripts/evaluate_ai.py --output=<external-temp>/ai.json
```

Do not use `evaluate_ai.py --live` for this regression. The Git environment exclusion check is separately performed in the real repository using `git check-ignore backend/.env frontend/.env.local` and checking the backend environment is untracked, without reading its contents.

### Final results

| Check | Actual result | Evidence |
|---|---|---|
| TypeScript strict check | Passed | `node frontend/node_modules/typescript/bin/tsc --noEmit -p frontend/tsconfig.json`, exit 0 |
| Vitest | **319 passed, 0 failed**, 29 test files | `/tmp/vibelearning-localization-delivery-vitest.json` |
| Full Playwright | **216 passed, 0 failed, 0 skipped, 0 flaky**, 72 each Chromium/Firefox/WebKit; retries 0; 136.69 s | `/tmp/vibelearning-localization-delivery-e2e.json` |
| Focused post-scroll correction | **60 passed** across all three browsers; 33.12 s (not added again to full-test totals) | `/tmp/vibelearning-i18n-scroll-check.json` |
| Pytest in isolated nonsecret copy | **502 passed, 3 skipped, 1 deselected**, 2.25 s | external verification directory `pytest.xml` / `pytest.log` |
| Original repository environment exclusion | Passed, both environment paths ignored; backend environment untracked | `git check-ignore backend/.env frontend/.env.local`; `git ls-files --error-unmatch backend/.env` returns 1; no contents read |
| Scientific validation | **All six scientific domains passed** deterministic references/property checks | external verification directory `science.json` |
| AI governance offline evaluation | **336 cases evaluated**, exit 0; candidate preflight routing, not model accuracy | external verification directory `ai.json`; relevant mocked gateway/authorization tests included in Pytest |
| Production build | Passed; main index 698.36 kB / gzip 224.35 kB; lazy Monaco 2718.58 kB / gzip 699.32 kB | `node frontend/node_modules/vite/bin/vite.js build frontend --outDir /tmp/vibelearning-localization-delivery-build`; `/tmp/vibelearning-localization-delivery-build.log` |
| Dependency audit | **0 known vulnerabilities** | `/tmp/vibelearning-i18n-audit.json` |
| Visual evidence | **12 actual screenshots**; desktop list/tree/heap/Physics and mobile heap/source in both languages | `docs/screenshots/localization/`; mobile captures show full scrollable page at 390×844 viewport |
| Translation resources | **5 namespaces, 1017 keys per locale** with operand/key parity and actual metadata/trace checks | `frontend/src/i18n/i18n.test.tsx` |
| Diff and safety | `git diff --check` passed; no common credential patterns found in changed/new text files; baseline files not deleted | external `baseline-comparison.json`; pattern scan is not a proof of absence of every possible secret |

The three skipped backend tests require a dedicated real Redis test database (they flush their test database); none was provided or started. The one deselected test depends on Git metadata absent from the external test copy; its ignore/untracked conditions were checked directly in the real repository. Real Gemini, real sandbox execution, production CI and deployment were **not executed**.

The offline AI script routes candidates for later semantic classification; its candidate metrics must not be represented as end-to-end safety precision, Gemini performance or integration success. No paid external calls were made.


## Limitations and next priorities

1. No live Gemini or private Judge0 execution was attempted. Existing CS live AI remains explicitly unavailable. Judge mock results prove integration handling, not sandbox security.
2. Long model prose can be in another language; warnings are heuristic. Existing lessons intentionally retain their generated content and progress when the interface locale changes. Student code, stdout, user-entered text, math, units and identifiers are language exceptions.
3. Unknown internal validation/service errors use a safe localized recovery message in Chinese; future backend diagnostic vocabulary should gain specific catalog entries. Unknown program exception identifiers remain technical data.
4. Dense maximum-size diagrams scale down to fit; exact values and references remain in inspectors. No freeform diagram pan/zoom was added. Short mobile layouts require vertical scrolling; not all panels fit simultaneously.
5. Both locale resources are bundled synchronously. The main index and lazy Monaco remain large; the production build warns about their chunk sizes. Locale resource splitting is a future performance task. No unmeasured performance improvement is claimed.
6. Only the requested two locales are supported. New authored metadata/trace templates require both translations, source aliases and completeness tests. Storage-disabled browsers cannot retain language across refresh.

Next priorities are extension-time translation maintenance, accessibility review with actual assistive technologies, dense-input readability, and independently completing real sandbox validation. They were not implemented here.

## Git delivery

Branch remains `feat/release-hardening-scientific-qa`; HEAD remains `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`. All implementation/documents/screenshots remain uncommitted. Original M1/M2 work and the user’s backend edit are preserved. Baseline comparison shows no changed backend files, scientific/shared manifests or original algorithm generators from this task, and no baseline file was removed. Historical current-state audit report is unchanged. **No commit, push, merge, reset, stash, discard or deployment occurred.**

### Additional review findings

Tightening active-code-line rectangle assertions exposed a scroll-offset error, and resizing a hidden mobile source panel did not initially reveal its selected line. The code viewer now computes the line position relative to the scroll container using rendered rectangles and observes container resizes/visibility changes. Tests wait for the visible result, not merely the source-line attribute. The static-key checker also learned to resolve i18next plural base keys with both singular and plural counts; both rendered forms are explicitly asserted. One intermediate concurrent verification run encountered two 20-second browser timeouts; its failures are not counted as passes. Final results below come from a fresh completed run.
