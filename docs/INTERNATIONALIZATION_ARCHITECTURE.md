# Internationalization architecture

Date: 2026-10-28. Supported locales: `en`, `zh-CN`.

## State and initialization

`frontend/src/stores/languageStore.ts` is the only locale authority. It reads the versioned `vibelearning.language.v1` localStorage key, then the browser's primary language (`zh*` → `zh-CN`), then English. Unsupported or malformed saved values are ignored. An explicit selection persists immediately. Storage failure leaves the in-memory preference usable; refresh persistence cannot be guaranteed if the browser blocks storage. The older Physics workspace's `language` metadata no longer overrides this global preference.

`i18n/index.ts` initializes one synchronous bundled i18next instance and connects it to Zustand. `useLocale()` subscribes React components; `document.documentElement.lang` updates on changes. There are no locale-specific React keys, remounts, trace generators or runtime updates. Navigation and the existing per-lab selectors use the same store. Subject transitions retain their existing setup-recovery semantics: restoration pauses simulation; selecting a language within a mounted lab does not pause or reset it.

## Resources and keys

Bundled English and Chinese resources live in `frontend/src/i18n/locales/{en,zh-CN}/` under five namespaces: common, physics, cs, judge, tutor. Keys name stable presentation concepts; do not use user-entered data as translation keys. Interpolated values use i18next `{{name}}` syntax; plural messages use `_one`/`_other`. React escapes rendered text; i18next interpolation escaping is disabled to avoid double-escaping.

New UI should call `t('namespace:semantic_key', values)` and `useLocale()`. Legacy authored strings in immutable manifests, algorithm snapshots, local prediction feedback and public problem metadata use `l(text)`, a presentation-only lookup through `sources.json`. Known deterministic templates match their entire string and interpolate their operands. Projection does not mutate traces, manifest hashes, versions, IDs, function names, executable source or backend schemas. Template projection is bounded to three nested levels. Never send the projected trace back as authoritative context; original snapshots remain the authority.

Both locales are bundled synchronously; this increases the main bundle size. The final build report records that cost rather than claiming an initial-load performance improvement. English is the fallback. Resource completeness tests compare namespace/key parity, nonempty values and interpolation operands, resolve every static component key without fallback, and exercise actual public metadata, algorithm explanations and prediction questions. `sources.json` aliases must resolve in both locales. Adding a new authored manifest/trace phrase requires a resource key and alias; tests fail if currently required public metadata is untranslated. Source keys and bilingual dictionaries are maintained as project files; temporary implementation scripts are not runtime dependencies.

## Generated and student content

AI requests already send the bounded `preferred_language` field to the existing backend. `backend/app/experiments/ai.py` combines trusted locale instructions with server-validated simulation context and checks response language. Existing science verification, quotas, authorization, schema and human confirmation are unchanged. Locale is a presentation preference, not permission to mutate the simulation.

`GeneratedLanguageNotice` adds a heuristic warning when long prose appears to use the wrong language. A restored or active lesson in another locale explicitly retains its original language and progress. Neither frontend heuristics nor prompts prove language or scientific correctness. Original generated prose is shown, not silently translated or attested. Regeneration is a user action. Short bilingual notation may evade language detection; the backend remains authoritative for request validation.

Student source, stdout, user answers, questions and exception identifiers stay unchanged. Judge verdict IDs remain protocol values; the UI maps their display labels. Known bounded service diagnostics are localized; unknown validation/service errors get a safe localized recovery message in Chinese rather than a raw internal exception. User-provided program output can naturally contain any language. No secret values are read, logged, translated or stored by this feature.

## Extension

Add the locale to the Language union, supported locales, initialization policy, selector and resource registration; supply every namespace/key and test operand parity. Do not register an incomplete language as supported. Preserve SI units, equations and executable source. Existing `shared/education.json` bilingual science content remains the authored education source, while its UI headings use the global catalog.

References: [i18next configuration](https://www.i18next.com/overview/configuration-options), [react-i18next subscription hook](https://react.i18next.com/latest/usetranslation-hook).
