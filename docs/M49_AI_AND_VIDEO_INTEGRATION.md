# M4.9 AI, review and resource integration

## Context ownership

35 actual activity IDs now share the existing LearningContext v1 policy. New Physics5 profiles normalize large SI values only at the Context boundary (e.g. AU/Julian year, nm/mm, nC/mg); original science engine remains SI. Tree/minheap receive separate IDs, not expansion of original saved-successor authority. Systems11 have exactly15 bounded facts and separate systemNodes/components/connections/operations. Original Twin operation/component whitelist remains closed.

`useCourseSnapshot` publishes the original model's bounded read-only snapshot. Restored asynchronous models publish only after load. Course draft/feedback keys include item and snapshot, preventing old answers being applied silently. Mismatched activity clears the course snapshot; old Tutor answers show stale status. Course stages pause active models outside exploration/practice; the same model remains mounted so state is not reset by stage navigation.

Local `explainContext` regenerates system steps from declared bounded input and step index, and uses the exact finite scenario explanation; it does not invent host addresses. Science/Math/ML explanations use original verified formula/model projections. HTTP Mock is explicit session→preview→grant→single use, with existing CSRF/Origin/digest/quota/cancellation boundaries intact. Backend output validates selected IDs including the new systems namespace. Mock explains a **client-supplied bounded educational snapshot**, not an attestation of hardware, student grades or mastery. Real Gemini remains disabled; no live request or fresh provider approval was made.

## Evidence and recommendations

All extended courses reuse activityRecords, analyzeActivity, ActivityEvidenceSummary, ContextTutor and ReviewResources. Course success requires correct deterministic prediction, actual changed-model interaction and correct practice; unknown evidence does not produce mastery. Review topics use course explanation metadata when no original specific map exists. Original five-topic checkpoint and reassessment contracts are untouched. Summary distinguishes captured answer snapshot from current model.

Resources still use the existing finite12-record curated catalog and original URL/locale/publication policy. No invented resources, external discovery or new video provider. Matching English Physics/CS records retain human-review-pending labeling; Chinese Physics/CS and most extensions legitimately return no eligible resources. Cross-language eligibility requires literal explicit opt-in. Opening a resource is not comprehension or playback proof. Browser-local deterministic test success does not prove external video playback.

## Mount race fixed

VideoArea previously reset expanded state during its initial passive effect, sometimes undoing a fast user click. It now resets only on actual resource/locale identity changes and suppresses old expanded content immediately on identity change. Same consent and URL eligibility guards remain; no autoplay introduced. Course input feedback is similarly keyed to the captured item rather than asynchronously clearing a newly typed answer.

Evidence: `learningContext/context.ts`, `analysis.ts`, `AnalysisAccess.tsx`, `backend/app/governance/learning_context.py`, `shared/learning-context-policy.json`, existing/new Context security tests and full three-browser acceptance.
