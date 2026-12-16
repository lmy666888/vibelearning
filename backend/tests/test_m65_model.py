"""Learner model: shared vectors (also checked by the TypeScript port) and the properties the UI relies on."""
import json
from pathlib import Path
from app.learning_loop.model import CONTRACT, ConceptState, Evidence, fold, recall, schedule, update, DAY, HOUR

ROOT = Path(__file__).resolve().parents[2]

def test_shared_vectors_match_the_reference_model():
    vectors = json.loads((ROOT / 'shared/learning-loop-v3.json').read_text())['vectors']
    assert len(vectors) >= 5
    for v in vectors:
        states = fold([Evidence(e['concept'], e['at'], e['correct'], e['hint'], e['kind']) for e in v['evidence']])
        for c, want in v['states'].items():
            s = states[c]
            assert abs(s.p_known - want['pKnown']) < 1e-9 and abs(s.half_life_h - want['halfLifeHours']) < 1e-6, v['name']
            assert (s.last_at, s.attempts, s.correct) == (want['lastAt'], want['attempts'], want['correct'])
        for q in v['queries']:
            assert schedule(states, q['now'], q['examAt']) == q['queue'], v['name']

def test_correct_answers_never_lower_mastery_and_misses_never_raise_it():
    s = ConceptState('pl-stack-heap'); t = 0
    for gap in (0, HOUR, DAY, 5 * DAY, 30 * DAY):
        t += gap; nxt = update(s, Evidence(s.concept, t, True)); assert nxt.p_known >= s.p_known; s = nxt
    for gap in (HOUR, DAY):
        t += gap; nxt = update(s, Evidence(s.concept, t, False)); assert nxt.p_known <= s.p_known and nxt.half_life_h <= s.half_life_h; s = nxt

def test_recall_halves_every_half_life_and_spacing_matters():
    s = update(ConceptState('x'), Evidence('x', 0, True))
    assert abs(recall(s, 24 * HOUR) - s.p_known / 2) < 1e-12 and abs(recall(s, 48 * HOUR) - s.p_known / 4) < 1e-12
    massed = update(s, Evidence('x', HOUR, True)); spaced = update(s, Evidence('x', DAY, True))
    assert spaced.half_life_h == 2 * s.half_life_h and massed.half_life_h == 1.2 * s.half_life_h
    hinted = update(s, Evidence('x', DAY, True, hint=True)); assert hinted.half_life_h == s.half_life_h and hinted.p_known < spaced.p_known

def test_queue_reasons_are_structured_and_explain_the_numbers():
    states = fold([Evidence('pl-stack-heap', 0, True), Evidence('pl-stack-heap', DAY, True)])
    item, = schedule(states, DAY + 3 * DAY)
    forgetting = next(r for r in item['reasons'] if r['code'] == 'forgetting')
    assert forgetting['days'] == 3 and forgetting['retention'] == round(item['recall'] * 100)
    assert set(item) == {'concept', 'score', 'recall', 'mastery', 'halfLifeHours', 'lastAt', 'reasons'}
    # Nothing studied, nothing to review; a fresh success is not due yet.
    assert schedule({}, 0) == [] and schedule(fold([Evidence('a', 0, True), Evidence('a', DAY, True), Evidence('a', 3 * DAY, True)]), 3 * DAY + HOUR) == []

def test_exam_date_pulls_forward_what_would_be_forgotten_by_then():
    states = fold([Evidence('a', 0, True), Evidence('a', DAY, True), Evidence('a', 3 * DAY, True)])
    now = 3 * DAY + 2 * HOUR
    assert schedule(states, now) == []
    item, = schedule(states, now, exam_at=now + 10 * DAY)
    assert [r['code'] for r in item['reasons']] == ['exam'] and item['reasons'][0]['daysToExam'] == 10
    assert schedule(states, now, exam_at=now + 60 * DAY) == []   # beyond the horizon the exam does not matter yet
    assert CONTRACT['scheduler']['examHorizonDays'] == 21
