"""Bronze -> Silver -> Gold. Idempotent and incremental; run by hand or on a schedule:

    LEARNING_ETL_DSN='host=... dbname=... user=vl_etl' uv run python -m app.learning_loop.etl

The ETL role reads every learner: either the role vl_etl (migration 005 policies) or one with BYPASSRLS. One run is one transaction behind an advisory lock.
* outbox_v3          : rows with processed_at IS NULL are claimed (UPDATE ... RETURNING) and copied in the same
                       statement, so a row is either ingested and marked, or neither.
* learning_events_v2 : keyset watermark on received_at, re-reading a 10-minute overlap; bronze ignores duplicates.
* Silver and gold are rebuilt from bronze for the learners that received new rows, so re-running gives the
  same result. Rows of an older generation (erased data) are purged first.
"""
import argparse, json, os, subprocess, time
from collections import defaultdict
from datetime import datetime, timezone
import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from .contracts import CONCEPTS, LEGACY_CONCEPT
from .model import CONTRACT, Evidence, fold, DAY
from .service import evidence_from, bkt_failure
from . import shadow as shadow_mod

LOCK = 650005
SESSION_GAP_MS = 30 * 60_000
DERIVED = ('bronze.raw_events', 'silver.attempts', 'silver.time_segments', 'silver.sessions',
           'gold.user_concept_features', 'gold.concept_mastery', 'gold.daily_activity', 'gold.ml_shadow_predictions')

def _ms(ts): return int(ts.timestamp() * 1000)
def _ts(ms): return datetime.fromtimestamp(ms / 1000, timezone.utc)

def run(conn, now_ms=None, predictor='env', rebuild=False):
    now_ms = now_ms or int(time.time() * 1000)
    predictor = shadow_mod.from_env() if predictor == 'env' else predictor
    started = datetime.now(timezone.utc)
    with conn.transaction():
        db = conn.cursor(row_factory=dict_row)
        db.execute('SELECT pg_advisory_xact_lock(%s)', (LOCK,))
        purged = 0
        for table in DERIVED:
            db.execute(f'''DELETE FROM {table} d WHERE NOT EXISTS (SELECT 1 FROM learning.users u
              WHERE u.tenant_id=d.tenant_id AND u.id=d.user_id AND u.generation=d.generation)''')
            purged += db.rowcount
        affected = set()
        # 1. Outbox v3 -> bronze (claim and copy atomically).
        db.execute('''WITH taken AS (UPDATE learning.event_outbox SET processed_at=clock_timestamp() WHERE processed_at IS NULL RETURNING *)
          INSERT INTO bronze.raw_events(source,tenant_id,user_id,event_id,generation,event_type,event_version,concept_id,occurred_at,received_at,payload)
          SELECT 'outbox_v3',t.tenant_id,t.user_id,t.id,t.generation,t.event_type,3,t.payload->>'contentId',t.occurred_at,t.received_at,t.payload
          FROM taken t JOIN learning.users u ON u.tenant_id=t.tenant_id AND u.id=t.user_id AND u.generation=t.generation
          ON CONFLICT DO NOTHING RETURNING tenant_id,user_id,received_at''')
        rows = db.fetchall(); affected |= {(r['tenant_id'], r['user_id']) for r in rows}; ingested = len(rows)
        if rows: _watermark(db, 'outbox_v3', max(r['received_at'] for r in rows))
        # 2. Existing v2 lesson facts -> bronze (keyset watermark with overlap).
        db.execute("SELECT position FROM bronze.watermarks WHERE source='learning_events_v2'")
        mark = db.fetchone(); since = mark['position'] if mark else datetime(1970, 1, 1, tzinfo=timezone.utc)
        db.execute('''SELECT e.tenant_id,e.user_id,e.id,u.generation,e.event_type,e.occurred_at,e.received_at,e.validated_payload,s.activity_id
          FROM learning.learning_events e JOIN learning.learning_sessions s ON (s.tenant_id,s.user_id,s.id)=(e.tenant_id,e.user_id,e.session_id)
          JOIN learning.users u ON u.tenant_id=e.tenant_id AND u.id=e.user_id
          WHERE e.event_version=2 AND e.event_type IN ('prediction_submitted','practice_submitted') AND e.received_at > %s - interval '10 minutes'
          ORDER BY e.received_at,e.id''', (since,))
        v2 = db.fetchall()
        for r in v2:
            concept = LEGACY_CONCEPT.get(r['activity_id'])
            db.execute('''INSERT INTO bronze.raw_events(source,tenant_id,user_id,event_id,generation,event_type,event_version,concept_id,occurred_at,received_at,payload)
              VALUES('learning_events_v2',%s,%s,%s,%s,%s,2,%s,%s,%s,%s) ON CONFLICT DO NOTHING''',
              (r['tenant_id'], r['user_id'], r['id'], r['generation'], r['event_type'], concept, r['occurred_at'], r['received_at'],
               Jsonb({'correct': bool(r['validated_payload'].get('correct'))})))
            if db.rowcount: affected.add((r['tenant_id'], r['user_id'])); ingested += 1
        if v2: _watermark(db, 'learning_events_v2', max(r['received_at'] for r in v2))
        if rebuild:
            db.execute('SELECT tenant_id,id user_id FROM learning.users'); affected |= {(r['tenant_id'], r['user_id']) for r in db.fetchall()}
        status = 'disabled' if predictor is False else 'model_unavailable' if predictor is None else 'recorded'
        for tenant, user in sorted(affected, key=str):
            status = _rebuild(db, tenant, user, now_ms, predictor or None, status)
        db.execute('''INSERT INTO bronze.etl_runs(started_at,finished_at,ingested,users,purged,model_version,shadow) VALUES(%s,clock_timestamp(),%s,%s,%s,%s,%s)''',
                   (started, ingested, len(affected), purged, CONTRACT['model']['version'], status))
    return dict(ingested=ingested, users=len(affected), purged=purged, shadow=status)

def _watermark(db, source, position):
    db.execute('''INSERT INTO bronze.watermarks(source,position) VALUES(%s,%s)
      ON CONFLICT(source) DO UPDATE SET position=greatest(bronze.watermarks.position,excluded.position),updated_at=now()''', (source, position))

def _rebuild(db, tenant, user, now_ms, predictor, status):
    db.execute('SELECT generation FROM learning.users WHERE tenant_id=%s AND id=%s', (tenant, user))
    g = db.fetchone()['generation']; key = (tenant, user)
    for table in DERIVED[1:]: db.execute(f'DELETE FROM {table} WHERE tenant_id=%s AND user_id=%s', key)
    db.execute('''SELECT source,event_id,event_type,concept_id,occurred_at,received_at,payload FROM bronze.raw_events
      WHERE tenant_id=%s AND user_id=%s AND generation=%s ORDER BY occurred_at,event_id''', (tenant, user, g))
    attempts, segments, touches = [], {}, defaultdict(list)
    for r in db.fetchall():
        at, p = _ms(r['occurred_at']), r['payload']
        if at > _ms(r['received_at']) + 300_000: continue                 # clock skew: never trust future timestamps
        if r['event_type'] == 'time_segment':
            old = segments.get(p['segmentId'])
            if not old or p['activeMs'] > old['activeMs']: segments[p['segmentId']] = p   # heartbeats only grow
            continue
        if r['concept_id'] not in CONCEPTS: continue
        touches[r['concept_id']].append(at)
        if r['source'] == 'learning_events_v2':
            row = ('answer' if r['event_type'] == 'practice_submitted' else 'prediction', p['correct'], 1, False)
        elif r['event_type'] in ('prediction_made', 'answer_submitted'):
            row = ('answer' if r['event_type'] == 'answer_submitted' else 'prediction', p['correct'], p['attempts'], p.get('hintUsed', False))
        elif r['event_type'] == 'experiment_check_passed': row = ('check', True, 1, False)
        else: continue
        attempts.append(dict(event_id=r['event_id'], source=r['source'], concept=r['concept_id'], at=at, kind=row[0], correct=row[1], attempts=row[2], hint=row[3]))
    for a in attempts:
        db.execute('''INSERT INTO silver.attempts(tenant_id,user_id,event_id,generation,source,concept_id,kind,correct,attempts,hint_used,occurred_at)
          VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)''', (*key, a['event_id'], g, a['source'], a['concept'], a['kind'], a['correct'], a['attempts'], a['hint'], _ts(a['at'])))
    for sid, s in segments.items():
        concept = s['contentId'] if s['contentId'] in CONCEPTS else None
        db.execute('''INSERT INTO silver.time_segments(tenant_id,user_id,segment_id,generation,day,concept_id,subject_id,kind,started_at,active_ms)
          VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)''', (*key, sid, g, s['day'], concept, s['subjectId'] or 'unknown', s['kind'], _ts(s['startedAt']), s['activeMs']))
    sessions = defaultdict(int)
    for concept, times in touches.items():
        times.sort(); start = prev = times[0]; n = 0
        for t in times + [None]:
            if t is None or t - prev > SESSION_GAP_MS:
                db.execute('INSERT INTO silver.sessions(tenant_id,user_id,generation,concept_id,started_at,ended_at,events) VALUES(%s,%s,%s,%s,%s,%s,%s)',
                           (*key, g, concept, _ts(start), _ts(prev), n)); sessions[concept] += 1
                if t is None: break
                start, n = t, 0
            prev = t; n += 1
    # Gold.
    by_concept = defaultdict(list)
    for a in attempts: by_concept[a['concept']].append(a)
    time_by_concept = defaultdict(int); daily = defaultdict(lambda: [0, 0, 0])
    for s in segments.values():
        if s['contentId'] in CONCEPTS: time_by_concept[s['contentId']] += s['activeMs']
        daily[s['day']][0] += s['activeMs']
    for a in attempts:
        if a['kind'] == 'check': continue
        d = daily[_ts(a['at']).date().isoformat()]; d[1] += 1; d[2] += int(a['correct'])
    states = fold([Evidence(a['concept'], a['at'], a['correct'], a['hint'], a['kind']) for a in attempts])
    feats = {}
    for concept, rows in by_concept.items():
        graded = [a for a in rows if a['kind'] != 'check'] or rows
        last5 = graded[-5:]; fail = sum(not a['correct'] for a in last5) / len(last5); hints = sum(a['hint'] for a in last5)
        first, last = rows[0]['at'], rows[-1]['at']
        db.execute('''INSERT INTO gold.user_concept_features(tenant_id,user_id,generation,concept_id,attempts,correct,recent_failure_rate,hints_last5,first_at,last_at,active_ms,sessions)
          VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)''', (*key, g, concept, len(graded), sum(a['correct'] for a in graded), fail, hints, _ts(first), _ts(last), time_by_concept[concept], sessions[concept]))
        feats[concept] = shadow_mod.features(len(graded), sum(a['correct'] for a in graded), fail, max(0, now_ms - last) / DAY, hints)
    for concept, s in states.items():
        db.execute('''INSERT INTO gold.concept_mastery(tenant_id,user_id,generation,concept_id,p_known,half_life_hours,last_at,attempts,correct,last_correct,model_version)
          VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)''', (*key, g, concept, s.p_known, s.half_life_h, _ts(s.last_at), s.attempts, s.correct, s.last_correct, CONTRACT['model']['version']))
    for day, (ms, n, ok) in daily.items():
        db.execute('INSERT INTO gold.daily_activity(tenant_id,user_id,generation,day,active_ms,attempts,correct) VALUES(%s,%s,%s,%s,%s,%s,%s)', (*key, g, day, ms, n, ok))
    if predictor and feats:
        try:
            concepts = sorted(feats); scores = predictor([feats[c] for c in concepts])
            for concept, models in zip(concepts, scores):
                for model_id, prob in sorted(models.items()):
                    db.execute('''INSERT INTO gold.ml_shadow_predictions(tenant_id,user_id,generation,concept_id,model_id,failure_probability,bkt_failure_probability,features)
                      VALUES(%s,%s,%s,%s,%s,%s,%s,%s)''', (*key, g, concept, model_id, prob, bkt_failure(states[concept], now_ms), Jsonb(feats[concept])))
        except (RuntimeError, OSError, ValueError, subprocess.SubprocessError):
            return 'model_unavailable'
    return status

def main():
    parser = argparse.ArgumentParser(description='Run the learning-loop ETL once.')
    parser.add_argument('--rebuild', action='store_true', help='recompute silver/gold for every learner')
    args = parser.parse_args()
    dsn = os.environ.get('LEARNING_ETL_DSN')
    if not dsn: raise SystemExit('LEARNING_ETL_DSN is required (the vl_etl role; never the API role)')
    with psycopg.connect(dsn) as conn: print(json.dumps(run(conn, rebuild=args.rebuild)))

if __name__ == '__main__': main()
