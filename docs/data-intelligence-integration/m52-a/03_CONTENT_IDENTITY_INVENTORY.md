# Canonical content identity preflight

The JSON is an executable projection of **actual imported TypeScript catalogs**, not a second authoritative catalog. It contains every course, lesson/activity relationship, concept ID list, assessment namespace, route, local version, account release/revision and legacy alias. `frontend/src/curriculum/identityInventory.test.ts` reads the existing modules and checks relationships. No public identifier, route, scorer, revision or synchronization coverage changed.

## Verified counts

- declaredCourses: **50**
- populatedCourses: **21**
- plannedCourses: **29**
- activityPlacements: **47**
- distinctActivities: **47**
- generatedLessons: **47**
- modules: **21**
- distinctConcepts: **55**
- authoritativeActivities: **4**
- legacyScopes: **5**

47 placements/activities/lessons do not mean47 complete courses.29 declared courses have no activity placement.55 is distinct **lesson concept ID strings**, not a new operational concept table. Context policy has a primary concept per activity; lesson conceptIds may contain several. Current `conceptEdges` endpoints are activity IDs, despite their type name, and their claim is pedagogical-not-mastery.

## Namespaces and revision semantics

- Academic course: `pro:<lab>:<course>`; module `<course-id>:core`; generated lesson `pro:lesson:<activity-id>`; activity/model keys preserved.
- CourseDefinition.version/progressVersion=1 describes a local definition/progress format, not a general immutable content publication hash.
- Local numeric item declarations use `<activity>:prediction:v1` / `:practice:v1`; original Math retains its legacy assessment owner. Runtime model snapshots can have their own specific item IDs; these declaration IDs must not be asserted to identify every dynamic variant.
- Account assessment rows use `<activity>:prediction_submitted` or `:practice_submitted`, assessment_version integer1; account sessions carry content_revision/assessment_revision text1 and registry release `m52-2026-11-23`.
- Five v1 scopes use mathFunctions/mathDerivatives/mathIntegrals/physics/cs aliases; v2 uses four actual activity keys. No automatic import/alias rename is introduced.
- Only ml-attention, math-derivatives, uniform-electric-field and reverse-linked-list have current account checkpoint/scoring support. The other43 remain outside this account release. A frontend deterministic reference is not evidence of an account server oracle or official Judge execution.

## Reproduce without services

Run from `/Users/mingyi/Projects/vibelearning-ai`:

```sh
M52_A_CONTENT_INVENTORY=/Users/mingyi/Projects/vibelearning-ai/docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json frontend/node_modules/.bin/vitest run --root frontend src/curriculum/identityInventory.test.ts
```

The generator accepts only that exact documentation destination. With no environment opt-in, the test does not write the JSON. It uses Vitest's typed test-module loader for Node standard-library access, preserving the existing browser tsconfig and dependencies. Source modules contain static deterministic curriculum construction; no database, browser profile, provider or app server is started.

Tests validate placement/activity equality, unique generated lessons/module links, four exact anchors/concepts, assessment namespace distinction, preserved legacy aliases, seven stages and activity-based pedagogical edges. Inventory bytes are deterministic for the current source. Hashes and final repeated generation check appear in acceptance evidence.
