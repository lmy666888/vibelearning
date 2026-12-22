"""M2.2 application/transport mocks. Never executes student Python on this host."""
import asyncio,base64,json
import httpx,pytest
from app.cs.execution.judge0 import Judge0Adapter,Judge0Settings,decode_result,_python_matches
from app.cs.execution.base import ExecutionRequest,ExecutionResult
from app.cs.readiness import RuntimeReadiness,RuntimeNotReady
from app.cs.models import JudgeVerdict as V
from app.cs import api
from app.main import app

TOKEN='SYNTHETIC_AUTHENTICATION_'+'a'*32
AUTHZ='SYNTHETIC_AUTHORIZATION_'+'b'*32
SETTINGS=Judge0Settings('http://judge0',TOKEN,99,authorization_token=AUTHZ,python_version='3.12.10')

def run(coro):return asyncio.run(coro)

@pytest.mark.parametrize('missing_authz,public_authz',[(False,False),(True,False),(False,True)])
def test_official_post_auth_routes_empty_success_separate_headers_and_authorization(missing_authz,public_authz):
    calls=[]
    def handler(request):
        path=request.url.path;calls.append((request.method,path))
        if path in {'/authenticate','/authorize'}:
            assert request.method=='POST'
            if request.headers.get('x-auth-token')!=TOKEN:return httpx.Response(401)
            if path=='/authorize' and (missing_authz or not public_authz and request.headers.get('x-auth-user')!=AUTHZ):return httpx.Response(403)
            return httpx.Response(200) # Official head(:ok), no JSON object invented.
        assert request.headers['x-auth-token']==TOKEN and request.headers['x-auth-user']==AUTHZ
        if path=='/about':return httpx.Response(200,json={'version':'1.13.1'})
        if path=='/languages/99':return httpx.Response(200,json={'name':'Python (3.12.10)'})
        if path=='/config_info':return httpx.Response(200,json={key:value for key,value in [('enable_network',False),('allow_enable_network',False),('enable_submission_delete',True),('enable_callbacks',False),('enable_command_line_arguments',False),('enable_compiler_options',False),('enable_additional_files',False)]})
        pytest.fail('Non-executing preflight must not create a submission')
    reachable,compatible=run(Judge0Adapter(SETTINGS,httpx.MockTransport(handler)).healthcheck())
    assert reachable and compatible is (not missing_authz and not public_authz)
    assert not any(path.startswith('/submissions') for _,path in calls)

@pytest.mark.parametrize('name,selected,ok',[
 ('Python (3.12.10)','3.12.10',True),('Python (3.12.10)','3.12',True),
 ('Python (3.13.15)','3.12',False),('Python (3.12.11)','3.12.10',False),
 ('Python (2.7.18)','2.7',False),('Python (3.13.15) extra','3.13',False),(None,'3.13',False)])
def test_catalog_selection_checks_actual_minor_or_exact_patch(name,selected,ok):assert _python_matches(name,selected) is ok

def test_separate_private_authorization_file_and_redaction(monkeypatch,tmp_path):
    path=tmp_path/'synthetic-authz';path.write_text(AUTHZ)
    for k,v in {'JUDGE_ENABLED':'true','JUDGE_SANDBOX_VERIFIED':'true','JUDGE0_URL':'http://judge0','JUDGE0_AUTH_TOKEN':TOKEN,'JUDGE0_AUTHORIZATION_TOKEN_FILE':str(path),'JUDGE0_PYTHON_LANGUAGE_ID':'99','JUDGE0_PYTHON_VERSION':'3.12.10'}.items():monkeypatch.setenv(k,v)
    monkeypatch.delenv('JUDGE0_AUTHORIZATION_TOKEN',raising=False)
    settings=Judge0Settings.load();assert settings.authorization_token==AUTHZ and settings.python_version=='3.12.10'
    assert TOKEN not in repr(settings) and AUTHZ not in repr(settings)
    monkeypatch.setenv('JUDGE0_AUTHORIZATION_TOKEN','a'*32+'\nInjected')
    with pytest.raises(ValueError):Judge0Settings.load()

@pytest.mark.parametrize('change,verdict',[({'exit_code':1},V.RUNTIME_ERROR),({'exit_signal':9},V.RUNTIME_ERROR),({'exit_code':None},V.INTERNAL_ERROR),({'exit_code':True},V.INTERNAL_ERROR),({'exit_signal':-1},V.INTERNAL_ERROR),({},None)])
def test_status_three_cannot_override_exit_metadata(change,verdict):
    data={'status':{'id':3},'exit_code':0,'exit_signal':None,'stdout':base64.b64encode(json.dumps({'protocol':1,'output':[],'stdout':'','error':None}).encode()).decode()};data.update(change)
    assert decode_result(data).verdict==verdict

def test_smoke_and_environment_flags_cannot_certify_same_interpreter_function_results(monkeypatch):
    class UntrustedHarness:
        result_extraction_verified=Judge0Adapter.result_extraction_verified
        calls=[]
        async def healthcheck(self):return True,True
        async def execute(self,request):self.calls.append(request);return ExecutionResult(output=tuple(sorted(request.input)))
    async def scenario():
        monkeypatch.setenv('JUDGE_SANDBOX_VERIFIED','true');monkeypatch.setenv('JUDGE_TRUSTED_RESULTS','true') # nonexistent bypass must do nothing
        probe=UntrustedHarness();m=RuntimeReadiness(loader=lambda:SETTINGS,factory=lambda _:probe)
        state=await m.check();assert state['smokePassed'] and state['reachable'] and state['status']=='result_unverified' and not state['ready']
        with pytest.raises(RuntimeNotReady):await m.acquire()
        assert len(probe.calls)==1 # fixed smoke only, never a student request
        app.dependency_overrides[api.get_readiness]=lambda:m
        try:
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',1)),base_url='http://127.0.0.1') as c:
                assert (await c.get('/api/v2/cs/health')).status_code==503
                for route in ['run','submit']:
                    response=await c.post('/api/v2/cs/'+route,json={'problemId':'min-heap','problemVersion':'1','language':'python3','sourceCode':'pass'})
                    assert response.status_code==503
                assert len(probe.calls)==1
        finally:app.dependency_overrides.clear();await m.close()
    run(scenario())

@pytest.mark.parametrize('values',[[],[0],[-3,2,2,-1],list(range(64))])
def test_bounded_linked_output_comparison(values):
    from app.cs.serialization import build_list,serialize_list
    from app.cs.comparator import compare
    actual=serialize_list(build_list(list(reversed(values))))
    assert compare('reverse-linked-list',actual,list(reversed(values)),values)==V.ACCEPTED
    # No original-node identity requirement exists in current problem v1.

@pytest.mark.parametrize('order,expected',[('preorder',[2,2,-1]),('inorder',[2,2,-1]),('postorder',[2,-1,2])])
def test_repeated_tree_values_orders_and_empty(order,expected):
    from app.cs.serialization import build_tree,traversal
    assert traversal(build_tree([2,2,-1]),order)==expected
    assert traversal(build_tree([]),order)==[]

def test_actual_smoke_version_assertion_tracks_selected_catalog_patch(monkeypatch):
    class Untrusted:
        async def healthcheck(self):return True,True
        async def execute(self,request):
            assert 'sys.version_info[:3] == (3, 12, 10)' in request.source
            return ExecutionResult(output=tuple(sorted(request.input)))
    monkeypatch.setenv('JUDGE_SANDBOX_VERIFIED','true')
    state=run(RuntimeReadiness(loader=lambda:SETTINGS,factory=lambda _:Untrusted()).check())
    assert state['smokePassed'] and state['status']=='result_unverified' and not state['ready']
