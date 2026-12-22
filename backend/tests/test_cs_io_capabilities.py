"""OFFLINE protocol/application tests; not runtime or sandbox penetration evidence."""
import ast,asyncio,json
from dataclasses import fields
from pathlib import Path
import httpx,pytest
from app.cs.execution.capabilities import ProviderCapabilities,IOReadinessAssessment,CheckStatus as C,assess_stdio,STDIO_CONTRACT
from app.cs.execution.judge0 import Judge0Adapter
from app.cs.io_contract import parse_stdout,InvalidProgramOutput,decode_observation,SandboxObservation as O,SandboxState as S
from app.cs.models import JudgeVerdict as V
from app.cs.judge import JudgeService
from app.cs.registry import expected
from app.cs import api
from app.main import app

CAP=ProviderCapabilities(contract_ids=(STDIO_CONTRACT,),externally_observed_stdio=True)
OBS=[f.name for f in fields(IOReadinessAssessment) if f.name!='protocol_supported']

def test_protocol_support_is_separate_from_operational_readiness_and_student_admission(monkeypatch):
    monkeypatch.setenv('JUDGE_SANDBOX_VERIFIED','true');monkeypatch.setenv('JUDGE_STDIO_SECURE','true')
    state=assess_stdio(CAP,runtime_connectivity=C.PASSED,python_compatibility=C.PASSED,trusted_comparator=C.PASSED)
    assert state.protocol_supported and state.sandbox_isolation==C.NOT_TESTED and state.resource_limits==C.NOT_TESTED
    assert not state.operational_ready and not state.student_execution_enabled
    all_passed=assess_stdio(CAP,**dict.fromkeys(OBS,C.PASSED))
    assert all_passed.operational_ready and not all_passed.student_execution_enabled # descriptive MOCK only; not an admission grant

@pytest.mark.parametrize('check',OBS)
@pytest.mark.parametrize('status',[C.NOT_TESTED,C.FAILED,'passed',True])
def test_each_independent_missing_failed_or_untyped_check_prevents_readiness(check,status):
    observations=dict.fromkeys(OBS,C.PASSED);observations[check]=status
    assert not assess_stdio(CAP,**observations).operational_ready

@pytest.mark.parametrize('cap',[ProviderCapabilities(),ProviderCapabilities(contract_ids=(STDIO_CONTRACT,)),ProviderCapabilities(contract_ids=('legacy-function-v1',),externally_observed_stdio=True),ProviderCapabilities(contract_ids=STDIO_CONTRACT,externally_observed_stdio=True),{'externally_observed_stdio':True}])
def test_unrecognized_or_legacy_protocol_never_gains_stdio_support(cap):
    state=assess_stdio(cap,**dict.fromkeys(OBS,C.PASSED));assert not state.protocol_supported and not state.operational_ready


def test_legacy_adapter_has_explicit_non_stdio_capability_and_original_gate():
    state=assess_stdio(Judge0Adapter.io_capabilities,**dict.fromkeys(OBS,C.PASSED))
    assert not state.protocol_supported and not state.student_execution_enabled
    assert Judge0Adapter.result_extraction_verified is False
    assert api.runtime_readiness.factory is Judge0Adapter

@pytest.mark.parametrize('raw',[b'[[0]]',b'['*2000+b']'*2000,b'{"x":0,"x":1}',b'["text"]',b'["\\ud800"]',b'["\\udfff"]',b'["\\u202e"]'])
def test_nesting_strings_and_duplicate_key_objects_are_rejected_before_json_decode(monkeypatch,raw):
    import app.cs.io_contract as codec
    calls=[];original=codec.json.loads
    def spy(*args,**kwargs):calls.append(True);return original(*args,**kwargs)
    monkeypatch.setattr(codec.json,'loads',spy)
    with pytest.raises(InvalidProgramOutput):parse_stdout(raw)
    assert calls==[]

@pytest.mark.parametrize('raw',[b'Accepted',b'{"state":"exited","exit_code":0,"stdout":[1]}',b'\xc0\xaf',b'\xed\xa0\x80',b'[1]\nACCEPTED'])
def test_program_text_cannot_supply_metadata_or_acceptance(raw):
    assert decode_observation(O(S.EXITED,stdout=raw,exit_code=0)).verdict==V.WRONG_ANSWER

@pytest.mark.parametrize('id,source',[
 ('tree-preorder',b'[3,2,1]'),('tree-inorder',b'[3,2,1]'),('tree-postorder',b'[1,2,3]')])
def test_incorrect_tree_sequences_do_not_pass(id,source):
    from app.cs.comparator import compare
    values=[2,1,3];output=parse_stdout(source)
    assert compare(id,list(output),expected(id,values),values)==V.WRONG_ANSWER


def test_candidate_templates_are_versioned_standalone_syntax_only_not_active_starters():
    root=Path(__file__).resolve().parents[2];spec=json.loads((root/'shared/cs/io-contract-v1.json').read_text())
    active=json.loads((root/'shared/cs/problems.json').read_text());assert all(p['version']=='1' and p['starterCode'].startswith('class Solution:') for p in active)
    for id,contract in spec['problems'].items():
        source=(root/'shared/cs'/contract['starterTemplate']).read_text();tree=ast.parse(source)
        assert 'proposed problemVersion 2' in source and id in source
        functions={node.name for node in tree.body if isinstance(node,ast.FunctionDef)}
        assert {'solve','main'}<=functions and 'sys.stdin.buffer.read(2049)' in source and 'sys.stdout.write' in source
        assert not any(isinstance(node,ast.Call) and isinstance(node.func,ast.Name) and node.func.id in {'eval','exec','compile','__import__'} for node in ast.walk(tree))
    # No templates are imported or run. Stub algorithms intentionally raise until implemented.


def test_hidden_resource_paths_and_cross_owner_results_remain_inaccessible():
    class MockIO:
        async def execute(self,request):
            return decode_observation(O(S.EXITED,stdout=json.dumps(expected(request.problem_id,list(request.input))).encode(),exit_code=0))
    async def scenario():
        service=JudgeService();previous=dict(app.dependency_overrides)
        app.dependency_overrides[api.get_service]=lambda:service
        app.dependency_overrides[api.get_adapter]=lambda:MockIO() # explicit mock-only route exercise; no real admission bypass
        transport=httpx.ASGITransport(app=app,client=('127.0.0.1',100))
        try:
            async with httpx.AsyncClient(transport=transport,base_url='http://127.0.0.1') as owner,httpx.AsyncClient(transport=transport,base_url='http://127.0.0.1') as outsider:
                for path in ['/api/v2/cs/problems/min-heap/hidden','/api/v2/cs/problems/hidden.json','/app/cs/problems/hidden.json']:
                    response=await owner.get(path);assert response.status_code==404 and response.json()=={'detail':'Not Found'}
                invalid=await owner.post('/api/v2/cs/submit',json={'problemId':'not-a-problem','problemVersion':'1','language':'python3','sourceCode':'NOT EXECUTED'})
                assert invalid.status_code==422
                response=await owner.post('/api/v2/cs/submit',json={'problemId':'min-heap','problemVersion':'1','language':'python3','sourceCode':'NOT EXECUTED'});assert response.status_code==202
                ident=response.json()['submissionId'];await service.get(ident,service.records[ident].owner).task
                result=await owner.get('/api/v2/cs/submissions/'+ident);assert result.status_code==200 and result.json()['cases']==[]
                assert (await outsider.get('/api/v2/cs/submissions/'+ident)).status_code==404
                assert (await outsider.post('/api/v2/cs/submissions/'+ident+'/cancel',json={})).status_code==404
        finally:app.dependency_overrides.clear();app.dependency_overrides.update(previous);await service.close()
    asyncio.run(scenario())
