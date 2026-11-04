import asyncio,json,time,functools
import httpx,pytest
from app.governance.gemini_dev import LocalApproval,DevLedger,DevRuntime,parse,RESERVATION,read_approval
from app.governance.assistant_contract import GatewayError
from app.governance.learning_context import POLICY

def sync(fn):
    @functools.wraps(fn)
    def run(*a,**kw):return asyncio.run(fn(*a,**kw))
    return run

def approval():return LocalApproval(version=1,purpose='m471-local-live-test',approved=True,model='gemini-2.5-flash-lite',expires_at=int(time.time())+300,max_requests=10,max_micro_usd=20000,approval_id='synthetic-test')
def payload():
    c=dict(version=1,modelVersion=1,lab='math',activityId='math-derivatives',conceptId='secant-derivative',locale='zh-CN',revision=1,snapshotId='math-derivatives:1',stepIndex=0,selectedComponent=None,selectedConnection=None,facts=dict(family='quadratic',amplitude=1,scale=1,shift=0,offset=0,a=1,h=.01),recentActions=[],evidenceIds=[],resourceIds=[],capabilities=POLICY['capabilities'])
    return parse(dict(version=1,provider='gemini',model='gemini-2.5-flash-lite',question='解释当前割线',context=c))
def transport(scenario):
    def serve(request):
        body=json.loads(request.content);assert 'tools' not in body and request.url.host=='generativelanguage.googleapis.com'
        if request.url.path.endswith(':countTokens'):return httpx.Response(200,json={'totalTokens':8193 if scenario=='tokens' else 300})
        assert body['generationConfig']['maxOutputTokens']==512
        if isinstance(scenario,int):return httpx.Response(scenario,text='private provider text')
        if scenario=='timeout':raise httpx.ReadTimeout('private diagnostic')
        out={'candidates':[{'finishReason':'STOP','content':{'parts':[{'text':'割线斜率为 2.01；切线斜率为 2。'}]}}],'modelVersion':'gemini-2.5-flash-lite','usageMetadata':{'promptTokenCount':300,'candidatesTokenCount':30}}
        if scenario=='html':out['candidates'][0]['content']['parts'][0]['text']='<script>bad</script>'
        if scenario=='tool':out['candidates'][0]['content']['parts']=[{'functionCall':{'name':'execute'}}]
        if scenario=='truncated':out['candidates'][0]['finishReason']='MAX_TOKENS'
        if scenario=='usage':out['usageMetadata']['candidatesTokenCount']=513
        if scenario=='model':out['modelVersion']='unapproved'
        if scenario=='shape':out=[]
        return httpx.Response(200,json=out)
    return httpx.MockTransport(serve)
def test_durable_caps_and_kill(tmp_path):
    a=approval();p=tmp_path/'db';one=DevLedger(p,a);one.reserve('request-0001')
    with pytest.raises(GatewayError,match='CONCURRENCY_LIMIT'):DevLedger(p,a).reserve('request-0002')
    one.finish('request-0001','uncertain')
    with pytest.raises(GatewayError,match='DUPLICATE_REQUEST'):one.reserve('request-0001')
    for i in range(2,11):one.reserve(f'request-{i:04}');one.finish(f'request-{i:04}','uncertain')
    assert DevLedger(p,a).status()['reservedMicroUsd']==10*RESERVATION
    with pytest.raises(GatewayError,match='BUDGET_EXHAUSTED'):one.reserve('request-0011')
    one.kill();assert DevLedger(p,a).status()['killed']
def test_approval_and_policy(tmp_path):
    p=tmp_path/'approval';a=approval();p.write_text(a.model_dump_json());p.chmod(0o600);assert read_approval(p).approved;p.chmod(0o644)
    with pytest.raises(GatewayError,match='LIVE_APPROVAL_REQUIRED'):read_approval(p)
    DevLedger(tmp_path/'db',a)
    with pytest.raises(GatewayError,match='APPROVAL_LEDGER_MISMATCH'):DevLedger(tmp_path/'db',a.model_copy(update={'approval_id':'different-id'}))
@sync
async def test_synthetic_success(tmp_path):
    ledger=DevLedger(tmp_path/'db',approval());out=await DevRuntime(ledger,'synthetic',transport('ok')).execute(payload(),'synthetic-001');assert '2.01' in out['explanation'];assert out['mode']=='gemini-dev';assert ledger.status()==dict(calls=1,reservedMicroUsd=RESERVATION,active=False,killed=False)
@sync
@pytest.mark.parametrize('scenario,code',[(401,'PROVIDER_AUTH'),(403,'PROVIDER_PERMISSION'),(404,'MODEL_UNAVAILABLE'),(429,'PROVIDER_QUOTA'),(500,'PROVIDER_FAILURE'),('timeout','PROVIDER_TIMEOUT'),('html','INVALID_PROVIDER_OUTPUT'),('tool','INVALID_PROVIDER_OUTPUT'),('truncated','INVALID_PROVIDER_OUTPUT'),('tokens','TOKEN_LIMIT'),('model','INVALID_PROVIDER_OUTPUT'),('shape','INVALID_PROVIDER_OUTPUT'),('usage','PROVIDER_USAGE_OVERRUN')])
async def test_no_leak_or_refund(tmp_path,scenario,code):
    ledger=DevLedger(tmp_path/'db',approval())
    with pytest.raises(GatewayError,match=code) as caught:await DevRuntime(ledger,'synthetic',transport(scenario)).execute(payload(),'synthetic-001')
    assert 'private' not in str(caught.value);assert ledger.status()['reservedMicroUsd']==RESERVATION;assert not ledger.status()['active']
    if scenario=='usage':assert ledger.status()['killed']
@sync
async def test_missing_and_cancelled(tmp_path):
    ledger=DevLedger(tmp_path/'db',approval())
    with pytest.raises(GatewayError,match='CREDENTIAL_MISSING'):await DevRuntime(ledger,'').execute(payload(),'synthetic-001')
    assert ledger.status()['calls']==0
    async def delay(request):await asyncio.sleep(30)
    task=asyncio.create_task(DevRuntime(ledger,'synthetic',httpx.MockTransport(delay)).execute(payload(),'synthetic-001'));await asyncio.sleep(.01);task.cancel()
    with pytest.raises(asyncio.CancelledError):await task
    assert not ledger.status()['active'] and ledger.status()['reservedMicroUsd']==RESERVATION

def test_http_optin_csrf_consent_and_disabled_production(tmp_path,monkeypatch):
    from app.main import app
    from app.api.routes import assistant as api
    api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear()
    ledger=DevLedger(tmp_path/'db',approval());runtime=DevRuntime(ledger,'synthetic',transport('ok'))
    async def story():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1:18086',headers={'Origin':'http://127.0.0.1:5173'}) as c:
            app.state.gemini_dev_runtime=None
            assert (await c.post('/api/assistant/dev-gemini/session',json={})).json()['detail']['code']=='LIVE_DEV_DISABLED'
            app.state.gemini_dev_runtime=runtime
            s=await c.post('/api/assistant/dev-gemini/session',json={});assert s.status_code==200,s.text
            csrf=s.json()['csrfToken'];p=payload().model_dump(mode='json')
            data={'payload':p,'csrfToken':csrf};r=await c.post('/api/assistant/dev-gemini/preview',json={**data,'csrfToken':'forged'});assert r.status_code==403
            r=await c.post('/api/assistant/dev-gemini/preview',json=data);assert r.status_code==200,r.text
            grant=await c.post('/api/assistant/dev-gemini/grant',json={**data,'digest':r.json()['digest'],'decision':'approve-dev-gemini-once'});assert grant.status_code==200,grant.text
            request={**data,'grant':grant.json()['grant'],'idempotencyKey':'synthetic-http'}
            out=await c.post('/api/assistant/dev-gemini/explain',json=request);assert out.status_code==200,out.text;assert out.json()['mode']=='gemini-dev'
            assert (await c.post('/api/assistant/dev-gemini/explain',json=request)).status_code==403
            denied=await c.post('/api/assistant/dev-gemini/preview',json=data,headers={'X-Forwarded-For':'127.0.0.1'});assert denied.status_code==403
            killed=await c.post('/api/assistant/dev-gemini/kill',json={'csrfToken':csrf});assert killed.json()=={'killed':True}
            monkeypatch.setenv('AI_ENV','production');assert (await c.post('/api/assistant/dev-gemini/preview',json=data)).status_code==503
    try:asyncio.run(story())
    finally:app.state.gemini_dev_runtime=None;api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear()

def test_http_kill_cancels_inflight_and_preserves_reservation(tmp_path):
    from app.main import app
    from app.api.routes import assistant as api
    api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear()
    ledger=DevLedger(tmp_path/'db',approval())
    async def slow(request):await asyncio.sleep(10);return httpx.Response(500)
    runtime=DevRuntime(ledger,'synthetic',httpx.MockTransport(slow));app.state.gemini_dev_runtime=runtime
    async def story():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1:18086',headers={'Origin':'http://127.0.0.1:5173'}) as c:
            s=await c.post('/api/assistant/dev-gemini/session',json={});csrf=s.json()['csrfToken'];data={'payload':payload().model_dump(mode='json'),'csrfToken':csrf};v=await c.post('/api/assistant/dev-gemini/preview',json=data);g=await c.post('/api/assistant/dev-gemini/grant',json={**data,'digest':v.json()['digest'],'decision':'approve-dev-gemini-once'})
            task=asyncio.create_task(c.post('/api/assistant/dev-gemini/explain',json={**data,'grant':g.json()['grant'],'idempotencyKey':'synthetic-kill'}))
            for _ in range(100):
                if ledger.status()['active']:break
                await asyncio.sleep(.005)
            assert ledger.status()['active'];assert (await c.post('/api/assistant/dev-gemini/kill',json={'csrfToken':csrf})).status_code==200
            r=await asyncio.wait_for(task,2);assert r.status_code==409;assert r.json()['detail']['code']=='LIVE_CANCELLED';assert ledger.status()['reservedMicroUsd']==RESERVATION and not ledger.status()['active']
    try:asyncio.run(story())
    finally:app.state.gemini_dev_runtime=None;api.sessions.clear();api.session_csrf.clear();api.session_rates.clear();api.consents.clear()

@sync
async def test_reference_failure_releases_capacity_and_keeps_money(tmp_path,monkeypatch):
    import app.governance.model_reference as reference
    def broken(*a):raise ValueError('private calculation detail')
    monkeypatch.setattr(reference,'references',broken)
    ledger=DevLedger(tmp_path/'db',approval())
    with pytest.raises(GatewayError,match='PROVIDER_FAILURE'):await DevRuntime(ledger,'synthetic',transport('ok')).execute(payload(),'synthetic-reference')
    assert not ledger.status()['active'] and ledger.status()['reservedMicroUsd']==RESERVATION
