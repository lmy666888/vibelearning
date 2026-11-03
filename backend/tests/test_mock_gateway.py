"""All providers in this module execute in-process; no live credentials or HTTP transport."""
import asyncio,json
from dataclasses import replace
from concurrent.futures import ThreadPoolExecutor
import httpx,pytest
from app.main import app
from app.api.routes import assistant as api
from app.governance.assistant_contract import parse_payload,digest,GatewayError
from app.governance.mock_gateway import MockRuntime,execute_mock
from app.governance.external_provider import DeterministicMockProvider,provider_registry
from app.governance.external_budget import ExternalPolicy,MockAdmission
from app.governance.consent import ConsentStore
from app.governance.assistant_audit import AuditWriter

def raw():return dict(version=1,provider='local-development-mock',model='synthetic-v1',question='MOCK_QUESTION_SENTINEL',labId='math',topicId='math-derivatives',conceptIds=['secant-derivative'],locale='en',parameters={'a':1,'h':.01})
def run(c):return asyncio.run(c)
@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    runtime=MockRuntime();monkeypatch.setattr(app.state,'assistant_mock_runtime',runtime,raising=False)
    api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear();api.audit.clear()
    yield runtime
    api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear();api.audit.clear()

def client(peer='127.0.0.1'):
    return httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=(peer,123)),base_url='http://127.0.0.1',headers={'Origin':'http://127.0.0.1:5173'})
async def prepare(c,p=None):
    p=p or raw();s=await c.post('/api/assistant/mock-session',json={});assert s.status_code==200,s.text;csrf=s.json()['csrfToken']
    r=await c.post('/api/assistant/mock-preview',json={'payload':p,'csrfToken':csrf});assert r.status_code==200,r.text;return csrf,r.json()
async def grant(c,csrf,preview):
    r=await c.post('/api/assistant/mock-grant',json={'payload':preview['payload'],'digest':preview['digest'],'csrfToken':csrf,'decision':'approve-mock-once'});assert r.status_code==200,r.text;return r.json()['grant']
async def execute(c,csrf,p,g,key='one'):
    return await c.post('/api/assistant/mock-explain',json={'payload':p,'csrfToken':csrf,'grant':g,'idempotencyKey':key})

def test_real_api_canonical_preview_approve_execute_and_replay(fresh):
    async def scenario():
        async with client() as c:
            csrf,preview=await prepare(c);assert json.loads(preview['canonical'])==preview['payload'];assert preview['digest']==digest(parse_payload(preview['payload']))
            assert fresh.provider.calls==0;g=await grant(c,csrf,preview);assert fresh.provider.calls==0
            result=await execute(c,csrf,preview['payload'],g);assert result.status_code==200,result.text
            assert result.json()['kind']=='mock' and result.json()['syntheticUsage'] is True and result.json()['result']['provider']=='local-development-mock'
            assert (await execute(c,csrf,preview['payload'],g)).status_code==409
            assert fresh.provider.calls==1
            assert raw()['question'] not in repr(api.audit.events)
    run(scenario())

def test_default_capability_and_production_fail_closed(monkeypatch):
    async def scenario():
        async with client() as c:
            monkeypatch.delattr(app.state,'assistant_mock_runtime');assert (await c.post('/api/assistant/mock-session',json={})).json()['detail']['code']=='MOCK_DEV_DISABLED'
            monkeypatch.setattr(app.state,'assistant_mock_runtime',MockRuntime(),raising=False);monkeypatch.setenv('AI_ENV','production')
            assert (await c.post('/api/assistant/mock-session',json={})).json()['detail']['code']=='MOCK_DEV_DISABLED'
    run(scenario())
@pytest.mark.parametrize('patch',[{'bind_host':'0.0.0.0'},{'proxy_headers':True},{'development':False}])
def test_invalid_runtime_settings_fail_closed(patch,monkeypatch):
    monkeypatch.setattr(app.state,'assistant_mock_runtime',MockRuntime(**patch))
    async def scenario():
        async with client() as c:assert (await c.post('/api/assistant/mock-session',json={})).status_code==503
    run(scenario())
@pytest.mark.parametrize('header,value',[('Host','evil.invalid'),('Origin','https://evil.invalid'),('Origin',''),('X-Forwarded-For','127.0.0.1'),('Forwarded','for=127.0.0.1')])
def test_host_origin_and_proxy_markers_are_not_authority(header,value):
    async def scenario():
        async with client() as c:assert (await c.post('/api/assistant/mock-session',json={},headers={header:value})).status_code==403
    run(scenario())
def test_remote_peer_and_forged_identity_rejected():
    async def scenario():
        async with client('203.0.113.10') as c:assert (await c.post('/api/assistant/mock-session',json={},headers={'X-User-Id':'admin'})).status_code==403
    run(scenario())
def test_missing_session_and_csrf_are_rejected(fresh):
    async def scenario():
        async with client() as c:
            assert (await c.post('/api/assistant/mock-preview',json={'payload':raw(),'csrfToken':'forged'})).status_code==401
            csrf,p=await prepare(c)
            assert (await c.post('/api/assistant/mock-grant',json={'payload':p['payload'],'digest':p['digest'],'decision':'approve-mock-once','csrfToken':'wrong'})).json()['detail']['code']=='CSRF_DENIED'
            assert fresh.provider.calls==0
    run(scenario())
@pytest.mark.parametrize('field,value',[('question','different'),('parameters',{'a':2}),('locale','zh-CN'),('provider','gemini'),('model','wrong'),('labId','cs'),('topicId','reverse-linked-list')])
def test_substitution_cannot_reuse_grant(field,value,fresh):
    async def scenario():
        async with client() as c:
            csrf,p=await prepare(c);g=await grant(c,csrf,p);r=await execute(c,csrf,{**p['payload'],field:value},g)
            assert r.status_code>=400 and fresh.provider.calls==0
    run(scenario())
def test_cross_session_and_expired_grants_fail(fresh):
    async def scenario():
        async with client() as a,client() as b:
            csrf,p=await prepare(a);g=await grant(a,csrf,p);other,_=await prepare(b)
            assert (await execute(b,other,p['payload'],g)).json()['detail']['code']=='CONSENT_IDENTITY_MISMATCH'
            api.consents.grants[g]=replace(api.consents.grants[g],expires=0)
            assert (await execute(a,csrf,p['payload'],g)).json()['detail']['code']=='CONSENT_EXPIRED'
            assert fresh.provider.calls==0
    run(scenario())
def test_concurrent_grant_and_key_reuse_allow_one_call(fresh):
    async def scenario():
        async with client() as c:
            csrf,p=await prepare(c);g=await grant(c,csrf,p)
            first,second=await asyncio.gather(execute(c,csrf,p['payload'],g,'first'),execute(c,csrf,p['payload'],g,'second'))
            assert sorted([first.status_code,second.status_code])==[200,429] and fresh.provider.calls==1
            assert (await execute(c,csrf,p['payload'],g,'third')).status_code==403
    run(scenario())
def test_atomic_consent_store_allows_one_of_16_consumers():
    s=ConsentStore();p=parse_payload(raw());g=s.issue('user',p)
    def consume(_):
        try:s.consume(g,'user',p);return True
        except GatewayError:return False
    with ThreadPoolExecutor(max_workers=16) as pool:assert sum(pool.map(consume,range(16)))==1
@pytest.mark.parametrize('scenario,code',[('exception','PROVIDER_FAILURE'),('invalid','INVALID_PROVIDER_OUTPUT'),('oversized','INVALID_PROVIDER_OUTPUT'),('tool','INVALID_PROVIDER_OUTPUT'),('resource','INVALID_PROVIDER_OUTPUT'),('concept','INVALID_PROVIDER_OUTPUT')])
def test_untrusted_mock_output_uses_existing_validation_boundary(scenario,code,fresh):
    fresh.provider=DeterministicMockProvider(scenario)
    async def story():
        async with client() as c:
            csrf,p=await prepare(c);g=await grant(c,csrf,p);r=await execute(c,csrf,p['payload'],g)
            assert r.json()['detail']['code']==code and fresh.provider.calls==1
    run(story())
def test_timeout_and_unknown_exception_do_not_retry(fresh):
    fresh.provider=DeterministicMockProvider(delay=2)
    async def story():
        async with client() as c:
            csrf,p=await prepare(c);g=await grant(c,csrf,p);r=await execute(c,csrf,p['payload'],g)
            assert r.status_code==504 and fresh.provider.calls==1 and not fresh.admission.active
    run(story())
def test_cancel_before_and_during_execution(fresh):
    async def story():
        p=parse_payload(raw());s=ConsentStore();a=AuditWriter();g=s.issue('u',p)
        async def disconnected():return True
        with pytest.raises(GatewayError,match='MOCK_CANCELLED'):await execute_mock(fresh,'u','a',g,p,s,a,disconnected)
        assert fresh.provider.calls==0
        fresh.provider=DeterministicMockProvider(delay=.5);g=s.issue('u',p)
        task=asyncio.create_task(execute_mock(fresh,'u','b',g,p,s,a));await asyncio.sleep(.03);task.cancel()
        with pytest.raises(asyncio.CancelledError):await task
        assert fresh.provider.calls==1 and not fresh.admission.active
    run(story())
def test_mock_limits_fail_closed_and_external_budgets_unchanged(fresh):
    admission=MockAdmission()
    for i in range(20):admission.reserve('u',str(i));admission.release('u',str(i))
    with pytest.raises(GatewayError,match='MOCK_RATE_LIMIT'):admission.reserve('u','21')
    admission.available=False
    with pytest.raises(GatewayError,match='MOCK_LIMIT_STORE_UNAVAILABLE'):admission.reserve('v','1')
    assert ExternalPolicy().enabled is False and ExternalPolicy().daily_micro_usd==ExternalPolicy().monthly_micro_usd==0
    assert set(provider_registry())=={'gemini'}

def test_synthetic_provider_has_no_http_credentials_or_file_access(monkeypatch):
    import builtins,os,socket
    p=parse_payload(raw());provider=DeterministicMockProvider()
    def forbidden(*a,**kw):raise AssertionError('forbidden access')
    monkeypatch.setattr(httpx,'AsyncClient',forbidden);monkeypatch.setattr(socket,'create_connection',forbidden);monkeypatch.setattr(builtins,'open',forbidden);monkeypatch.setattr(os,'getenv',forbidden)
    assert run(provider.execute(p))['provider']=='local-development-mock'

def test_gemini_request_through_mock_route_still_has_disabled_result(fresh):
    async def story():
        async with client() as c:
            csrf,_=await prepare(c);p={**raw(),'provider':'gemini','model':'gemini-2.5-flash-lite'}
            r=await c.post('/api/assistant/mock-explain',json={'payload':p,'csrfToken':csrf,'grant':'any','idempotencyKey':'gemini'})
            assert r.status_code==503 and r.json()['detail']['code']=='PROVIDER_DISABLED' and fresh.provider.calls==0
    run(story())
@pytest.mark.parametrize('patch',[{'question':'x'*2001},{'question':'\ud800'},{'parameters':{'sourceCode':'CS_SENTINEL'}},{'parameters':{'input':[1,2,3]}},{'context':{'localStorage':'SECRET'}}])
def test_privacy_and_malformed_payloads_rejected_without_audit_echo(patch,fresh):
    async def story():
        async with client() as c:
            csrf,_=await prepare(c);r=await c.post('/api/assistant/mock-preview',content=json.dumps({'payload':{**raw(),**patch},'csrfToken':csrf}),headers={'Content-Type':'application/json'})
            assert r.status_code==422 and fresh.provider.calls==0
            assert not any(marker in repr(api.audit.events) for marker in ['CS_SENTINEL','MOCK_QUESTION_SENTINEL','SECRET'])
    run(story())

def test_global_mock_limit_is_atomic_under_parallel_admission():
    admission=MockAdmission()
    def task(i):
        try:admission.reserve(str(i),str(i));return True
        except GatewayError:return False
    with ThreadPoolExecutor(max_workers=16) as pool:assert sum(pool.map(task,range(32)))==2
    assert len(admission.active)==2

def test_missing_grant_invalid_cookie_and_store_failure_in_api(fresh):
    async def story():
        async with client() as c:
            csrf,p=await prepare(c);g=await grant(c,csrf,p)
            assert (await c.post('/api/assistant/mock-explain',json={'payload':p['payload'],'csrfToken':csrf,'idempotencyKey':'missing'})).status_code==422
            fresh.admission.available=False
            assert (await execute(c,csrf,p['payload'],g)).json()['detail']['code']=='MOCK_LIMIT_STORE_UNAVAILABLE'
            c.cookies.set(api.COOKIE,'forged',domain='127.0.0.1',path='/api/assistant')
            assert (await execute(c,csrf,p['payload'],g)).status_code==401
            assert fresh.provider.calls==0
    run(story())
