"""Standalone offline tests. No DB fixtures, sockets, processes or provider calls."""
import ast
from contextlib import contextmanager
import json
from pathlib import Path
import sys,tempfile,unittest
from unittest.mock import patch

def prohibit(event,args):
    if event in ('socket.connect','socket.bind','socket.getaddrinfo','subprocess.Popen','os.system','os.posix_spawn','os.exec'):raise RuntimeError('r1_offline_external_execution_forbidden')
sys.addaudithook(prohibit)
import psycopg,pytest
from auth_diagnostics import is_password_rejection
from continuation_protocol import *
ROLE='vl_m52b1_app';SOCK='/Users/mingyi/.local/run/vl-m52b1-20261207-v1/.s.PGSQL.55434'
TEXT=f'connection failed: connection to server on socket "{SOCK}" failed: FATAL:  password authentication failed for user "{ROLE}"'

class Diagnostics(unittest.TestCase):
    def classify(self,error,attested=True):return is_password_rejection(error,role=ROLE,socket_path=SOCK,target_attested=attested)
    def test_accept_actual_shaped_none_sqlstate(self):self.assertTrue(self.classify(psycopg.OperationalError(TEXT)))
    def test_accept_28p01_with_attested_context(self):self.assertTrue(self.classify(psycopg.errors.InvalidPassword('password authentication failed')))
    def test_require_independent_attestation(self):self.assertFalse(self.classify(psycopg.errors.InvalidPassword(TEXT),False))
    def test_require_actual_operational_error_type(self):self.assertFalse(self.classify(ValueError(TEXT)))
    def test_missing_socket(self):self.assertFalse(self.classify(psycopg.OperationalError(f'FATAL: password authentication failed for user "{ROLE}"')))
    def test_unreachable(self):self.assertFalse(self.classify(psycopg.OperationalError(f'connection to server on socket "{SOCK}" failed: No such file or directory')))
    def test_timeout(self):self.assertFalse(self.classify(psycopg.OperationalError(f'connection to server on socket "{SOCK}" failed: timeout expired')))
    def test_wrong_socket(self):self.assertFalse(self.classify(psycopg.OperationalError(TEXT.replace(SOCK,SOCK+'.other'))))
    def test_wrong_role(self):self.assertFalse(self.classify(psycopg.OperationalError(TEXT.replace(ROLE,ROLE+'_other'))))
    def test_wrong_socket_even_with_28p01(self):self.assertFalse(self.classify(psycopg.errors.InvalidPassword(TEXT.replace(SOCK,SOCK+'.other'))))
    def test_wrong_role_even_with_28p01(self):self.assertFalse(self.classify(psycopg.errors.InvalidPassword(TEXT.replace(ROLE,ROLE+'_other'))))
    def test_unexpected_sqlstate(self):
        class Other(psycopg.OperationalError):sqlstate='08006'
        self.assertFalse(self.classify(Other(TEXT)))
    def test_unrelated_operational_error(self):self.assertFalse(self.classify(psycopg.OperationalError('unrelated error')))
    def test_no_error_is_not_rejection(self):self.assertFalse(self.classify(None))
    def test_substring_spoof_or_multiple_target_lines(self):self.assertFalse(self.classify(psycopg.OperationalError('prefix '+TEXT+'\n'+TEXT)))
    def test_bounds(self):self.assertFalse(self.classify(psycopg.OperationalError(TEXT+' '*5000)))
    def test_actual_candidate_test_rejects_wrong_password_success(self):
        # Execute only this AST-extracted test with all connection functions fake.
        tree=ast.parse(Path(__file__).with_name('integration_tests.py').read_text())
        fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
        checked=[]
        @contextmanager
        def fake_attestation(profile):checked.append(profile);yield object()
        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=fake_attestation,ROLES={'runtime':ROLE},SOCKET=Path(SOCK).parent,PORT=55434)
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<isolated-test-function>','exec'),ns)
        with patch.object(psycopg,'connect',return_value=object()) as connect:
            with self.assertRaises(pytest.fail.Exception):ns[fn.name]()
            connect.assert_called_once()
        self.assertEqual(checked,['runtime'])
    def test_actual_candidate_test_accepts_observed_rejection_without_connecting(self):
        tree=ast.parse(Path(__file__).with_name('integration_tests.py').read_text());fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
        @contextmanager
        def attest(_):yield object()
        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=attest,ROLES={'runtime':ROLE},SOCKET=Path(SOCK).parent,PORT=55434)
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<isolated-test-function>','exec'),ns)
        with patch.object(psycopg,'connect',side_effect=psycopg.OperationalError(TEXT)):ns[fn.name]()

class Protocol(unittest.TestCase):
    def initial(self):return initial_attempt(original_plan_sha='a'*64,original_failure_sha='b'*64,continuation_plan_sha='c'*64,attempt_id='r1-offline')
    def test_blocked_fixture_review_cannot_start(self):
        with self.assertRaises(ValueError):advance(self.initial(),STEPS[0],passed=True,execution_approved=True,blocking_decisions=['unapproved isolation'])
    def test_no_execution_approval(self):
        with self.assertRaises(ValueError):advance(self.initial(),STEPS[0],passed=True,execution_approved=False,blocking_decisions=[])
    def test_failed_attempt_cannot_resume_as_pass(self):
        x=advance(self.initial(),STEPS[0],passed=False,execution_approved=True,blocking_decisions=[])
        with self.assertRaises(ValueError):advance(x,STEPS[0],passed=True,execution_approved=True,blocking_decisions=[])
    def test_reject_out_of_order_stage(self):
        with self.assertRaises(ValueError):advance(self.initial(),STEPS[2],passed=True,execution_approved=True,blocking_decisions=[])
    def test_exact27_required(self):
        good=dict(collected=27,passed=27,failed=0,errors=0,skipped=0,deselected=0);require_all27(good)
        for k,v in [('passed',26),('failed',1),('skipped',1),('errors',1),('deselected',1)]:
            with self.assertRaises(ValueError):require_all27({**good,k:v})
    def test_identity_no_unrelated_targets(self):
        expected={k:k for k in ('system_id','root','data','socket','port','database','uid','root_inode','root_device','data_inode','data_device','config_hashes','binary_hashes')}
        actual={**expected,'tcp_enabled':False,'running':False};require_target(actual,expected,running=False)
        for key in expected:
            with self.assertRaises(ValueError):require_target({**actual,key:'other'},expected,running=False)
        with self.assertRaises(ValueError):require_target({**actual,'tcp_enabled':True},expected,running=False)
    def test_output_redaction_and_bounds(self):
        x=sanitize_output('password=synthetic-private\nAuthorization: Bearer synthetic-private\n26 passed, 1 failed in 1.2s\n'+('x'*50000))
        self.assertNotIn('synthetic-private',x['text']);self.assertTrue(x['truncated']);self.assertLessEqual(len(x['text']),32768)
    def test_nonzero_code_persisted_before_raise_and_junit_kept(self):
        with tempfile.TemporaryDirectory(prefix='r1-offline-unit-') as name:
            p=Path(name);xml=p/'actual.xml';xml.write_text('<testsuites><testsuite><testcase name="test_example"><failure message="synthetic-private"/></testcase></testsuite></testsuites>');before=xml.read_bytes()
            with self.assertRaises(ChildStageFailed) as e:record_child_result(p,returncode=1,stdout='26 passed, 1 failed in 1.2s',stderr='secret=synthetic-private',junit_source=xml)
            self.assertEqual(e.exception.returncode,1);receipt=json.loads((p/'child-result.json').read_text());self.assertEqual(receipt['returncode'],1)
            self.assertEqual(xml.read_bytes(),before);self.assertNotIn('synthetic-private',json.dumps(receipt));self.assertEqual(receipt['junit_cases'][0]['status'],'FAIL')
    def test_missing_junit_does_not_lose_child_code(self):
        with tempfile.TemporaryDirectory(prefix='r1-offline-unit-') as name:
            p=Path(name)
            with self.assertRaises(ChildStageFailed):record_child_result(p,returncode=2,stdout='',stderr='',junit_source=p/'absent.xml')
            self.assertEqual(json.loads((p/'child-result.json').read_text())['returncode'],2)
    def test_numeric_row_is_not_logged(self):
        self.assertEqual(sanitize_output('123456789')['text'],'')
    def test_signal_code_not_suppressed(self):
        with tempfile.TemporaryDirectory(prefix='r1-offline-unit-') as name:
            with self.assertRaises(ChildStageFailed) as e:record_child_result(Path(name),returncode=-9,stdout='',stderr='',junit_source=None)
            self.assertEqual(e.exception.returncode,-9)

if __name__=='__main__':unittest.main()
