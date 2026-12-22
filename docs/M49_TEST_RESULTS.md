# M4.9 verification log

2026-11-04。全部数字是本轮实际执行，不引用前轮1192/1032/539作为当前通过数。最终source fingerprint写于 `/tmp/m49-delivery-source.json`，前端全量开始后保持源码冻结；本报告及其他文档可随后补齐。没有把工作区结果叫作隔离commit测试。

## Final frozen source

|Check|Command / environment|Actual result|
|---|---|---|
|TypeScript|`npm --prefix frontend run typecheck`|Passed|
|Vitest|`npm --prefix frontend test -- --reporter=dot`|82 files;1224 passed,0 failed|
|Production build|`npm --prefix frontend run build -- --outDir /tmp/m49-delivery-build`|Passed;400ms Vite build; existing >500KB chunk warning remains|
|Pytest business/safety|Safe copy, `env -i PATH="$PATH" <existing venv>/python -B -m pytest -p no:cacheprovider -q -rs -k 'not test_backend_env_is_ignored_and_not_tracked'`|1049 passed,27 skipped,1 deselected;8.57s|
|Original repository Git-ignore metadata|dotenv disabled, `pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked`|1 passed;0.07s; reads metadata, not credential content|
|Science reference|Safe copy `python -B scripts/validate_science.py --output /tmp/m49-science.json`|6 engines /704 checked metric samples passed; unchanged tolerances|
|Production physical benchmark|`M49_URL=http://127.0.0.1:18090 node scripts/profile_m49_assembly.mjs /tmp/m49-delivery-assembly.json`|12 cycles /72 camera operations, actual WebGL, idle and disposal assertions passed|
|Production logical Twin benchmark|`M46_TWIN_URL=http://127.0.0.1:18090 node scripts/benchmark_computer_twin.mjs /tmp/m49-delivery-twin.json`|Passed; seek/render/heap/mobile observations in M49_PERFORMANCE|
|Logical control verifier|`verify_twin_controls.mjs /tmp/m49-final-acceptance-controls.json` with loopback production URL|9 control/disposal outcomes true; all logical controls; byte-identical renderer before the course-only empty-input correction|

Final backend union: **1050 passed /27 skipped /0 failed**, counting the separately executed metadata test once.27 skips are24 real isolated Judge/disposable-worker cases plus3 dedicated Redis integration cases. Existing Starlette/httpx deprecation warning remains; no dependency was installed to suppress it.

## Browser release run

Final command, frontend cwd:

```sh
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18089 \
M42B1A_BACKEND=1 \
M42B1A_SAFE_BACKEND=/tmp/m49-final-safe/backend \
M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python \
./node_modules/.bin/playwright test --workers=4 --output=/tmp/m49-delivery-e2e
```

**Final result: 659 passed /31 skipped /0 failed, 4.7 minutes;690 collected,4 workers. Chromium227 passed /3 skipped; Firefox216 passed /14 skipped; WebKit216 passed /14 skipped. All120 new M49 browser cases passed.**

31 skips:6 real Judge desktop/mobile cases without an approved real runtime;3 opt-in external video playback cases;22 existing Chromium-only browser-Python/practice cases on Firefox/WebKit. Skips are not counted as success.

 The owned Mock backend runs only loopback via `env -i ... python -B -m app.mock_dev --port18089`. No `.env*` is present in its safe copy. Individual existing Mock tests also spawn their explicitly owned clean subprocesses. No live Gemini or paid external call is used. Existing Python practice tests execute browser Pyodide, not host student code or formal Judge.

## Sequential gate checks (not additive)

- A baseline Chromium19 passed /2 skipped.
- B shared controller + original Journey21 passed; TS passed.
- C Physics7 activities×3 browsers:24 passed. Numeric model adapter tests7, backend initial strict profiles+old gateway40 passed.
- D Math extensions+original derivative/original journey regression:21 passed /3 skipped in the pre-Mock gate run. Later release run includes the explicitly launched Mock.
- E actual ML2 courses+planned-card honesty:9 passed across3 browsers.
- F original CS8 courses:24 passed across3 browsers.
- G physical camera/inspection/fallback:6 passed across3 browsers.
- H/I11 actual scenarios+fault/cache branches:36 passed across3 browsers. Pure systems model suite verifies all11×3variants×3values and every step, independent invariants, malicious input, clock disposal and unknown schema. Shared canonical adapter checks all original Twin algorithms.
- K backend new/old Context checks:52 passed before final full suite.
- Final unit suite includes35-course/session isolation past old32 cap and reset preservation; new systems HTTP Mock, mobile/Chinese, cross-lab reset and all final browser cases are in release run.

## Failures found and corrected

1. New backend fixtures initially passed Python lists directly into strict tuple validation:5 failed /35 passed. Corrected fixture to real JSON transport; no validator weakened.
2. One full Vitest attempt had a VideoArea initial passive-effect race (1203 passed /1 failed). Product fix scopes reset to actual resource/locale identity changes, preserving consent; later full suite passed.
3. WebKit surface acceptance exposed answer-input clearing after model load. Draft/feedback now keyed to actual item/snapshot and disabled before ready. Corrected gate passed.
4. First CS gate test forgot to select Guided mode while default was Free. Stopped faulty test run, fixed explicit user action, reran24 successfully. A short rerun first encountered the still-owned5174 server; only that owned server was stopped.
5. First full browser worktree attempt exposed CS tablet geometry regression from the new selector, and a new test used the wrong concept heading. Layout/test locator fixed without weakening assertions. Editing during that exploratory run caused an HMR unloading race in one Firefox geometry test; those exploratory runs were stopped and are not final acceptance.
6. Next exploratory run found real375px horizontal overflow from unbroken Context JSON in local Tutor prose. Added wrapping. Physical visual inspection also exposed cooling fins concealed by the original body box; actual geometry was corrected and final freeze restarted.
7. Safe-copy Pytest initially included the Git metadata test under a misspelled exclusion;1049 passed /27 skipped /1 failure because copy has no.git. Correct final exclusion plus original-repo metadata test separately passed. No original environment file was opened.

No scientific tolerance, original geometry assertion, security output restriction or original five-topic assessment authority was loosened. Inventory-count assertions change only to the exact declared implemented catalog size; planned entries stay unavailable. Initial/interrupted logs remain separate under `/tmp/m49-*`, not combined with release totals.

8. First frozen690-case browser run: **658 passed /31 skipped /1 failed** (4.8m). WebKit filled the prediction before a delayed requestAnimationFrame stage-focus callback ran; focus stole input, producing an empty answer. Moved focus into commit-time layout effect. Same unchanged assertion passed20 consecutive WebKit full-course repetitions (13.4s), and all1222 unit tests passed. Final full run restarted on the corrected frozen source; earlier failed run is retained separately, not called successful.

9. Boundary audit found empty/singleton quicksort has no actual partition and empty heapsort has no minimum value. Questions now explicitly ask count/actual zero partitions, with2 independent trace assertions. All1224 unit tests passed; the complete690-case suite restarted after this correction, on `/tmp/m49-delivery-source.json`. The intermediate full run was stopped rather than reported as frozen acceptance.

## Not executed / not asserted

Live Gemini, real Judge isolation, external search, remote CI, public deployment, real video playback, physical mobile devices and GPU-driver memory. All new video matches retain review requirements; an honest resource gap is not a failed provider result. No test fabricates human approval, grades or Accepted.

## Artifacts and persistence of evidence

Detailed logs and raw profiles live under `/tmp/m49-delivery-*`, `/tmp/m49-verified-pytest.log`, `/tmp/m49-env-metadata.log`, `/tmp/m49-science.json`; ephemeral OS temp files are not durable deliverables. Measured aggregate results/limitations are copied into these14 M49 documents. Historical user screenshots are neither overwritten nor staged. Test caches and production outputs are not committed.

## Final checks and local Git scope

Delivery source hashes stayed identical throughout the successful complete run.149 backend app/test/shared files exactly matched the credential-free safe copy used by Pytest.48 original numerical/model/dependency files and14 historical screenshots match their initial hashes. Secret-pattern checks found0 flags in the explicit task allowlist.57 code/test/policy files and14 M49 documents are the entire allowed commit scope; no screenshots, environment files, dependencies or build artifacts are staged.

Local implementation commit: `5f34271aaff97f32b1dafb2f6f030ace96a0eb84` (57 source/test/policy files). 562 committed source blobs match the successful tested worktree fingerprints. No isolated checkout run is claimed. The following documentation-only commit contains these14 reports; its own SHA is available from `git log -1`, avoiding a fabricated self-referential hash. No remote Git operation is performed.
