"""Mock verification of application readiness logic; not real sandbox certification."""
import asyncio,json,base64
import pytest,httpx
from app.cs.readiness import RuntimeReadiness,RuntimeNotReady,SMOKE_SOURCE
from app.cs.execution.judge0 import Judge0Settings,Judge0Adapter
from app.cs.execution.base import ExecutionRequest,ExecutionResult
from app.cs.models import JudgeVerdict as V,CodeSubmission
from app.cs.judge import JudgeService
from app.cs import api
from app.main import app

SETTINGS=Judge0Settings('http://judge0','synthetic-test-token-not-a-real-credential',99)
class Probe:
    # Explicitly trusted MOCK result channel to exercise post-trust lifecycle.
    # Production Judge0 has no verified extraction channel and must stay blocked.
    result_extraction_verified=True
    def __init__(self):self.health_calls=0;self.calls=[];self.health=(True,True);self.verdict=None;self.wrong=False;self.failure=False
    async def healthcheck(self):self.health_calls+=1;return self.health
    async def execute(self,request):
        self.calls.append(request)
        if self.failure:raise ValueError('private internal error must never leak')
        return ExecutionResult(self.verdict,(-999,) if self.wrong else tuple(sorted(request.input)))

def manager(monkeypatch,probe=None,clock=None,**kwargs):
    monkeypatch.setenv('JUDGE_SANDBOX_VERIFIED','true');probe=probe or Probe()
    return RuntimeReadiness(loader=lambda:SETTINGS,factory=lambda _:probe,clock=clock,**kwargs),probe

def run(coro):return asyncio.run(coro)

@pytest.mark.parametrize('attested',[False,True])
def test_flags_without_real_smoke_never_activate(monkeypatch,attested):
    m,p=manager(monkeypatch);monkeypatch.setenv('JUDGE_SANDBOX_VERIFIED','true' if attested else 'false')
    state=m.snapshot();assert state['configured'] and not state['ready'] and not state['smokePassed'];assert not p.calls
    if not attested:
        assert run(m.check())['status']=='verification_required';assert not p.calls

def test_missing_configuration_and_invalid_values_never_probe(monkeypatch):
    m=RuntimeReadiness(loader=lambda:(_ for _ in ()).throw(ValueError('private config')))
    assert run(m.check())['status']=='disabled';assert not m.snapshot()['ready']

def test_real_probe_contract_challenge_cache_ttl_and_admitted_job_pin(monkeypatch):
    async def scenario():
        now=[100.];m,p=manager(monkeypatch,clock=lambda:now[0]);await m.start();state=m.snapshot()
        assert state['ready'] and state['reachable'] and state['smokePassed'];assert state['checkedAt'];assert len(p.calls)==1
        request=p.calls[0];assert request.source==SMOKE_SOURCE and request.problem_id=='min-heap' and len(request.input)==3
        adapter=await m.acquire();assert len(p.calls)==1
        now[0]+=16;assert m.snapshot()['status']=='stale' and not m.snapshot()['ready']
        # Expiration affects new admission; a job admitted while ready retains its bounded lease.
        assert (await adapter.execute(ExecutionRequest('min-heap','student source',(2,1)))).output==(1,2)
        await m.check();assert len(p.calls)==3 and m.snapshot()['ready']
        await m.close();assert not m.snapshot()['ready']
    run(scenario())

@pytest.mark.parametrize('health,wrong,verdict,stage',[(False,False,None,'unreachable'),(True,False,None,'incompatible'),(None,True,None,'smoke_failed'),(None,False,V.ACCEPTED,'smoke_failed'),(None,False,V.INTERNAL_ERROR,'smoke_failed')])
def test_probe_failures_are_distinguished_and_never_ready(monkeypatch,health,wrong,verdict,stage):
    p=Probe();p.health=(False,False) if health is False else (True,False) if health is True else (True,True);p.wrong=wrong;p.verdict=verdict
    m,_=manager(monkeypatch,p)
    state=run(m.check());assert state['status']==stage and not state['ready'];assert 'private' not in json.dumps(state)

def test_duplicate_retries_single_flight_and_cancelled_waiter_does_not_cancel_probe(monkeypatch):
    async def scenario():
        entered=asyncio.Event();release=asyncio.Event();p=Probe()
        async def health():p.health_calls+=1;entered.set();await release.wait();return True,True
        p.healthcheck=health;m,_=manager(monkeypatch,p)
        first=asyncio.create_task(m.check(force=True));await entered.wait();second=asyncio.create_task(m.check(force=True));await asyncio.sleep(0)
        first.cancel()
        with pytest.raises(asyncio.CancelledError):await first
        release.set();assert (await second)['ready'];assert p.health_calls==1 and len(p.calls)==1
        await m.check(force=True);assert len(p.calls)==1 and m.snapshot()['retryAfterSeconds']>0
        await m.close()
    run(scenario())

def test_deadline_bounds_probes_and_recovery_is_not_permanently_latched(monkeypatch):
    async def scenario():
        now=[10.];p=Probe();old=p.execute
        async def hung(request):await asyncio.Event().wait()
        p.execute=hung;m,_=manager(monkeypatch,p,clock=lambda:now[0]);m.DEADLINE=.02
        assert (await m.check())['status']=='smoke_failed';p.execute=old;now[0]+=11
        assert (await m.check(force=True))['ready'];await m.close()
    run(scenario())

def test_busy_runtime_retries_do_not_add_probe_jobs(monkeypatch):
    m,p=manager(monkeypatch,busy=lambda:True)
    assert not run(m.check(force=True))['ready'];assert p.health_calls==0 and not p.calls

def test_configuration_change_cannot_publish_obsolete_success(monkeypatch):
    async def scenario():
        entered=asyncio.Event();release=asyncio.Event();p=Probe();setting=[SETTINGS]
        async def slow():entered.set();await release.wait();return True,True
        p.healthcheck=slow;m,_=manager(monkeypatch,p);m.loader=lambda:setting[0]
        task=asyncio.create_task(m.check());await entered.wait();setting[0]=None;assert not m.snapshot()['ready'];release.set();await task
        assert m.snapshot()['status']=='disabled';assert not m.smoke;await m.close()
    run(scenario())

def test_outage_revokes_other_admitted_adapters_and_recovers_after_cooldown(monkeypatch):
    async def scenario():
        now=[10.];m,p=manager(monkeypatch,clock=lambda:now[0]);await m.check();a=await m.acquire();b=await m.acquire();p.verdict=V.INTERNAL_ERROR
        assert (await a.execute(ExecutionRequest('min-heap','student',(1,)))).verdict==V.INTERNAL_ERROR
        count=len(p.calls);assert (await b.execute(ExecutionRequest('min-heap','student',(1,)))).verdict==V.INTERNAL_ERROR;assert len(p.calls)==count
        assert not m.snapshot()['ready'];p.verdict=None;now[0]+=11;assert (await m.check(force=True))['ready'];await m.close()
    run(scenario())

def test_close_cancels_probe_and_never_leaks_late_success(monkeypatch):
    async def scenario():
        entered=asyncio.Event();p=Probe()
        async def slow():entered.set();await asyncio.Event().wait()
        p.healthcheck=slow;m,_=manager(monkeypatch,p);task=asyncio.create_task(m.check());await entered.wait();await m.close();await task
        assert not m.snapshot()['ready'];assert m.task is None
    run(scenario())

def test_accepted_is_only_computed_by_server_and_hidden_data_stays_private():
    class Forged:
        async def execute(self,request):return ExecutionResult(V.ACCEPTED,output=(999,),stdout='forged')
    async def scenario():
        service=JudgeService();body=CodeSubmission(problemId='min-heap',problemVersion='1',language='python3',sourceCode='pass')
        record=await service.start(body,'owner','local','submit',Forged());await record.task
        assert record.result.verdict==V.INTERNAL_ERROR and record.result.passed==0 and record.result.cases==[]
        await service.close()
    run(scenario())

def test_real_adapter_health_probes_are_bounded_and_non_executing():
    seen=[]
    def denied(request):seen.append(request.method);return httpx.Response(401)
    adapter=Judge0Adapter(SETTINGS,httpx.MockTransport(denied));reachable,compatible=run(adapter.healthcheck());assert reachable and not compatible;assert set(seen)=={'POST'}
    def absent(request):raise httpx.ConnectError('unavailable',request=request)
    assert run(Judge0Adapter(SETTINGS,httpx.MockTransport(absent)).healthcheck())==(False,False)

@pytest.mark.parametrize('body',[b'[]',b'{"version":"1.13.1","version":"1.13.1"}',b'{"version":NaN}'])
def test_execution_service_duplicate_or_nonfinite_json_fails_closed(body):
    adapter=Judge0Adapter(SETTINGS,httpx.MockTransport(lambda _:httpx.Response(200,content=body)))
    result=run(adapter.execute(ExecutionRequest('min-heap','pass',())))
    assert result.verdict==V.INTERNAL_ERROR

def test_capabilities_are_cached_only_recheck_is_explicit_and_run_checks_readiness(monkeypatch):
    async def scenario():
        m,p=manager(monkeypatch);app.dependency_overrides[api.get_readiness]=lambda:m
        try:
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1') as c:
                response=await c.get('/api/v2/cs/capabilities');assert not response.json()['executionEnabled'];assert not p.calls
                assert (await c.get('/api/v2/cs/health')).status_code==503
                response=await c.post('/api/v2/cs/readiness',json={});assert response.json()['executionEnabled'];assert response.json()['readiness']['smokePassed']
                assert (await c.get('/api/v2/cs/health')).status_code==200
                count=len(p.calls);await c.get('/api/v2/cs/capabilities');assert len(p.calls)==count
                m.revoke(SETTINGS)
                response=await c.post('/api/v2/cs/run',json={'problemId':'min-heap','problemVersion':'1','language':'python3','sourceCode':'pass'});assert response.status_code==503 and response.json()['detail']['code']=='judge_not_ready';assert len(p.calls)==count
        finally:app.dependency_overrides.clear();await m.close()
    run(scenario())

def test_private_token_file_is_supported_without_secret_repr_or_env_rewrite(monkeypatch,tmp_path):
    token_file=tmp_path/'synthetic-judge-token';token_file.write_text('SYNTHETIC_TEST_TOKEN_'+'x'*32)
    for k,v in {'JUDGE_ENABLED':'true','JUDGE_SANDBOX_VERIFIED':'true','JUDGE0_URL':'http://127.0.0.1:2358','JUDGE0_PYTHON_LANGUAGE_ID':'99','JUDGE0_AUTH_TOKEN_FILE':str(token_file)}.items():monkeypatch.setenv(k,v)
    monkeypatch.delenv('JUDGE0_AUTH_TOKEN',raising=False);settings=Judge0Settings.load()
    assert settings.token==token_file.read_text() and 'SYNTHETIC_TEST_TOKEN' not in repr(settings)
    monkeypatch.setenv('JUDGE0_AUTH_TOKEN','x'*32+'\nInjected: not allowed')
    with pytest.raises(ValueError):Judge0Settings.load()

def test_explicit_enable_with_invalid_config_has_distinct_safe_status(monkeypatch):
    monkeypatch.setenv('JUDGE_ENABLED','true');monkeypatch.delenv('AI_ENV',raising=False)
    m=RuntimeReadiness(loader=lambda:(_ for _ in ()).throw(ValueError('must not leak secret/path')))
    assert m.snapshot()['status']=='invalid_configuration';assert 'secret/path' not in json.dumps(m.snapshot())

def test_configuration_revocation_discards_an_already_running_case_result(monkeypatch):
    async def scenario():
        m,p=manager(monkeypatch);await m.check();adapter=await m.acquire();entered=asyncio.Event();release=asyncio.Event()
        async def slow(request):entered.set();await release.wait();return ExecutionResult(output=(1,))
        p.execute=slow;task=asyncio.create_task(adapter.execute(ExecutionRequest('min-heap','student',(1,))));await entered.wait()
        m.loader=lambda:None;m.snapshot();release.set();assert (await task).verdict==V.INTERNAL_ERROR;await m.close()
    run(scenario())
