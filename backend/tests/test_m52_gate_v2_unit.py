"""Standalone, stdlib-only Gate DB tests. Never run DB fixtures/conftest.

Run with unittest discover, not the existing PostgreSQL pytest suites. The audit
hook is installed before loading production code and rejects network/process
execution, including Unix-socket connections and PostgreSQL child processes.
Temporary files contain synthetic placeholders, never actual credentials.
"""
import ast
import importlib.util
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch


def no_external_execution(event, args):
    if event in ('socket.connect', 'socket.bind', 'socket.getaddrinfo',
                 'subprocess.Popen', 'os.system', 'os.posix_spawn', 'os.exec'):
        raise RuntimeError('isolated_test_external_execution_forbidden')


sys.addaudithook(no_external_execution)
ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('gate_under_test', ROOT / 'backend/app/learning_sync/local_gate.py')
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class Profiles(unittest.TestCase):
    def profile(self, name='runtime'):
        database, role = gate.PROFILES[name]
        return dict(host=str(gate.SOCKET), port='55432', dbname=database, user=role)

    def test_four_explicit_profiles(self):
        for name in gate.PROFILES:
            self.assertEqual(gate.connection_parameters(self.profile(name), name, {})['hostaddr'], '')

    def test_wrong_socket(self):
        p=self.profile();p['host']='127.0.0.1'
        with self.assertRaises(gate.GateError):gate.connection_parameters(p,'runtime',{})

    def test_wrong_port(self):
        for port in ('5432','5433','','55432,5432'):
            p=self.profile();p['port']=port
            with self.assertRaises(gate.GateError):gate.connection_parameters(p,'runtime',{})

    def test_wrong_database(self):
        p=self.profile();p['dbname']='postgres'
        with self.assertRaises(gate.GateError):gate.connection_parameters(p,'runtime',{})

    def test_wrong_role(self):
        p=self.profile();p['user']='vl_bootstrap'
        with self.assertRaises(gate.GateError):gate.connection_parameters(p,'runtime',{})

    def test_no_defaults(self):
        with self.assertRaises(gate.GateError):gate.connection_parameters({},'runtime',{})

    def test_extras_and_passwords_redacted(self):
        for key in ('password','hostaddr','service','options','passfile'):
            p={**self.profile(),key:'SYNTHETIC_SENTINEL'}
            with self.assertRaises(gate.GateError) as caught:gate.connection_parameters(p,'runtime',{})
            self.assertNotIn('SYNTHETIC_SENTINEL',str(caught.exception))
            self.assertNotIn('host=',str(caught.exception))

    def test_inherited_libpq_rejected(self):
        for key in ('PGHOST','PGHOSTADDR','PGPORT','PGSERVICE','PGSERVICEFILE','PGPASSWORD','PGPASSFILE','PGOPTIONS','PGDATABASE','PGUSER','PGSYSCONFDIR'):
            with self.assertRaises(gate.GateError):gate.connection_parameters(self.profile(),'runtime',{key:'SYNTHETIC_SENTINEL'})

    def test_unknown_profile(self):
        with self.assertRaises(gate.GateError):gate.connection_parameters({},'unknown',{})

    def test_credential_separation(self):
        self.assertEqual(len(set(gate.PASSFILES.values())),4)
        for name in ('inviter','migration','bootstrap'):
            with self.assertRaises(gate.GateError):gate.credential_path(name)


class Paths(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name).resolve();self.root.chmod(0o700)
        self.addCleanup(self.tmp.cleanup)

    def file(self, name='synthetic'):
        p=self.root/name;p.write_text('synthetic-placeholder');p.chmod(0o600);return p

    def test_private_directory(self):gate.checked_path(self.root,directory=True)
    def test_private_file(self):gate.checked_path(self.file())
    def test_missing_new_file(self):self.assertIsNone(gate.checked_path(self.root/'absent',absent=True))
    def test_existing_file_refused(self):
        with self.assertRaises(gate.GateError):gate.checked_path(self.file(),absent=True)
    def test_existing_directory_refused(self):
        with self.assertRaises(gate.GateError):gate.checked_path(self.root,absent=True)
    def test_symlink(self):
        p=self.root/'link';p.symlink_to(self.file())
        with self.assertRaises(gate.GateError):gate.checked_path(p)
    def test_dangling_symlink(self):
        p=self.root/'link';p.symlink_to(self.root/'absent')
        with self.assertRaises(gate.GateError):gate.checked_path(p,absent=True)
    def test_ancestor_symlink(self):
        p=self.root/'link';p.symlink_to(self.root,target_is_directory=True)
        with self.assertRaises(gate.GateError):gate.checked_path(p/'missing',absent=True)
    def test_unsafe_file_mode(self):
        p=self.file();p.chmod(0o644)
        with self.assertRaises(gate.GateError):gate.checked_path(p)
    def test_unsafe_parent(self):
        p=self.file();self.root.chmod(0o777)
        with self.assertRaises(gate.GateError):gate.checked_path(p)
        self.root.chmod(0o700)
    def test_wrong_owner(self):
        with self.assertRaises(gate.GateError):gate.checked_path(self.file(),uid=os.getuid()+10000)
    def test_hardlink(self):
        p=self.file();(self.root/'hardlink').hardlink_to(p)
        with self.assertRaises(gate.GateError):gate.checked_path(p)
    def test_runtime_only_passfile(self):
        p=self.file('runtime.pgpass')
        p.write_text(f'{gate.SOCKET}:55432:vibelearning_beta:vl_beta_app:SYNTHETIC_ONLY\n')
        with patch.object(gate,'PRIVATE',self.root),patch.dict(gate.PASSFILES,runtime=p):
            self.assertEqual(gate.credential_path('runtime'),str(p))
            p.write_text(p.read_text()+'unrelated:55432:vibelearning_beta:vl_beta_inviter:SYNTHETIC_ONLY\n')
            with self.assertRaises(gate.GateError):gate.credential_path('runtime')


class States(unittest.TestCase):
    def test_fresh(self):self.assertEqual(gate.classify_state([False]*4),'FRESH')
    def test_partial(self):
        for present in ([True,False],[True,True]):self.assertEqual(gate.classify_state(present),'PARTIAL')
    def test_restart_requires_verified_attestation(self):self.assertEqual(gate.classify_state([True]*4,verified_restart=True),'RESTART')
    def test_unknown_overrides_restart(self):self.assertEqual(gate.classify_state([True],verified_restart=True,unexpected=True),'UNKNOWN')
    def test_binary_evidence(self):gate.validate_binary_evidence(dict(major=17,resolved_bin='/opt/homebrew/Cellar/postgresql@17/17.11/bin',sha256='a'*64))
    def test_wrong_binary_and_version(self):
        for major,path in ((18,'/opt/homebrew/Cellar/postgresql@17/17.11/bin'),(17,'/usr/bin'),(17,'/opt/homebrew/Cellar/postgresql@18/18/bin')):
            with self.assertRaises(gate.GateError):gate.validate_binary_evidence(dict(major=major,resolved_bin=path,sha256='a'*64))

    def test_filesystem_inventory_never_initializes_or_mints_receipt(self):
        with tempfile.TemporaryDirectory() as name:
            root=Path(name).resolve();root.chmod(0o700)
            data=root/'store'/'data';private=root/'private';sock=root/'socket'
            with patch.multiple(gate,DATA=data,SOCKET=sock,LOG=root/'store'/'postgres.log',PRIVATE=private,RECEIPT=private/'receipt',PASSFILES={k:private/(k+'.pgpass') for k in gate.PROFILES}):
                evidence=dict(major=17,resolved_bin='/opt/homebrew/Cellar/postgresql@17/17.11/bin',sha256='a'*64)
                self.assertEqual(gate.filesystem_preflight(evidence),'FRESH')
                self.assertEqual(list(root.iterdir()),[])
                sock.mkdir(mode=0o700)
                self.assertEqual(gate.filesystem_preflight(evidence),'PARTIAL')
                (sock/'unexpected').write_text('synthetic-nonsocket')
                self.assertEqual(gate.filesystem_preflight(evidence),'UNKNOWN')


class ConnectedTarget(unittest.TestCase):
    def row(self):return dict(database='vibelearning_beta',role='vl_beta_app',tcp=None,port='55432',listeners='',major=17,started=100,rolsuper=False,rolbypassrls=False,rolcreatedb=False,rolcreaterole=False,rolreplication=False,memberships=False,owns_objects=False)
    def verify(self,row):
        class Fake:
            def execute(self,sql):return self
            def fetchone(self):return row
        with patch.object(gate,'validate_live_files',return_value=100):gate.verify_connection(Fake(),'runtime')
    def test_match(self):self.verify(self.row())
    def test_each_target_dimension_fails_closed(self):
        for key,value in dict(database='postgres',role='vl_bootstrap',tcp='127.0.0.1',port='5432',listeners='localhost',major=18,started=101,rolsuper=True,rolbypassrls=True,rolcreatedb=True,rolcreaterole=True,rolreplication=True,memberships=True,owns_objects=True).items():
            with self.assertRaises(gate.GateError):self.verify({**self.row(),key:value})
    def test_missing_identity_fails_before_sql(self):
        class Fake:
            def execute(self,sql):raise AssertionError('SQL reached')
        with patch.object(gate,'validate_live_files',side_effect=gate.GateError('gate_cluster_identity_unverified')):
            with self.assertRaises(gate.GateError):gate.verify_connection(Fake(),'runtime')


class StaticContract(unittest.TestCase):
    def text(self,path):return (ROOT/path).read_text()
    def test_no_table_wide_update(self):
        import re
        sql=self.text('docs/M52_ACTIVATION_GRANTS.sql')
        self.assertFalse(re.search(r'GRANT[^;]*\bUPDATE\s*(?:,|ON)',sql))
        for cols,table in [('state_version,state,ended_at','learning_sessions'),('progress_version,last_activity_at,derived_state','learning_progress'),('count','rate_counters'),('language,updated_at','user_preferences'),('revoked_at','invitations')]:
            self.assertIn(f'UPDATE({cols}) ON learning.{table}',sql)
    def test_grant_boundary_guards(self):
        sql=self.text('docs/M52_ACTIVATION_GRANTS.sql')
        for guard in ('pg_auth_members','pg_shdepend','attacl','pg_default_acl','has_any_column_privilege','relforcerowsecurity','UPDATE(expires_at)','UPDATE(generation)'):
            self.assertIn(guard,sql)
    def test_guard_before_runtime_pool(self):
        s=self.text('backend/app/learning_sync/account_config.py')
        for guard in ('connection_parameters(','credential_path(','validate_live_files()'):
            self.assertLess(s.index(guard),s.index("db=PostgresDatabase("))
        self.assertIn("connection_guard=lambda connection:verify_connection(connection,'runtime')",s)
    def test_guard_before_inviter_connect_and_write(self):
        s=self.text('backend/app/learning_sync/invite_admin.py')
        self.assertLess(s.index('connection_parameters('),s.index('psycopg.connect('))
        self.assertLess(s.index("verify_connection(db,'inviter')"),s.index("db.execute('SET"))
        self.assertIn('password=password',s);self.assertNotIn('passfile=',s)
    def test_module_has_no_database_or_process_import(self):
        tree=ast.parse(self.text('backend/app/learning_sync/local_gate.py'))
        modules={n.names[0].name for n in ast.walk(tree) if isinstance(n,ast.Import)}
        self.assertTrue(modules <= {'json','os','stat'})
    def test_dynamic_progress_columns_match_grants(self):
        import re
        source=self.text('backend/app/learning_sync/account_repository.py')
        tree=ast.parse(source)
        fields=next(ast.literal_eval(n.value) for n in ast.walk(tree)
                    if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='fields' for t in n.targets))
        sql=self.text('docs/M52_ACTIVATION_GRANTS.sql')
        match=re.search(r'GRANT UPDATE\(([^)]+)\) ON learning.lesson_progress',sql,re.S)
        self.assertEqual(set(match[1].replace(' ','').replace('\n','').split(',')),set(fields)|{'last_activity_at'})
    def test_fresh_inventory_covers_non_table_objects(self):
        sql=self.text('docs/M52_GATE_DB_PREFLIGHT.sql')
        for catalog in ('pg_shdepend','pg_proc','pg_type','pg_extension','pg_default_acl','pg_event_trigger','pg_foreign_server','pg_publication','pg_subscription','pg_largeobject_metadata','pg_seclabel','pg_db_role_setting'):
            self.assertIn(catalog,sql)
        self.assertIn('BEGIN READ ONLY;',sql)
        self.assertIn('migration_history_is_not_fresh',sql)
    def test_guard_precedes_transaction_business_sql(self):
        source=self.text('backend/app/learning_sync/postgres.py')
        self.assertLess(source.index('self.connection_guard(db)'),source.index("role=db.execute("))
    def test_network_and_process_execution_are_blocked(self):
        with socket.socket(socket.AF_UNIX) as s:
            with self.assertRaises(RuntimeError):s.connect('/nonexistent-synthetic-socket')
        with self.assertRaises(RuntimeError):subprocess.run(['NEVER_EXECUTE'])


if __name__=='__main__':unittest.main()
