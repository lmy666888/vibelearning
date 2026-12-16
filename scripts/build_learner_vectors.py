"""Regenerate the shared learner-model vectors from the Python reference model.

    cd backend && uv run python ../scripts/build_learner_vectors.py
backend/tests/test_m65_model.py fails if the stored vectors drift from the model.
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'backend'))
from app.learning_loop.model import Evidence, fold, schedule, HOUR, DAY  # noqa: E402

T0 = 1_780_000_000_000  # fixed epoch for reproducible vectors

def scenarios():
    yield 'single correct, three days later', [('pl-stack-heap', 0, True, False, 'answer')], [3 * DAY], None
    yield 'mistake then massed correct', [('pl-garbage-collection', 0, False, False, 'answer'), ('pl-garbage-collection', 10 * 60_000, True, False, 'answer')], [HOUR, 2 * DAY], None
    yield 'spaced successes grow the half-life', [('math-derivatives', 0, True, False, 'answer'), ('math-derivatives', DAY, True, False, 'answer'), ('math-derivatives', 3 * DAY, True, False, 'answer')], [4 * DAY, 10 * DAY], None
    yield 'hinted answer and lab check', [('acid-base-titration', 0, True, False, 'prediction'), ('acid-base-titration', 5 * 60_000, True, False, 'check'), ('pl-dynamic-dispatch', 0, True, True, 'answer')], [2 * DAY], None
    yield 'exam in 5 days reorders the queue', [('pl-stack-heap', 0, True, False, 'answer'), ('pl-stack-heap', 2 * DAY, True, False, 'answer'), ('pl-evaluation-strategy', DAY, True, False, 'answer'), ('digital-logic-adder', DAY + HOUR, False, False, 'answer')], [3 * DAY], 8 * DAY

def main():
    path = ROOT / 'shared/learning-loop-v3.json'; contract = json.loads(path.read_text()); vectors = []
    for name, ev, queries, exam in scenarios():
        evidence = [Evidence(c, T0 + t, ok, hint, kind) for c, t, ok, hint, kind in ev]
        states = fold(evidence)
        vectors.append({'name': name,
          'evidence': [{'concept': e.concept, 'at': e.at, 'correct': e.correct, 'hint': e.hint, 'kind': e.kind} for e in evidence],
          'states': {c: {'pKnown': round(s.p_known, 9), 'halfLifeHours': round(s.half_life_h, 6), 'lastAt': s.last_at, 'attempts': s.attempts, 'correct': s.correct} for c, s in sorted(states.items())},
          'queries': [{'now': T0 + q, 'examAt': T0 + exam if exam else None, 'queue': schedule(states, T0 + q, T0 + exam if exam else None)} for q in queries]})
    contract['vectors'] = vectors
    path.write_text(json.dumps(contract, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(vectors)} vectors written')

if __name__ == '__main__': main()
