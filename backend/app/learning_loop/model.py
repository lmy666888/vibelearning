"""Explainable learner model: Bayesian Knowledge Tracing plus an exponential forgetting half-life.

Pure functions, no I/O. The TypeScript port (frontend/src/review/model.ts) is checked against the same
vectors in shared/learning-loop-v3.json, so the anonymous local model and the server agree.

    recall(t)      = p_known x 2^(-(t - last_at) / half_life)     "probability you still remember it now"
    BKT update     : prior = p_known (knowledge is not decayed); posterior from slip/guess; then p_learn.
                     Forgetting lives only in the half-life, so another correct answer never lowers mastery.
    half-life      : spaced success (gap >= half_life/2) doubles it, massed success x1.2,
                     a miss halves it; hinted successes leave it unchanged.
"""
from dataclasses import dataclass, replace
import json, math
from pathlib import Path

CONTRACT = json.loads((Path(__file__).resolve().parents[3] / 'shared/learning-loop-v3.json').read_text())
P = CONTRACT['model']; BKT = P['bkt']; F = P['forgetting']; S = CONTRACT['scheduler']
HOUR = 3_600_000; DAY = 24 * HOUR

@dataclass(frozen=True)
class ConceptState:
    concept: str
    p_known: float = BKT['pInit']
    half_life_h: float = F['initialHalfLifeHours']
    last_at: int | None = None      # ms since epoch of the last evidence
    attempts: int = 0
    correct: int = 0
    last_correct: bool | None = None

@dataclass(frozen=True)
class Evidence:
    concept: str
    at: int                        # ms since epoch
    correct: bool
    hint: bool = False
    kind: str = 'answer'           # answer | prediction | check

def retention(state: ConceptState, now: int) -> float:
    if state.last_at is None: return 1.0
    return 2 ** (-max(0, now - state.last_at) / (state.half_life_h * HOUR))

def recall(state: ConceptState, now: int) -> float:
    return state.p_known * retention(state, now)

def update(state: ConceptState, e: Evidence) -> ConceptState:
    prior = state.p_known
    slip = BKT['checkSlip'] if e.kind == 'check' else BKT['pSlip']
    guess = BKT['hintGuess'] if e.hint else BKT['pGuess']
    if e.correct: post = prior * (1 - slip) / (prior * (1 - slip) + (1 - prior) * guess)
    else: post = prior * slip / (prior * slip + (1 - prior) * (1 - guess))
    known = post + (1 - post) * BKT['pLearn']
    h = state.half_life_h
    if state.last_at is not None:
        gap_h = max(0, e.at - state.last_at) / HOUR
        if e.correct and not e.hint: h *= F['spacedGrowth'] if gap_h >= h / 2 else F['massedGrowth']
        elif not e.correct: h *= F['lapseShrink']
    h = min(F['maxHalfLifeHours'], max(F['minHalfLifeHours'], h))
    return replace(state, p_known=known, half_life_h=h, last_at=max(e.at, state.last_at or e.at), attempts=state.attempts + 1,
                   correct=state.correct + int(e.correct), last_correct=e.correct)

def fold(evidence, states=None) -> dict[str, ConceptState]:
    out = dict(states or {})
    for e in sorted(evidence, key=lambda e: (e.at, e.concept)):
        out[e.concept] = update(out.get(e.concept, ConceptState(e.concept)), e)
    return out

def _days(ms: float) -> int: return int(ms // DAY)

def schedule(states, now: int, exam_at: int | None = None, limit: int = S['candidates']):
    """Ranked review candidates, each with structured reasons the UI localises. Deterministic."""
    items = []
    for s in states.values():
        if s.last_at is None: continue
        r = recall(s, now); reasons = []; score = 0.0
        if s.last_correct is False:
            reasons.append({'code': 'recent_mistake', 'retention': round(r * 100)}); score += 0.35
        if r < S['retentionTarget']:
            score += 1 - r
            # Name forgetting only when memory has actually decayed; otherwise low mastery explains the low recall.
            if retention(s, now) < S['decayedBelow']:
                reasons.append({'code': 'forgetting', 'days': _days(now - s.last_at), 'retention': round(r * 100)})
        if s.p_known < S['masteryTarget']:
            reasons.append({'code': 'low_mastery', 'mastery': round(s.p_known * 100)}); score += (S['masteryTarget'] - s.p_known)
        if exam_at is not None and now < exam_at:
            days_left = (exam_at - now) / DAY
            at_exam = recall(s, exam_at)
            if days_left <= S['examHorizonDays'] and at_exam < S['retentionTarget']:
                reasons.append({'code': 'exam', 'daysToExam': math.ceil(days_left), 'retentionAtExam': round(at_exam * 100)})
                score += 0.5 * (1 - days_left / S['examHorizonDays']) + (S['retentionTarget'] - at_exam)
        if not reasons: continue
        items.append({'concept': s.concept, 'score': round(score, 6), 'recall': round(r, 6), 'mastery': round(s.p_known, 6),
                      'halfLifeHours': round(s.half_life_h, 3), 'lastAt': s.last_at, 'reasons': reasons})
    items.sort(key=lambda i: (-i['score'], i['concept']))
    return items[:limit]
