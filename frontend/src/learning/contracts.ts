/** Stable lesson identities; no browser, state library or side effects. */
export const LESSONS=['cs','physics','mathFunctions','mathDerivatives','mathIntegrals'] as const;
export type Lesson=typeof LESSONS[number];
