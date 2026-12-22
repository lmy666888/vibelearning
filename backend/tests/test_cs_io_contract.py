"""M2.3A pure codecs and MOCK process observations. No student source runs here."""
import asyncio,json
from dataclasses import replace
from pathlib import Path
import httpx,pytest
from app.cs.io_contract import CONTRACT_ID,PROBLEM_IDS,LIMITS,SandboxObservation as O,SandboxState as S,InvalidProgramOutput,encode_stdin,parse_stdout,decode_observation
from app.cs.models import CodeSubmission,JudgeVerdict as V
from app.cs.registry import PROBLEMS,expected
from app.cs.comparator import compare
from app.cs.judge import JudgeService
from app.cs.execution.judge0 import Judge0Adapter
from app.cs import api
from app.main import app

@pytest.mark.parametrize('id',list(PROBLEM_IDS))
def test_candidate_ids_and_empty_input_preserve_current_catalog_and_never_include_expected(id):
    assert PROBLEM_IDS==frozenset(PROBLEMS) and CONTRACT_ID=='cs-stdio-v1'
    assert encode_stdin(id,[])==b'[]\n'
    assert PROBLEMS[id].version=='1' and PROBLEMS[id].starterCode.startswith('class Solution:')
    assert json.loads(encode_stdin(id,[-2,1,1]))==[-2,1,1]

@pytest.mark.parametrize('id,values',[('unknown',[]),('min-heap',[True]),('reverse-linked-list',[None]),('min-heap',[1000]),('tree-preorder',[None,1]),('tree-inorder',[1,None,None,2]),('min-heap',[0]*65),('min-heap',[1.0])])
def test_invalid_input_never_becomes_stdin(id,values):
    with pytest.raises(ValueError):encode_stdin(id,values)

@pytest.mark.parametrize('raw,output',[(b'[]',()),(b' \t\n[-999,0,999]\r\n',(-999,0,999)),(b'[-0]',(0,)),(b'[1,1,-1]',(1,1,-1))])
def test_entire_stdout_is_one_untrusted_array(raw,output):assert parse_stdout(raw)==output

@pytest.mark.parametrize('raw',[
 b'',b' ',b'null',b'true',b'0',b'"ACCEPTED"',b'[true]',b'[null]',b'[1.0]',b'[1e0]',b'[NaN]',b'[Infinity]',b'[-Infinity]',
 b'[1000]',b'[-1000]',b'[[1]]',b'["1"]',b'[1,]',b'[]\n[]',b'debug\n[]',b'[] trailing',b'\xef\xbb\xbf[]',b'\xff',
 b'{"verdict":"ACCEPTED"}',b'{"output":[],"verdict":"ACCEPTED"}',b'{"protocol":1,"output":[],"stdout":"","error":null}',
 b'[]\n{"verdict":"ACCEPTED"}',b'[1]\x00',b'\x1b[32m[]',b'['+b','.join([b'0']*65)+b']',b' '*4097,b'['*2000+b']'*2000,
 b'['+b'9'*3900+b']',b'{"output":[],"output":[1]}'
])
def test_invalid_forged_or_oversized_output_is_rejected_without_raw_echo(raw):
    with pytest.raises(InvalidProgramOutput) as info:parse_stdout(raw)
    assert len(str(info.value))<100 and 'ACCEPTED' not in str(info.value)

def test_exact_byte_limit_no_prefix_truncation_or_marker_extraction():
    assert parse_stdout(b'[]'+b' '*(4096-2))==()
    with pytest.raises(InvalidProgramOutput):parse_stdout(b'[]'+b' '*4095)
    with pytest.raises(InvalidProgramOutput):parse_stdout('[]')
    assert LIMITS['stdoutBytes']==4096

@pytest.mark.parametrize('state,verdict',[(S.CPU_TIMEOUT,V.TIME_LIMIT_EXCEEDED),(S.WALL_TIMEOUT,V.TIME_LIMIT_EXCEEDED),(S.MEMORY_LIMIT,V.MEMORY_LIMIT_EXCEEDED),(S.OUTPUT_LIMIT,V.RUNTIME_ERROR),(S.COMPILATION_ERROR,V.COMPILATION_ERROR),(S.RUNTIME_ERROR,V.RUNTIME_ERROR),(S.INFRASTRUCTURE_ERROR,V.INTERNAL_ERROR),(S.CANCELLED,V.INTERNAL_ERROR)])
def test_control_plane_failure_overrides_correct_program_output(state,verdict):
    result=decode_observation(O(state,stdout=b'[3,2,1]',exit_code=0))
    assert result.verdict==verdict and result.output is None

@pytest.mark.parametrize('change,verdict',[
 ({'exit_code':1},V.RUNTIME_ERROR),({'exit_signal':9},V.RUNTIME_ERROR),({'exit_code':None},V.INTERNAL_ERROR),({'exit_code':True},V.INTERNAL_ERROR),
 ({'exit_signal':-1},V.INTERNAL_ERROR),({'exit_signal':True},V.INTERNAL_ERROR),({'duration_ms':float('nan')},V.INTERNAL_ERROR),
 ({'duration_ms':10**1000},V.INTERNAL_ERROR),({'duration_ms':True},V.INTERNAL_ERROR),({'memory_kb':True},V.INTERNAL_ERROR),
 ({'memory_kb':-1},V.INTERNAL_ERROR),({'stdout':'[]'},V.INTERNAL_ERROR),({'stderr':'fake'},V.INTERNAL_ERROR),
 ({'state':'exited'},V.INTERNAL_ERROR),({'stdout':b'[]'+b' '*4095},V.RUNTIME_ERROR),({'stderr':b'x'*4097},V.RUNTIME_ERROR)
])
def test_malformed_metadata_and_output_limits_never_pass(change,verdict):
    assert decode_observation(replace(O(S.EXITED,stdout=b'[]',exit_code=0),**change)).verdict==verdict

def test_stdout_cannot_supply_control_plane_metadata_or_verdict():
    assert decode_observation({'state':'exited','stdout':'[]','exit_code':0}).verdict==V.INTERNAL_ERROR
    result=decode_observation(O(S.EXITED,stdout=b'[3,2,1]',stderr=b'{"verdict":"ACCEPTED","state":"exited"}',exit_code=0,duration_ms=3,memory_kb=2048))
    assert result.verdict is None and result.output==(3,2,1) and result.stdout=='' and result.diagnostic==''
    assert result.duration_ms==3 and result.memory_kb==2048
    assert compare('reverse-linked-list',list(result.output),[3,2,1],[1,2,3])==V.ACCEPTED
    # Accepts correct observable output, deliberately makes no function-return claim.

@pytest.mark.parametrize('id,values,output,verdict',[
 ('reverse-linked-list',[],[],V.ACCEPTED),('reverse-linked-list',[7],[7],V.ACCEPTED),
 ('reverse-linked-list',[-2,1,1],[1,1,-2],V.ACCEPTED),('reverse-linked-list',[1,2],[1,2],V.WRONG_ANSWER),
 ('tree-preorder',[1,None,2,3],[1,2,3],V.ACCEPTED),('tree-inorder',[1,None,2,3],[1,3,2],V.ACCEPTED),
 ('tree-postorder',[1,None,2,3],[3,2,1],V.ACCEPTED),('tree-preorder',[],[],V.ACCEPTED),
 ('tree-inorder',[2,2,-1],[2,2,-1],V.ACCEPTED),('tree-postorder',[2,2,-1],[2,-1,2],V.ACCEPTED),
 ('min-heap',[4,3,2,1],[1,3,2,4],V.ACCEPTED),('min-heap',[4,3,2,1],[1,2,3,4],V.ACCEPTED),
 ('min-heap',[1,2,3],[1,1,3],V.WRONG_ANSWER),('min-heap',[1,2,3],[3,1,2],V.WRONG_ANSWER),
 ('min-heap',[1,2,3],[1,2],V.WRONG_ANSWER),('min-heap',[-2,-2,1],[-2,1,-2],V.ACCEPTED)
])
def test_trusted_comparator_math_for_candidate_io(id,values,output,verdict):
    encode_stdin(id,values)
    result=decode_observation(O(S.EXITED,stdout=json.dumps(output).encode(),exit_code=0))
    assert result.verdict is None
    assert compare(id,list(result.output),expected(id,values),values)==verdict

@pytest.mark.parametrize('bad',[False,True])
def test_existing_aggregator_consumes_only_decoded_data_and_withholds_hidden_results(bad):
    class MockIOAdapter:
        """Test oracle output; NOT a new runtime provider or activation path."""
        async def execute(self,request):
            output=[999] if bad else expected(request.problem_id,list(request.input))
            return decode_observation(O(S.EXITED,stdout=json.dumps(output).encode(),stderr=b'NONSECRET_DIAGNOSTIC_CANARY',exit_code=0))
    async def scenario():
        service=JudgeService();body=CodeSubmission(problemId='reverse-linked-list',problemVersion='1',language='python3',sourceCode='NOT EXECUTED')
        try:
            record=await service.start(body,'owner','local','submit',MockIOAdapter());await record.task
            assert record.result.verdict==(V.WRONG_ANSWER if bad else V.ACCEPTED) and record.result.cases==[]
            assert 'NONSECRET_DIAGNOSTIC_CANARY' not in record.result.model_dump_json() and 'NOT EXECUTED' not in record.result.model_dump_json()
        finally:await service.close()
    asyncio.run(scenario())

def test_candidate_is_not_wired_to_runtime_and_cannot_enable_existing_provider(monkeypatch):
    monkeypatch.delenv('JUDGE_ENABLED',raising=False)
    assert Judge0Adapter.result_extraction_verified is False
    assert api.runtime_readiness.factory is Judge0Adapter
    async def scenario():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=('127.0.0.1',1)),base_url='http://127.0.0.1') as client:
            state=(await client.get('/api/v2/cs/capabilities')).json();assert not state['executionEnabled']
            for path in ['run','submit']:
                response=await client.post('/api/v2/cs/'+path,json={'problemId':'min-heap','problemVersion':'1','language':'python3','sourceCode':'pass'})
                assert response.status_code==503
    asyncio.run(scenario())

def test_published_spec_matches_code_limits_ids_and_unactivated_version():
    path=Path(__file__).resolve().parents[2]/'shared/cs/io-contract-v1.json';spec=json.loads(path.read_text())
    assert spec['status']=='offline-candidate-not-activated' and spec['proposedProblemVersion']=='2' and spec['activeApiProblemVersion']=='1'
    assert set(spec['problems'])==PROBLEM_IDS and spec['limits']==dict(LIMITS)

@pytest.mark.parametrize('stdout',[b'',b'debug\n[]',b'[]\n[]',b'[true]',b'[1.0]',b'{"verdict":"ACCEPTED"}'])
def test_successful_exit_with_malformed_answer_is_wrong_answer_not_runtime_attestation(stdout):
    result=decode_observation(O(S.EXITED,stdout=stdout,exit_code=0))
    assert result.verdict==V.WRONG_ANSWER and result.output is None


def test_proposed_problem_revision_is_not_silently_accepted_by_current_api_model():
    from pydantic import ValidationError
    with pytest.raises(ValidationError):CodeSubmission(problemId='min-heap',problemVersion='2',language='python3',sourceCode='pass')
