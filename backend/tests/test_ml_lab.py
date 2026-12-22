"""No cloud, database, user records, or model writes. Live checks explicitly opt in."""
import importlib.util,json,os,subprocess,sys
from pathlib import Path
from unittest.mock import patch
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.ml_lab.api import Runtime,router
from app.ml_lab.worker import CONTRACT,policy,validate,verify

ROOT=Path(__file__).resolve().parents[2]
@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv('AI_ENV','development')
    app=FastAPI();app.include_router(router)
    app.state.ml_lab_runtime=Runtime(Path('/missing'),Path('/missing'),'test-capability',frozenset(['http://127.0.0.1:5173']))
    return TestClient(app,base_url='http://127.0.0.1:8012',client=('127.0.0.1',20000))
HEADERS={'Origin':'http://127.0.0.1:5173','Authorization':'Bearer test-capability'}
def test_disabled_by_default():
    app=FastAPI();app.include_router(router)
    assert TestClient(app).get('/api/developer/ml-lab/inventory').status_code==404
@pytest.mark.parametrize('headers,code',[
    ({},403),({'Origin':'https://evil.example'},403),({'Origin':HEADERS['Origin']},401),
    ({**HEADERS,'Authorization':'Bearer wrong'},401),({**HEADERS,'X-Forwarded-For':'127.0.0.1'},403),
    ({**HEADERS,'Host':'evil.example'},403)])
def test_security_boundaries(client,headers,code):
    assert client.get('/api/developer/ml-lab/inventory',headers=headers).status_code==code

def test_production_disabled(client,monkeypatch):
    monkeypatch.setenv('AI_ENV','production')
    assert client.get('/api/developer/ml-lab/inventory',headers=HEADERS).status_code==404

def test_remote_peer_denied(client):
    c=TestClient(client.app,base_url='http://127.0.0.1:8012',client=('10.0.0.1',1))
    assert c.get('/api/developer/ml-lab/inventory',headers=HEADERS).status_code==403

@pytest.mark.parametrize('features',[[1,.5,.5,1,.5],[True,.5,.5,1,.5,1],[1,float('nan'),.5,1,.5,1],[1,.5,.5,-1,.5,1],[1,.5,.5,1,.6,1],[1,.5,.5,1,.5,6],[1.1,.5,.5,1,.5,1]])
def test_feature_rejection(features):
    with pytest.raises(ValueError):validate({'operation':'predict','features':features,'problem_id':'p'},{'p':''})

@pytest.mark.parametrize('risk,mode',[(0,'Mastery'),(.399999,'Mastery'),(.4,'Visualization'),(.649999,'Visualization'),(.65,'Foundation'),(1,'Foundation')])
def test_policy_boundaries(risk,mode):assert policy(risk)['mode']==mode

def test_oversized_body(client):
    assert client.post('/api/developer/ml-lab/predict',content=' '*4097,headers={**HEADERS,'Content-Type':'application/json'}).status_code==413

def test_unknown_fields_rejected(client):
    assert client.post('/api/developer/ml-lab/predict',json={'features':[1,.5,.5,1,.5,1],'problem_id':'p','user_id':'private'},headers=HEADERS).status_code==422

def test_dependency_rejected_before_files(tmp_path):
    # The interpreter patch version is checked first and differs between machines.
    with patch.dict('app.ml_lab.worker.CONTRACT',{'python':list(sys.version_info[:3])}),patch('app.ml_lab.worker.importlib.metadata.version',return_value='0'):
        with pytest.raises(ValueError,match='dependency_version_mismatch'):verify(tmp_path)

def test_corrupt_pickle_never_deserialized(tmp_path):
    path=tmp_path/'model.joblib';path.write_bytes(b'not a trusted pickle')
    fake={**CONTRACT,'python':list(sys.version_info[:3]),'dependencies':{},'files':{'model.joblib':'0'*64}}
    with patch('app.ml_lab.worker.CONTRACT',fake):
        with pytest.raises(ValueError,match='artifact_integrity_failed'):verify(tmp_path)

def test_symlink_refused(tmp_path):
    source=tmp_path/'source';source.write_bytes(b'anything');(tmp_path/'model.joblib').symlink_to(source)
    fake={**CONTRACT,'python':list(sys.version_info[:3]),'dependencies':{},'files':{'model.joblib':'0'*64}}
    with patch('app.ml_lab.worker.CONTRACT',fake):
        with pytest.raises(ValueError,match='artifact_path_invalid'):verify(tmp_path)

@pytest.fixture
def academic():
    value=os.getenv('VL_TEST_ACADEMIC_ROOT')
    if not value:pytest.skip('Explicit original academic root required for real inference tests')
    return Path(value)

def invoke(academic,data):
    p=subprocess.run([str(academic/'.venv/bin/python'),'-I','-B',str(ROOT/'backend/app/ml_lab/worker.py'),str(academic)],input=json.dumps(data),text=True,capture_output=True,timeout=30)
    return json.loads(p.stdout)

def test_live_inventory(academic):
    r=invoke(academic,{'operation':'inventory'});assert r['ok'];models=r['result']['models'];assert len(models)==10
    assert all(m['integrity']=='VERIFIED' and m['feature_names'] for m in models)
    assert len([m for m in models if 'coefficients' in m])==4
    assert len([m for m in models if len(m.get('trees',[]))==70])==4
    source=json.loads((academic/'evidence/ml_evaluation.json').read_text())
    for m in models:assert m['evaluation']==source['results'][m['split']][m['kind']]

def test_live_predictions_repeat_and_change(academic):
    problem=next(iter(json.loads((academic/'inputs/problem_text.json').read_text())))
    base={'operation':'predict','features':[5,.5,.5,1,.5,1],'problem_id':problem}
    first=invoke(academic,base);repeat=invoke(academic,base);other=invoke(academic,{**base,'features':[5,0,1,1,.75,5]})
    assert first['ok'] and repeat['ok'] and other['ok']
    a=[m['prediction']['failure_probability'] for m in first['result']['models']]
    b=[m['prediction']['failure_probability'] for m in repeat['result']['models']]
    c=[m['prediction']['failure_probability'] for m in other['result']['models']]
    assert a==b and a!=c and all(0<=p<=1 for p in a+c)
    for m in first['result']['models']:assert m['prediction']['policy']==policy(m['prediction']['failure_probability'])

def test_live_unknown_problem(academic):
    assert invoke(academic,{'operation':'predict','features':[5,.5,.5,1,.5,1],'problem_id':'not-a-problem'})['error']=='unknown_problem'

def test_real_http_prediction(client,academic):
    client.app.state.ml_lab_runtime.root=academic;client.app.state.ml_lab_runtime.python=academic/'.venv/bin/python'
    problem=next(iter(json.loads((academic/'inputs/problem_text.json').read_text())))
    response=client.post('/api/developer/ml-lab/predict',json={'features':[5,.5,.5,1,.5,1],'problem_id':problem},headers=HEADERS)
    assert response.status_code==200 and len(response.json()['models'])==10
    assert response.headers['cache-control']=='no-store'

def test_python_mismatch_before_metadata(tmp_path):
    fake={**CONTRACT,'python':[0,0,0]}
    with patch('app.ml_lab.worker.CONTRACT',fake),patch('app.ml_lab.worker.importlib.metadata.version',side_effect=AssertionError('must not inspect dependencies')):
        with pytest.raises(ValueError,match='python_version_mismatch'):verify(tmp_path)

def test_busy_request_is_rejected(client):
    from unittest.mock import AsyncMock
    client.app.state.ml_lab_runtime.slots=type('Busy',(),{'locked':lambda self:True})()
    with patch('app.ml_lab.api.asyncio.create_subprocess_exec',new_callable=AsyncMock) as spawn:
        assert client.get('/api/developer/ml-lab/inventory',headers=HEADERS).status_code==429
        spawn.assert_not_called()

def test_runtime_missing_fails_without_paths(client):
    response=client.get('/api/developer/ml-lab/inventory',headers=HEADERS)
    assert response.status_code==503 and response.json()['detail']=='ML_RUNTIME_UNAVAILABLE'
    assert '/missing' not in response.text
