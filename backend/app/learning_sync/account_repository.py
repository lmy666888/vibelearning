"""M5.2 extension of the existing repository, event log and owner transaction."""
import math
from contextlib import contextmanager
from psycopg.types.json import Jsonb
from .postgres import PostgresLearningService, wire, EXPORT_COLUMNS
from .service import SyncError, digest
from .account_contracts import SessionV2, BatchV2, ACTIVITIES, CATALOG, checkpoint, expected_answer

PROGRESS_COLUMNS='activity_id,content_revision,assessment_revision,stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at'
class AccountLearningService(PostgresLearningService):
    export_columns={**EXPORT_COLUMNS,
      'learning_sessions':EXPORT_COLUMNS['learning_sessions']+',content_revision,assessment_revision',
      'lesson_progress':PROGRESS_COLUMNS,'assessment_attempts':EXPORT_COLUMNS['assessment_attempts']+',authority',
      'event_outbox':'id,generation,event_type,event_version,occurred_at,received_at,payload'}
    erase_tables=('event_outbox','lesson_progress')+PostgresLearningService.erase_tables
    # M6.5: events v3 live in learning.event_outbox (migration 004). Derived bronze/silver/gold rows are
    # keyed by generation; the ETL purges rows of an old generation and readers filter on the current one.
    optional_tables=frozenset({'event_outbox'})
    export_limits={'event_outbox':20000}
    @contextmanager
    def transaction(self,p):
        with super().transaction(p) as (db,g):
            # Lock admission for the entire write. Revocation uses the same user->invite order.
            ok=db.execute('''SELECT i.id FROM invitations i JOIN app_sessions s ON s.invitation_id=i.id
              WHERE s.token_hash=%s AND s.tenant_id=%s AND s.user_id=%s AND s.generation=%s
              AND s.expires_at>now() AND i.revoked_at IS NULL AND i.expires_at>now() FOR SHARE OF i,s''',
              (p.session_hash,p.tenant_id,p.user_id,g)).fetchone()
            if not ok:raise SyncError('session_expired',401)
            yield db,g
    def create(self,p,b):
        if not isinstance(b,SessionV2):return super().create(p,b)
        with self.transaction(p) as (db,g):
            if g!=b.generation:raise SyncError('generation_invalidated',410)
            meta=ACTIVITIES[b.activityId]
            published=db.execute('SELECT release_id,lesson_id FROM content_revisions WHERE activity_id=%s AND content_revision=%s AND assessment_revision=%s',(b.activityId,b.contentRevision,b.assessmentRevision)).fetchone()
            if not published or published['release_id']!=CATALOG['releaseId'] or published['lesson_id']!=meta['lessonId']:raise SyncError('content_revision_unavailable',409)
            old=db.execute('SELECT activity_id,schema_version FROM learning_sessions WHERE tenant_id=%s AND user_id=%s AND id=%s',(p.tenant_id,p.user_id,b.sessionId)).fetchone()
            if old:
                if old['activity_id']!=b.activityId or old['schema_version']!=2:raise SyncError('session_conflict')
            else:
                count=db.execute('SELECT count(*) n FROM learning_sessions WHERE tenant_id=%s AND user_id=%s',(p.tenant_id,p.user_id)).fetchone()['n']
                if count>=100:raise SyncError('session_limit',429)
                db.execute('''INSERT INTO learning_sessions(tenant_id,user_id,id,concept_id,topic_id,activity_id,generation,schema_version,content_revision,assessment_revision)
                VALUES(%s,%s,%s,%s,%s,%s,%s,2,%s,%s)''',(p.tenant_id,p.user_id,b.sessionId,meta['conceptId'],b.activityId,b.activityId,g,b.contentRevision,b.assessmentRevision))
            return self.session(db,p,b.sessionId)
    def progress_row(self,db,p,activity):
        return db.execute(f'SELECT {PROGRESS_COLUMNS} FROM lesson_progress WHERE tenant_id=%s AND user_id=%s AND activity_id=%s AND content_revision=%s AND assessment_revision=%s',(p.tenant_id,p.user_id,activity,'1','1')).fetchone()
    def ingest(self,p,b):
        if not isinstance(b,BatchV2):return super().ingest(p,b)
        with self.transaction(p) as (db,g):
            if b.generation!=g:raise SyncError('generation_invalidated',410)
            s=self.session(db,p,b.sessionId)
            if s['schema_version']!=2:raise SyncError('session_version_conflict')
            activity=s['activity_id'];receipts=[];fresh=[];revision=s['revision']
            for e in b.events:
                fp=digest({'sessionId':b.sessionId,'generation':g,'event':e.model_dump()})
                old=db.execute('SELECT content_digest,sequence FROM learning_events WHERE tenant_id=%s AND user_id=%s AND (id=%s OR idempotency_key=%s)',(p.tenant_id,p.user_id,e.id,e.idempotencyKey)).fetchall()
                if old:
                    if len(old)!=1 or old[0]['content_digest']!=fp:raise SyncError('idempotency_conflict')
                    receipts.append({'id':e.id,'sequence':old[0]['sequence']})
                else:fresh.append((e,fp))
            row=self.progress_row(db,p,activity)
            if fresh and (b.expectedRevision!=revision or b.progressRevision!=(row['revision'] if row else 0)):raise SyncError('revision_conflict')
            if revision+len(fresh)>500:raise SyncError('event_limit',429)
            if fresh and db.execute('SELECT count(*) n FROM learning_events WHERE tenant_id=%s AND user_id=%s',(p.tenant_id,p.user_id)).fetchone()['n']+len(fresh)>2000:raise SyncError('account_event_limit',429)
            if fresh and not row:
                if fresh[0][0].eventType!='lesson_started':raise SyncError('lesson_not_started',422)
                db.execute('''INSERT INTO lesson_progress(tenant_id,user_id,activity_id,content_revision,assessment_revision) VALUES(%s,%s,%s,'1','1')''',(p.tenant_id,p.user_id,activity))
                row=self.progress_row(db,p,activity)
            for e,fp in fresh:
                if s.get('ended_at'):raise SyncError('session_ended',422)
                payload=e.payload.model_dump(exclude_none=True);kind=e.eventType
                cp=payload.get('checkpoint')
                if cp is not None:
                    try:checkpoint(activity,cp)
                    except (ValueError,TypeError,KeyError,OverflowError):raise SyncError('invalid_checkpoint',422) from None
                authority='server-validated-formative'
                if kind=='stage_completed':
                    stage=payload['stage']
                    if stage>row['stage']+1:raise SyncError('stage_order',422)
                    if stage>=3 and not row['prediction_correct'] or stage>=4 and not row['explored'] or stage>=5 and not row['practice_correct']:raise SyncError('stage_prerequisite',422)
                    row['stage']=stage;row['completed_stages']=sorted(set(row['completed_stages'])|set(range(stage)))
                elif kind in ('prediction_submitted','practice_submitted'):
                    practice=kind=='practice_submitted'
                    if row['stage']<(4 if practice else 2):raise SyncError('attempt_order',422)
                    try:expected=expected_answer(activity,cp,practice)
                    except (ValueError,OverflowError,ZeroDivisionError):raise SyncError('undefined_assessment',422) from None
                    correct=math.isclose(payload['answer'],expected,rel_tol=1e-6,abs_tol=1e-6)
                    name='practice' if practice else 'prediction'
                    row[name+'_attempts']+=1;row[name+'_correct']|=correct
                    payload.update(correct=correct,authority=authority)
                elif kind=='exploration_observed':
                    if row['stage']<3 or cp==row['checkpoint']:raise SyncError('meaningful_exploration_required',422)
                    row['explored']=True
                elif kind=='lesson_completed':
                    if row['stage']!=6 or not all(row[x] for x in ('prediction_correct','practice_correct','explored')):raise SyncError('completion_prerequisite',422)
                    row['completed']=True;row['completed_stages']=list(range(7))
                elif kind=='learning_session_ended':
                    db.execute('UPDATE learning_sessions SET ended_at=now() WHERE tenant_id=%s AND user_id=%s AND id=%s',(p.tenant_id,p.user_id,b.sessionId));s['ended_at']=True
                if cp is not None:row['checkpoint']=cp
                revision+=1;row['revision']+=1
                db.execute('''INSERT INTO learning_events(tenant_id,user_id,id,session_id,concept_id,event_type,event_version,idempotency_key,content_digest,occurred_at,sequence,validated_payload)
                VALUES(%s,%s,%s,%s,%s,%s,2,%s,%s,to_timestamp(%s),%s,%s)''',(p.tenant_id,p.user_id,e.id,b.sessionId,s['concept_id'],kind,e.idempotencyKey,fp,e.occurredAt/1000,revision,Jsonb(payload)))
                if kind in ('prediction_submitted','practice_submitted'):
                    db.execute('''INSERT INTO assessment_attempts(tenant_id,user_id,id,concept_id,assessment_id,assessment_version,evidence_reference,result,authority)
                    VALUES(%s,%s,%s,%s,%s,1,%s,%s,%s)''',(p.tenant_id,p.user_id,e.id,s['concept_id'],activity+':'+kind,e.id,'correct' if correct else 'incorrect',authority))
                receipts.append({'id':e.id,'sequence':revision})
            if fresh:
                fields=['stage','completed_stages','prediction_attempts','practice_attempts','prediction_correct','practice_correct','explored','completed','checkpoint','revision']
                values=[Jsonb(row[k]) if k=='checkpoint' else row[k] for k in fields]
                db.execute('UPDATE lesson_progress SET '+','.join(k+'=%s' for k in fields)+',last_activity_at=now() WHERE tenant_id=%s AND user_id=%s AND activity_id=%s AND content_revision=%s AND assessment_revision=%s',(*values,p.tenant_id,p.user_id,activity,'1','1'))
                state='user-reported-completion' if row['completed'] else 'practice-attempted' if row['practice_attempts'] else 'activity-opened'
                db.execute('UPDATE learning_sessions SET state_version=%s,state=%s WHERE tenant_id=%s AND user_id=%s AND id=%s',(revision,state,p.tenant_id,p.user_id,b.sessionId))
            return dict(version=2,generation=g,revision=revision,progress=wire(self.progress_row(db,p,activity)),receipts=receipts,authority='formative-only',trustedExam=False,masteryAuthority=False)
    def dashboard(self,p,offset=0,activity=None):
        with self.transaction(p) as (db,g):
            conditions='tenant_id=%s AND user_id=%s';args=[p.tenant_id,p.user_id]
            if activity:
                if activity not in ACTIVITIES:raise SyncError('activity_not_supported',404)
                conditions+=' AND activity_id=%s';args.append(activity)
            rows=db.execute(f'SELECT {PROGRESS_COLUMNS} FROM lesson_progress WHERE {conditions} ORDER BY last_activity_at DESC,activity_id LIMIT 20',args).fetchall()
            summary=db.execute('''SELECT count(*) started,count(*) FILTER(WHERE completed) completed,coalesce(sum(prediction_attempts+practice_attempts),0)::int attempts FROM lesson_progress WHERE tenant_id=%s AND user_id=%s''',(p.tenant_id,p.user_id)).fetchone()
            history=db.execute('''SELECT e.id,e.event_type,e.received_at,s.activity_id,e.validated_payload FROM learning_events e JOIN learning_sessions s ON (e.tenant_id,e.user_id,e.session_id)=(s.tenant_id,s.user_id,s.id)
              WHERE e.tenant_id=%s AND e.user_id=%s AND e.event_version=2 ORDER BY e.received_at DESC,e.sequence DESC,e.id LIMIT 20 OFFSET %s''',(p.tenant_id,p.user_id,offset)).fetchall()
            return dict(version=2,generation=g,progress=[wire(r) for r in rows],summary=summary,history=[wire(r) for r in history],nextOffset=offset+20 if len(history)==20 else None,authority='formative-only')
