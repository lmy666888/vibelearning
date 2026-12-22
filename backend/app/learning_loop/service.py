"""Owner-scoped events v3 ingestion and the review queue. Runs inside the account repository's
admission-locked transaction, so every read and write is limited to the signed-in learner by RLS."""
import time
from psycopg.types.json import Jsonb
from app.learning_sync.service import SyncError, digest
from app.learning_sync.schema_contract import admits_loop
from .contracts import BatchV3, LIMITS
from .model import CONTRACT, ConceptState, Evidence, fold, recall, schedule, BKT, DAY

EVIDENCE_TYPES = ('prediction_made', 'answer_submitted', 'experiment_check_passed')

def _head(db):
    row = db.execute('SELECT version_num FROM public.alembic_version').fetchone()
    if not row or not admits_loop(row['version_num']): raise SyncError('migration_required', 503)

def evidence_from(event_type, payload, at):
    kind = {'prediction_made': 'prediction', 'answer_submitted': 'answer', 'experiment_check_passed': 'check'}[event_type]
    correct = True if kind == 'check' else bool(payload['correct'])
    return Evidence(payload['contentId'], at, correct, bool(payload.get('hintUsed', False)), kind)

def ingest(service, p, batch: BatchV3, now_ms=None):
    now_ms = now_ms or int(time.time() * 1000)
    with service.transaction(p) as (db, g):
        _head(db)
        if batch.generation != g: raise SyncError('generation_invalidated', 410)
        receipts, fresh = [], []
        for e in batch.events:
            if not now_ms - LIMITS['pastDays'] * DAY <= e.occurredAt <= now_ms + LIMITS['futureMs']: raise SyncError('event_time_out_of_range', 422)
            fp = digest({'generation': g, 'event': e.model_dump()})
            old = db.execute('SELECT content_digest FROM event_outbox WHERE tenant_id=%s AND user_id=%s AND id=%s', (p.tenant_id, p.user_id, e.id)).fetchone()
            if old:
                if old['content_digest'] != fp: raise SyncError('idempotency_conflict')
            else: fresh.append((e, fp))
            receipts.append(e.id)
        if fresh and db.execute('SELECT count(*) n FROM event_outbox WHERE tenant_id=%s AND user_id=%s', (p.tenant_id, p.user_id)).fetchone()['n'] + len(fresh) > LIMITS['accountEvents']:
            raise SyncError('account_event_limit', 429)
        for e, fp in fresh:
            db.execute('''INSERT INTO event_outbox(tenant_id,user_id,id,generation,event_type,event_version,content_digest,occurred_at,payload)
              VALUES(%s,%s,%s,%s,%s,3,%s,to_timestamp(%s),%s)''', (p.tenant_id, p.user_id, e.id, g, e.eventType, fp, e.occurredAt / 1000, Jsonb(e.payload)))
        return dict(version=3, generation=g, receipts=receipts, accepted=len(fresh), authority='formative-only', masteryAuthority=False)

def _ms(ts): return int(ts.timestamp() * 1000)

def review(service, p, exam_at=None, now_ms=None):
    now_ms = now_ms or int(time.time() * 1000)
    with service.transaction(p) as (db, g):
        _head(db)
        rows = db.execute('''SELECT concept_id,p_known,half_life_hours,last_at,attempts,correct,last_correct,computed_at FROM gold.concept_mastery
          WHERE tenant_id=%s AND user_id=%s AND generation=%s''', (p.tenant_id, p.user_id, g)).fetchall()
        states = {r['concept_id']: ConceptState(r['concept_id'], r['p_known'], r['half_life_hours'], _ms(r['last_at']), r['attempts'], r['correct'], r['last_correct']) for r in rows}
        # Speed layer: evidence the ETL has not processed yet is folded on top of gold with the same model,
        # so a practice answer moves the queue immediately. The ETL stays the source of truth.
        pending = db.execute('''SELECT event_type,payload,occurred_at FROM event_outbox WHERE tenant_id=%s AND user_id=%s AND generation=%s
          AND processed_at IS NULL AND event_type = ANY(%s) ORDER BY occurred_at,id''', (p.tenant_id, p.user_id, g, list(EVIDENCE_TYPES))).fetchall()
        states = fold([evidence_from(r['event_type'], r['payload'], _ms(r['occurred_at'])) for r in pending], states)
        shadow = db.execute('''SELECT concept_id,model_id,failure_probability,bkt_failure_probability,features,created_at FROM gold.ml_shadow_predictions
          WHERE tenant_id=%s AND user_id=%s AND generation=%s ORDER BY concept_id,model_id LIMIT 200''', (p.tenant_id, p.user_id, g)).fetchall()
        computed = max((r['computed_at'] for r in rows), default=None)
    concepts = [dict(concept=s.concept, pKnown=round(s.p_known, 6), recall=round(recall(s, now_ms), 6), halfLifeHours=round(s.half_life_h, 3),
                     lastAt=s.last_at, attempts=s.attempts, correct=s.correct) for s in sorted(states.values(), key=lambda s: s.concept)]
    return dict(version=3, generation=g, model=CONTRACT['model']['version'], now=now_ms, examAt=exam_at,
                items=schedule(states, now_ms, exam_at), concepts=concepts, pendingEvidence=len(pending),
                computedAt=_ms(computed) if computed else None, authority='formative-only', masteryAuthority=False,
                shadow=[dict(concept=r['concept_id'], model=r['model_id'], failureProbability=round(r['failure_probability'], 4),
                             bktFailureProbability=round(r['bkt_failure_probability'], 4), features=r['features'], createdAt=_ms(r['created_at'])) for r in shadow])

def bkt_failure(state, now_ms):
    r = recall(state, now_ms)
    return 1 - (r * (1 - BKT['pSlip']) + (1 - r) * BKT['pGuess'])
