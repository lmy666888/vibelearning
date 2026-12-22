"""Real temporary PostgreSQL + synthetic RSA identities. No dotenv or existing database.
Skipped explicitly if CLI absent; never replaced by SQLite for these tests.
"""
import concurrent.futures
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
from uuid import uuid4
import pytest
import jwt
import psycopg
from cryptography.hazmat.primitives.asymmetric import rsa
from sqlalchemy import create_engine,URL
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.learning_sync.migrations import migrate
from app.learning_sync.postgres import PostgresDatabase,PostgresLearningService
from app.learning_sync.identity import TokenVerifier,IdentityService,subject_hash
from app.learning_sync.runtime import LearningRuntime
from app.learning_sync.service import Principal,SyncError
from app.learning_sync.contracts import SessionCreate,Batch,Deletion
from app.learning_sync.api import router,LearningBodyBoundary
from app.governance.postgres_budget import PostgresBudgetLedger
from app.governance.external_budget import ExternalPolicy,Price
from app.governance.assistant_contract import GatewayError

@pytest.fixture(scope='module')
def cluster():
    if any(not shutil.which(x) for x in ('initdb','pg_ctl')):pytest.skip('real PostgreSQL CLI unavailable; no substitute')
    with tempfile.TemporaryDirectory(prefix='m48-pg-') as directory:
        base=Path(directory);data=base/'data';sock=base/'s';sock.mkdir(mode=0o700)
        env={'PATH':os.environ['PATH'],'LC_ALL':'C'}
        def run(args):return subprocess.run(args,env=env,check=True,capture_output=True,text=True,timeout=45)
        run(['initdb','-D',str(data),'-U','m48_owner','-A','trust','--no-locale','-E','UTF8'])
        run(['pg_ctl','-D',str(data),'-l',str(base/'postgres.log'),'-o',f"-k {sock} -c listen_addresses='' -c unix_socket_permissions=0700 -c max_connections=40 -c shared_buffers=32MB",'start'])
        engine=create_engine(URL.create('postgresql+psycopg',username='m48_owner',database='postgres',query={'host':str(sock)}))
        try:
            # Upgrade an actual pre-Alembic v1 database, not just a fresh migration history.
            with psycopg.connect(host=str(sock),user='m48_owner',dbname='postgres',autocommit=True) as original:
                original.execute((Path(__file__).resolve().parents[1]/'migrations/001_learning.up.sql').read_text())
            with engine.begin() as connection:migrate(connection)
            with engine.begin() as connection:migrate(connection)
            with psycopg.connect(host=str(sock),user='m48_owner',dbname='postgres',autocommit=True) as admin:
                admin.execute('''CREATE ROLE m48_app LOGIN NOSUPERUSER NOBYPASSRLS;
                  CREATE ROLE m48_budget LOGIN NOSUPERUSER NOBYPASSRLS;
                  GRANT USAGE ON SCHEMA learning TO m48_app,m48_budget;
                  GRANT SELECT ON public.alembic_version TO m48_app;
                  GRANT SELECT ON learning.identity_bindings TO m48_app;
                  GRANT SELECT,INSERT,UPDATE,DELETE ON learning.users,learning.learning_sessions,learning.learning_events,
                    learning.learning_progress,learning.assessment_attempts,learning.user_preferences,learning.feedback,
                    learning.deletion_receipts,learning.revoked_tokens,learning.rate_counters TO m48_app;
                  GRANT USAGE ON SCHEMA ai_operations TO m48_budget;
                  GRANT SELECT,UPDATE ON ai_operations.control TO m48_budget;
                  GRANT SELECT,INSERT,UPDATE ON ai_operations.counters,ai_operations.reservations TO m48_budget;''')
                yield {'host':str(sock),'admin':admin,'engine':engine}
        finally:
            engine.dispose();run(['pg_ctl','-D',str(data),'-m','fast','stop'])

@pytest.fixture
def system(cluster):
    tenant,a,b=map(str,(uuid4(),uuid4(),uuid4()));issuer='https://synthetic.example.invalid';audience='vibelearning-test'
    key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
    jwk=json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()));jwk.update(kid='synthetic-1',alg='RS256',use='sig')
    verifier=TokenVerifier(issuer,audience,{'keys':[jwk]})
    cluster['admin'].execute('GRANT SELECT ON learning.identity_bindings TO m48_app;GRANT SELECT,INSERT,UPDATE,DELETE ON learning.revoked_tokens,learning.rate_counters TO m48_app')
    for user in (a,b):
        cluster['admin'].execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(tenant,user))
        cluster['admin'].execute('INSERT INTO learning.identity_bindings VALUES(%s,%s,%s)',(subject_hash(issuer,user),tenant,user))
    db=PostgresDatabase(f"host={cluster['host']} dbname=postgres user=m48_app");service=PostgresLearningService(db);identity=IdentityService(db,verifier)
    runtime=LearningRuntime(identity,service);app=FastAPI();app.include_router(router,prefix='/api');app.add_middleware(LearningBodyBoundary);app.state.learning_runtime=runtime
    def token(user=a,**changes):
        now=int(time.time());claims=dict(iss=issuer,aud=audience,sub=user,iat=now,nbf=now,exp=now+120,jti=str(uuid4()));claims.update(changes)
        return jwt.encode(claims,key,algorithm='RS256',headers={'kid':'synthetic-1'})
    with TestClient(app) as client:
        yield dict(client=client,db=db,service=service,identity=identity,token=token,a=Principal(tenant,a),b=Principal(tenant,b),cluster=cluster,verifier=verifier)
    runtime.close()

def create_body():return dict(version=1,sessionId=str(uuid4()),generation=0,topicId='math-derivatives',conceptId='secant-derivative',activityId='mathDerivatives')
def event(kind='activity_opened'):return dict(id=str(uuid4()),idempotencyKey=str(uuid4()),eventVersion=1,eventType=kind,occurredAt=int(time.time()*1000),payload={})
def batch(id,events,revision=0):return Batch.model_validate(dict(version=1,sessionId=id,generation=0,expectedRevision=revision,events=events))
def header(s,user=None,**changes):return {'Authorization':'Bearer '+s['token'](user or s['a'].user_id,**changes)}

def test_actual_pg_idempotency_restore_and_authority(system):
    s=system;body=create_body();c=s['client'];h=header(s)
    assert c.get('/api/v1/learning/readiness').json()['ready'] is True
    assert c.get('/api/v1/learning/profile',headers=h).headers['cache-control']=='no-store'
    assert c.post('/api/v1/learning/sessions',headers=h,json=body).status_code==200
    b=batch(body['sessionId'],[event(),event('practice_attempted'),event('completion_reported')]).model_dump()
    first=c.post('/api/v1/learning/events',headers=h,json=b);assert first.status_code==200
    assert c.post('/api/v1/learning/events',headers=h,json=b).json()==first.json()
    assert first.json()['masteryAuthority'] is False
    # A different service/pool simulates device/worker restart, not an in-memory read.
    other=PostgresDatabase(f"host={s['cluster']['host']} dbname=postgres user=m48_app")
    try:
        read=PostgresLearningService(other).read(s['a'],body['sessionId']);assert len(read['events'])==3
        assert read['session']['revision']==3 and read['session']['state']=='user-reported-completion'
    finally:other.close()

@pytest.mark.parametrize('changes',[{'aud':'wrong'},{'iss':'https://wrong.invalid'},{'exp':1},{'nbf':int(time.time())+3600},{'exp':int(time.time())+3600},{'jti':''}])
def test_invalid_claims_are_denied(system,changes):
    assert system['client'].get('/api/v1/learning/profile',headers=header(system,**changes)).status_code==401

@pytest.mark.parametrize('value',['','Bearer bad','Bearer x y','Basic bogus'])
def test_invalid_tokens(system,value):assert system['client'].get('/api/v1/learning/profile',headers={'Authorization':value}).status_code==401

def test_signout_and_uninvited_identity(system):
    c=system['client'];h=header(system)
    assert c.get('/api/v1/learning/profile',headers=h).status_code==200
    assert c.post('/api/v1/learning/signout',headers=h,json={}).status_code==200
    assert c.get('/api/v1/learning/profile',headers=h).status_code==401
    assert c.get('/api/v1/learning/profile',headers=header(system,str(uuid4()))).status_code==403

def test_idor_forgery_rls_and_tenant_isolation(system):
    s=system;body=create_body();c=s['client'];h=header(s)
    c.post('/api/v1/learning/sessions',headers=h,json=body).raise_for_status()
    bh=header(s,s['b'].user_id)
    assert c.get('/api/v1/learning/sessions/'+body['sessionId'],headers=bh).status_code==404
    assert c.post('/api/v1/learning/events',headers=bh,json=batch(body['sessionId'],[event()]).model_dump()).status_code==404
    # Extra client owner fields never select another identity.
    assert c.post('/api/v1/learning/sessions',headers=bh,json={**body,'userId':s['a'].user_id}).status_code==422
    with s['db'].transaction(s['b']) as db:
        assert db.execute('SELECT count(*) n FROM learning_sessions').fetchone()['n']==0
        assert db.execute('DELETE FROM learning_sessions WHERE id=%s',(body['sessionId'],)).rowcount==0
    with s['db'].transaction(Principal(str(uuid4()),s['a'].user_id)) as db:assert db.execute('SELECT count(*) n FROM users').fetchone()['n']==0
    with s['db'].transaction() as db:assert db.execute('SELECT count(*) n FROM users').fetchone()['n']==0

def test_pg_batch_rollback_and_conflicts(system):
    s=system;b=create_body();s['service'].create(s['a'],SessionCreate.model_validate(b))
    with pytest.raises(SyncError) as err:s['service'].ingest(s['a'],batch(b['sessionId'],[event(),event('completion_reported')]))
    assert err.value.code=='invalid_transition'
    assert s['service'].read(s['a'],b['sessionId'])['events']==[]
    e=event();s['service'].ingest(s['a'],batch(b['sessionId'],[e]))
    with pytest.raises(SyncError) as err:s['service'].ingest(s['a'],batch(b['sessionId'],[event('practice_attempted')]))
    assert err.value.code=='revision_conflict'
    e['occurredAt']-=1
    with pytest.raises(SyncError) as err:s['service'].ingest(s['a'],batch(b['sessionId'],[e]))
    assert err.value.code=='idempotency_conflict'

def test_concurrent_devices_do_not_overwrite(system):
    s=system;b=create_body();service=s['service'];p=s['a'];service.create(p,SessionCreate.model_validate(b))
    body=batch(b['sessionId'],[event()])
    with concurrent.futures.ThreadPoolExecutor(4) as pool:results=list(pool.map(lambda _:service.ingest(p,body),range(4)))
    assert all(r['revision']==1 for r in results)
    assert len(service.read(p,b['sessionId'])['events'])==1

def test_export_preferences_feedback_delete_and_tombstone(system):
    s=system;c=s['client'];h=header(s);b=create_body()
    c.post('/api/v1/learning/sessions',headers=h,json=b).raise_for_status()
    assert c.post('/api/v1/learning/preferences',headers=h,json=dict(version=1,generation=0,language='zh-CN')).status_code==200
    feedback=dict(version=1,generation=0,id=str(uuid4()),understanding='mixed',confusing='graph',reuse='maybe')
    assert c.post('/api/v1/learning/feedback',headers=h,json=feedback).status_code==200
    assert len(c.get('/api/v1/learning/export',headers=h).json()['data']['feedback'])==1
    delete=dict(version=1,requestId=str(uuid4()),expectedGeneration=0)
    assert c.post('/api/v1/learning/delete',headers=h,json=delete).json()['generation']==1
    assert c.post('/api/v1/learning/delete',headers=h,json=delete).json()['deleted'] is True
    assert c.post('/api/v1/learning/sessions',headers=h,json=b).status_code==410
    assert c.get('/api/v1/learning/export',headers=h).json()['data']['learning_sessions']==[]
    assert c.post('/api/v1/learning/account/delete',headers=h,json={**delete,'expectedGeneration':1}).status_code==200
    assert c.get('/api/v1/learning/profile',headers=h).status_code==401

def test_pg_shared_rate_limit(system):
    s=system;service=s['service'];p=s['a'];b=create_body();service.create(p,SessionCreate.model_validate(b))
    for _ in range(59):service.read(p,b['sessionId'])
    with pytest.raises(SyncError) as err:service.read(p,b['sessionId'])
    assert err.value.code=='rate_limited'

def test_privileged_role_refused(cluster):
    db=PostgresDatabase(f"host={cluster['host']} user=m48_owner dbname=postgres")
    try:
        with pytest.raises(SyncError) as err:
            with db.transaction():pass
        assert err.value.code=='privileged_database_role_forbidden'
    finally:db.close()

def test_migration_rollback_upgrade_failure_recovery(cluster):
    # M52 head deliberately blocks destructive downgrade. Exercise historical rollback
    # only in a separate synthetic database whose head is explicitly002.
    with pytest.raises(RuntimeError):
        with cluster['engine'].begin() as connection:migrate(connection,'002',down=True)
    cluster['admin'].execute('CREATE DATABASE m48_rollback')
    engine=create_engine(URL.create('postgresql+psycopg',username='m48_owner',database='m48_rollback',query={'host':cluster['host']}))
    with engine.begin() as connection:migrate(connection,'002')
    with engine.begin() as connection:migrate(connection,'001',down=True)
    with engine.begin() as connection:connection.exec_driver_sql('CREATE SCHEMA ai_operations')
    with pytest.raises(Exception):
        with engine.begin() as connection:migrate(connection)
    with engine.begin() as connection:
        assert connection.exec_driver_sql('SELECT version_num FROM alembic_version').scalar()=='001'
        assert connection.exec_driver_sql("SELECT to_regclass('learning.identity_bindings')").scalar() is None
        connection.exec_driver_sql('DROP SCHEMA ai_operations')
    with engine.begin() as connection:
        assert connection.exec_driver_sql('SELECT count(*) FROM learning.learning_sessions').scalar()>=0
        migrate(connection)
    # A failed DDL transaction must not leave a half-created table.
    with pytest.raises(Exception):
        with engine.begin() as connection:
            connection.exec_driver_sql('CREATE TABLE public.m48_failure_probe(id integer)')
            connection.exec_driver_sql('SELECT 1/0')
    with engine.begin() as connection:
        assert connection.exec_driver_sql("SELECT to_regclass('public.m48_failure_probe')").scalar() is None
        migrate(connection)

def policy(**kw):return ExternalPolicy(**dict(dict(enabled=True,daily_micro_usd=100,monthly_micro_usd=200,requests=100,user_minute=20,user_daily=40,user_concurrency=2,global_concurrency=3),**kw))
price=Price('synthetic',1000000,1000000,True)

@pytest.fixture
def ledgers(cluster):
    # Clean only synthetic operational records owned by this test cluster.
    cluster['admin'].execute('TRUNCATE ai_operations.counters,ai_operations.reservations;UPDATE ai_operations.control SET killed=false')
    cluster['admin'].execute('GRANT USAGE ON SCHEMA ai_operations TO m48_budget;GRANT SELECT,UPDATE ON ai_operations.control TO m48_budget;GRANT SELECT,INSERT,UPDATE ON ai_operations.counters,ai_operations.reservations TO m48_budget')
    ds=[PostgresDatabase(f"host={cluster['host']} user=m48_budget dbname=postgres",size=2) for _ in range(2)]
    yield [PostgresBudgetLedger(d) for d in ds]
    for d in ds:d.close()

def test_budget_atomic_multi_pool_persistence(ledgers):
    def reserve(i):
        try:ledgers[i%2].reserve(policy(daily_micro_usd=25),f'user{i}',str(uuid4()),'synthetic',price,10,0);return True
        except GatewayError:return False
    with concurrent.futures.ThreadPoolExecutor(8) as pool:results=list(pool.map(reserve,range(8)))
    assert sum(results)==2

def test_budget_unknown_usage_replay_overrun_kill_and_lease(ledgers,cluster):
    a,b=ledgers;key=str(uuid4());a.reserve(policy(),'u',key,'synthetic',price,10,0)
    with pytest.raises(GatewayError) as err:b.reserve(policy(),'u',key,'synthetic',price,10,0)
    assert err.value.code=='DUPLICATE_REQUEST'
    b.reconcile('u',key,None);a.reconcile('u',key,0)
    assert cluster['admin'].execute("SELECT used FROM ai_operations.counters WHERE bucket LIKE 'cost:____-__-__'").fetchone()[0]==10
    key=str(uuid4());a.reserve(policy(),'u',key,'synthetic',price,10,0);b.reconcile('u',key,11)
    with pytest.raises(GatewayError) as err:a.reserve(policy(),'u',str(uuid4()),'synthetic',price,1,0)
    assert err.value.code=='EXTERNAL_AI_DISABLED'

def test_budget_store_failure_and_default_disabled(ledgers):
    with pytest.raises(GatewayError) as err:ledgers[0].reserve(ExternalPolicy(),'u',str(uuid4()),'synthetic',price,1,0)
    assert err.value.code=='EXTERNAL_AI_DISABLED'
    ledgers[0].database.close()
    with pytest.raises(GatewayError) as err:ledgers[0].reserve(policy(),'u',str(uuid4()),'synthetic',price,1,0)
    assert err.value.code=='BUDGET_STORE_UNAVAILABLE'

def test_budget_lease_expiry_keeps_money_and_limits(ledgers,cluster):
    a,b=ledgers;key=str(uuid4());a.reserve(policy(global_concurrency=1),'u',key,'synthetic',price,10,0)
    with pytest.raises(GatewayError) as err:b.reserve(policy(global_concurrency=1),'v',str(uuid4()),'synthetic',price,10,0)
    assert err.value.code=='CONCURRENCY_LIMIT'
    cluster['admin'].execute("UPDATE ai_operations.reservations SET lease_until=now()-interval '1 second'")
    b.reserve(policy(daily_micro_usd=20,global_concurrency=1),'v',str(uuid4()),'synthetic',price,10,0)
    cluster['admin'].execute('UPDATE ai_operations.reservations SET active=false')
    with pytest.raises(GatewayError) as err:a.reserve(policy(daily_micro_usd=20),'w',str(uuid4()),'synthetic',price,1,0)
    assert err.value.code=='BUDGET_EXHAUSTED'

def test_algorithm_confusion_unknown_key_and_client_admin_claim(system):
    s=system;c=s['client']
    token=jwt.encode({'sub':s['a'].user_id},'synthetic-not-a-real-secret-00000000',algorithm='HS256',headers={'kid':'synthetic-1'})
    assert c.get('/api/v1/learning/profile',headers={'Authorization':'Bearer '+token}).status_code==401
    # Extra role claims do not influence the server-owned binding.
    r=c.get('/api/v1/learning/profile',headers=header(s,role='admin',userId=s['b'].user_id))
    assert r.status_code==200 and r.json()['userId']==s['a'].user_id

def test_fresh_database_initialization(cluster):
    cluster['admin'].execute('CREATE DATABASE m48_fresh')
    engine=create_engine(URL.create('postgresql+psycopg',username='m48_owner',database='m48_fresh',query={'host':cluster['host']}))
    try:
        with engine.begin() as connection:migrate(connection)
        with engine.begin() as connection:
            assert connection.exec_driver_sql('SELECT version_num FROM alembic_version').scalar()=='005'
            assert connection.exec_driver_sql('SELECT count(*) FROM learning.users').scalar()==0
    finally:engine.dispose()

@pytest.mark.parametrize('clients',[10,50,100])
def test_synthetic_real_http_pg_load(system,clients):
    """Actual HTTP, signed tokens and PostgreSQL; all data synthetic, no app.main/env."""
    import httpx
    import resource
    import socket
    import threading
    import uvicorn
    s=system;principals=[];tokens=[]
    for _ in range(clients):
        user=str(uuid4());p=Principal(s['a'].tenant_id,user);principals.append(p)
        s['cluster']['admin'].execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)',(p.tenant_id,user))
        s['cluster']['admin'].execute('INSERT INTO learning.identity_bindings VALUES(%s,%s,%s)',(subject_hash(s['verifier'].issuer,user),p.tenant_id,user));tokens.append(s['token'](user))
    app=FastAPI();app.include_router(router,prefix='/api');app.add_middleware(LearningBodyBoundary);app.state.learning_runtime=LearningRuntime(s['identity'],s['service'])
    sock=socket.socket();sock.bind(('127.0.0.1',0));sock.listen(128)
    server=uvicorn.Server(uvicorn.Config(app,access_log=False,log_level='error',timeout_graceful_shutdown=2));thread=threading.Thread(target=server.run,kwargs={'sockets':[sock]},daemon=True);thread.start()
    deadline=time.monotonic()+5
    while not server.started:
        if time.monotonic()>deadline:raise RuntimeError('synthetic_server_start_timeout')
        time.sleep(.01)
    timings=[];statuses=[];lock=threading.Lock();started=time.perf_counter();rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    def client(i):
        body=create_body();h={'Authorization':'Bearer '+tokens[i]}
        with httpx.Client(base_url=f'http://127.0.0.1:{sock.getsockname()[1]}',timeout=5,trust_env=False) as c:
            def request(method,path,value=None):
                for attempt in range(4):
                    t=time.perf_counter();r=c.request(method,path,headers=h,json=value)
                    with lock:timings.append((time.perf_counter()-t)*1000);statuses.append(r.status_code)
                    if r.status_code not in (429,503):return r
                    time.sleep(.03*(attempt+1))
                return r
            if request('POST','/api/v1/learning/sessions',body).status_code!=200:return False
            b=batch(body['sessionId'],[event()]).model_dump()
            for _ in range(2):
                if request('POST','/api/v1/learning/events',b).status_code!=200:return False
            r=request('GET','/api/v1/learning/sessions/'+body['sessionId'])
            if r.status_code!=200:return False
            assert r.json()['session']['user_id']==principals[i].user_id and len(r.json()['events'])==1
            return True
    try:
        with concurrent.futures.ThreadPoolExecutor(clients) as pool:completed=list(pool.map(client,range(clients)))
        elapsed=time.perf_counter()-started;ordered=sorted(timings)
        duplicates=s['cluster']['admin'].execute('SELECT count(*) FROM (SELECT idempotency_key,count(*) FROM learning.learning_events WHERE tenant_id=%s GROUP BY idempotency_key HAVING count(*)>1) x',(s['a'].tenant_id,)).fetchone()[0]
        result=dict(users=clients,requests=len(statuses),completedClients=sum(completed),durationSeconds=elapsed,rps=len(statuses)/elapsed,
          p50Ms=ordered[int(len(ordered)*.5)],p95Ms=ordered[int(len(ordered)*.95)],p99Ms=ordered[int(len(ordered)*.99)] if len(ordered)>=100 else None,
          statusCounts={str(k):statuses.count(k) for k in set(statuses)},errorRate=sum(x>=400 for x in statuses)/len(statuses),duplicateKeys=duplicates,
          poolStats=s['db'].pool.get_stats(),rssHighWaterBefore=rss,rssHighWaterAfter=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
          scope='loopback HTTP + synthetic RS256 identities + real private PostgreSQL17; four operations/user plus bounded retries; not public capacity',rssUnit='bytes on macOS; KiB on Linux')
        Path(f'/tmp/m48-pg-load-{clients}.json').write_text(json.dumps(result,indent=2))
        assert all(completed) and duplicates==0
    finally:
        server.should_exit=True;thread.join(5);sock.close();assert not thread.is_alive()
