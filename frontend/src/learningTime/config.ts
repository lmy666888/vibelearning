/** Effective-learning-time thresholds (docs/prompts M6 §8). All values in milliseconds. */
export const learningTimeConfig={
 /** No pointer/keyboard/scroll/touch input for this long pauses counting. */
 idleMs:60_000,
 /** Persist the open segment at this cadence; also bounds data loss on a crash. */
 heartbeatMs:15_000,
 /** A segment is rotated once it holds this much active time. */
 segmentMaxMs:30*60_000,
 /** Credit after a pause longer than this starts a new segment (a new sitting). */
 segmentGapMs:5*60_000,
 /** Per-day ceiling, enforced per tab, atomically in storage and again when aggregating. */
 dailyCapMs:12*3_600_000,
 /** A day counts toward the streak at this much active time. */
 streakMinMs:5*60_000,
 /** Backwards wall-clock jumps larger than this discard the pending interval. */
 clockToleranceMs:2_000,
 /** Records stamped further than this in the future are rejected as untrustworthy. */
 futureToleranceMs:5*60_000,
} as const;
export type LearningTimeConfig={readonly [K in keyof typeof learningTimeConfig]:number};
