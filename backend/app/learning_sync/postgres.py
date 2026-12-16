"""Real PostgreSQL binding. Bound SQL, bounded pool, RLS context and user-row serialization.
The SQLite reference service remains test-only; no SQL dialect substitution is performed.
"""
from contextlib import contextmanager
from datetime import datetime, timezone
from uuid import UUID
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool, PoolTimeout, PoolClosed, TooManyRequests
from psycopg import Error
from .service import Principal, SyncError, STATES, digest

EXPORT_COLUMNS={
 'learning_sessions':'id,concept_id,activity_id,topic_id,started_at,ended_at,schema_version,state_version,generation,state',
 'learning_events':'id,session_id,concept_id,event_type,event_version,idempotency_key,occurred_at,received_at,sequence,validated_payload',
 'learning_progress':'concept_id,progress_version,last_activity_at,derived_state',
 'assessment_attempts':'id,concept_id,assessment_id,assessment_version,evidence_reference,result,created_at',
 'user_preferences':'language,updated_at', 'feedback':'id,understanding,confusing,reuse,created_at'}

def wire(row):
    if row is None:return None
    return {('revision' if k=='state_version' else k):str(v) if isinstance(v,UUID) else v.timestamp() if isinstance(v,datetime) else v for k,v in row.items()}

class PostgresDatabase:
    def __init__(self,dsn,*,size=8,connection_guard=None,connection_kwargs=None):
        if type(size) is not int or not 1<=size<=16:raise ValueError('pool_limit')
        self.connection_guard=connection_guard
        self.pool=ConnectionPool(dsn,min_size=0,max_size=size,max_waiting=64,timeout=.75,
          kwargs={'row_factory':dict_row,'connect_timeout':2,'application_name':'vibelearning',**(connection_kwargs or {})},open=True)
    @contextmanager
    def transaction(self,p=None):
        try:
            with self.pool.connection() as db,db.transaction():
                if self.connection_guard is not None:self.connection_guard(db)
                role=db.execute('SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user').fetchone()
                if role['rolsuper'] or role['rolbypassrls']:raise SyncError('privileged_database_role_forbidden',503)
                db.execute("SET LOCAL search_path=learning,pg_catalog")
                db.execute("SET LOCAL statement_timeout='3s'")
                db.execute("SET LOCAL lock_timeout='250ms'")
                db.execute("SET LOCAL idle_in_transaction_session_timeout='5s'")
                if p:
                    db.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(p.tenant_id,p.user_id))
                yield db
        except (PoolTimeout,PoolClosed,TooManyRequests,Error):
            raise SyncError('database_unavailable',503) from None
    def close(self):self.pool.close(timeout=5)

class PostgresLearningService:
    export_columns=EXPORT_COLUMNS
    erase_tables=('learning_events','assessment_attempts','learning_progress','learning_sessions','user_preferences','feedback')
    # Tables added by later additive migrations; skipped while the database is still at an older head.
    optional_tables=frozenset()
    export_limits={}
    def __init__(self,database):self.database=database
    @staticmethod
    def table_exists(db,table):return db.execute("SELECT to_regclass('learning.'||%s) IS NOT NULL ok",(table,)).fetchone()['ok']
    @contextmanager
    def transaction(self,p):
        with self.database.transaction(p) as db:
            user=db.execute('SELECT generation,status FROM users WHERE tenant_id=%s AND id=%s FOR UPDATE',(p.tenant_id,p.user_id)).fetchone()
            if not user or user['status']!='active':raise SyncError('identity_not_admitted',403)
            # Counter and serialization survive workers/restarts. Entire rejected transaction rolls back.
            db.execute('DELETE FROM rate_counters WHERE tenant_id=%s AND user_id=%s AND bucket<floor(extract(epoch FROM now())/60)-1',(p.tenant_id,p.user_id))
            count=db.execute('''INSERT INTO rate_counters(tenant_id,user_id,bucket,count) VALUES(%s,%s,floor(extract(epoch FROM now())/60),1)
              ON CONFLICT(tenant_id,user_id,bucket) DO UPDATE SET count=rate_counters.count+1 RETURNING count''',(p.tenant_id,p.user_id)).fetchone()['count']
            if count>60:raise SyncError('rate_limited',429)
            yield db,user['generation']
    def session(self,db,p,id):
        try:UUID(id)
        except (ValueError,TypeError):raise SyncError('session_not_found',404) from None
        row=db.execute('SELECT tenant_id,user_id,id,concept_id,activity_id,topic_id,started_at,ended_at,schema_version,state_version,generation,state FROM learning_sessions WHERE tenant_id=%s AND user_id=%s AND id=%s',(p.tenant_id,p.user_id,id)).fetchone()
        if not row:raise SyncError('session_not_found',404)
        return wire(row)
    def create(self,p,b):
        with self.transaction(p) as (db,g):
            if b.generation!=g:raise SyncError('generation_invalidated',410)
            old=db.execute('SELECT tenant_id,user_id,id,concept_id,activity_id,topic_id,started_at,ended_at,schema_version,state_version,generation,state FROM learning_sessions WHERE tenant_id=%s AND user_id=%s AND id=%s',(p.tenant_id,p.user_id,b.sessionId)).fetchone()
            if old:
                if any(old[k]!=getattr(b,v) for k,v in [('concept_id','conceptId'),('topic_id','topicId'),('activity_id','activityId')]):raise SyncError('session_conflict')
                return wire(old)
            if db.execute('SELECT count(*) n FROM learning_sessions WHERE tenant_id=%s AND user_id=%s',(p.tenant_id,p.user_id)).fetchone()['n']>=100:raise SyncError('session_limit',429)
            db.execute('''INSERT INTO learning_sessions(tenant_id,user_id,id,concept_id,topic_id,activity_id,generation,schema_version)
              VALUES(%s,%s,%s,%s,%s,%s,%s,1)''',(p.tenant_id,p.user_id,b.sessionId,b.conceptId,b.topicId,b.activityId,g))
            return self.session(db,p,b.sessionId)
    def ingest(self,p,b):
        with self.transaction(p) as (db,g):
            if b.generation!=g:raise SyncError('generation_invalidated',410)
            s=self.session(db,p,b.sessionId);revision=s['revision'];state=s['state'];receipts=[];fresh=[]
            for e in b.events:
                fingerprint=digest({'sessionId':b.sessionId,'generation':b.generation,'event':e.model_dump()})
                old=db.execute('SELECT * FROM learning_events WHERE tenant_id=%s AND user_id=%s AND (idempotency_key=%s OR id=%s)',(p.tenant_id,p.user_id,e.idempotencyKey,e.id)).fetchall()
                if old:
                    if len(old)!=1 or old[0]['content_digest']!=fingerprint:raise SyncError('idempotency_conflict')
                    receipts.append({'id':e.id,'sequence':old[0]['sequence']})
                else:fresh.append((e,fingerprint))
            if fresh and b.expectedRevision!=revision:raise SyncError('revision_conflict')
            if revision+len(fresh)>500:raise SyncError('event_limit',429)
            for e,fingerprint in fresh:
                allowed=(state=='not-started' and e.eventType=='activity_opened' or state=='activity-opened' and e.eventType in ('interaction_recorded','practice_attempted') or state=='practice-attempted' and e.eventType in ('interaction_recorded','practice_attempted','completion_reported'))
                if not allowed:raise SyncError('invalid_transition',422)
                state={'activity_opened':'activity-opened','practice_attempted':'practice-attempted','completion_reported':'user-reported-completion'}.get(e.eventType,state);revision+=1
                db.execute('''INSERT INTO learning_events(tenant_id,user_id,id,session_id,concept_id,event_type,event_version,idempotency_key,content_digest,occurred_at,sequence,validated_payload)
                  VALUES(%s,%s,%s,%s,%s,%s,1,%s,%s,to_timestamp(%s),%s,'{}')''',(p.tenant_id,p.user_id,e.id,b.sessionId,s['concept_id'],e.eventType,e.idempotencyKey,fingerprint,e.occurredAt/1000,revision))
                receipts.append({'id':e.id,'sequence':revision})
            if fresh:
                db.execute('UPDATE learning_sessions SET state_version=%s,state=%s WHERE tenant_id=%s AND user_id=%s AND id=%s',(revision,state,p.tenant_id,p.user_id,b.sessionId))
                old=db.execute('SELECT derived_state FROM learning_progress WHERE tenant_id=%s AND user_id=%s AND concept_id=%s',(p.tenant_id,p.user_id,s['concept_id'])).fetchone()
                projected=max((state,old['derived_state'] if old else 'not-started'),key=STATES.get)
                db.execute('''INSERT INTO learning_progress(tenant_id,user_id,concept_id,progress_version,last_activity_at,derived_state) VALUES(%s,%s,%s,1,now(),%s) ON CONFLICT(tenant_id,user_id,concept_id)
                  DO UPDATE SET progress_version=learning_progress.progress_version+1,last_activity_at=now(),derived_state=excluded.derived_state''',(p.tenant_id,p.user_id,s['concept_id'],projected))
            return dict(version=1,generation=g,revision=revision,receipts=receipts,state=state,authority='client-reported-only',trustedExam=False,masteryAuthority=False)
    def read(self,p,id):
        with self.transaction(p) as (db,g):
            s=self.session(db,p,id)
            rows=db.execute('SELECT id,event_type,sequence,received_at FROM learning_events WHERE tenant_id=%s AND user_id=%s AND session_id=%s ORDER BY sequence LIMIT 500',(p.tenant_id,p.user_id,id)).fetchall()
            return dict(version=1,generation=g,session=s,events=[wire(r) for r in rows],authority='client-reported-only')
    def export(self,p):
        with self.transaction(p) as (db,g):
            result={}
            for table,columns in self.export_columns.items():
                if table in self.optional_tables and not self.table_exists(db,table):continue
                limit=self.export_limits.get(table,2000)
                # Fixed identifier allowlist; all values remain bound parameters.
                rows=db.execute(f'SELECT {columns} FROM {table} WHERE tenant_id=%s AND user_id=%s LIMIT {limit+1}',(p.tenant_id,p.user_id)).fetchall()
                if len(rows)>limit:raise SyncError('export_requires_pagination',409)
                result[table]=[wire(r) for r in rows]
            return dict(version=1,generation=g,data=result,authority='client-reported-only')
    def erase(self,p,b):
        with self.transaction(p) as (db,g):
            old=db.execute('SELECT * FROM deletion_receipts WHERE tenant_id=%s AND user_id=%s AND request_id=%s',(p.tenant_id,p.user_id,b.requestId)).fetchone()
            if old:
                if old['prior_generation']!=b.expectedGeneration:raise SyncError('deletion_conflict')
                return dict(version=1,generation=g,deleted=True)
            if g!=b.expectedGeneration:raise SyncError('generation_conflict')
            for table in self.erase_tables:
                if table in self.optional_tables and not self.table_exists(db,table):continue
                db.execute(f'DELETE FROM {table} WHERE tenant_id=%s AND user_id=%s',(p.tenant_id,p.user_id))
            db.execute('UPDATE users SET generation=generation+1 WHERE tenant_id=%s AND id=%s',(p.tenant_id,p.user_id))
            db.execute('INSERT INTO deletion_receipts(tenant_id,user_id,request_id,prior_generation,generation) VALUES(%s,%s,%s,%s,%s)',(p.tenant_id,p.user_id,b.requestId,g,g+1))
            return dict(version=1,generation=g+1,deleted=True)
    def preferences(self,p,b):
        with self.transaction(p) as (db,g):
            if b.generation!=g:raise SyncError('generation_invalidated',410)
            db.execute('''INSERT INTO user_preferences(tenant_id,user_id,language,updated_at) VALUES(%s,%s,%s,now()) ON CONFLICT(tenant_id,user_id)
              DO UPDATE SET language=excluded.language,updated_at=now()''',(p.tenant_id,p.user_id,b.language))
            return dict(version=1,language=b.language)
    def feedback(self,p,b):
        with self.transaction(p) as (db,g):
            if b.generation!=g:raise SyncError('generation_invalidated',410)
            old=db.execute('SELECT * FROM feedback WHERE tenant_id=%s AND user_id=%s AND id=%s',(p.tenant_id,p.user_id,b.id)).fetchone()
            if old and any(old[k]!=getattr(b,k) for k in ('understanding','confusing','reuse')):raise SyncError('feedback_conflict')
            if not old:db.execute('INSERT INTO feedback(tenant_id,user_id,id,understanding,confusing,reuse,created_at) VALUES(%s,%s,%s,%s,%s,%s,now())',(p.tenant_id,p.user_id,b.id,b.understanding,b.confusing,b.reuse))
            return dict(version=1,received=True,receipt=b.id)
