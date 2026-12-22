import asyncio,base64,json
from pathlib import Path
import pytest,httpx
from pydantic import ValidationError
from app.main import app
from app.cs import api
from app.cs.models import CodeSubmission,RunRequest,JudgeVerdict as V
from app.cs.registry import PROBLEMS,problem,cases_for,expected,validate_input
from app.cs.serialization import ListNode,build_list,serialize_list,build_tree,traversal
from app.cs.comparator import compare,aggregate
from app.cs.judge import JudgeService
from app.cs.execution.base import ExecutionRequest,ExecutionResult
from app.cs.execution.judge0 import Judge0Settings,Judge0Adapter,LIMITS,decode_result
from app.governance.quota import GovernanceError

def run(coro):return asyncio.run(coro)
def body(**changes):return dict(problemId='reverse-linked-list',problemVersion='1',language='python3',sourceCode='class Solution:\n    pass\n',**changes)
def wire(output=None,error=None,stdout=''):
    return {'status':{'id':3},'exit_code':0,'exit_signal':None,'stdout':base64.b64encode(json.dumps({'protocol':1,'output':output,'stdout':stdout,'error':error}).encode()).decode(),'time':'0.02','memory':1024}
class OracleAdapter:
    def __init__(self,verdict=None):self.verdict=verdict;self.calls=[]
    async def execute(self,request):
        self.calls.append(request)
        return ExecutionResult(self.verdict,tuple(expected(request.problem_id,list(request.input))),stdout='debug-public')

@pytest.fixture(autouse=True)
def isolate_judge():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()

@pytest.mark.parametrize('id',list(PROBLEMS))
def test_versioned_public_problems_and_private_cases(id):
    p=problem(id);assert p.version=='1' and p.starterCode.startswith('class Solution:')
    assert any(c.hidden for c in cases_for(id,True));assert not any(c.hidden for c in cases_for(id))
    assert 'hidden' not in p.model_dump() and 'referenceSolution' not in p.model_dump()
    with pytest.raises(ValueError):problem(id,'2')
    with pytest.raises(ValidationError):p.version='2'

@pytest.mark.parametrize('values',[[],[1],[1,2,3],[-1,-1,0]])
def test_trusted_linked_serialization(values):assert serialize_list(build_list(values))==values

def test_linked_invalid_cycles_and_structure_limits():
    n=ListNode(1);n.next=n
    with pytest.raises(ValueError):serialize_list(n)
    with pytest.raises(ValueError):serialize_list({'val':1})
    head=ListNode(1);head.next=object()
    with pytest.raises(ValueError):serialize_list(head)
    with pytest.raises(ValueError):serialize_list(build_list([1]*65))

@pytest.mark.parametrize('values,order,result',[([1,None,2,None,3],'inorder',[1,2,3]),([1,None,2,None,3],'postorder',[3,2,1]),([4,2,6,1,3,5,7],'preorder',[4,2,1,3,6,5,7]),([],'inorder',[])])
def test_compact_tree_serialization(values,order,result):assert traversal(build_tree(values),order)==result

@pytest.mark.parametrize('values',[[None,1],[1,None,None,2],[True],[1.5],list(range(65)),[1]+[v for i in range(16) for v in (None,i)]])
def test_invalid_tree_shape_and_size(values):
    with pytest.raises(ValueError):validate_input('tree-inorder',values)

@pytest.mark.parametrize('actual,expected_verdict',[([1,3,2,4],V.ACCEPTED),([1,2,3,4],V.ACCEPTED),([3,1,2,4],V.WRONG_ANSWER),([1,1,2,4],V.WRONG_ANSWER),([True,2,3,4],V.WRONG_ANSWER),([1,2],V.WRONG_ANSWER)])
def test_semantic_heap_accepts_multiple_valid_arrays(actual,expected_verdict):assert compare('min-heap',actual,[1,2,3,4],[4,3,2,1])==expected_verdict

@pytest.mark.parametrize('change',[{'problemVersion':'2'},{'problemId':'unknown'},{'language':'javascript'},{'sourceCode':' '},{'sourceCode':'x'*20001},{'sourceCode':'汉'*7000},{'extra':1}])
def test_strict_submission_contract(change):
    data=body();data.update(change)
    with pytest.raises(ValidationError):CodeSubmission.model_validate(data)

@pytest.mark.parametrize('status,verdict',[(5,V.TIME_LIMIT_EXCEEDED),(6,V.COMPILATION_ERROR),(7,V.RUNTIME_ERROR),(12,V.RUNTIME_ERROR),(13,V.INTERNAL_ERROR),(14,V.INTERNAL_ERROR)])
def test_status_mapping(status,verdict):assert decode_result({'status':{'id':status}}).verdict==verdict

@pytest.mark.parametrize('kind,verdict',[('syntax',V.COMPILATION_ERROR),('runtime',V.RUNTIME_ERROR),('memory',V.MEMORY_LIMIT_EXCEEDED),('invalid_result',V.RUNTIME_ERROR)])
def test_protocol_error_mapping(kind,verdict):assert decode_result(wire(error={'kind':kind})).verdict==verdict

def test_no_stdout_verdict_protocol_forgery_and_output_bounds():
    forged={'status':{'id':3},'exit_code':0,'stdout':base64.b64encode(b'{"verdict":"ACCEPTED"}').decode()}
    assert decode_result(forged).verdict==V.RUNTIME_ERROR
    w=wire([1]);w['stdout']=base64.b64encode(base64.b64decode(w['stdout'])+b'\n{"output":[2]}').decode();assert decode_result(w).verdict==V.RUNTIME_ERROR
    assert decode_result(wire([1],stdout='x'*4097)).verdict==V.RUNTIME_ERROR
    assert decode_result(wire([True])).verdict==V.RUNTIME_ERROR
    assert decode_result(wire([1])).output==(1,)
    assert aggregate([V.WRONG_ANSWER,V.INTERNAL_ERROR])==V.INTERNAL_ERROR

@pytest.mark.parametrize('setting',[{}, {'JUDGE_ENABLED':'true'}, {'JUDGE_ENABLED':'true','JUDGE_SANDBOX_VERIFIED':'true','JUDGE0_URL':'https://ce.judge0.com','JUDGE0_AUTH_TOKEN':'x'*32,'JUDGE0_PYTHON_LANGUAGE_ID':'99'}, {'JUDGE_ENABLED':'true','JUDGE_SANDBOX_VERIFIED':'true','AI_ENV':'production'}])
def test_execution_settings_fail_closed(monkeypatch,setting):
    for name in ['JUDGE_ENABLED','JUDGE_SANDBOX_VERIFIED','JUDGE0_URL','JUDGE0_AUTH_TOKEN','JUDGE0_PYTHON_LANGUAGE_ID','AI_ENV']:monkeypatch.delenv(name,raising=False)
    for k,v in setting.items():monkeypatch.setenv(k,v)
    with pytest.raises(ValueError):Judge0Settings.load()

def test_actual_adapter_transport_limits_readiness_poll_delete():
    calls=[];polls=0
    def handler(request):
        nonlocal polls
        calls.append(request)
        if request.url.path=='/authenticate':return httpx.Response(200,json={} ) if request.headers.get('x-auth-token') else httpx.Response(401,json={})
        if request.url.path=='/authorize':return httpx.Response(200 if request.headers.get('x-auth-user') else 403,json={})
        if request.url.path=='/about':return httpx.Response(200,json={'version':'1.13.1'})
        if request.url.path=='/config_info':return httpx.Response(200,json={'enable_network':False,'allow_enable_network':False,'enable_submission_delete':True,'enable_callbacks':False,'enable_command_line_arguments':False,'enable_compiler_options':False,'enable_additional_files':False})
        if request.url.path=='/languages/99':return httpx.Response(200,json={'name':'Python (3.13.15)'})
        if request.method=='POST':
            payload=json.loads(request.content);assert all(payload[k]==v for k,v in LIMITS.items());assert 'expected_output' not in payload
            stdin=json.loads(base64.b64decode(payload['stdin']));assert stdin['source']=='USER CODE';assert 'USER CODE' not in base64.b64decode(payload['source_code']).decode()
            return httpx.Response(201,json={'token':'a'*32})
        if request.method=='DELETE':return httpx.Response(200,json={})
        polls+=1;return httpx.Response(200,json={'status':{'id':2}} if polls==1 else wire([3,2,1]))
    adapter=Judge0Adapter(Judge0Settings('http://judge0','x'*32,99),httpx.MockTransport(handler));r=run(adapter.execute(ExecutionRequest('reverse-linked-list','USER CODE',(1,2,3))))
    assert r.output==(3,2,1) and r.duration_ms==20 and r.memory_kb==1024;assert calls[-1].method=='DELETE'

def test_adapter_outage_is_internal_error_not_wrong_answer():
    adapter=Judge0Adapter(Judge0Settings('http://judge0','x'*32,99),httpx.MockTransport(lambda _:httpx.Response(503)))
    assert run(adapter.execute(ExecutionRequest('min-heap','x',()))).verdict==V.INTERNAL_ERROR

@pytest.mark.parametrize('verdict',[None,V.WRONG_ANSWER,V.COMPILATION_ERROR,V.RUNTIME_ERROR,V.TIME_LIMIT_EXCEEDED,V.MEMORY_LIMIT_EXCEEDED,V.INTERNAL_ERROR])
def test_actual_api_run_submit_owner_and_hidden_redaction(verdict):
    svc=JudgeService();adapter=OracleAdapter(verdict);app.dependency_overrides[api.get_service]=lambda:svc;app.dependency_overrides[api.get_adapter]=lambda:adapter
    async def scenario():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1') as c:
            r=await c.get('/api/v2/cs/problems');assert r.status_code==200;assert len(r.json()['problems'])==5
            r=await c.post('/api/v2/cs/run',json={**body(),'customTests':[[4,3]]});assert r.status_code==200;assert r.json()['verdict']==(verdict or V.ACCEPTED);assert r.json()['cases'][0]['stdout']=='debug-public'
            r=await c.post('/api/v2/cs/submit',json=body());assert r.status_code==202;ident=r.json()['submissionId'];await svc.records[ident].task
            result=(await c.get('/api/v2/cs/submissions/'+ident)).json();assert result['verdict']==(verdict or V.ACCEPTED);assert result['cases']==[];assert 'debug-public' not in json.dumps(result);assert 'sourceCode' not in result
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',124)),base_url='http://127.0.0.1') as stranger:assert (await stranger.get('/api/v2/cs/submissions/'+ident)).status_code==404
        await svc.close()
    run(scenario())

def test_disabled_capability_and_execution_error(monkeypatch):
    monkeypatch.delenv('JUDGE_ENABLED',raising=False)
    async def scenario():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1') as c:
            assert (await c.get('/api/v2/cs/capabilities')).json()['executionEnabled'] is False
            r=await c.post('/api/v2/cs/run',json=body());assert r.status_code==503 and r.json()['detail']['code']=='judge_disabled'
    run(scenario())

def test_concurrency_cancellation_and_no_late_case_dispatch():
    class Slow:
        calls=0;cancelled=0
        async def execute(self,request):
            self.calls+=1
            try:await asyncio.Event().wait()
            except asyncio.CancelledError:self.cancelled+=1;raise
    async def scenario():
        svc=JudgeService();adapter=Slow();b=CodeSubmission.model_validate(body());a=await svc.start(b,'owner','local','submit',adapter);b2=await svc.start(b,'other','local','submit',adapter)
        with pytest.raises(GovernanceError):await svc.start(b,'third','local','submit',adapter)
        r=await svc.cancel(a.result.submissionId,'owner');assert r.state=='CANCELLED' and adapter.cancelled==1
        await svc.cancel(b2.result.submissionId,'other');assert not svc.admission.store.leases;assert adapter.calls==2
    run(scenario())

def test_api_invalid_input_origin_body_and_cancel():
    svc=JudgeService();app.dependency_overrides[api.get_service]=lambda:svc;app.dependency_overrides[api.get_adapter]=lambda:OracleAdapter()
    async def scenario():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1') as c:
            assert (await c.post('/api/v2/cs/run',json={**body(),'customTests':[[None]]})).status_code==422
            assert (await c.post('/api/v2/cs/run',json={**body(),'customTests':[[],[],[],[]]})).status_code==422
            assert (await c.post('/api/v2/cs/run',json=body(),headers={'Origin':'https://attacker.test'})).status_code==403
            assert (await c.post('/api/v2/cs/run',content='x'*65537)).status_code==413
            assert (await c.get('/api/v2/cs/submissions/'+'a'*32)).status_code==404
        await svc.close()
    run(scenario())

@pytest.mark.parametrize('fault',['public-auth','old-version','network','old-python'])
def test_adapter_rejects_unreviewed_or_unsafe_backend(fault):
    posts=[]
    def handler(request):
        path=request.url.path
        if path=='/authenticate':return httpx.Response(200 if fault=='public-auth' or request.headers.get('x-auth-token') else 401,json={})
        if path=='/authorize':return httpx.Response(200 if request.headers.get('x-auth-user') else 403,json={})
        if path=='/about':return httpx.Response(200,json={'version':'1.13.0' if fault=='old-version' else '1.13.1'})
        if path=='/languages/99':return httpx.Response(200,json={'name':'Python (3.8.1)' if fault=='old-python' else 'Python (3.13.15)'})
        if path=='/config_info':return httpx.Response(200,json={'enable_network':fault=='network','allow_enable_network':False,'enable_submission_delete':True,'enable_callbacks':False,'enable_command_line_arguments':False,'enable_compiler_options':False,'enable_additional_files':False})
        posts.append(request);return httpx.Response(500)
    r=run(Judge0Adapter(Judge0Settings('http://judge0','x'*32,99),httpx.MockTransport(handler)).execute(ExecutionRequest('min-heap','pass',())))
    assert r.verdict==V.INTERNAL_ERROR and not posts

def test_adapter_cancellation_and_polling_deadline_attempt_remote_cleanup():
    async def scenario(cancel):
        polling=asyncio.Event();deleted=[]
        async def handler(request):
            path=request.url.path
            if path=='/authenticate':return httpx.Response(200 if request.headers.get('x-auth-token') else 401,json={})
            if path=='/authorize':return httpx.Response(200 if request.headers.get('x-auth-user') else 403,json={})
            if path=='/about':return httpx.Response(200,json={'version':'1.13.1'})
            if path=='/languages/99':return httpx.Response(200,json={'name':'Python (3.13.15)'})
            if path=='/config_info':return httpx.Response(200,json={'enable_network':False,'allow_enable_network':False,'enable_submission_delete':True,'enable_callbacks':False,'enable_command_line_arguments':False,'enable_compiler_options':False,'enable_additional_files':False})
            if request.method=='POST':return httpx.Response(201,json={'token':'b'*32})
            if request.method=='DELETE':deleted.append(path);return httpx.Response(200,json={})
            polling.set();await asyncio.Event().wait()
        adapter=Judge0Adapter(Judge0Settings('http://judge0','x'*32,99,.03 if not cancel else 8),httpx.MockTransport(handler));task=asyncio.create_task(adapter.execute(ExecutionRequest('min-heap','pass',())))
        await polling.wait()
        if cancel:
            task.cancel()
            with pytest.raises(asyncio.CancelledError):await task
        else:assert (await task).verdict==V.INTERNAL_ERROR
        assert deleted==['/submissions/'+'b'*32]
    run(scenario(True));run(scenario(False))

def test_per_session_admission_limit_after_five_runs_and_no_source_in_records():
    async def scenario():
        svc=JudgeService();b=CodeSubmission.model_validate(body())
        for _ in range(5):
            record=await svc.start(b,'same','loopback','submit',OracleAdapter());await record.task
        with pytest.raises(GovernanceError):await svc.start(b,'same','loopback','submit',OracleAdapter())
        assert all('sourceCode' not in r.result.model_dump() for r in svc.records.values());assert not svc.admission.store.leases
    run(scenario())

def test_safe_runtime_diagnostics_only_report_type_and_solution_line():
    r=decode_result(wire(error={'kind':'runtime','type':'ZeroDivisionError','line':3}));assert r.verdict==V.RUNTIME_ERROR and r.diagnostic=='ZeroDivisionError at source line 3'
    assert decode_result(wire(error={'kind':'runtime','message':'private hidden input'})).verdict==V.RUNTIME_ERROR
    assert 'private hidden input' not in decode_result(wire(error={'kind':'runtime','message':'private hidden input'})).diagnostic

def test_app_has_no_host_source_execution_or_subprocess_calls():
    import ast
    root=Path(__file__).parents[1]/'app/cs'
    for file in root.rglob('*.py'):
        tree=ast.parse(file.read_text())
        for node in ast.walk(tree):
            assert not(isinstance(node,ast.Import) and any(n.name in {'subprocess','multiprocessing'} for n in node.names))
            assert not(isinstance(node,ast.Call) and isinstance(node.func,ast.Name) and node.func.id in {'exec','eval','compile'})

def test_asgi_submit_cancel_endpoint_and_http_run_disconnect_release_leases():
    class Slow:
        def __init__(self):self.started=asyncio.Event();self.cancelled=0
        async def execute(self,request):
            self.started.set()
            try:await asyncio.Event().wait()
            except asyncio.CancelledError:self.cancelled+=1;raise
    async def scenario():
        svc=JudgeService();adapter=Slow();app.dependency_overrides[api.get_service]=lambda:svc;app.dependency_overrides[api.get_adapter]=lambda:adapter
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1') as c:
            r=await c.post('/api/v2/cs/submit',json=body());assert r.status_code==202;ident=r.json()['submissionId'];assert r.json()['state']=='RUNNING'
            r=await c.post('/api/v2/cs/submissions/'+ident+'/cancel',json={});assert r.status_code==200 and r.json()['state']=='CANCELLED';assert not svc.admission.store.leases
        adapter.started.clear();delivered=False;sent=[]
        raw=json.dumps({**body(),'customTests':[]}).encode()
        scope={'type':'http','asgi':{'version':'3.0'},'http_version':'1.1','method':'POST','scheme':'http','path':'/api/v2/cs/run','raw_path':b'/api/v2/cs/run','query_string':b'','root_path':'','headers':[(b'content-type',b'application/json')],'client':('127.0.0.1',123),'server':('127.0.0.1',8000)}
        async def receive():
            nonlocal delivered
            if not delivered:delivered=True;return {'type':'http.request','body':raw,'more_body':False}
            await adapter.started.wait();return {'type':'http.disconnect'}
        async def send(message):sent.append(message)
        await app(scope,receive,send);assert adapter.cancelled==2;assert not svc.admission.store.leases;assert all(r.result.state=='CANCELLED' for r in svc.records.values())
        await svc.close()
    run(scenario())

def test_run_evaluates_all_visible_cases_and_duplicate_protocol_keys_reject():
    class Wrong:
        def __init__(self):self.calls=0
        async def execute(self,request):self.calls+=1;return ExecutionResult(output=(999,))
    async def scenario():
        svc=JudgeService();adapter=Wrong();r=await svc.start(RunRequest.model_validate({**body(),'customTests':[[],[2]]}),'owner','local','run',adapter);await r.task;assert adapter.calls==4;assert len(r.result.cases)==4;assert r.result.verdict==V.WRONG_ANSWER
    run(scenario())
    data={'status':{'id':3},'exit_code':0,'stdout':base64.b64encode(b'{"protocol":1,"protocol":1,"output":[],"stdout":"","error":null}').decode()}
    assert decode_result(data).verdict==V.RUNTIME_ERROR

def test_capacity_is_infrastructure_error_and_invalid_request_has_explicit_verdict():
    from app.cs.judge import JudgeCapacityError
    from app.cs.models import SubmissionResult
    from app.cs.judge import Record
    import time
    async def scenario():
        svc=JudgeService();sample=SubmissionResult(submissionId='a'*32,problemId='min-heap',mode='submit',state='COMPLETED',verdict=V.ACCEPTED,total=1,passed=1)
        svc.records={str(i):Record('owner',time.monotonic(),sample) for i in range(128)}
        app.dependency_overrides[api.get_service]=lambda:svc;app.dependency_overrides[api.get_adapter]=lambda:OracleAdapter()
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',123)),base_url='http://127.0.0.1') as c:
            assert (await c.post('/api/v2/cs/submit',json=body())).status_code==503
            invalid=body();invalid['language']='javascript';r=await c.post('/api/v2/cs/submit',json=invalid);assert r.status_code==422 and r.json()['detail']['verdict']=='INVALID_SUBMISSION'
    run(scenario())
