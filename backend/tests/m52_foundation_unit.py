"""Standalone pure/mocked contracts; never imports DB fixtures or app.main.

The process-wide audit hook intentionally requires a separate invocation.
All behavioral records and credentials below are synthetic in-memory fixtures.
"""
import ast
from contextlib import contextmanager
import copy
import importlib.util
import json
from pathlib import Path
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import patch


def block_external(event, args):
    if event in ('socket.connect', 'socket.bind', 'socket.getaddrinfo',
                 'subprocess.Popen', 'os.system', 'os.posix_spawn', 'os.exec'):
        raise RuntimeError('m52a_external_execution_forbidden')
    if event == 'import' and args[0].split('.')[0] in ('joblib', 'sklearn', 'numpy'):
        raise RuntimeError('m52a_model_import_forbidden')


sys.addaudithook(block_external)
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend'))
from app.learning_sync.runtime import LearningRuntime
from app.learning_sync.schema_contract import admits_head, expected_registry_rows, REGISTRY_COLUMNS
from app.learning_sync.account_contracts import CATALOG, SessionV2, checkpoint, expected_answer
from app.learning_sync.account_repository import AccountLearningService
from app.learning_sync.postgres import PostgresLearningService, EXPORT_COLUMNS
from app.learning_sync.service import SyncError
from app.learning_sync.contracts import Deletion

OWNER = SimpleNamespace(tenant_id='tenant-a', user_id='user-a', session_hash='synthetic-session')
OTHER = SimpleNamespace(tenant_id='tenant-a', user_id='user-b', session_hash='synthetic-other')


class Result:
    def __init__(self, rows): self.rows = rows
    def fetchone(self): return self.rows[0] if self.rows else None
    def fetchall(self): return self.rows


class ReadinessDB:
    def __init__(self, head='003', rows=None):
        self.head = head
        self.rows = [dict(zip(REGISTRY_COLUMNS, r)) for r in expected_registry_rows(CATALOG)] if rows is None else rows
        self.sql = []
    @contextmanager
    def transaction(self): yield self
    def execute(self, sql):
        self.sql.append(sql)
        return Result([{'version_num':self.head}] if self.head is not None else []) if 'alembic_version' in sql else Result(self.rows)


class Admission(unittest.TestCase):
    def runtime(self, db, account=True):
        identity = SimpleNamespace(authenticate_request=None) if account else SimpleNamespace()
        return LearningRuntime(identity, SimpleNamespace(database=db))
    def test_legacy_002_003_only(self):
        for head in ('002', '003'): self.assertTrue(self.runtime(ReadinessDB(head), False).readiness()['ready'])
    def test_unknown_heads_fail_closed(self):
        # 004 (M6.5 learning loop) and 005 (M7.1 job policies), both additive, are admitted; any later head still needs an explicit review.
        for head in (None, '', '001', '006', '999', '003x', '004x'):
            for account in (False, True):
                with self.assertRaises(SyncError) as e: self.runtime(ReadinessDB(head), account).readiness()
                self.assertEqual((e.exception.code,e.exception.status), ('migration_required',503))
    def test_account_rejects_002_before_registry_read(self):
        db=ReadinessDB('002')
        with self.assertRaises(SyncError): self.runtime(db).readiness()
        self.assertEqual(len(db.sql),1)
    def test_account_exact_four_rows(self):
        self.assertEqual(len(expected_registry_rows(CATALOG)),4)
        self.assertTrue(self.runtime(ReadinessDB()).readiness()['ready'])
    def test_registry_row_mapping_order_not_identity(self):
        db=ReadinessDB();db.rows=[dict(reversed(list(r.items()))) for r in db.rows]
        self.assertTrue(self.runtime(db).readiness()['ready'])
    def test_registry_missing_extra_wrong_revision_lesson_release_rejected(self):
        good=ReadinessDB().rows
        cases=[[],good[:-1],good+[dict(good[0],activity_id='unapproved')]]
        cases += [[dict(r,**{key:'unapproved'}) if i==0 else r for i,r in enumerate(good)] for key in ('content_revision','assessment_revision','lesson_id','release_id')]
        for rows in cases:
            with self.assertRaises(SyncError) as e:self.runtime(ReadinessDB(rows=rows)).readiness()
            self.assertEqual(e.exception.code,'content_registry_unavailable')
    def test_catalog_revision_edit_does_not_widen_runtime(self):
        changed={**CATALOG,'contentRevision':'2','assessmentRevision':'2'}
        self.assertEqual(expected_registry_rows(changed),expected_registry_rows(CATALOG))
    def test_schema_function_admits_no_future_head(self):
        self.assertFalse(admits_head('006',account=False));self.assertFalse(admits_head('006',account=True))
        self.assertTrue(admits_head('005',account=True))
        self.assertTrue(admits_head('004',account=True));self.assertFalse(admits_head('002',account=True))
    def test_session_unknown_revisions_and_activity_rejected(self):
        base=dict(version=2,sessionId='11111111-1111-4111-8111-111111111111',generation=0,activityId='reverse-linked-list',contentRevision='1',assessmentRevision='1')
        SessionV2.model_validate(base)
        for changes in ({'contentRevision':'2'},{'assessmentRevision':'2'},{'activityId':'min-heap'},{'userId':'forged'}):
            with self.assertRaises(ValueError):SessionV2.model_validate({**base,**changes})
    def test_linked_list_formative_oracle_is_not_code_judge(self):
        cp=checkpoint('reverse-linked-list',{'values':[1,2,3],'step':0})
        self.assertEqual(expected_answer('reverse-linked-list',cp),3)
        self.assertEqual(expected_answer('reverse-linked-list',cp,True),1)


class MemorySQL:
    """Minimal SQL recording fixture, NOT a PostgreSQL substitute/constraint test."""
    def __init__(self):
        self.generation=0;self.calls=[];self.receipts={};self.admitted=True
        self.tables={t:[] for t in AccountLearningService.export_columns}
        self.tables['learning_sessions']=[dict(id='synthetic-id',concept_id='saved-successor',activity_id='reverse-linked-list',topic_id='reverse-linked-list',started_at=1,ended_at=None,schema_version=2,state_version=3,generation=0,state='practice-attempted',content_revision='1',assessment_revision='1')]
    @contextmanager
    def transaction(self,p):
        if (p.tenant_id,p.user_id)!=(OWNER.tenant_id,OWNER.user_id):
            # Still execute repository owner checks, not fabricated cross-owner rows.
            self.owner=False
        else:self.owner=True
        snapshot=copy.deepcopy((self.generation,self.tables,self.receipts))
        try:yield self
        except Exception:
            self.generation,self.tables,self.receipts=snapshot;raise
    def execute(self,sql,args=()):
        self.calls.append((sql,args))
        if sql.startswith('SELECT generation,status FROM users'):return Result([{'generation':self.generation,'status':'active'}] if self.owner else [])
        if sql.startswith('INSERT INTO rate_counters'):return Result([{'count':1}])
        if sql.startswith('SELECT i.id FROM invitations'):return Result([{'id':'synthetic-invite'}] if self.admitted else [])
        if sql.startswith('SELECT * FROM deletion_receipts'):return Result([self.receipts[args[2]]] if args[2] in self.receipts else [])
        if sql.startswith('INSERT INTO deletion_receipts'):
            self.receipts[args[2]]={'prior_generation':args[3],'generation':args[4]};return Result([])
        if sql.startswith('UPDATE users SET generation='):self.generation+=1;return Result([])
        if sql.startswith('DELETE FROM '):
            table=sql.split()[2]
            if table in self.tables:self.tables[table]=[]
            return Result([])
        # M6.5: optional tables (migration 004) are probed before export/erase; this fixture models head 004.
        if sql.startswith("SELECT to_regclass('learning.'||%s) IS NOT NULL ok"):return Result([{'ok':args[0] in self.tables}])
        if sql.startswith('SELECT ') and (' LIMIT 2001' in sql or sql.endswith(' LIMIT 20001')):
            cols,rest=sql[7:].split(' FROM ',1);table=rest.split()[0]
            return Result([{k:r[k] for k in cols.split(',')} for r in self.tables[table]])
        raise AssertionError('Unreviewed SQL in pure fixture: '+sql)


class ExportDeletion(unittest.TestCase):
    def setUp(self):self.db=MemorySQL();self.service=AccountLearningService(self.db)
    def test_account_export_preserves_v2_revisions(self):
        out=self.service.export(OWNER);row=out['data']['learning_sessions'][0]
        self.assertEqual((row['content_revision'],row['assessment_revision'],row['revision']),('1','1',3))
    def test_export_envelope_and_legacy_allowlist_unchanged(self):
        out=self.service.export(OWNER)
        self.assertEqual(set(out),{'version','generation','data','authority'});self.assertEqual(out['version'],1)
        self.assertNotIn('content_revision',EXPORT_COLUMNS['learning_sessions'])
        self.assertEqual(set(self.service.export_columns),set(EXPORT_COLUMNS)|{'lesson_progress','event_outbox'})  # event_outbox: M6.5 events v3
        self.assertNotIn('content_digest',self.service.export_columns['event_outbox'])
        self.assertEqual(out['authority'],'client-reported-only') # historical envelope, not mastery
    def test_all_export_queries_owner_bound(self):
        self.service.export(OWNER)
        for sql,args in self.db.calls:
            if 'LIMIT 2001' in sql:
                self.assertIn('WHERE tenant_id=%s AND user_id=%s',sql);self.assertEqual(args,('tenant-a','user-a'))
                self.assertNotIn('SELECT *',sql)
    def test_cross_owner_export_rejected(self):
        with self.assertRaises(SyncError) as e:self.service.export(OTHER)
        self.assertEqual(e.exception.code,'identity_not_admitted')
        self.assertFalse(any('LIMIT 2001' in q for q,_ in self.db.calls))
    def test_revoked_session_export_rejected(self):
        self.db.admitted=False
        with self.assertRaises(SyncError) as e:self.service.export(OWNER)
        self.assertEqual(e.exception.code,'session_expired')
    def test_overflow_never_silently_truncates(self):
        self.db.tables['learning_sessions']*=2001
        with self.assertRaises(SyncError) as e:self.service.export(OWNER)
        self.assertEqual(e.exception.code,'export_requires_pagination')
    def deletion(self,g=0,request='22222222-2222-4222-8222-222222222222'):
        return Deletion.model_validate(dict(version=1,requestId=request,expectedGeneration=g))
    def test_delete_owner_scoped_and_generation_advanced(self):
        self.assertEqual(self.service.erase(OWNER,self.deletion())['generation'],1)
        for sql,args in self.db.calls:
            if sql.startswith('DELETE FROM ') and 'rate_counters' not in sql:
                self.assertIn('tenant_id=%s AND user_id=%s',sql);self.assertEqual(args,('tenant-a','user-a'))
        self.assertEqual(self.db.tables['learning_sessions'],[])
    def test_deletion_retry_idempotent(self):
        self.service.erase(OWNER,self.deletion());out=self.service.erase(OWNER,self.deletion())
        self.assertEqual(out['generation'],1);self.assertEqual(self.db.generation,1)
    def test_deletion_conflicting_replay_rejected(self):
        self.service.erase(OWNER,self.deletion())
        with self.assertRaises(SyncError) as e:self.service.erase(OWNER,self.deletion(1))
        self.assertEqual(e.exception.code,'deletion_conflict')
    def test_stale_generation_cannot_erase_new_generation(self):
        self.db.generation=1
        with self.assertRaises(SyncError) as e:self.service.erase(OWNER,self.deletion())
        self.assertEqual(e.exception.code,'generation_conflict');self.assertEqual(self.db.generation,1)
    def test_old_session_create_after_delete_fails_before_any_insert(self):
        self.service.erase(OWNER,self.deletion())
        b=SessionV2.model_validate(dict(version=2,sessionId='11111111-1111-4111-8111-111111111111',generation=0,activityId='reverse-linked-list',contentRevision='1',assessmentRevision='1'))
        with self.assertRaises(SyncError) as e:self.service.create(OWNER,b)
        self.assertEqual(e.exception.code,'generation_invalidated')
        self.assertFalse(any(q.startswith('INSERT INTO learning_sessions') for q,_ in self.db.calls))
    def test_account_erase_extends_existing_owner_inventory_only(self):
        self.assertEqual(self.service.erase_tables,('event_outbox','lesson_progress')+PostgresLearningService.erase_tables)
        self.assertEqual(self.service.optional_tables,frozenset({'event_outbox'}))
        self.assertNotIn('identity_bindings',self.service.erase_tables)


class Configuration(unittest.TestCase):
    def env(self):
        from app.learning_sync.local_gate import SOCKET
        return dict(M52_ENABLED='true',M52_DATABASE_DSN=f'host={SOCKET} port=55432 dbname=vibelearning_beta user=vl_beta_app',M52_GOOGLE_CLIENT_ID='synthetic',M52_GOOGLE_CLIENT_SECRET='synthetic-not-real',M52_GOOGLE_REDIRECT_URI='http://127.0.0.1:8000/api/auth/google/callback',M52_FRONTEND_ORIGIN='http://127.0.0.1:5173',M52_BACKEND_ORIGIN='http://127.0.0.1:8000',M52_SESSION_ENCRYPTION_KEY='synthetic-not-real',M52_BETA_TENANT_ID='11111111-1111-4111-8111-111111111111')
    def test_disabled_config_never_opens_pool(self):
        from app.learning_sync import account_config as config
        with patch.object(config,'PostgresDatabase') as pool:
            self.assertIsNone(config.configured_runtime({}));pool.assert_not_called()
    def test_wrong_target_rejected_before_files_pool_or_provider(self):
        from app.learning_sync import account_config as config
        from app.learning_sync.local_gate import GateError
        for dsn in ('host=127.0.0.1 port=55432 dbname=vibelearning_beta user=vl_beta_app','host=/tmp/synthetic port=5432 dbname=postgres user=m48_app'):
            env={**self.env(),'M52_DATABASE_DSN':dsn}
            with patch.dict(config.os.environ,{},clear=True),patch.object(config,'credential_path') as files,patch.object(config,'PostgresDatabase') as pool,patch.object(config,'GoogleOIDC') as provider:
                with self.assertRaises(GateError):config.configured_runtime(env)
                files.assert_not_called();pool.assert_not_called();provider.assert_not_called()
    def test_missing_identity_receipt_fails_before_pool(self):
        from app.learning_sync import account_config as config
        from app.learning_sync.local_gate import GateError
        with patch.dict(config.os.environ,{},clear=True),patch.object(config,'credential_path',return_value='/synthetic/runtime.pgpass'),patch.object(config,'validate_live_files',side_effect=GateError('gate_cluster_identity_unverified')),patch.object(config,'PostgresDatabase') as pool,patch.object(config,'GoogleOIDC') as provider:
            with self.assertRaises(GateError):config.configured_runtime(self.env())
            pool.assert_not_called();provider.assert_not_called()
    def test_mock_connection_rejection_closes_pool_before_idp(self):
        from app.learning_sync import account_config as config
        from app.learning_sync.local_gate import GateError
        class Database:
            closed=False
            @contextmanager
            def transaction(self):raise GateError('gate_connected_target_rejected');yield
            def close(self):self.closed=True
        db=Database()
        with patch.dict(config.os.environ,{},clear=True),patch.object(config,'credential_path',return_value='/synthetic/runtime.pgpass'),patch.object(config,'validate_live_files',return_value=100),patch.object(config,'PostgresDatabase',return_value=db),patch.object(config,'GoogleOIDC') as provider:
            with self.assertRaises(GateError):config.configured_runtime(self.env())
            self.assertTrue(db.closed);provider.assert_not_called()


class MLContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec=importlib.util.spec_from_file_location('m52a_worker',ROOT/'backend/app/ml_lab/worker.py')
        cls.worker=importlib.util.module_from_spec(spec);spec.loader.exec_module(cls.worker)
    def request(self,n=14):return dict(operation='predict',features=[n,.5,.5,1,.5,0],problem_id='synthetic-problem')
    def test_existing_training_domain_14_accepted(self):self.assertEqual(self.worker.validate(self.request(),{'synthetic-problem':''})[0],14)
    def test_future_15_remains_rejected_not_clamped(self):
        request=self.request(15)
        with self.assertRaisesRegex(ValueError,'feature_out_of_range'):self.worker.validate(request,{'synthetic-problem':''})
        self.assertEqual(request['features'][0],15)
    def test_missing_hint_is_not_observed_zero(self):
        r=self.request();r['features'][5]=None
        with self.assertRaises(ValueError):self.worker.validate(r,{'synthetic-problem':''})
        self.worker.validate(self.request(),{'synthetic-problem':''})
    def test_invalid_feature_types_nonfinite_unknown_problem(self):
        for bad in (True,float('nan'),float('inf'),'0'):
            r=self.request();r['features'][0]=bad
            with self.assertRaises(ValueError):self.worker.validate(r,{'synthetic-problem':''})
        with self.assertRaises(ValueError):self.worker.validate(self.request(),{})
    def test_policy_thresholds_and_no_certified_mastery(self):
        for x,mode in ((.399999,'Mastery'),(.4,'Visualization'),(.649999,'Visualization'),(.65,'Foundation')):
            p=self.worker.policy(x);self.assertEqual(p['mode'],mode);self.assertFalse(p['certified_mastery'])
    def test_ten_registered_artifacts_and_source_dependency_pins(self):
        c=self.worker.CONTRACT
        self.assertEqual(sum(p.endswith('.joblib') for p in c['files']),10)
        self.assertEqual(c['python'],[3,13,15]);self.assertEqual(c['dependencies']['scikit-learn'],'1.7.2')
        self.assertEqual([f['order'] for f in c['features']],list(range(6)))
    def test_no_scientific_modules_loaded(self):
        self.assertFalse(any(k in sys.modules for k in ('joblib','sklearn','numpy')))


if __name__=='__main__': unittest.main()
