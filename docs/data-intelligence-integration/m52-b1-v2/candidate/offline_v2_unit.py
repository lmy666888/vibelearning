"""V2 offline only. Blocks network/process launches before candidate imports."""
import ast,copy,importlib.util,json,os,sys,tempfile,threading,unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

def prohibit(event,args):
    if event in ('socket.connect','socket.bind','socket.getaddrinfo','subprocess.Popen','os.system','os.posix_spawn','os.exec'):raise RuntimeError('v2_offline_external_execution_forbidden')
sys.addaudithook(prohibit)
import execute_plan as operator
import target,fixture_guards as guards,process_evidence as evidence,test_inventory_plugin as plugin
HERE=Path(__file__).resolve().parent

class FakeDB:
    def __init__(self,head='003',rowcount=1):self.head=head;self.rowcount=rowcount;self.calls=[];self.commits=0;self.rollbacks=0
    def execute(self,sql,args=()):
        self.calls.append((sql,args));self.rows=[]
        if sql.startswith('SELECT version_num'):self.rows=[] if self.head is None else [{'version_num':self.head}]
        elif sql.startswith('UPDATE public.alembic_version'):self.head=args[0]
        elif sql.startswith('DELETE FROM public.alembic_version'):self.head=None
        elif sql.startswith('INSERT INTO public.alembic_version'):self.head=args[0]
        return self
    def fetchall(self):return self.rows
    def commit(self):self.commits+=1
    def rollback(self):self.rollbacks+=1

class Fixtures(unittest.TestCase):
    def test_original27_functions_retained(self):
        old=ast.parse((target.REPO/'docs/data-intelligence-integration/m52-b1/prepared/integration_tests.py').read_text());new=ast.parse((HERE/'integration_tests.py').read_text())
        names=lambda t:{n.name for n in t.body if isinstance(n,ast.FunctionDef) and n.name.startswith('test_')}
        self.assertTrue(names(old)<names(new));self.assertEqual(len(names(old)),24);self.assertEqual(names(new)-names(old),{'test_production_housekeeping_removes_only_expired_v2_records'})
    def test_guarded_head_expected_before_mutation(self):
        db=FakeDB('004')
        with self.assertRaises(AssertionError):guards.move_head(db,'003','002')
        self.assertFalse(any(s.startswith(('UPDATE','DELETE','INSERT')) for s,_ in db.calls))
    def test_head_delete_has_predicate(self):
        db=FakeDB();guards.move_head(db,'003',None)
        self.assertIn(('DELETE FROM public.alembic_version WHERE version_num=%s',('003',)),db.calls)
        self.assertEqual(db.commits,1)
    def test_missing_stale_future_and_restored_head(self):
        db=FakeDB()
        for old,new in [('003','002'),('002','004'),('004',None),(None,'003')]:guards.move_head(db,old,new)
        self.assertEqual(db.head,'003');self.assertEqual(db.commits,4)
    def test_affected_rowcount_required(self):
        db=FakeDB(rowcount=0)
        with self.assertRaises(AssertionError):guards.move_head(db,'003',None)
        self.assertEqual(db.commits,0)
    def test_unique_registry_sentinel(self):
        a=guards.sentinel_values('a'*32);b=guards.sentinel_values('b'*32)
        self.assertNotEqual(a[0],b[0]);self.assertNotEqual(a[3],b[3])
        with self.assertRaises(ValueError):guards.sentinel_values('old-unscoped')
    def test_sentinel_delete_all_five_identifiers(self):
        db=FakeDB();values=guards.sentinel_values('a'*32);guards.remove_owned_sentinel(db,values)
        self.assertEqual(db.calls[0][1],values);self.assertEqual(db.calls[0][0].count('%s'),5)
    def test_denied_invitation_update_scoped(self):
        s=(HERE/'integration_tests.py').read_text();self.assertIn('UPDATE learning.invitations SET accepted_at=now() WHERE id=%s',s)
        self.assertNotIn('DELETE FROM public.alembic_version\'',s)
    def test_no_bff_housekeeping_proxy(self):
        s=(HERE/'integration_tests.py').read_text()
        self.assertNotIn('patch.object',s);self.assertNotIn('monkeypatch',s);self.assertNotIn('transaction_proxy',s)
        self.assertIn('BFFIdentity(db,provider',s);self.assertIn('httpx.MockTransport',s)
    def test_new_housekeeping_asserts_expired_and_live(self):
        s=(HERE/'integration_tests.py').read_text().split('def test_production_housekeeping_',1)[1]
        self.assertGreaterEqual(s.count('is None'),2);self.assertGreaterEqual(s.count('is not None'),2)
    def test_new_target_isolated(self):
        self.assertEqual(target.PORT,55435);self.assertEqual(target.DB,'vl_m52_b1_v2');self.assertNotEqual(str(target.ROOT),'/Users/mingyi/Documents/Codex/tmp-vl-m52b1-20261207-v1')
        self.assertEqual(len(set(target.ROLES.values())),4);self.assertIn('v2',str(target.PRIVATE))
    def test_credentials_different_and_identity_new_guard(self):
        s=(HERE/'execute_plan.py').read_text();self.assertIn('any(p==WRONG_PASSWORD for p in passwords.values())',s);self.assertIn('system_id==V1_SYSTEM_ID',s)
        self.assertIn('credential_hashes',(HERE/'target.py').read_text())
    def test_ast_syntax_and_import_only(self):
        for p in HERE.glob('*.py'):ast.parse(p.read_text(),filename=str(p))
        with patch('psycopg.connect',side_effect=AssertionError('offline connection forbidden')):
            spec=importlib.util.spec_from_file_location('v2_import_check',HERE/'integration_tests.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
            self.assertTrue(callable(m.test_wrong_password_rejected))

    def test_v2_wrong_password_success_still_fails(self):
        import pytest,psycopg
        from contextlib import contextmanager
        tree=ast.parse((HERE/'integration_tests.py').read_text());fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
        attested=[]
        @contextmanager
        def control(profile):attested.append(profile);yield object()
        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=control,state=lambda:dict(wrong_password_distinct=True),WRONG_PASSWORD=target.WRONG_PASSWORD,ROLES=target.ROLES,SOCKET=target.SOCKET,PORT=target.PORT)
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<v2-isolated-test>','exec'),ns)
        with patch.object(psycopg,'connect',return_value=object()):
            with self.assertRaises(pytest.fail.Exception):ns[fn.name]()
        self.assertEqual(attested,['runtime'])
    def test_v2_none_diagnostic_uses_exact_v2_target(self):
        import pytest,psycopg
        from contextlib import contextmanager
        tree=ast.parse((HERE/'integration_tests.py').read_text());fn=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='test_wrong_password_rejected')
        @contextmanager
        def control(_):yield object()
        ns=dict(pytest=pytest,connargs=lambda _:dict(passfile='synthetic-unused'),open_db=control,state=lambda:dict(wrong_password_distinct=True),WRONG_PASSWORD=target.WRONG_PASSWORD,ROLES=target.ROLES,SOCKET=target.SOCKET,PORT=target.PORT)
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'<v2-isolated-test>','exec'),ns)
        message='connection failed: connection to server on socket "'+str(target.SOCKET/('.s.PGSQL.'+str(target.PORT)))+'" failed: FATAL:  password authentication failed for user "'+target.ROLES['runtime']+'"'
        with patch.object(psycopg,'connect',side_effect=psycopg.OperationalError(message)) as connect:ns[fn.name]()
        self.assertEqual(connect.call_args.kwargs['password'],target.WRONG_PASSWORD)

class FakeProcess:
    def __init__(self,args,**kw):
        self.stdout_w=None;self.returncode=None
        a,b=os.pipe();c,d=os.pipe();self.stdout=os.fdopen(a,'rb',buffering=0);self.stderr=os.fdopen(c,'rb',buffering=0)
        def write():
            for _ in range(20):os.write(b,b'x'*1000);os.write(d,b'y'*1000)
            os.close(b);os.close(d);self.returncode=0
        self.thread=threading.Thread(target=write);self.thread.start()
    def poll(self):return self.returncode
    def wait(self,timeout=None):self.thread.join(timeout);return self.returncode
    def terminate(self):raise AssertionError('unexpected timeout')
    def kill(self):raise AssertionError('unexpected kill')

class Evidence(unittest.TestCase):
    def test_capture_drains_both_pipes_with_bounded_memory(self):
        result=evidence.bounded_capture(['synthetic-no-process'],env={},limit=128,popen=FakeProcess,timeout=3)
        self.assertEqual(result['returncode'],0);self.assertEqual(len(result['stdout']),128);self.assertEqual(len(result['stderr']),128)
        self.assertEqual(result['stdout_bytes'],20000);self.assertTrue(result['stderr_truncated'])
    def test_failure_receipt_before_propagation(self):
        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
            p=Path(tmp)/'result.json';result=dict(returncode=1,category='CHILD_NONZERO',stdout=b'password=synthetic-private\n27 passed, 1 failed in 1.0s',stderr=b'Authorization: Bearer synthetic-private')
            with self.assertRaises(evidence.ChildFailed) as e:evidence.persist_child(p,result,program='python',stage='tests')
            self.assertEqual(e.exception.returncode,1);saved=json.loads(p.read_text());self.assertEqual(saved['returncode'],1);self.assertNotIn('synthetic-private',p.read_text());self.assertEqual(p.stat().st_mode&0o777,0o600)
    def test_never_overwrite_earlier_evidence(self):
        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
            p=Path(tmp)/'x';p.write_text('original')
            with self.assertRaises(FileExistsError):evidence.persist_child(p,dict(returncode=0,category='SUCCESS',stdout=b'',stderr=b''),program='fake',stage='tests')
            self.assertEqual(p.read_text(),'original')
    def test_signal_and_timeout_not_success(self):
        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
            for i,(code,kind) in enumerate([(-9,'CHILD_NONZERO'),(0,'TIMEOUT')]):
                with self.assertRaises(evidence.ChildFailed) as e:evidence.persist_child(Path(tmp)/str(i),dict(returncode=code,category=kind,stdout=b'',stderr=b''),program='fake',stage='tests')
                self.assertEqual(e.exception.returncode,code)
    def test_timeout_terminates_only_supplied_child(self):
        import itertools
        made=[]
        class TimeoutChild:
            def __init__(self,args,**kw):
                a,self.b=os.pipe();c,self.d=os.pipe();self.stdout=os.fdopen(a,'rb',buffering=0);self.stderr=os.fdopen(c,'rb',buffering=0);self.returncode=None;self.signals=[];made.append(self)
            def poll(self):return self.returncode
            def terminate(self):self.signals.append('terminate');self.returncode=-15;os.close(self.b);os.close(self.d)
            def kill(self):self.signals.append('kill');self.returncode=-9
            def wait(self,timeout=None):return self.returncode
        clock=itertools.count()
        result=evidence.bounded_capture(['fake'],env={},timeout=0,popen=TimeoutChild,clock=lambda:next(clock))
        self.assertEqual(result['category'],'TIMEOUT');self.assertEqual(result['returncode'],-15);self.assertEqual(made[0].signals,['terminate'])
    def test_grant_byte_derivation_only_target_changes(self):
        original=(target.REPO/'docs/M52_ACTIVATION_GRANTS.sql').read_text()
        for old,new in {'vibelearning_beta':target.DB,'vl_migrator':target.ROLES['migration'],'vl_beta_app':target.ROLES['runtime'],'vl_beta_inviter':target.ROLES['inviter'],'55432':str(target.PORT)}.items():original=original.replace(old,new)
        self.assertEqual(original,(HERE/'disposable_grants.sql').read_text())
    def test_raw_numeric_and_secret_rows_omitted(self):
        self.assertEqual(evidence.safe_output('12345\nDSN=synthetic\npassword=synthetic')['text'],'')
    def test_exact28_and_zero_errors_skips_deselections(self):
        good=dict(collected=28,passed=28,failed=0,errors=0,skipped=0,deselected=0,not_executed=0,child_pytest_exit=0);operator.require_counts(good,28)
        for key in good:
            with self.assertRaises(ValueError):operator.require_counts({**good,key:999},28)
    def test_junit_required_and_real_failure_not_ignored(self):
        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
            p=Path(tmp)/'j.xml'
            with self.assertRaises(ValueError):operator.verify_junit(p,1)
            p.write_text('<testsuites><testcase name="test_fake"><failure/></testcase></testsuites>')
            with self.assertRaises(ValueError):operator.verify_junit(p,1)
            p.write_text('<testsuites><testcase name="test_fake"/></testsuites>');operator.verify_junit(p,1)
    def test_plugin_reports_actual_error_priority(self):
        plugin._reports={};plugin._deselected=0
        plugin.pytest_runtest_logreport(SimpleNamespace(nodeid='x',when='call',failed=False,skipped=False))
        plugin.pytest_runtest_logreport(SimpleNamespace(nodeid='x',when='teardown',failed=True,skipped=False))
        plugin.pytest_deselected(['x'])
        with tempfile.TemporaryDirectory(prefix='v2-offline-') as tmp:
            root=Path(tmp);(root/'evidence').mkdir()
            session=SimpleNamespace(testscollected=2,config=SimpleNamespace(option=SimpleNamespace(collectonly=False)),items=[SimpleNamespace(nodeid='x'),SimpleNamespace(nodeid='y')])
            with patch.object(plugin,'ROOT',root):plugin.pytest_sessionfinish(session,1)
            receipt=json.loads((root/'evidence/test-counts.json').read_text());self.assertEqual(receipt['errors'],1);self.assertEqual(receipt['passed'],0);self.assertEqual(receipt['deselected'],1);self.assertEqual(receipt['not_executed'],1)
    def test_snapshot_scope_all22_tables_and_quiescence(self):
        s=(HERE/'execute_plan.py').read_text();self.assertIn("n.nspname IN ('learning','ai_operations')",s);self.assertIn("c.relname='alembic_version'",s);self.assertIn("backend_type='client backend'",s);self.assertIn('restart-before.json',s)
    def test_no_operator_level_deletion_or_v1_continuation(self):
        s=(HERE/'execute_plan.py').read_text();tree=ast.parse(s)
        calls={n.func.attr for n in ast.walk(tree) if isinstance(n,ast.Call) and isinstance(n.func,ast.Attribute)}
        self.assertFalse(calls&{'unlink','rmtree','killpg'});self.assertNotIn('DROP DATABASE',s);self.assertNotIn('DROP ROLE',s);self.assertFalse(any(isinstance(n,(ast.Import,ast.ImportFrom)) and 'continuation' in ast.unparse(n).lower() for n in ast.walk(tree)))

if __name__=='__main__':unittest.main()
