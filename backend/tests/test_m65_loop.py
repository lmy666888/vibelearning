"""Events v3, review queue and ETL on a disposable PostgreSQL with the real BFF session and RLS."""
import time
from uuid import uuid4
import psycopg, pytest
from psycopg.rows import dict_row
from test_m52_account import account, create, event, send, CP
from test_m48_postgres import cluster
from app.learning_loop.api import router as loop_router
from app.learning_loop import etl
from app.learning_loop.model import DAY, HOUR

@pytest.fixture
def loop(account):
    s = account
    s['admin'].execute('GRANT USAGE ON SCHEMA gold TO m48_app; GRANT SELECT ON ALL TABLES IN SCHEMA gold TO m48_app; GRANT SELECT,INSERT,DELETE ON learning.event_outbox TO m48_app')
    s['app'].include_router(loop_router, prefix='/api')
    s['etl'] = psycopg.connect(host=s['cluster']['host'], user='m48_owner', dbname='postgres')
    etl.run(s['etl'], predictor=None)   # the cluster is shared by the module: start from a drained outbox
    yield s
    s['etl'].close()

def ev(kind, payload, at=None):
    return dict(id=str(uuid4()), eventVersion=3, eventType=kind, occurredAt=at or int(time.time() * 1000), payload=payload)
def answer(concept, correct, at=None, attempts=1, hint=False): return ev('answer_submitted', dict(contentId=concept, correct=correct, attempts=attempts, hintUsed=hint), at)
def post(s, events, client=None, generation=None):
    c = client or s['c']; g = c.get('/api/auth/me').json()['generation'] if generation is None else generation
    return c.post('/api/v1/learning/v3/events', json=dict(version=3, generation=g, events=events), headers=s['headers'](c))
def review(s, **params): return s['c'].get('/api/v1/learning/review', params=params)
def gold(s):
    with s['etl'].cursor(row_factory=dict_row) as db:
        db.execute('SELECT concept_id,p_known,half_life_hours,last_at,attempts,correct,last_correct FROM gold.concept_mastery ORDER BY tenant_id,user_id,concept_id')
        return db.fetchall()

NOW = lambda: int(time.time() * 1000)

def test_contract_rejects_unbounded_or_unknown_facts(loop):
    s = loop; s['login']()
    ok = answer('pl-stack-heap', True)
    bad = [answer('not-a-concept', True), {**ok, 'id': str(uuid4()), 'payload': {**ok['payload'], 'note': 'free text'}},
           {**answer('pl-stack-heap', True), 'occurredAt': NOW() + 3_600_000}, answer('pl-stack-heap', True, attempts=21),
           ev('time_segment', dict(segmentId=str(uuid4()), day='2026-12-16', contentId=None, subjectId='chemistry', kind='interactive', startedAt=NOW(), activeMs=1_800_001)),
           ev('experiment_check_passed', dict(contentId='acid-base-titration', check='Has Spaces'))]
    for b in bad: assert post(s, [b]).status_code == 422, b
    assert post(s, [answer('pl-stack-heap', True) for _ in range(41)]).status_code == 422
    assert post(s, [ok], generation=7).status_code == 410
    first = post(s, [ok]); assert first.status_code == 200 and first.json()['accepted'] == 1
    again = post(s, [ok]); assert again.json() == {**first.json(), 'accepted': 0}          # idempotent replay
    assert post(s, [{**ok, 'payload': {**ok['payload'], 'correct': False}}]).status_code == 409

def test_review_queue_speed_layer_then_etl_is_idempotent(loop):
    s = loop; s['login'](); now = NOW()
    assert review(s).json()['items'] == []
    events = [answer('pl-stack-heap', True, now - 5 * DAY), answer('pl-stack-heap', True, now - 4 * DAY),
              answer('pl-garbage-collection', False, now - 3 * DAY), answer('pl-garbage-collection', True, now - 3 * DAY + 600_000),
              ev('prediction_made', dict(contentId='acid-base-titration', correct=True, attempts=2), now - 2 * DAY),
              ev('experiment_check_passed', dict(contentId='acid-base-titration', check='endpoint'), now - 2 * DAY + 60_000),
              ev('step_completed', dict(contentId='pl-dynamic-dispatch', step=3), now - DAY),
              ev('time_segment', dict(segmentId=(seg := str(uuid4())), day='2026-12-10', contentId='pl-stack-heap', subjectId='cs', kind='interactive', startedAt=now - 5 * DAY, activeMs=60_000), now - 5 * DAY),
              ev('time_segment', dict(segmentId=seg, day='2026-12-10', contentId='pl-stack-heap', subjectId='cs', kind='interactive', startedAt=now - 5 * DAY, activeMs=240_000), now - 5 * DAY + 240_000)]
    assert post(s, events).status_code == 200
    before = review(s).json()
    assert before['pendingEvidence'] == 6 and before['computedAt'] is None
    assert {i['concept'] for i in before['items']} == {'pl-stack-heap', 'pl-garbage-collection', 'acid-base-titration'}
    assert [i['score'] for i in before['items']] == sorted((i['score'] for i in before['items']), reverse=True)
    assert before['items'][0]['concept'] == 'pl-garbage-collection'   # a lapse halved its half-life
    assert all(i['reasons'] and {'code'} <= set(i['reasons'][0]) for i in before['items'])
    stack = next(i for i in before['items'] if i['concept'] == 'pl-stack-heap')
    assert next(r for r in stack['reasons'] if r['code'] == 'forgetting') == {'code': 'forgetting', 'days': 4, 'retention': round(stack['recall'] * 100)}
    first = etl.run(s['etl'], predictor=None)
    assert first == dict(ingested=9, users=1, purged=0, shadow='model_unavailable')
    after = review(s).json()
    assert after['pendingEvidence'] == 0 and after['computedAt'] and [i['concept'] for i in after['items']] == [i['concept'] for i in before['items']]
    for a, b in zip(after['items'], before['items']): assert abs(a['recall'] - b['recall']) < 1e-3
    snapshot = gold(s)
    assert etl.run(s['etl'], predictor=None)['ingested'] == 0 and gold(s) == snapshot
    assert etl.run(s['etl'], predictor=None, rebuild=True)['users'] >= 1 and gold(s) == snapshot
    with s['etl'].cursor(row_factory=dict_row) as db:
        db.execute('SELECT active_ms FROM silver.time_segments WHERE tenant_id=%s', (s['tenant'],)); assert [r['active_ms'] for r in db.fetchall()] == [240_000]
        db.execute("SELECT concept_id,events FROM silver.sessions WHERE concept_id='pl-garbage-collection' AND tenant_id=%s", (s['tenant'],)); assert db.fetchall() == [{'concept_id': 'pl-garbage-collection', 'events': 2}]
        db.execute("SELECT attempts,correct,recent_failure_rate,active_ms FROM gold.user_concept_features WHERE concept_id='pl-stack-heap' AND tenant_id=%s", (s['tenant'],))
        assert db.fetchone() == {'attempts': 2, 'correct': 2, 'recent_failure_rate': 0.0, 'active_ms': 240_000}
        db.execute('SELECT sum(active_ms) ms,sum(attempts) n FROM gold.daily_activity WHERE tenant_id=%s', (s['tenant'],)); assert db.fetchone() == {'ms': 240_000, 'n': 5}
        with pytest.raises(psycopg.errors.RaiseException):
            with s['etl'].transaction(): db.execute('UPDATE bronze.raw_events SET concept_id=NULL')
    # A new answer shows up in the queue before the next ETL run.
    assert post(s, [answer('pl-garbage-collection', True)]).status_code == 200
    gc = next(c for c in review(s).json()['concepts'] if c['concept'] == 'pl-garbage-collection')
    assert gc['attempts'] == 3 and gc['recall'] > 0.6

def test_exam_date_and_existing_lesson_facts_feed_the_same_model(loop):
    s = loop; s['login'](); now = NOW()
    assert post(s, [answer('pl-stack-heap', True, now - 3 * DAY), answer('pl-stack-heap', True, now - 2 * DAY + HOUR), answer('pl-stack-heap', True, now - HOUR)]).status_code == 200
    assert review(s).json()['items'] == []
    exam = review(s, examAt=now + 12 * DAY).json()['items']
    assert [r['code'] for r in exam[0]['reasons']] == ['exam'] and exam[0]['reasons'][0]['daysToExam'] == 12
    # M5.2 v2 practice facts are read through the watermark and mapped to the catalog concept.
    b = create(s); r = send(s, b, [event('lesson_started', {'checkpoint': CP})]); assert r.status_code == 200
    assert etl.run(s['etl'], predictor=None)['ingested'] == 3
    with s['etl'].cursor(row_factory=dict_row) as db:
        db.execute("SELECT count(*) n FROM bronze.raw_events WHERE source='learning_events_v2' AND tenant_id=%s", (s['tenant'],)); assert db.fetchone()['n'] == 0  # lesson_started is not evidence

def test_owner_isolation_erasure_and_schema_gate(loop):
    s = loop; s['login'](); now = NOW()
    assert post(s, [answer('pl-stack-heap', False, now - DAY)]).status_code == 200
    etl.run(s['etl'], predictor=None)
    exported = s['c'].get('/api/v1/learning/export').json()['data']['event_outbox']
    assert len(exported) == 1 and exported[0]['payload']['contentId'] == 'pl-stack-heap'
    # Another learner sees nothing of this learner's events or gold rows.
    from fastapi.testclient import TestClient
    with TestClient(s['app']) as other:
        s['state'].update(sub=str(uuid4()), email=str(uuid4()) + '@example.invalid'); s['invite'](); s['login'](other)
        assert other.get('/api/v1/learning/review').json()['concepts'] == []
    # Erasure: the outbox row is deleted, gold is hidden immediately (generation) and purged by the next run.
    g = s['c'].get('/api/auth/me').json()['generation']
    erased = s['c'].post('/api/v1/learning/delete', json=dict(version=1, requestId=str(uuid4()), expectedGeneration=g), headers=s['headers']())
    assert erased.status_code == 200, erased.text
    s['login']()
    assert review(s).json()['concepts'] == []
    assert etl.run(s['etl'], predictor=None)['purged'] >= 3
    with s['etl'].cursor() as db:
        for t in ('learning.event_outbox', 'bronze.raw_events', 'silver.attempts', 'gold.concept_mastery'):
            db.execute(f'SELECT count(*) FROM {t} WHERE tenant_id=%s', (s['tenant'],)); assert db.fetchone()[0] == 0, t
    # The loop endpoints need migration 004; account features keep working on 003.
    s['admin'].execute("UPDATE public.alembic_version SET version_num='003'")
    try:
        assert review(s).status_code == 503 and review(s).json()['detail']['code'] == 'migration_required'
        assert s['c'].get('/api/v1/learning/dashboard').status_code == 200
    finally: s['admin'].execute("UPDATE public.alembic_version SET version_num='005'")

def test_ml_shadow_is_recorded_beside_bkt_and_never_changes_the_queue(loop):
    s = loop; s['login'](); now = NOW()
    assert post(s, [answer('pl-stack-heap', True, now - 4 * DAY), answer('pl-garbage-collection', False, now - 2 * DAY, hint=True)]).status_code == 200
    seen = []
    def synthetic(batch):  # deterministic stand-in for the academic worker, which is not installed in CI
        seen.extend(batch); return [{'future_time-lr_behavior': round(0.1 + 0.8 * f[2], 3)} for f in batch]
    queue = review(s).json()['items']
    assert etl.run(s['etl'], predictor=synthetic)['shadow'] == 'recorded'
    body = review(s).json()
    assert [i['concept'] for i in body['items']] == [i['concept'] for i in queue]
    assert {(r['concept'], r['model'], r['failureProbability']) for r in body['shadow']} == {('pl-garbage-collection', 'future_time-lr_behavior', 0.9), ('pl-stack-heap', 'future_time-lr_behavior', 0.1)}
    assert all(0 <= r['bktFailureProbability'] <= 1 and len(r['features']) == 6 for r in body['shadow'])
    assert sorted(seen)[0][4] == 0.5 and all(0 < f[3] <= 8.3 for f in seen)
    def broken(batch): raise RuntimeError('model_runtime_unavailable')
    assert post(s, [answer('pl-stack-heap', True)]).status_code == 200
    assert etl.run(s['etl'], predictor=broken)['shadow'] == 'model_unavailable'
