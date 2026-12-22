"""Synthetic test composition only. Not imported from app; no production activation flag.
SQLite is a real transactional local substitute, not a PostgreSQL integration claim.
"""
from contextlib import contextmanager
import sqlite3
import threading
from fastapi import FastAPI,Header,HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from app.learning_sync.api import router,require_principal,require_service,LearningBodyBoundary
from app.learning_sync.service import LearningService,Principal,SyncError

TENANT='00000000-0000-4000-8000-000000000001'
OTHER_TENANT='00000000-0000-4000-8000-000000000004'
A='00000000-0000-4000-8000-000000000002'
B='00000000-0000-4000-8000-000000000003'
SCHEMA='''
PRAGMA journal_mode=WAL;
CREATE TABLE users(tenant_id TEXT,id TEXT,generation INTEGER DEFAULT 0,status TEXT DEFAULT 'active',PRIMARY KEY(tenant_id,id));
CREATE TABLE learning_sessions(tenant_id TEXT,user_id TEXT,id TEXT,concept_id TEXT,topic_id TEXT,activity_id TEXT,generation INTEGER,revision INTEGER,state TEXT,started_at REAL,PRIMARY KEY(tenant_id,user_id,id),FOREIGN KEY(tenant_id,user_id) REFERENCES users(tenant_id,id));
CREATE TABLE learning_events(tenant_id TEXT,user_id TEXT,id TEXT,session_id TEXT,concept_id TEXT,event_type TEXT,idempotency_key TEXT,content_digest TEXT,occurred_at INTEGER,received_at REAL,sequence INTEGER,validated_payload TEXT CHECK(validated_payload='{}'),PRIMARY KEY(tenant_id,user_id,id),UNIQUE(tenant_id,user_id,idempotency_key),UNIQUE(tenant_id,user_id,session_id,sequence),FOREIGN KEY(tenant_id,user_id,session_id) REFERENCES learning_sessions(tenant_id,user_id,id) ON DELETE CASCADE);
CREATE TABLE learning_progress(tenant_id TEXT,user_id TEXT,concept_id TEXT,progress_version INTEGER,last_activity_at REAL,derived_state TEXT CHECK(derived_state IN ('not-started','activity-opened','practice-attempted','user-reported-completion')),PRIMARY KEY(tenant_id,user_id,concept_id));
CREATE TABLE assessment_attempts(tenant_id TEXT,user_id TEXT,id TEXT,result TEXT);
CREATE TABLE user_preferences(tenant_id TEXT,user_id TEXT,language TEXT,updated_at REAL,PRIMARY KEY(tenant_id,user_id));
CREATE TABLE feedback(tenant_id TEXT,user_id TEXT,id TEXT,understanding TEXT,confusing TEXT,reuse TEXT,created_at REAL,PRIMARY KEY(tenant_id,user_id,id));
CREATE TABLE deletion_receipts(tenant_id TEXT,user_id TEXT,request_id TEXT,prior_generation INTEGER,generation INTEGER,PRIMARY KEY(tenant_id,user_id,request_id));
CREATE TABLE rate_counters(tenant_id TEXT,user_id TEXT,bucket INTEGER,count INTEGER,PRIMARY KEY(tenant_id,user_id,bucket));
'''
class LocalDatabase:
    def __init__(self,path):
        self.path=path;self.current=0;self.peak=0;self.lock=threading.Lock()
        with sqlite3.connect(path) as db:
            db.executescript(SCHEMA)
            db.executemany('INSERT INTO users(tenant_id,id) VALUES(?,?)',[(TENANT,A),(TENANT,B),(OTHER_TENANT,A)])
    @contextmanager
    def transaction(self):
        connection=sqlite3.connect(self.path,timeout=.5,isolation_level=None)
        connection.row_factory=sqlite3.Row
        connection.execute('PRAGMA foreign_keys=ON')
        with self.lock:self.current+=1;self.peak=max(self.peak,self.current)
        try:
            connection.execute('BEGIN IMMEDIATE')
            yield connection
            connection.commit()
        except sqlite3.IntegrityError:
            connection.rollback();raise SyncError('constraint_conflict',409) from None
        except sqlite3.OperationalError:
            connection.rollback();raise SyncError('store_unavailable',503) from None
        except BaseException:
            connection.rollback();raise
        finally:
            connection.close()
            with self.lock:self.current-=1

def make_test_app(path,extra_principals=None):
    db=LocalDatabase(path);service=LearningService(db)
    if extra_principals:
        with db.transaction() as connection:
            connection.executemany('INSERT OR IGNORE INTO users(tenant_id,id) VALUES(?,?)',[(p.tenant_id,p.user_id) for p in extra_principals.values()])
    app=FastAPI();app.include_router(router,prefix='/api');app.add_middleware(LearningBodyBoundary)
    def synthetic(authorization:str|None=Header(default=None)):
        # Fixed synthetic capabilities; this function exists only under tests/.
        principals={'Bearer synthetic-a':Principal(TENANT,A),'Bearer synthetic-b':Principal(TENANT,B),'Bearer synthetic-other-tenant':Principal(OTHER_TENANT,A)}
        principals.update(extra_principals or {})
        if authorization not in principals:raise HTTPException(401,detail={'code':'invalid_synthetic_identity'})
        return principals[authorization]
    app.dependency_overrides[require_principal]=synthetic
    app.dependency_overrides[require_service]=lambda:service
    @app.exception_handler(RequestValidationError)
    async def invalid(_,exc):return JSONResponse({'detail':{'code':'invalid_learning_request'}},422)
    return app,db,service
