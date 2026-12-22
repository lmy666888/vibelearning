"""PREPARED, NOT EXECUTED. Explicit file invocation only after owner approval.
No cluster creation/lifecycle, real IdP, production app/main or model imports.
"""
from contextlib import contextmanager
import concurrent.futures,copy,json,sys,time
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import parse_qs,urlparse
from uuid import uuid4
import pytest

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE));sys.path.insert(0,str(HERE.parents[3]/'backend'))
from target import REPO,ROOT,DB,PORT,ROLES,SOCKET,PRIVATE,WRONG_PASSWORD,connargs,connection_guard,state
# All driver operations below are inside fixtures/test functions, never import.


def open_db(profile):
    import psycopg
    from psycopg.rows import dict_row
    db=psycopg.connect(**connargs(profile),row_factory=dict_row)
    try:connection_guard(db,profile);return db
    except Exception:db.close();raise


@pytest.fixture(scope='module')
def owner():
    with open_db('migration') as db:yield db


@contextmanager
def rollback(db):
    # Each destructive catalog/constraint probe rolls back even if it succeeds.
    import psycopg
    try:
        with db.transaction():
            yield db
            raise psycopg.Rollback()
    finally:pass


def test_migration_registry(owner):
    assert owner.execute('SELECT version_num FROM public.alembic_version').fetchall()==[{'version_num':'003'}]
    assert [r['version'] for r in owner.execute('SELECT version FROM learning.schema_migrations ORDER BY version')]==[1,2,3]


def test_exact_registry_and_constraints(owner):
    names={r['table_name'] for r in owner.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='learning' AND table_type='BASE TABLE'")}
    assert names=={'schema_migrations','users','learning_sessions','learning_events','assessment_attempts','learning_progress','user_preferences','feedback','ai_usage_ledger','deletion_receipts','identity_bindings','revoked_tokens','rate_counters','invitations','app_sessions','login_transactions','content_revisions','lesson_progress'}
    assert {r['table_name'] for r in owner.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='ai_operations'")}=={'control','counters','reservations'}
    from app.learning_sync.account_contracts import CATALOG
    from app.learning_sync.schema_contract import expected_registry_rows,REGISTRY_COLUMNS
    rows=owner.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions').fetchall()
    assert len(rows)==4 and {tuple(r[c] for c in REGISTRY_COLUMNS) for r in rows}==expected_registry_rows(CATALOG)
    constraints=owner.execute("SELECT contype,count(*) n FROM pg_constraint WHERE connamespace='learning'::regnamespace GROUP BY contype").fetchall()
    assert all(any(r['contype']==kind and r['n']>0 for r in constraints) for kind in ('p','f','u','c'))


def test_duplicate_registry_primary_key_rejected(owner):
    import psycopg
    with pytest.raises(psycopg.errors.UniqueViolation):
        with rollback(owner):owner.execute("INSERT INTO learning.content_revisions SELECT * FROM learning.content_revisions WHERE activity_id='reverse-linked-list'")


def test_invalid_revision_fk_and_check_rejected(owner):
    import psycopg
    tenant,user,session=map(str,(uuid4(),uuid4(),uuid4()))
    with rollback(owner):
        owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,user))
        owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,user))
        with pytest.raises(psycopg.errors.ForeignKeyViolation):
            with owner.transaction():owner.execute("INSERT INTO learning.learning_sessions(tenant_id,user_id,id,concept_id,activity_id,topic_id,generation,schema_version,content_revision,assessment_revision) VALUES(%s,%s,%s,'saved-successor','reverse-linked-list','reverse-linked-list',0,2,'bad','1')",(tenant,user,session))
        with pytest.raises(psycopg.errors.CheckViolation):
            with owner.transaction():owner.execute("INSERT INTO learning.lesson_progress(tenant_id,user_id,activity_id,content_revision,assessment_revision,stage) VALUES(%s,%s,'reverse-linked-list','1','1',99)",(tenant,user))


def test_registry_lesson_unique_rejected(owner):
    import psycopg
    with pytest.raises(psycopg.errors.UniqueViolation):
        with rollback(owner):owner.execute("INSERT INTO learning.content_revisions VALUES(%s,'1','1','pro:lesson:reverse-linked-list','m52-2026-11-23')",('v2-dupe-'+state()['run_id'],))


def test_actual_roles_and_scram(owner):
    for key in ('migration','runtime','inviter'):
        with open_db(key) as db:
            r=db.execute('SELECT rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,rolreplication FROM pg_roles WHERE rolname=current_user').fetchone()
            assert not any(r.values())
            assert not db.execute('SELECT 1 FROM pg_auth_members WHERE member=(SELECT oid FROM pg_roles WHERE rolname=current_user)').fetchone()
            assert db.execute('SELECT current_user AS name').fetchone()['name']==ROLES[key]
    # HBA method checked through trusted bootstrap only in evidence stage; actual
    # successful+wrong-password authentication below supplements HBA inspection.


def test_wrong_password_rejected():
    import psycopg
    args=connargs('runtime');args.pop('passfile');args['password']=WRONG_PASSWORD
    assert state()['wrong_password_distinct'] is True
    with open_db('runtime'):pass
    with pytest.raises(psycopg.OperationalError) as exc:psycopg.connect(**args)
    from auth_diagnostics import is_password_rejection
    assert is_password_rejection(exc.value,role=ROLES['runtime'],socket_path=str(SOCKET / ('.s.PGSQL.'+str(PORT))),target_attested=True)


def test_runtime_denied_ddl_and_invitations():
    import psycopg
    for statement in ('CREATE TABLE public.m52_forbidden(id int)','CREATE SCHEMA m52_forbidden','CREATE TEMP TABLE m52_forbidden(id int)',"INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES('11111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111',repeat('a',64),now()+interval '1 day','synthetic')",'SELECT * FROM ai_operations.control'):
        with open_db('runtime') as db:
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with db.transaction():db.execute(statement)


def test_inviter_denied_unrelated_tables():
    import psycopg
    sentinel=str(uuid4())
    with open_db('inviter') as db:
        for sql,args in [('SELECT * FROM learning.learning_events',()),('CREATE TABLE public.m52_forbidden(id int)',()),('UPDATE learning.invitations SET accepted_at=now() WHERE id=%s',(sentinel,))]:
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with db.transaction():db.execute(sql,args)


def test_twelve_force_rls_tables(owner):
    expected={'users','learning_sessions','learning_events','assessment_attempts','learning_progress','user_preferences','feedback','ai_usage_ledger','deletion_receipts','revoked_tokens','rate_counters','lesson_progress'}
    rows=owner.execute("SELECT c.relname,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='learning' AND c.relname=ANY(%s)",(list(expected),)).fetchall()
    assert {r['relname'] for r in rows}==expected and all(r['relrowsecurity'] and r['relforcerowsecurity'] for r in rows)


@pytest.fixture(scope='module')
def identities(owner):
    a,b=map(str,(uuid4(),uuid4()));rows=[(a,str(uuid4())),(a,str(uuid4())),(b,str(uuid4()))]
    # Owner is FORCE-RLS-subject too; each insert sets its own context.
    for tenant,user in rows:
        owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,user))
        owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,user))
        owner.execute("INSERT INTO learning.learning_progress(tenant_id,user_id,concept_id,progress_version,derived_state) VALUES(%s,%s,'saved-successor',1,'activity-opened')",(tenant,user))
    owner.commit();return rows


def test_database_cross_user_tenant_and_no_context(identities):
    import psycopg
    for tenant,user in identities:
        with open_db('runtime') as db:
            assert db.execute('SELECT * FROM learning.learning_progress').fetchall()==[]
            db.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,user))
            rows=db.execute('SELECT tenant_id::text,user_id::text FROM learning.learning_progress').fetchall()
            assert rows==[{'tenant_id':tenant,'user_id':user}]
            other=next(x for x in identities if x!=(tenant,user))
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with db.transaction():db.execute("INSERT INTO learning.learning_progress(tenant_id,user_id,concept_id,progress_version,derived_state) VALUES(%s,%s,'foreign',1,'activity-opened')",other)
            assert db.execute('DELETE FROM learning.learning_progress WHERE tenant_id=%s AND user_id=%s',other).rowcount==0


def test_pool_local_context_reset(identities):
    from app.learning_sync.postgres import PostgresDatabase
    from app.learning_sync.service import Principal
    pool=PostgresDatabase('',size=1,connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
    try:
        for tenant,user in identities:
            with pool.transaction(Principal(tenant,user)) as db:
                assert db.execute('SELECT count(*) n FROM learning_progress').fetchone()['n']==1
            with pool.transaction() as db:assert db.execute('SELECT count(*) n FROM learning_progress').fetchone()['n']==0
    finally:pool.close()


@pytest.fixture
def account():
    import httpx,jwt
    from cryptography.fernet import Fernet
    from cryptography.hazmat.primitives.asymmetric import rsa
    from fastapi import FastAPI
    from fastapi.testclient import TestClient
    from app.learning_sync.postgres import PostgresDatabase
    from app.learning_sync.account_repository import AccountLearningService
    from app.learning_sync.oidc import GoogleOIDC,ISSUER,DISCOVERY,AUTHORIZATION,TOKEN,JWKS,challenge
    from app.learning_sync.bff import BFFIdentity,router as auth_router,email_hash
    from app.learning_sync.api import router,LearningBodyBoundary
    from app.learning_sync.runtime import LearningRuntime
    tenant=str(uuid4());key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()));jwk.update(kid='v2-synthetic',alg='RS256',use='sig')
    s={'tenant':tenant,'sub':str(uuid4()),'email':str(uuid4())+'@example.invalid','claims':{}}
    def transport(req):
        if str(req.url)==DISCOVERY:return httpx.Response(200,json=dict(issuer=ISSUER,authorization_endpoint=AUTHORIZATION,token_endpoint=TOKEN,jwks_uri=JWKS))
        if str(req.url)==JWKS:return httpx.Response(200,json={'keys':[jwk]})
        if str(req.url)==TOKEN:
            form=parse_qs(req.content.decode())
            if challenge(form['code_verifier'][0])!=s['challenge']:return httpx.Response(400,json={})
            now=int(time.time());claims=dict(iss=ISSUER,aud='v2-synthetic',sub=s['sub'],iat=now,exp=now+3600,nonce=s['nonce'],email=s['email'],email_verified=True);claims.update(s['claims'])
            return httpx.Response(200,json={'id_token':jwt.encode(claims,key,algorithm='RS256',headers={'kid':'v2-synthetic'})})
        raise AssertionError('unexpected mock IdP URL')
    provider=GoogleOIDC('v2-synthetic','v2-synthetic-only','http://testserver/api/auth/google/callback',httpx.MockTransport(transport))
    db=PostgresDatabase('',size=4,connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
    identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin='http://testserver',backend_origin='http://testserver',encryption_key=Fernet.generate_key())
    runtime=LearningRuntime(identity,AccountLearningService(db));app=FastAPI();app.include_router(router,prefix='/api');app.include_router(auth_router,prefix='/api');app.add_middleware(LearningBodyBoundary);app.state.learning_runtime=runtime
    def invite():
        with open_db('inviter') as c:c.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+interval '1 day','v2-synthetic')",(uuid4(),tenant,email_hash(s['email'])))
    invite()
    with TestClient(app) as client:
        def begin():
            response=client.get('/api/auth/google/start',follow_redirects=False);assert response.status_code==302
            params=parse_qs(urlparse(response.headers['location']).query);s.update(nonce=params['nonce'][0],challenge=params['code_challenge'][0]);return params['state'][0]
        def login():return client.get('/api/auth/google/callback',params={'state':begin(),'code':'synthetic'},follow_redirects=False)
        def headers():return {'Origin':'http://testserver','X-CSRF-Token':client.get('/api/auth/me').json()['csrfToken']}
        s.update(client=client,login=login,begin=begin,headers=headers,identity=identity,service=runtime.learning,db=db,invite=invite)
        yield s
    runtime.close()


def create(s,activity='reverse-linked-list'):
    body=dict(version=2,sessionId=str(uuid4()),generation=s['client'].get('/api/auth/me').json()['generation'],activityId=activity,contentRevision='1',assessmentRevision='1')
    response=s['client'].post('/api/v1/learning/sessions',json=body,headers=s['headers']());assert response.status_code==200
    return body

def event(kind,payload=None):return dict(id=str(uuid4()),idempotencyKey=str(uuid4()),eventVersion=2,eventType=kind,occurredAt=int(time.time()*1000),payload=payload or {})
def send(s,b,events,revision=0,progress=0):return s['client'].post('/api/v1/learning/events',headers=s['headers'](),json=dict(version=2,sessionId=b['sessionId'],generation=b['generation'],expectedRevision=revision,progressRevision=progress,events=events))

CPS=[('ml-attention',dict(q=[1,0,0,1],k=[1,0,0,1],v=[1,2,3,4],causal=False,row=0)),('math-derivatives',dict(model=dict(family='quadratic',amplitude=1,scale=1,shift=0,offset=0),a=1,h=.1,probe=1)),('uniform-electric-field',dict(parameters=dict(charge=-2e-9,mass=1e-6,field=dict(x=0,y=200),initialPosition=dict(x=0,y=0),initialVelocity=dict(x=5,y=0)))),('reverse-linked-list',dict(values=[1,2,3],step=0))]


@pytest.mark.parametrize('activity,cp',CPS)
def test_four_activity_evidence_export(account,activity,cp):
    from app.learning_sync.account_contracts import expected_answer
    s=account;assert s['login']().status_code==303;b=create(s,activity)
    first=[event('lesson_started',{'checkpoint':cp}),event('stage_completed',{'stage':1}),event('stage_completed',{'stage':2})]
    r=send(s,b,first);assert r.status_code==200;assert send(s,b,first).json()==r.json()
    e=event('prediction_submitted',{'checkpoint':cp,'answer':expected_answer(activity,cp)})
    assert send(s,b,[e],3,3).json()['progress']['prediction_correct']
    export=s['client'].get('/api/v1/learning/export').json();assert set(export)=={'version','generation','data','authority'}
    assert export['version']==1 and len(export['data']['learning_sessions'])==1
    row=export['data']['learning_sessions'][0];assert row['content_revision']==row['assessment_revision']=='1'
    attempt=export['data']['assessment_attempts'][0];assert attempt['authority']=='server-validated-formative' and attempt['assessment_version']==1


def test_invalid_batch_rolls_back_all_facts(account):
    s=account;s['login']();b=create(s);cp=CPS[-1][1]
    r=send(s,b,[event('lesson_started',{'checkpoint':cp}),event('stage_completed',{'stage':6})]);assert r.status_code==422
    export=s['client'].get('/api/v1/learning/export').json();assert not export['data']['learning_events'] and not export['data']['lesson_progress']


def test_duplicate_digest_conflict_and_revision_conflict(account):
    s=account;s['login']();b=create(s);e=event('lesson_started',{'checkpoint':CPS[-1][1]})
    assert send(s,b,[e]).status_code==200
    altered=copy.deepcopy(e);altered['payload']['checkpoint']['values']=[9]
    assert send(s,b,[altered]).status_code==409
    assert send(s,b,[event('stage_completed',{'stage':1})],0,0).status_code==409


def test_concurrent_events_one_revision_winner(account):
    from app.learning_sync.account_contracts import BatchV2
    s=account;s['login']();a=create(s);b=create(s)
    identity=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
    def run(body):
        dto=BatchV2.model_validate(dict(version=2,sessionId=body['sessionId'],generation=0,expectedRevision=0,progressRevision=0,events=[event('lesson_started',{'checkpoint':CPS[-1][1]})]))
        try:s['service'].ingest(identity.principal,dto);return 'ok'
        except Exception as e:return getattr(e,'code','unexpected')
    with concurrent.futures.ThreadPoolExecutor(2) as pool:results=list(pool.map(run,[a,b]))
    assert sorted(results)==['ok','revision_conflict']


def test_delete_replay_generation_and_identity_retention(account):
    s=account;s['login']();b=create(s);assert send(s,b,[event('lesson_started',{'checkpoint':CPS[-1][1]})]).status_code==200
    who=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
    from app.learning_sync.contracts import Deletion
    body=Deletion.model_validate(dict(version=1,requestId=str(uuid4()),expectedGeneration=0))
    # Direct injected authenticated service repeats the receipt; HTTP old cookie
    # must become401 after generation increment, which is separately asserted.
    assert s['service'].erase(who.principal,body)['generation']==1
    assert s['client'].get('/api/auth/me').status_code==401
    assert s['login']().status_code==303
    newwho=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
    assert s['service'].erase(newwho.principal,body)['generation']==1
    assert send(s,b,[event('lesson_started',{'checkpoint':CPS[-1][1]})]).status_code==410
    assert s['client'].get('/api/v1/learning/export').json()['data']['learning_sessions']==[]


def test_bff_csrf_cookie_logout_denial_and_expiry(account):
    s=account;s['claims']={'email_verified':False};assert s['login']().headers['location'].endswith('denied');s['claims']={}
    assert s['login']().status_code==303;c=s['client']
    from starlette.responses import Response
    response=Response();s['identity'].cookie_set(response,'vl_session','v2-synthetic-only',60)
    cookie=response.headers['set-cookie'];assert 'HttpOnly' in cookie and 'SameSite=lax' in cookie and 'Path=/' in cookie and 'Domain=' not in cookie
    assert c.post('/api/auth/logout').status_code==403
    assert c.post('/api/auth/logout',headers={**s['headers'](),'Origin':'https://invalid.example'}).status_code==403
    assert c.post('/api/auth/logout',headers=s['headers']()).status_code==200
    assert c.get('/api/auth/me').status_code==401
    assert s['login']().status_code==303
    with open_db('migration') as db:db.execute("UPDATE learning.app_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE tenant_id=%s",(s['tenant'],))
    assert c.get('/api/auth/me').status_code==401


def test_production_target_guard_still_rejects_disposable():
    from app.learning_sync.local_gate import connection_parameters,GateError
    with pytest.raises(GateError):connection_parameters(dict(host=str(SOCKET),port=str(PORT),dbname=DB,user=ROLES['runtime']),'runtime',{})


def test_missing_and_future_head_and_extra_registry_rejected(owner):
    from app.learning_sync.runtime import LearningRuntime
    from app.learning_sync.postgres import PostgresDatabase
    from app.learning_sync.account_repository import AccountLearningService
    from app.learning_sync.account_contracts import CATALOG
    from app.learning_sync.schema_contract import REGISTRY_COLUMNS,expected_registry_rows
    from app.learning_sync.service import SyncError
    from fixture_guards import require_head,move_head,registry_rows,sentinel_values,remove_owned_sentinel
    require_head(owner,'003')
    baseline=registry_rows(owner)
    assert len(baseline)==4 and {tuple(row[k] for k in REGISTRY_COLUMNS) for row in baseline}==expected_registry_rows(CATALOG)
    assert owner.execute('SELECT pg_try_advisory_lock(520035) AS locked').fetchone()['locked']
    values=sentinel_values(state()['run_id']);created=False;current='003'
    assert not owner.execute('SELECT 1 FROM learning.content_revisions WHERE activity_id=%s OR lesson_id=%s',(values[0],values[3])).fetchone()
    owner.commit()
    db=PostgresDatabase('',connection_kwargs=connargs('runtime'),connection_guard=lambda c:connection_guard(c,'runtime'))
    runtime=LearningRuntime(SimpleNamespace(authenticate_request=None),AccountLearningService(db))
    try:
        for head in ('002','004'):
            move_head(owner,current,head);current=head
            with pytest.raises(SyncError) as e:runtime.readiness()
            assert e.value.code=='migration_required'
        move_head(owner,current,None);current=None
        with pytest.raises(SyncError):runtime.readiness()
        move_head(owner,current,'003');current='003'
        cursor=owner.execute('INSERT INTO learning.content_revisions(activity_id,content_revision,assessment_revision,lesson_id,release_id) VALUES(%s,%s,%s,%s,%s)',values)
        assert cursor.rowcount==1;owner.commit();created=True
        with pytest.raises(SyncError) as e:runtime.readiness()
        assert e.value.code=='content_registry_unavailable'
    finally:
        # Never erase an unexpected head or another test's sentinel to repair state.
        if current!='003':move_head(owner,current,'003')
        require_head(owner,'003')
        if created:remove_owned_sentinel(owner,values)
        assert registry_rows(owner)==baseline
        assert owner.execute('SELECT pg_advisory_unlock(520035) AS unlocked').fetchone()['unlocked']
        owner.commit();db.close()


def test_concurrent_delete_and_ingest_no_resurrection(account):
    from app.learning_sync.account_contracts import BatchV2
    from app.learning_sync.contracts import Deletion
    s=account;s['login']();b=create(s)
    who=s['identity'].authenticate_request(SimpleNamespace(cookies={'vl_session':s['client'].cookies.get('vl_session')},method='GET'))
    batch=BatchV2.model_validate(dict(version=2,sessionId=b['sessionId'],generation=0,expectedRevision=0,progressRevision=0,events=[event('lesson_started',{'checkpoint':CPS[-1][1]})]))
    deletion=Deletion.model_validate(dict(version=1,requestId=str(uuid4()),expectedGeneration=0))
    def task(kind):
        try:return s['service'].erase(who.principal,deletion) if kind=='delete' else s['service'].ingest(who.principal,batch)
        except Exception as e:return getattr(e,'code','unexpected')
    with concurrent.futures.ThreadPoolExecutor(2) as pool:results=list(pool.map(task,['delete','event']))
    assert isinstance(results[0],dict) and results[0]['generation']==1
    assert isinstance(results[1],dict) or results[1] in ('session_expired','generation_invalidated')
    assert s['login']().status_code==303
    export=s['client'].get('/api/v1/learning/export').json()
    assert export['generation']==1 and not export['data']['learning_events'] and not export['data']['learning_sessions']


def test_owner_qualified_session_invitation_fk(owner):
    import psycopg
    tenant,user,other,invite=map(str,(uuid4(),uuid4(),uuid4(),uuid4()))
    with rollback(owner):
        for u in (user,other):
            owner.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(tenant,u))
            owner.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,u))
        owner.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by,accepted_at,user_id,subject_hash) VALUES(%s,%s,%s,now()+interval '1 day','v2-synthetic',now(),%s,%s)",(invite,tenant,'b'*64,user,'c'*64))
        with pytest.raises(psycopg.errors.ForeignKeyViolation):
            with owner.transaction():owner.execute("INSERT INTO learning.app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,expires_at) VALUES(%s,%s,%s,%s,0,now()+interval '1 hour')",('d'*64,tenant,other,invite))


def test_bff_rotation_uninvited_and_revocation(account):
    s=account;c=s['client'];assert s['login']().status_code==303
    first=c.cookies.get('vl_session');assert s['login']().status_code==303
    assert c.cookies.get('vl_session')!=first
    old=s['email'];s['email']=str(uuid4())+'@example.invalid'
    assert s['login']().headers['location'].endswith('denied');s['email']=old
    with open_db('inviter') as db:db.execute('UPDATE learning.invitations SET revoked_at=now() WHERE tenant_id=%s',(s['tenant'],))
    assert c.get('/api/auth/me').status_code==401


def test_two_account_users_owner_export_and_no_cross_delete(account):
    s=account;s['login']();b=create(s)
    assert send(s,b,[event('lesson_started',{'checkpoint':CPS[-1][1]})]).status_code==200
    first=(s['sub'],s['email']);s.update(sub=str(uuid4()),email=str(uuid4())+'@example.invalid');s['invite']()
    assert s['login']().status_code==303
    c=s['client'];assert c.get('/api/v1/learning/sessions/'+b['sessionId']).status_code==404
    assert c.get('/api/v1/learning/export').json()['data']['learning_sessions']==[]
    response=c.request('DELETE','/api/v1/learning/account-data',headers=s['headers'](),json=dict(version=1,requestId=str(uuid4()),expectedGeneration=0))
    assert response.status_code==200
    s.update(sub=first[0],email=first[1]);assert s['login']().status_code==303
    export=c.get('/api/v1/learning/export').json();assert len(export['data']['learning_sessions'])==1 and export['generation']==0


def test_production_housekeeping_removes_only_expired_v2_records(account):
    from app.learning_sync.oidc import sha
    s=account;c=s['client'];assert s['login']().status_code==303
    expired,live,expired_session,live_session=[sha(str(uuid4())) for _ in range(4)]
    with open_db('migration') as db:
        for key,is_expired in [(expired,True),(live,False)]:
            db.execute("INSERT INTO learning.login_transactions(state_hash,browser_hash,nonce_hash,verifier_encrypted,return_path,created_at,expires_at) VALUES(%s,%s,%s,'v2-synthetic-unused','/',now()-interval '2 days',CASE WHEN %s THEN now()-interval '1 day' ELSE now()+interval '1 day' END)",(key,sha(str(uuid4())),sha(str(uuid4())),is_expired))
        owner=db.execute('SELECT tenant_id,user_id,invitation_id,generation FROM learning.app_sessions WHERE tenant_id=%s',(s['tenant'],)).fetchone()
        for key,is_expired in [(expired_session,True),(live_session,False)]:
            db.execute("INSERT INTO learning.app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,created_at,expires_at) VALUES(%s,%s,%s,%s,%s,now()-interval '2 days',CASE WHEN %s THEN now()-interval '1 day' ELSE now()+interval '1 day' END)",(key,owner['tenant_id'],owner['user_id'],owner['invitation_id'],owner['generation'],is_expired))
    state_value=s['begin']()  # Actual unmodified BFF.start cleanup SQL.
    with open_db('migration') as db:
        assert db.execute('SELECT state_hash FROM learning.login_transactions WHERE state_hash=%s',(expired,)).fetchone() is None
        assert db.execute('SELECT state_hash FROM learning.login_transactions WHERE state_hash=%s',(live,)).fetchone() is not None
    assert c.get('/api/auth/google/callback',params={'state':state_value,'code':'synthetic'},follow_redirects=False).status_code==303
    with open_db('migration') as db:
        assert db.execute('SELECT token_hash FROM learning.app_sessions WHERE token_hash=%s',(expired_session,)).fetchone() is None
        assert db.execute('SELECT token_hash FROM learning.app_sessions WHERE token_hash=%s',(live_session,)).fetchone() is not None
