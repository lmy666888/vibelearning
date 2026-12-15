"""Actual disposable PostgreSQL + real RSA signatures + mocked Google HTTP. No credentials."""
import json,time,copy
from urllib.parse import urlparse,parse_qs
from uuid import uuid4
import httpx,jwt,pytest
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import FastAPI
from fastapi.testclient import TestClient
from test_m48_postgres import cluster
from app.learning_sync.postgres import PostgresDatabase
from app.learning_sync.account_repository import AccountLearningService
from app.learning_sync.account_contracts import checkpoint
from app.learning_sync.oidc import GoogleOIDC,ISSUER,DISCOVERY,AUTHORIZATION,TOKEN,JWKS,challenge
from app.learning_sync.bff import BFFIdentity,router as auth_router,email_hash
from app.learning_sync.api import router,LearningBodyBoundary
from app.learning_sync.runtime import LearningRuntime

CP={'q':[1,0,0,1],'k':[1,0,0,1],'v':[1,2,3,4],'causal':False,'row':0}
@pytest.fixture
def account(cluster):
    admin=cluster['admin'];admin.execute('GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA learning TO m48_app')
    tenant=str(uuid4());key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()));jwk.update(kid='m52-key',alg='RS256',use='sig')
    state={'claims':{},'sub':str(uuid4()),'email':str(uuid4())+'@example.invalid'}
    def transport(req):
        if str(req.url)==DISCOVERY:return httpx.Response(200,json=dict(issuer=ISSUER,authorization_endpoint=AUTHORIZATION,token_endpoint=TOKEN,jwks_uri=JWKS))
        if str(req.url)==JWKS:return httpx.Response(200,json={'keys':[jwk]})
        if str(req.url)==TOKEN:
            form=parse_qs(req.content.decode())
            if challenge(form['code_verifier'][0])!=state['challenge']:return httpx.Response(400,json={'error':'invalid_grant'})
            now=int(time.time());c=dict(iss=ISSUER,aud='m52-test',sub=state['sub'],exp=now+3600,iat=now,nonce=state['nonce'],email=state['email'],email_verified=True);c.update(state['claims'])
            return httpx.Response(200,json={'id_token':jwt.encode(c,state.get('signing_key',key),algorithm='RS256',headers={'kid':'m52-key'})})
        raise AssertionError('unexpected outbound URL')
    provider=GoogleOIDC('m52-test','synthetic-only','http://testserver/api/auth/google/callback',httpx.MockTransport(transport))
    db=PostgresDatabase(f"host={cluster['host']} dbname=postgres user=m48_app")
    identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin='http://testserver',backend_origin='http://testserver',encryption_key=Fernet.generate_key())
    runtime=LearningRuntime(identity,AccountLearningService(db));app=FastAPI();app.include_router(router,prefix='/api');app.include_router(auth_router,prefix='/api');app.add_middleware(LearningBodyBoundary);app.state.learning_runtime=runtime
    def invite():
        id=str(uuid4());admin.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+interval '1 day','synthetic-test')",(id,tenant,email_hash(state['email'])));return id
    invite_id=invite()
    with TestClient(app) as c:
        def begin(client=c):
            r=client.get('/api/auth/google/start',follow_redirects=False);assert r.status_code==302
            query=parse_qs(urlparse(r.headers['location']).query);state.update(nonce=query['nonce'][0],challenge=query['code_challenge'][0]);return query['state'][0]
        def login(client=c):return client.get('/api/auth/google/callback',params={'state':begin(client),'code':'synthetic'},follow_redirects=False)
        def headers(client=c):return {'Origin':'http://testserver','X-CSRF-Token':client.get('/api/auth/me').json()['csrfToken']}
        yield dict(c=c,app=app,db=db,service=runtime.learning,identity=identity,state=state,login=login,begin=begin,headers=headers,admin=admin,tenant=tenant,invite_id=invite_id,invite=invite,cluster=cluster)
    runtime.close()

def create(s,activity='ml-attention',client=None):
    c=client or s['c'];b=dict(version=2,sessionId=str(uuid4()),generation=c.get('/api/auth/me').json()['generation'],activityId=activity,contentRevision='1',assessmentRevision='1')
    r=c.post('/api/v1/learning/sessions',json=b,headers=s['headers'](c));assert r.status_code==200,r.text
    return b

def event(kind,payload=None):return dict(id=str(uuid4()),idempotencyKey=str(uuid4()),eventVersion=2,eventType=kind,occurredAt=int(time.time()*1000),payload=payload or {})
def send(s,b,events,revision=0,pr=0,client=None):
    c=client or s['c'];body=dict(version=2,sessionId=b['sessionId'],generation=b['generation'],expectedRevision=revision,progressRevision=pr,events=events)
    return c.post('/api/v1/learning/events',headers=s['headers'](c),json=body)

def test_admission_session_rotation_csrf_and_logout(account):
    s=account;c=s['c'];assert c.get('/api/v1/learning/readiness').json()['ready']
    c.cookies.set('vl_session','attacker-fixed-token',domain='testserver.local',path='/')
    assert s['login']().status_code==303;first=c.cookies.get('vl_session');assert first!='attacker-fixed-token'
    assert s['login']().status_code==303;assert c.cookies.get('vl_session')!=first
    with TestClient(s['app']) as stale:
        stale.cookies.set('vl_session',first,domain='testserver.local',path='/');assert stale.get('/api/auth/me').status_code==401
    b=create(s)
    assert c.post('/api/v1/learning/events',json={}).status_code in (403,422)
    assert c.post('/api/auth/logout').status_code==403
    assert c.post('/api/auth/logout',headers={'Origin':'http://testserver','X-CSRF-Token':'incorrect'}).status_code==403
    h=s['headers']();assert c.post('/api/auth/logout',headers={**h,'Origin':'https://attacker.invalid'}).status_code==403
    assert c.post('/api/auth/logout',headers=h).status_code==200
    assert c.get('/api/v1/learning/export').status_code==401
    assert c.request('DELETE','/api/v1/learning/account-data',json={'version':1,'requestId':str(uuid4()),'expectedGeneration':0},headers=h).status_code==401

@pytest.mark.parametrize('changes',[{'nonce':'bad'},{'iss':'https://wrong.invalid'},{'aud':'wrong'},{'exp':1},{'email_verified':False}])
def test_bad_claims(account,changes):
    s=account;s['state']['claims']=changes;r=s['login']();assert r.headers['location'].endswith('auth=denied');assert s['c'].get('/api/auth/me').status_code==401

def test_state_pkce_signature_redirect_and_invitation(account):
    s=account;c=s['c'];assert c.get('/api/auth/google/start',params={'return_to':'https://evil.invalid'}).status_code==400
    st=s['begin']();assert c.get('/api/auth/google/callback',params={'state':'wrong','code':'x'},follow_redirects=False).headers['location'].endswith('denied')
    s['state']['challenge']='wrong';assert c.get('/api/auth/google/callback',params={'state':st,'code':'x'},follow_redirects=False).headers['location'].endswith('denied')
    s['state']['signing_key']=rsa.generate_private_key(public_exponent=65537,key_size=2048)
    assert s['login']().headers['location'].endswith('denied');del s['state']['signing_key']
    s['state']['email']='not-invited@example.invalid';assert s['login']().headers['location'].endswith('denied')

def test_revocation_expiry_and_subject_not_email_identity(account):
    s=account;c=s['c'];assert s['login']().status_code==303
    s['state']['sub']=str(uuid4());assert s['login']().headers['location'].endswith('denied')
    s['admin'].execute('UPDATE learning.invitations SET revoked_at=now() WHERE id=%s',(s['invite_id'],))
    assert c.get('/api/auth/me').status_code==401
    assert s['login']().headers['location'].endswith('denied')

def test_real_events_retry_conflict_delete_restart_and_rls(account):
    s=account;c=s['c'];s['login']();b=create(s)
    events=[event('lesson_started',{'checkpoint':CP}),event('stage_completed',{'stage':1}),event('stage_completed',{'stage':2})]
    r=send(s,b,events);assert r.status_code==200,r.text
    assert send(s,b,events).json()==r.json() # post-commit lost ACK replay
    bad=copy.deepcopy(events);bad[0]['payload']['checkpoint']['row']=1
    assert send(s,b,bad).status_code==409
    assert send(s,b,[event('stage_completed',{'stage':5})],3,3).status_code==422
    assert send(s,b,[event('prediction_submitted',{'answer':.66,'checkpoint':CP})],0,0).status_code==409
    from app.learning_sync.account_contracts import expected_answer
    e=event('prediction_submitted',{'answer':expected_answer('ml-attention',CP),'checkpoint':CP})
    assert send(s,b,[e],3,3).status_code==200
    cp=copy.deepcopy(CP);cp['v']=[2,3,4,5]
    steps=[event('stage_completed',{'stage':3}),event('exploration_observed',{'checkpoint':cp}),event('stage_completed',{'stage':4}),event('practice_submitted',{'answer':expected_answer('ml-attention',cp,True),'checkpoint':cp}),event('stage_completed',{'stage':5}),event('stage_completed',{'stage':6}),event('lesson_completed')]
    assert send(s,b,steps,4,4).status_code==200
    dashboard=c.get('/api/v1/learning/dashboard').json();assert dashboard['summary']=={'started':1,'completed':1,'attempts':2}
    assert dashboard['progress'][0]['checkpoint']==cp
    assert len(c.get('/api/v1/learning/dashboard?offset=20').json()['progress'])==1
    p=s['identity'].authenticate_request(type('R',(),{'cookies':{'vl_session':c.cookies.get('vl_session')},'method':'GET'})()).principal
    other=PostgresDatabase(f"host={s['cluster']['host']} dbname=postgres user=m48_app")
    try:assert AccountLearningService(other).dashboard(p)['progress'][0]['completed']
    finally:other.close()
    from app.learning_sync.service import Principal
    with s['db'].transaction(Principal(s['tenant'],str(uuid4()))) as db:
        assert not db.execute('SELECT activity_id FROM lesson_progress').fetchall()
    export=c.get('/api/v1/learning/export').json();assert len(export['data']['learning_events'])==11
    r=c.request('DELETE','/api/v1/learning/account-data',json={'version':1,'requestId':str(uuid4()),'expectedGeneration':0},headers=s['headers']());assert r.status_code==200
    assert c.get('/api/v1/learning/progress').status_code==401
    s['login']();assert c.get('/api/v1/learning/progress').json()['summary']['started']==0
    assert send(s,b,[event('lesson_started',{'checkpoint':CP})]).status_code==410

@pytest.mark.parametrize('activity,cp',[
 ('ml-attention',CP),('math-derivatives',{'model':{'family':'quadratic','amplitude':1,'scale':1,'shift':0,'offset':0},'a':1,'h':.1,'probe':1}),
 ('uniform-electric-field',{'parameters':{'charge':-2e-9,'mass':1e-6,'field':{'x':0,'y':200},'initialPosition':{'x':0,'y':0},'initialVelocity':{'x':5,'y':0}}}),
 ('reverse-linked-list',{'values':[1,2,3],'step':0})])
def test_four_checkpoint_validation_and_persistence(account,activity,cp):
    s=account;s['login']();b=create(s,activity);assert send(s,b,[event('lesson_started',{'checkpoint':cp})]).status_code==200
    assert s['c'].get('/api/v1/learning/progress/'+activity).json()['progress'][0]['checkpoint']==cp
    malformed={**cp,'secret':'not-accepted'}
    assert send(s,b,[event('lesson_started',{'checkpoint':malformed})],1,1).status_code==422
    with pytest.raises(ValueError):checkpoint(activity,{})

def test_two_users_and_forged_owner(account):
    s=account;s['login']();b=create(s);send(s,b,[event('lesson_started',{'checkpoint':CP})])
    with TestClient(s['app']) as other:
        s['state'].update(sub=str(uuid4()),email=str(uuid4())+'@example.invalid');s['invite']();s['login'](other)
        assert other.get('/api/v1/learning/dashboard').json()['summary']['started']==0
        assert other.get('/api/v1/learning/sessions/'+b['sessionId']).status_code==404
        assert send(s,b,[event('lesson_started',{'checkpoint':CP})],client=other).status_code==404
        h=s['headers'](other);body={**b,'tenantId':s['tenant']};assert other.post('/api/v1/learning/sessions',json=body,headers=h).status_code==422


def test_missing_configuration_and_invalid_shapes(account):
    from app.learning_sync.account_config import configured_runtime
    assert configured_runtime({}) is None
    with pytest.raises(ValueError):configured_runtime({'M52_ENABLED':'true'})
    s=account;s['login']();b=create(s)
    h=s['headers']();bad={**b,'contentRevision':'999'};assert s['c'].post('/api/v1/learning/sessions',json=bad,headers=h).status_code==422
    assert send(s,b,[event('lesson_started',{'checkpoint':{**CP,'q':[99999,0,0,1]}})]).status_code==422
    r=s['c'].post('/api/v1/learning/events',content='{"padding":"'+'x'*17000+'"}',headers={**h,'Content-Type':'application/json'});assert r.status_code==413


def test_expired_application_session_and_login_transaction(account):
    s=account;s['login']();c=s['c'];raw=c.cookies.get('vl_session')
    s['admin'].execute("UPDATE learning.app_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE token_hash=%s",(__import__('hashlib').sha256(raw.encode()).hexdigest(),))
    assert c.get('/api/auth/me').status_code==401
    st=s['begin']();s['admin'].execute("UPDATE learning.login_transactions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day'")
    assert c.get('/api/auth/google/callback',params={'state':st,'code':'synthetic'},follow_redirects=False).headers['location'].endswith('denied')


def test_browser_binding_and_single_use_callback(account):
    s=account;st=s['begin']()
    with TestClient(s['app']) as attacker:
        assert attacker.get('/api/auth/google/callback',params={'state':st,'code':'synthetic'},follow_redirects=False).headers['location'].endswith('denied')
    c=s['c'];assert c.get('/api/auth/google/callback',params={'state':st,'code':'synthetic'},follow_redirects=False).headers['location']=='http://testserver/'
    assert c.get('/api/auth/google/callback',params={'state':st,'code':'synthetic'},follow_redirects=False).headers['location'].endswith('denied')


def test_concurrent_devices_require_explicit_rebase(account):
    s=account;s['login']();a=create(s);b=create(s)
    first=event('lesson_started',{'checkpoint':CP});second=event('lesson_started',{'checkpoint':CP})
    import concurrent.futures
    from app.learning_sync.account_contracts import BatchV2
    p=s['identity'].authenticate_request(type('R',(),{'cookies':{'vl_session':s['c'].cookies.get('vl_session')},'method':'GET'})()).principal
    def task(args):
        body,e=args
        try:return s['service'].ingest(p,BatchV2.model_validate(dict(version=2,sessionId=body['sessionId'],generation=0,expectedRevision=0,progressRevision=0,events=[e])))
        except Exception as exc:return getattr(exc,'code','unexpected')
    with concurrent.futures.ThreadPoolExecutor(2) as pool:results=list(pool.map(task,[(a,first),(b,second)]))
    assert sum(isinstance(x,dict) for x in results)==1 and 'revision_conflict' in results
    assert s['c'].get('/api/v1/learning/dashboard').json()['summary']['started']==1


def test_database_failure_and_missing_migration_fail_closed(account):
    s=account;s['login']();old=s['admin'].execute('SELECT version_num FROM public.alembic_version').fetchone()[0]
    try:
        s['admin'].execute("UPDATE public.alembic_version SET version_num='002'")
        assert s['c'].get('/api/v1/learning/readiness').status_code==503
    finally:s['admin'].execute('UPDATE public.alembic_version SET version_num=%s',(old,))
    s['db'].close();assert s['c'].get('/api/v1/learning/dashboard').status_code==503

@pytest.mark.parametrize('activity,cp',[
 ('ml-attention',{**CP,'row':True}),('ml-attention',{**CP,'q':[float('nan'),0,0,1]}),
 ('uniform-electric-field',{'parameters':{'charge':2e-9,'mass':0,'field':{'x':0,'y':200},'initialPosition':{'x':0,'y':0},'initialVelocity':{'x':5,'y':0}}}),
 ('reverse-linked-list',{'values':[1]*100,'step':0}),('reverse-linked-list',{'values':[1,2],'step':999})])
def test_invalid_scientific_checkpoints(activity,cp):
    with pytest.raises((ValueError,TypeError)):checkpoint(activity,cp)


def test_owner_qualified_invitation_foreign_key(account):
    s=account;s['login']()
    # Independent privileged probe only inside the disposable database; owner mismatch rejected by SQL itself.
    import psycopg
    with psycopg.connect(host=s['cluster']['host'],user='m48_owner',dbname='postgres') as db:
        with pytest.raises(psycopg.errors.ForeignKeyViolation):
            with db.transaction():db.execute("INSERT INTO learning.app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,expires_at) VALUES(%s,%s,%s,%s,0,now()+interval '1 hour')",('0'*64,s['tenant'],str(uuid4()),s['invite_id']))


def test_google_keys_rotation_and_untrusted_metadata(account):
    s=account;provider=s['identity'].provider;provider.refresh()
    rotated=rsa.generate_private_key(public_exponent=65537,key_size=2048)
    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(rotated.public_key()));jwk.update(kid='rotated',alg='RS256',use='sig')
    nonce='synthetic-nonce';now=int(time.time())
    claims=dict(iss=ISSUER,aud='m52-test',sub='synthetic',email='synthetic@example.invalid',email_verified=True,nonce=nonce,iat=now,exp=now+3600)
    original=provider.http
    def http(req):
        if str(req.url)==TOKEN:return httpx.Response(200,json={'id_token':jwt.encode(claims,rotated,algorithm='RS256',headers={'kid':'rotated'})})
        if str(req.url)==JWKS:return httpx.Response(200,json={'keys':[jwk]})
        return httpx.Response(200,json=dict(issuer=ISSUER,authorization_endpoint=AUTHORIZATION,token_endpoint=TOKEN,jwks_uri=JWKS))
    provider.http=httpx.Client(transport=httpx.MockTransport(http));provider.last_refresh-=3
    try:
        from app.learning_sync.oidc import sha
        assert provider.exchange('synthetic','synthetic-verifier',sha(nonce))['sub']=='synthetic'
        provider.http.close();provider.http=httpx.Client(transport=httpx.MockTransport(lambda r:httpx.Response(200,json={'issuer':'https://evil.invalid'})))
        provider.valid_until=0
        from app.learning_sync.service import SyncError
        with pytest.raises(SyncError):provider.refresh()
    finally:provider.http.close();provider.http=original


def test_https_cookie_flags(account):
    from starlette.responses import Response
    i=account['identity'];i.secure=True;i.cookie='__Host-vl_session'
    response=Response();i.cookie_set(response,i.cookie,'synthetic-cookie',60)
    cookie=response.headers['set-cookie'];assert all(x in cookie for x in ('HttpOnly','Secure','SameSite=lax','Path=/','Max-Age=60'));assert 'Domain=' not in cookie
    deleted=Response();i.cookie_delete(deleted,i.cookie);assert all(x in deleted.headers['set-cookie'] for x in ('Secure','HttpOnly','Path=/','Max-Age=0'))


def test_actual_main_composition_uses_dedicated_postgres(account,monkeypatch):
    from sqlalchemy import create_engine,URL
    from app.learning_sync.migrations import migrate
    import app.main as main
    import app.learning_sync.account_config as config
    s=account;s['admin'].execute('CREATE DATABASE vibelearning_beta')
    engine=create_engine(URL.create('postgresql+psycopg',username='m48_owner',database='vibelearning_beta',query={'host':s['cluster']['host']}))
    try:
        with engine.begin() as db:migrate(db)
        with engine.begin() as db:db.exec_driver_sql('GRANT USAGE ON SCHEMA learning TO m48_app; GRANT SELECT ON public.alembic_version TO m48_app; GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA learning TO m48_app')
    finally:engine.dispose()
    values=dict(M52_ENABLED='true',M52_DATABASE_DSN=f"host={s['cluster']['host']} dbname=vibelearning_beta user=m48_app",M52_GOOGLE_CLIENT_ID='synthetic',M52_GOOGLE_CLIENT_SECRET='synthetic',M52_GOOGLE_REDIRECT_URI='http://127.0.0.1:8000/api/auth/google/callback',M52_FRONTEND_ORIGIN='http://127.0.0.1:5173',M52_BACKEND_ORIGIN='http://127.0.0.1:8000',M52_BETA_TENANT_ID=s['tenant'],M52_SESSION_ENCRYPTION_KEY=Fernet.generate_key().decode())
    for k,v in values.items():monkeypatch.setenv(k,v)
    monkeypatch.setattr(config,'GoogleOIDC',lambda *args:s['identity'].provider)
    monkeypatch.setattr(main.app.state,'learning_runtime',None,raising=False)
    with TestClient(main.app) as client:
        assert isinstance(main.app.state.learning_runtime.learning,AccountLearningService)
        assert client.get('/api/v1/learning/readiness').json()['ready'] is True
        assert client.get('/api/auth/me').status_code==401
        # Exercise the actual hidden-input local CLI and revoke an admitted main-app session.
        from app.learning_sync import invite_admin
        import getpass
        monkeypatch.setenv('M52_ADMIN_DSN',f"host={s['cluster']['host']} dbname=vibelearning_beta user=m48_owner")
        monkeypatch.setattr(getpass,'getpass',lambda prompt:s['state']['email'])
        monkeypatch.setattr('sys.argv',['invite-admin','create','--tenant',s['tenant']]);invite_admin.main()
        response=client.get('/api/auth/google/start',follow_redirects=False)
        query=parse_qs(urlparse(response.headers['location']).query);s['state'].update(nonce=query['nonce'][0],challenge=query['code_challenge'][0])
        assert client.get('/api/auth/google/callback',params={'state':query['state'][0],'code':'synthetic'},follow_redirects=False).status_code==303
        assert client.get('/api/auth/me').status_code==200
        monkeypatch.setattr('sys.argv',['invite-admin','revoke','--tenant',s['tenant']]);invite_admin.main()
        assert client.get('/api/auth/me').status_code==401
    assert main.app.state.learning_runtime.learning.database.pool.closed


def test_incorrect_attempt_is_not_completion_or_mastery(account):
    s=account;s['login']();b=create(s)
    assert send(s,b,[event('lesson_started',{'checkpoint':CP}),event('stage_completed',{'stage':1}),event('stage_completed',{'stage':2})]).status_code==200
    r=send(s,b,[event('prediction_submitted',{'answer':-999.0,'checkpoint':CP})],3,3)
    assert r.status_code==200 and r.json()['progress']['prediction_attempts']==1 and not r.json()['progress']['prediction_correct']
    assert r.json()['trustedExam'] is False and r.json()['masteryAuthority'] is False
    assert send(s,b,[event('stage_completed',{'stage':3})],4,4).status_code==422
    assert send(s,b,[event('lesson_completed')],4,4).status_code==422
    assert send(s,b,[event('practice_submitted',{'answer':0.0,'checkpoint':CP})],4,4).status_code==422
