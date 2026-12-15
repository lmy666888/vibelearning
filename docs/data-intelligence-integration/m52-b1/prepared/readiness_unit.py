"""Pure readiness checks only. Blocks all process/network/database execution."""
import ast,hashlib,importlib.util,json,sys,unittest
from pathlib import Path

def deny(event,args):
    if event in ('socket.connect','socket.bind','socket.getaddrinfo','subprocess.Popen','os.system','os.posix_spawn','os.exec'):raise RuntimeError('b1_readiness_external_execution_forbidden')
sys.addaudithook(deny)
HERE=Path(__file__).resolve().parent;REPO=HERE.parents[3]
spec=importlib.util.spec_from_file_location('b1_target',HERE/'target.py');target=importlib.util.module_from_spec(spec);spec.loader.exec_module(target)

class Readiness(unittest.TestCase):
    def test_exact_isolated_target(self):
        self.assertEqual(target.PORT,55434);self.assertEqual(target.DB,'vl_m52_b1')
        self.assertNotIn(str(target.ROOT),['/Users/mingyi/.local/share/vibelearning-ai/postgres17','/Users/mingyi/.local/share/vibelearning-academic/part3/postgres17'])
        self.assertEqual(len(set(target.ROLES.values())),4)
    def test_no_production_guard_mutation_or_import(self):
        source=(HERE/'execute_plan.py').read_text()
        self.assertNotIn('patch.object',source);self.assertNotIn('monkeypatch',source)
        self.assertNotIn('configured_runtime(',source)
    def test_grant_derivation_only_exact_identifiers(self):
        source=(REPO/'docs/M52_ACTIVATION_GRANTS.sql').read_text()
        mapping=json.loads((HERE.parent/'GRANT_DERIVATION.json').read_text())['only_replacements']
        for old,new in mapping.items():source=source.replace(old,new)
        self.assertEqual(source,(HERE/'disposable_grants.sql').read_text())
    def test_grant_security_clauses_preserved(self):
        sql=(HERE/'disposable_grants.sql').read_text()
        for clause in ('BEGIN;','COMMIT;','relforcerowsecurity','pg_auth_members','pg_shdepend','pg_default_acl','UPDATE(state_version,state,ended_at)',"IS DISTINCT FROM '003'","current_setting('port')<>'55434'",'has_any_column_privilege'):
            self.assertIn(clause,sql)
    def test_all_prepared_python_syntax(self):
        for p in HERE.glob('*.py'):ast.parse(p.read_text(),filename=str(p))
    def test_no_destructive_filesystem_cleanup(self):
        source=(HERE/'execute_plan.py').read_text();tree=ast.parse(source)
        called={n.func.attr for n in ast.walk(tree) if isinstance(n,ast.Call) and isinstance(n.func,ast.Attribute)}
        self.assertFalse(called&{'rmtree','unlink','kill','killpg'})
        self.assertNotIn('DROP DATABASE',source);self.assertNotIn('DROP ROLE',source)
    def test_no_db_or_lifecycle_at_import(self):
        for name in ('target.py','execute_plan.py','integration_tests.py'):
            t=ast.parse((HERE/name).read_text())
            # Calls at top level are static Path construction, decorators and
            # sys.path insertion only. Driver connects live inside functions.
            for node in t.body:
                if isinstance(node,ast.Expr) and isinstance(node.value,ast.Call):
                    self.assertNotIn(ast.unparse(node.value.func),('psycopg.connect','subprocess.run','main'))
    def test_matrix_prepared_functions_exist(self):
        tree=ast.parse((HERE/'integration_tests.py').read_text())
        funcs={n.name for n in tree.body if isinstance(n,ast.FunctionDef)}
        for name in ('test_database_cross_user_tenant_and_no_context','test_pool_local_context_reset','test_concurrent_delete_and_ingest_no_resurrection','test_four_activity_evidence_export','test_production_target_guard_still_rejects_disposable'):
            self.assertIn(name,funcs)

if __name__=='__main__':unittest.main()
