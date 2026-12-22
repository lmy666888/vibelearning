"""Synthetic transactional reference tests; not production auth or PG driver proof."""
import concurrent.futures
import time
from uuid import uuid4
import pytest
from fastapi.testclient import TestClient
from support.learning import make_test_app,TENANT,A
from app.learning_sync.api import require_principal,require_service
from app.learning_sync.service import Principal,SyncError
from app.learning_sync.contracts import Batch
@pytest.fixture
def system(tmp_path):
 app,db,service=make_test_app(tmp_path/'reports.sqlite')
 with TestClient(app) as client:yield client,db,service
def headers(who='a'):return {'Authorization':'Bearer synthetic-'+who}
def create(client,who='a',id=None,generation=0):
 body={'version':1,'sessionId':id or str(uuid4()),'generation':generation,'topicId':'math-derivatives','conceptId':'secant-derivative','activityId':'mathDerivatives'}
 r=client.post('/api/v1/learning/sessions',json=body,headers=headers(who));assert r.status_code==200,r.text
 return body
def event(kind='activity_opened'):
 return {'id':str(uuid4()),'idempotencyKey':str(uuid4()),'eventVersion':1,'eventType':kind,'occurredAt':int(time.time()*1000),'payload':{}}
def batch(s,events,revision=0,generation=0):return {'version':1,'sessionId':s['sessionId'],'generation':generation,'expectedRevision':revision,'events':events}
def send(c,b,who='a'):return c.post('/api/v1/learning/events',json=b,headers=headers(who))
def test_idempotent_retry_and_conflicting_content(system):
 c,_,_=system;s=create(c);b=batch(s,[event()]);r=send(c,b);assert r.status_code==200
 assert send(c,b).json()==r.json();b['events'][0]['occurredAt']-=1;assert send(c,b).status_code==409
 assert len(c.get('/api/v1/learning/export',headers=headers()).json()['data']['learning_events'])==1

def test_atomic_rollback_and_stale_revision(system):
 c,_,_=system;s=create(c);assert send(c,batch(s,[event(),event('completion_reported')])).status_code==422
 assert c.get('/api/v1/learning/sessions/'+s['sessionId'],headers=headers()).json()['events']==[]
 assert send(c,batch(s,[event()])).status_code==200
 assert send(c,batch(s,[event('practice_attempted')])).status_code==409

def test_report_is_never_mastery_and_reopen_does_not_downgrade(system):
 c,_,_=system;s=create(c);r=send(c,batch(s,[event(),event('practice_attempted'),event('completion_reported')]))
 assert r.status_code==200;assert r.json()['state']=='user-reported-completion';assert not r.json()['masteryAuthority'];assert not r.json()['trustedExam']
 other=create(c);assert send(c,batch(other,[event()])).status_code==200
 data=c.get('/api/v1/learning/export',headers=headers()).json()['data'];assert data['learning_progress'][0]['derived_state']=='user-reported-completion';assert data['assessment_attempts']==[]

@pytest.mark.parametrize('who',['b','other-tenant'])
def test_cross_owner_read_write_delete_export(system,who):
 c,_,_=system;s=create(c);assert send(c,batch(s,[event()])).status_code==200
 assert c.get('/api/v1/learning/sessions/'+s['sessionId'],headers=headers(who)).status_code==404
 assert send(c,batch(s,[event()]),who).status_code==404
 assert c.get('/api/v1/learning/export',headers=headers(who)).json()['data']['learning_sessions']==[]
 d={'version':1,'requestId':str(uuid4()),'expectedGeneration':0};assert c.post('/api/v1/learning/delete',json=d,headers=headers(who)).status_code==200
 assert len(c.get('/api/v1/learning/sessions/'+s['sessionId'],headers=headers()).json()['events'])==1

def test_delete_idempotence_and_no_offline_resurrection(system):
 c,_,_=system;s=create(c);b=batch(s,[event()]);assert send(c,b).status_code==200
 d={'version':1,'requestId':str(uuid4()),'expectedGeneration':0};r=c.post('/api/v1/learning/delete',json=d,headers=headers());assert r.status_code==200
 assert c.post('/api/v1/learning/delete',json=d,headers=headers()).json()==r.json();assert send(c,b).status_code==410
 assert c.get('/api/v1/learning/export',headers=headers()).json()['data']['learning_sessions']==[]
 assert c.post('/api/v1/learning/sessions',json=s,headers=headers()).status_code==410;create(c,generation=1)

@pytest.mark.parametrize('field',['user_id','userId','tenant_id','mastery','assessmentEvidence','rawCode','answer','prompt'])
def test_sensitive_and_authority_fields_rejected(system,field):
 c,_,_=system;s=create(c);b=batch(s,[event()]);b[field]='SYNTHETIC_PRIVATE_VALUE';r=send(c,b)
 assert r.status_code==422;assert 'SYNTHETIC_PRIVATE_VALUE' not in r.text

@pytest.mark.parametrize('token',[None,'synthetic-expired','synthetic-forged'])
def test_invalid_synthetic_identity(system,token):
 c,_,_=system;h={} if token is None else {'Authorization':'Bearer '+token};assert c.get('/api/v1/learning/export',headers=h).status_code==401

def test_versions_limits_and_bad_transitions(system):
 c,_,_=system;s=create(c)
 for patch in [{'version':2},{'version':True},{'events':[event()]*21},{'events':[event(),event('completion_reported')]}]:
  b=batch(s,[event()]);b.update(patch);assert send(c,b).status_code==422
 b=batch(s,[event()]);b['events'][0]['payload']={'correct':True};assert send(c,b).status_code==422
 assert c.post('/api/v1/learning/events',content='{"version":1,"version":2}',headers={**headers(),'Content-Type':'application/json'}).status_code==422
 assert c.post('/api/v1/learning/events',content='x'*16385,headers={**headers(),'Content-Type':'application/json'}).status_code==413
 assert c.post('/api/v1/learning/events',content='not_json',headers=headers()).status_code==415

def test_database_unique_and_concurrent_retry(system):
 c,db,service=system;s=create(c);b=Batch.model_validate(batch(s,[event()]))
 with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:r=list(pool.map(lambda _:service.ingest(Principal(TENANT,A),b),range(10)))
 assert all(x['revision']==1 for x in r)
 with db.transaction() as connection:
  assert connection.execute('SELECT count(*) FROM learning_events').fetchone()[0]==1
  row=connection.execute('SELECT * FROM learning_events').fetchone()
  with pytest.raises(Exception):connection.execute('INSERT INTO learning_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',tuple(row))

def test_preferences_feedback_export(system):
 c,_,_=system;assert c.post('/api/v1/learning/preferences',json={'version':1,'generation':0,'language':'zh-CN'},headers=headers()).status_code==200
 b={'version':1,'generation':0,'id':str(uuid4()),'understanding':'clear','confusing':'graph','reuse':'yes'};assert c.post('/api/v1/learning/feedback',json=b,headers=headers()).json()['received']
 b['reuse']='no';assert c.post('/api/v1/learning/feedback',json=b,headers=headers()).status_code==409
 assert c.get('/api/v1/learning/export',headers=headers('b')).json()['data']['feedback']==[]

def test_sql_rate_and_capacity(system):
 c,_,service=system
 for _ in range(60):assert c.get('/api/v1/learning/export',headers=headers()).status_code==200
 assert c.get('/api/v1/learning/export',headers=headers()).status_code==429
 acquired=[service.capacity.acquire(False) for _ in range(8)];assert all(acquired)
 try:
  with pytest.raises(SyncError,match='overloaded'):service.export(Principal(TENANT,A))
 finally:
  for _ in acquired:service.capacity.release()

def test_production_no_test_identity_switch(monkeypatch):
 monkeypatch.setenv('LEARNING_TEST_IDENTITY','synthetic-a');monkeypatch.setenv('LEARNING_ENABLED','true')
 from app.main import app
 assert require_principal not in app.dependency_overrides;assert require_service not in app.dependency_overrides
 with TestClient(app) as c:
  assert c.get('/api/v1/learning/export',headers={'Authorization':'Bearer synthetic-a','X-Test-User':A}).status_code==401
  ready=c.get('/api/v1/learning/readiness').json();assert not ready['ready'];assert not ready['identityReady'];assert not ready['registrationEnabled']

def test_two_device_revision_resume_and_deleted_feedback(system):
 c,_,_=system;s=create(c);assert send(c,batch(s,[event()])).status_code==200
 remote=c.get('/api/v1/learning/sessions/'+s['sessionId'],headers=headers()).json();revision=remote['session']['revision']
 assert send(c,batch(s,[event('practice_attempted'),event('completion_reported')],revision)).status_code==200
 assert send(c,batch(s,[event('practice_attempted')],revision)).status_code==409
 deletion={'version':1,'requestId':str(uuid4()),'expectedGeneration':0};assert c.post('/api/v1/learning/delete',json=deletion,headers=headers()).status_code==200
 assert c.post('/api/v1/learning/preferences',json={'version':1,'generation':0,'language':'en'},headers=headers()).status_code==410
 assert c.post('/api/v1/learning/feedback',json={'version':1,'generation':0,'id':str(uuid4()),'understanding':'clear','confusing':'none','reuse':'yes'},headers=headers()).status_code==410
