"""No live provider, credentials or student code. Uses the real local HTTP boundary."""
import asyncio,copy
import httpx,pytest
from app.main import app
from app.api.routes import assistant as api
from app.governance.mock_gateway import MockRuntime
from app.governance.learning_context import parse_context,explain,validate_answer
from app.governance.assistant_contract import GatewayError

def payload():return {'version':1,'provider':'local-development-mock','model':'learning-context-v1','question':'为什么读取内存？','context':{'version':1,'modelVersion':1,'lab':'cs','activityId':'quick-sort','conceptId':'partition-recursion','locale':'zh-CN','revision':1,'snapshotId':'twin-v1-test:4:r1','stepIndex':4,'selectedComponent':'ram','selectedConnection':'memory-controller>ram','facts':{'operation':'compare','nextOperation':'swap','array':[3,1,2],'line':4,'stackDepth':1,'cache':'RAM','comparisons':1,'writes':0},'recentActions':[],'evidenceIds':[],'resourceIds':[],'capabilities':['explain','inspect','predict','resources','review']}}
@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    monkeypatch.setattr(app.state,'assistant_mock_runtime',MockRuntime(),raising=False)
    api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear();api.audit.clear()
    yield
    api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear();api.audit.clear()
def client(peer='127.0.0.1'):return httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=(peer,123)),base_url='http://127.0.0.1',headers={'Origin':'http://127.0.0.1:5173'})
async def prepare(c,p=None):
    p=p or payload();s=await c.post('/api/assistant/mock-session',json={});assert s.status_code==200
    csrf=s.json()['csrfToken'];r=await c.post('/api/assistant/context-preview',json={'payload':p,'csrfToken':csrf});assert r.status_code==200,r.text
    v=r.json();g=await c.post('/api/assistant/context-grant',json={'payload':p,'digest':v['digest'],'csrfToken':csrf,'decision':'approve-mock-once'});assert g.status_code==200,g.text
    return {'payload':p,'csrfToken':csrf,'grant':g.json()['grant'],'idempotencyKey':'first'}
def test_real_http_chinese_context_is_grounded_single_use_and_not_logged():
    async def story():
        async with client() as c:
            data=await prepare(c);r=await c.post('/api/assistant/context-explain',json=data);assert r.status_code==200,r.text
            result=r.json();assert result['mode']=='mock' and result['stepIndex']==4 and result['snapshotId']==data['payload']['context']['snapshotId']
            assert '比较' in result['explanation'] and 'ram' in result['explanation'];assert result['resourceIds']==[]
            assert (await c.post('/api/assistant/context-explain',json=data)).status_code==409
            data['idempotencyKey']='second';assert (await c.post('/api/assistant/context-explain',json=data)).status_code==403
            assert payload()['question'] not in repr(api.audit.events)
    asyncio.run(story())
@pytest.mark.parametrize('patch',[{'version':True},{'modelVersion':True},{'lab':'physics'},{'activityId':'unknown'},{'conceptId':'fake'},{'selectedComponent':'evil'},{'selectedConnection':'ram>ssd'},{'resourceIds':['invented']},{'stepIndex':4096},{'facts':{'editorCode':'x'}},{'facts':{'operation':'execute'}},{'facts':{'mass':1}},{'facts':{'array':[True]}},{'facts':{'array':list(range(17))}},{'recentActions':[{'kind':'watch','outcome':'correct','step':1}]},{'capabilities':['execute']}])
def test_rejects_context_schema_escapes(patch):
    p=payload();p['context'].update(patch)
    with pytest.raises(GatewayError):parse_context(p)
@pytest.mark.parametrize('patch',[{'provider':'gemini'},{'model':'real'},{'version':True},{'question':'x'*2001},{'code':'print(1)'}])
def test_only_mock_payload_allowed(patch):
    p=payload();p.update(patch)
    with pytest.raises(GatewayError):parse_context(p)
@pytest.mark.parametrize('patch',[{'conceptIds':['fake']},{'stepIds':[5]},{'inspectionTargets':['evil']},{'resourceIds':['made-up']},{'nextAction':'execute'},{'mastery':True}])
def test_output_ids_and_authority_rejected(patch):
    p=parse_context(payload());out=explain(p);out.update(patch)
    with pytest.raises(GatewayError):validate_answer(out,p.context)
def test_substitution_csrf_origin_and_quota_fail_closed():
    async def story():
        async with client() as c:
            data=await prepare(c);bad=copy.deepcopy(data);bad['payload']['context']['stepIndex']=5
            assert (await c.post('/api/assistant/context-explain',json=bad)).status_code==403
            assert (await c.post('/api/assistant/context-explain',json={**data,'csrfToken':'forged'})).status_code==403
            assert (await c.post('/api/assistant/context-explain',json=data,headers={'Origin':'https://evil.invalid'})).status_code==403
            app.state.assistant_mock_runtime.admission.available=False
            assert (await c.post('/api/assistant/context-explain',json={**data,'idempotencyKey':'new'})).status_code==503
    asyncio.run(story())
def test_default_production_runtime_and_remote_peer_are_disabled(monkeypatch):
    async def story():
        async with client() as c:
            data=await prepare(c);monkeypatch.delattr(app.state,'assistant_mock_runtime')
            assert (await c.post('/api/assistant/context-explain',json=data)).status_code==503
        async with client('203.0.113.1') as c:assert (await c.post('/api/assistant/context-preview',json={'payload':payload(),'csrfToken':'fake'})).status_code>=400
    asyncio.run(story())
@pytest.mark.parametrize('activity,lab,concept,facts',[('unit-circle','math','unit-circle-coordinates',{'angle':1,'x':.54,'y':.84}),('harmonic-motion','physics','restoring-force',{'mass':1,'spring':4,'time':0,'x':1,'velocity':0,'acceleration':-4,'energy':2}),('math-derivatives','math','secant-derivative',{'a':1,'h':.01}),('uniform-electric-field','physics','charge-direction',{'charge':-2e-9,'mass':1e-6,'fieldY':200})])
def test_cross_lab_contract(activity,lab,concept,facts):
    p=payload();p['context'].update(activityId=activity,lab=lab,conceptId=concept,facts=facts,selectedComponent=None,selectedConnection=None)
    c=parse_context(p);assert explain(c)['conceptIds']==[concept]
