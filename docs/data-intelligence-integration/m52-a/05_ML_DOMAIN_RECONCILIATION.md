# ML domain reconciliation — no inference/deserialization

## Evidence and decision

`backend/app/ml_lab/contract.json` registers ten models, two splits × five algorithms, with Python3.13.15 and exact joblib1.5.2/numpy2.3.4/scipy1.16.3/scikit-learn1.7.2/threadpoolctl3.6.0. Current16 artifact/source/text/lock pins all match; ten are Joblib files. `ML_SOURCE_PIN_VERIFICATION.json` records actual SHA comparisons. This does not establish compatibility of the backend interpreter for inference; the original protected worker uses its original environment. No scientific model package was imported and no artifact was deserialized in M5.2-A.

Six editable numeric features are prior_attempts, prior_accuracy, recent_failure_rate, gap_days, difficulty, prior_hints in order0–5; the seventh model column is frozen verified problem+teaching text. Worker verifies source/environment/hashes before scientific imports, loads verified bytes and revalidates inputs. All guards and artifacts are unchanged.

The numeric maximum14 is an **intentional current developer serving restriction derived from training support**, while the separately accepted research future-scenario path uses prior_attempts15 after all fifteen prior attempts. Thus this is a serving/research-scenario mismatch, not evidence that the fitted model mathematically cannot compute15. The source does not contain an owner-approved rule extending developer support to15. No silent widening/clamping is justified. Existing guard remains and rejects15; pure tests explicitly prove14 accepted/15 rejected and input not mutated.

Other limits also matter: gap_days minimum/maximum are observed support, and difficulty is restricted to .25/.5/.75. A cold-start or future scenario does not automatically satisfy serving support. Missing raw hint history is unknown, not0; worker rejects a missing hint value but accepts an actually observed0.

## All frozen variants

- future_time: dummy, lr_behavior, lr_hybrid, rf_behavior, rf_hybrid.
- student_grouped: same five variants.
- Dummy prior baseline; LR with standardized six numerics; hybrid adds frozen TF-IDF text. RF has70 trees/depth8/min_leaf15. Metrics are synthetic-only, preserved, not recomputed here.
- Research problem IDs: reverse-linked-list, tree-preorder, tree-inorder, tree-postorder, min-heap. Research outcome means synthetic next programming-exercise failure. It is not the current account numerical endpoint-value question.
- Existing research text attaches the same hash-table extract to five problem strings; do not pretend this is matched conceptual instruction for every current product task.

## Proposed abstention contract — not implemented

A future internal feature service returns either `eligible` with versioned evidence/feature references, or `abstained` with bounded reason codes and **no probability**. Proposed reasons: MISSING_HINT_EVIDENCE, INSUFFICIENT_HISTORY, OUTSIDE_SERVING_DOMAIN, UNSUPPORTED_TASK_OR_ASSESSMENT, UNTRUSTED_OUTCOME, LATE_EVIDENCE, REVOKED_CONSENT, STALE_GENERATION, MODEL_INTEGRITY_UNAVAILABLE. Missing numeric values are not coerced to0. Fallback is the existing deterministic teaching rule and no mastery certificate.

Point-in-time fixtures in FEATURE_ABSTENTION_CASES.json describe strict observed-before AND available-before cutoffs, late receipts, same-time ordering, raw-hint absence/observed zero, out-of-domain15, invalid authority, unsupported revision and revoked generation. These are review fixtures, not execution evidence of a new feature builder. Existing pure tests exercise the current serving validator and policy boundaries, not a product prediction engine.

**Owner decision needed later:** retain max14 with abstention, or approve a separately versioned research-scenario serving domain and validation evidence. Either choice leaves frozen academic contracts untouched. More importantly, approve a target/label equivalence study before using any model for real learners. A matching activity name does not establish label equivalence or real educational validity.
