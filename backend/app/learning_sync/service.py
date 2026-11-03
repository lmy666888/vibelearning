"""Transactional learning-report service. No authentication implementation or grading authority.
Repository port uses bound qmark SQL in a reviewed schema/search path. A production PostgreSQL
binding/driver is deliberately unavailable; test-only SQLite satisfies this port locally.
"""
from contextlib import contextmanager
from dataclasses import dataclass
import hashlib
import json
import threading
import time
from typing import Protocol
from .contracts import Batch,SessionCreate,Deletion,Feedback,Preferences

@dataclass(frozen=True)
class Principal:
    tenant_id:str
    user_id:str
class SyncError(Exception):
    def __init__(self,code,status=409):self.code,self.status=code,status
class Database(Protocol):
    def transaction(self):...
STATES={'not-started':0,'activity-opened':1,'practice-attempted':2,'user-reported-completion':3}
def digest(value):return hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()

class LearningService:
    def __init__(self,database:Database,now=time.time,capacity=8):
        self.database,self.now,self.capacity=database,now,threading.BoundedSemaphore(capacity)
    @contextmanager
    def transaction(self,p):
        # Per-process connection safety only, not distributed admission enforcement.
        if not self.capacity.acquire(timeout=.05):raise SyncError('overloaded',503)
        try:
            with self.database.transaction() as db:
                user=db.execute('SELECT generation,status FROM users WHERE tenant_id=? AND id=?',(p.tenant_id,p.user_id)).fetchone()
                if not user or user['status']!='active':raise SyncError('identity_not_admitted',403)
                # Local SQL substitute coordinates counters transactionally across connections.
                bucket=int(self.now())//60
                db.execute('DELETE FROM rate_counters WHERE bucket<?',(bucket-1,))
                db.execute('INSERT INTO rate_counters VALUES(?,?,?,1) ON CONFLICT(tenant_id,user_id,bucket) DO UPDATE SET count=count+1',(p.tenant_id,p.user_id,bucket))
                count=db.execute('SELECT count FROM rate_counters WHERE tenant_id=? AND user_id=? AND bucket=?',(p.tenant_id,p.user_id,bucket)).fetchone()['count']
                if count>60:raise SyncError('rate_limited',429)
                yield db,user['generation']
        finally:self.capacity.release()
    def session(self,db,p,id):
        row=db.execute('SELECT * FROM learning_sessions WHERE tenant_id=? AND user_id=? AND id=?',(p.tenant_id,p.user_id,id)).fetchone()
        if not row:raise SyncError('session_not_found',404)
        return row
    def create(self,p,b:SessionCreate):
        with self.transaction(p) as (db,generation):
            if b.generation!=generation:raise SyncError('generation_invalidated',410)
            old=db.execute('SELECT * FROM learning_sessions WHERE tenant_id=? AND user_id=? AND id=?',(p.tenant_id,p.user_id,b.sessionId)).fetchone()
            if old:
                if any(old[k]!=getattr(b,v) for k,v in [('concept_id','conceptId'),('topic_id','topicId'),('activity_id','activityId')]):raise SyncError('session_conflict')
                return dict(old)
            if db.execute('SELECT count(*) AS n FROM learning_sessions WHERE tenant_id=? AND user_id=?',(p.tenant_id,p.user_id)).fetchone()['n']>=100:raise SyncError('session_limit',429)
            db.execute('INSERT INTO learning_sessions(tenant_id,user_id,id,concept_id,topic_id,activity_id,generation,revision,state,started_at) VALUES(?,?,?,?,?,?,?,0,?,?)',(p.tenant_id,p.user_id,b.sessionId,b.conceptId,b.topicId,b.activityId,generation,'not-started',self.now()))
            return dict(self.session(db,p,b.sessionId))
    def ingest(self,p,b:Batch):
        with self.transaction(p) as (db,generation):
            if b.generation!=generation:raise SyncError('generation_invalidated',410)
            s=self.session(db,p,b.sessionId);revision=s['revision'];state=s['state'];existing=[];fresh=[]
            for event in b.events:
                fingerprint=digest({'sessionId':b.sessionId,'generation':b.generation,'event':event.model_dump()})
                old=db.execute('SELECT * FROM learning_events WHERE tenant_id=? AND user_id=? AND (idempotency_key=? OR id=?)',(p.tenant_id,p.user_id,event.idempotencyKey,event.id)).fetchall()
                if old:
                    if len(old)!=1 or old[0]['content_digest']!=fingerprint:raise SyncError('idempotency_conflict')
                    existing.append({'id':event.id,'sequence':old[0]['sequence']})
                else:fresh.append((event,fingerprint))
            if fresh and b.expectedRevision!=revision:raise SyncError('revision_conflict')
            if revision+len(fresh)>500:raise SyncError('event_limit',429)
            receipts=list(existing)
            for event,fingerprint in fresh:
                kind=event.eventType
                allowed=(state=='not-started' and kind=='activity_opened' or state=='activity-opened' and kind in ('interaction_recorded','practice_attempted') or state=='practice-attempted' and kind in ('interaction_recorded','practice_attempted','completion_reported'))
                if not allowed:raise SyncError('invalid_transition',422)
                state={'activity_opened':'activity-opened','practice_attempted':'practice-attempted','completion_reported':'user-reported-completion'}.get(kind,state)
                revision+=1
                db.execute('INSERT INTO learning_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',(p.tenant_id,p.user_id,event.id,b.sessionId,s['concept_id'],kind,event.idempotencyKey,fingerprint,event.occurredAt,self.now(),revision,'{}'))
                receipts.append({'id':event.id,'sequence':revision})
            if fresh:
                db.execute('UPDATE learning_sessions SET revision=?,state=? WHERE tenant_id=? AND user_id=? AND id=?',(revision,state,p.tenant_id,p.user_id,b.sessionId))
                previous=db.execute('SELECT * FROM learning_progress WHERE tenant_id=? AND user_id=? AND concept_id=?',(p.tenant_id,p.user_id,s['concept_id'])).fetchone()
                projected=max((state,previous['derived_state'] if previous else 'not-started'),key=STATES.get)
                db.execute('INSERT INTO learning_progress VALUES(?,?,?,?,?,?) ON CONFLICT(tenant_id,user_id,concept_id) DO UPDATE SET progress_version=learning_progress.progress_version+1,last_activity_at=excluded.last_activity_at,derived_state=excluded.derived_state',(p.tenant_id,p.user_id,s['concept_id'],1,self.now(),projected))
            return {'version':1,'generation':generation,'revision':revision,'receipts':receipts,'state':state,'authority':'client-reported-only','trustedExam':False,'masteryAuthority':False}
    def read(self,p,id):
        with self.transaction(p) as (db,generation):
            s=self.session(db,p,id)
            rows=db.execute('SELECT id,event_type,sequence,received_at FROM learning_events WHERE tenant_id=? AND user_id=? AND session_id=? ORDER BY sequence LIMIT 500',(p.tenant_id,p.user_id,id)).fetchall()
            return {'version':1,'generation':generation,'session':dict(s),'events':[dict(r) for r in rows],'authority':'client-reported-only'}
    def export(self,p):
        with self.transaction(p) as (db,generation):
            result={}
            for table in ['learning_sessions','learning_events','learning_progress','assessment_attempts','user_preferences','feedback']:
                rows=db.execute(f'SELECT * FROM {table} WHERE tenant_id=? AND user_id=? LIMIT 2001',(p.tenant_id,p.user_id)).fetchall()
                if len(rows)>2000:raise SyncError('export_requires_pagination',409)
                result[table]=[dict(r) for r in rows]
            return {'version':1,'generation':generation,'data':result,'authority':'client-reported-only'}
    def erase(self,p,b:Deletion):
        with self.transaction(p) as (db,generation):
            old=db.execute('SELECT * FROM deletion_receipts WHERE tenant_id=? AND user_id=? AND request_id=?',(p.tenant_id,p.user_id,b.requestId)).fetchone()
            if old:
                if old['prior_generation']!=b.expectedGeneration:raise SyncError('deletion_conflict')
                return {'version':1,'generation':generation,'deleted':True}
            if generation!=b.expectedGeneration:raise SyncError('generation_conflict')
            for table in ['learning_events','assessment_attempts','learning_progress','learning_sessions','user_preferences','feedback']:
                db.execute(f'DELETE FROM {table} WHERE tenant_id=? AND user_id=?',(p.tenant_id,p.user_id))
            db.execute('UPDATE users SET generation=generation+1 WHERE tenant_id=? AND id=?',(p.tenant_id,p.user_id))
            db.execute('INSERT INTO deletion_receipts VALUES(?,?,?,?,?)',(p.tenant_id,p.user_id,b.requestId,generation,generation+1))
            return {'version':1,'generation':generation+1,'deleted':True}
    def preferences(self,p,b:Preferences):
        with self.transaction(p) as (db,generation):
            if b.generation!=generation:raise SyncError('generation_invalidated',410)
            db.execute('INSERT INTO user_preferences VALUES(?,?,?,?) ON CONFLICT(tenant_id,user_id) DO UPDATE SET language=excluded.language,updated_at=excluded.updated_at',(p.tenant_id,p.user_id,b.language,self.now()))
            return {'version':1,'language':b.language}
    def feedback(self,p,b:Feedback):
        with self.transaction(p) as (db,generation):
            if b.generation!=generation:raise SyncError('generation_invalidated',410)
            old=db.execute('SELECT * FROM feedback WHERE tenant_id=? AND user_id=? AND id=?',(p.tenant_id,p.user_id,b.id)).fetchone()
            if old and any(old[k]!=getattr(b,k) for k in ('understanding','confusing','reuse')):raise SyncError('feedback_conflict')
            if not old:db.execute('INSERT INTO feedback VALUES(?,?,?,?,?,?,?)',(p.tenant_id,p.user_id,b.id,b.understanding,b.confusing,b.reuse,self.now()))
            return {'version':1,'received':True,'receipt':b.id}
