# Final source excerpts — actual paths and lines

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/schema_contract.py

SHA-256: 20438950f40450d378cff2ca4109e2851dbad161a1c320d19a3861a9ab98ae38

```text
1: """Current schema admission only; adding a migration never grants admission.
2: 
3: Legacy bearer repositories support 002/003. Account BFF requires exact 003 and
4: the exact revision-1 registry. Future capabilities need an explicit review.
5: No database, environment, credential or filesystem access occurs here.
6: """
7: LEGACY_SCHEMA_HEADS = frozenset(('002', '003'))
8: ACCOUNT_SCHEMA_HEAD = '003'
9: REGISTRY_COLUMNS = ('activity_id', 'content_revision', 'assessment_revision',
10:                     'lesson_id', 'release_id')
11: 
12: 
13: def admits_head(head, *, account):
14:     return head == ACCOUNT_SCHEMA_HEAD if account else head in LEGACY_SCHEMA_HEADS
15: 
16: 
17: def expected_registry_rows(catalog):
18:     # Literal revision 1 intentionally preserves current runtime admission.
19:     # Editing a catalog revision alone must not silently admit a new release.
20:     return {(activity, '1', '1', meta['lessonId'], catalog['releaseId'])
21:             for activity, meta in catalog['activities'].items()}
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/runtime.py

SHA-256: 1c5845d25565a647c23d08c47323e1794625aa0bcad020656c2c1edd9274b413

```text
1: """Explicit PostgreSQL composition shared by legacy bearer and Google BFF adapters.
2: No synthetic identity flags or implicit migrations are provided.
3: """
4: from dataclasses import dataclass
5: from .identity import IdentityService
6: from .postgres import PostgresLearningService
7: from .service import SyncError
8: from .schema_contract import admits_head, expected_registry_rows, REGISTRY_COLUMNS
9: @dataclass
10: class LearningRuntime:
11:     identity:IdentityService
12:     learning:PostgresLearningService
13:     def readiness(self):
14:         with self.learning.database.transaction() as db:
15:             row=db.execute('SELECT version_num FROM public.alembic_version').fetchone()
16:             account=hasattr(self.identity,'authenticate_request')
17:             if not row or not admits_head(row['version_num'],account=account):raise SyncError('migration_required',503)
18:             if account:
19:                 from .account_contracts import CATALOG
20:                 rows=db.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions').fetchall()
21:                 if {tuple(r[c] for c in REGISTRY_COLUMNS) for r in rows}!=expected_registry_rows(CATALOG):raise SyncError('content_registry_unavailable',503)
22:         return dict(version=1,ready=True,identityReady=True,postgresRepositoryReady=True,distributedAdmissionReady=True,
23:           registrationEnabled=False,anonymousLearning='local-only',blockers=[],scope='configured resource server; sign-in UI/provider enrollment are separate gates')
24:     def close(self):
25:         if hasattr(self.identity,'close'):self.identity.close()
26:         self.learning.database.close()
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_repository.py

SHA-256: f4a112d658b16981b0be0de3f757e4cfcd1020709309896f125336aee6ef0299

```text
1: """M5.2 extension of the existing repository, event log and owner transaction."""
2: import math
3: from contextlib import contextmanager
4: from psycopg.types.json import Jsonb
5: from .postgres import PostgresLearningService, wire, EXPORT_COLUMNS
6: from .service import SyncError, digest
7: from .account_contracts import SessionV2, BatchV2, ACTIVITIES, CATALOG, checkpoint, expected_answer
8: 
9: PROGRESS_COLUMNS='activity_id,content_revision,assessment_revision,stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at'
10: class AccountLearningService(PostgresLearningService):
11:     export_columns={**EXPORT_COLUMNS,
12:       'learning_sessions':EXPORT_COLUMNS['learning_sessions']+',content_revision,assessment_revision',
13:       'lesson_progress':PROGRESS_COLUMNS,'assessment_attempts':EXPORT_COLUMNS['assessment_attempts']+',authority'}
14:     erase_tables=('lesson_progress',)+PostgresLearningService.erase_tables
15:     @contextmanager
16:     def transaction(self,p):
17:         with super().transaction(p) as (db,g):
18:             # Lock admission for the entire write. Revocation uses the same user->invite order.
19:             ok=db.execute('''SELECT i.id FROM invitations i JOIN app_sessions s ON s.invitation_id=i.id
20:               WHERE s.token_hash=%s AND s.tenant_id=%s AND s.user_id=%s AND s.generation=%s
21:               AND s.expires_at>now() AND i.revoked_at IS NULL AND i.expires_at>now() FOR SHARE OF i,s''',
22:               (p.session_hash,p.tenant_id,p.user_id,g)).fetchone()
23:             if not ok:raise SyncError('session_expired',401)
24:             yield db,g
25:     def create(self,p,b):
26:         if not isinstance(b,SessionV2):return super().create(p,b)
27:         with self.transaction(p) as (db,g):
28:             if g!=b.generation:raise SyncError('generation_invalidated',410)
29:             meta=ACTIVITIES[b.activityId]
30:             published=db.execute('SELECT release_id,lesson_id FROM content_revisions WHERE activity_id=%s AND content_revision=%s AND assessment_revision=%s',(b.activityId,b.contentRevision,b.assessmentRevision)).fetchone()
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/local_gate.py

SHA-256: c2caf343c45b57f452052221bd71f4b9d51720a68d7e828f3e6bccc927661fd4

```text
1: """Local Gate DB v2 boundaries. No connection, process launch or filesystem write.
2: 
3: This module deliberately uses only the standard library. Errors contain stable
4: codes, never connection strings, paths supplied by a caller, or credentials.
5: """
6: import json
7: import os
8: from pathlib import Path
9: import stat
10: 
11: DATA = Path('/Users/mingyi/.local/share/vibelearning-ai/postgres17')
12: SOCKET = Path('/Users/mingyi/.local/run/vibelearning-ai')
13: LOG = DATA.parent / 'postgresql17.log'
14: PRIVATE = Path('/Users/mingyi/.config/vibelearning-ai/m52')
15: RECEIPT = PRIVATE / 'cluster-identity.json'
16: PASSFILES = {name: PRIVATE / (name + '.pgpass') for name in
17:              ('runtime', 'inviter', 'migration', 'bootstrap')}
18: PROFILES = {
19:     'bootstrap': ('postgres', 'vl_bootstrap'),
20:     'migration': ('vibelearning_beta', 'vl_migrator'),
21:     'runtime': ('vibelearning_beta', 'vl_beta_app'),
22:     'inviter': ('vibelearning_beta', 'vl_beta_inviter'),
23: }
24: 
25: 
26: class GateError(ValueError):
27:     pass
28: 
29: 
30: def reject_libpq_environment(env):
31:     # Also reject PGPASSWORD, PGOPTIONS, PGPASSFILE, PGSYSCONFDIR, etc.
32:     if any(str(key).upper().startswith('PG') for key in env):
33:         raise GateError('gate_inherited_libpq_environment')
34: 
35: 
36: def connection_parameters(parsed, profile, env):
37:     """Validate parsed conninfo BEFORE constructing a pool/driver connection.
38: 
39:     Passwords, service, hostaddr, options, multi-host and URI extras are forbidden.
40:     Authentication is supplied separately, never by implicit libpq defaults.
41:     """
42:     reject_libpq_environment(env)
43:     if profile not in PROFILES:
44:         raise GateError('gate_unknown_profile')
45:     database, role = PROFILES[profile]
46:     expected = dict(host=str(SOCKET), port='55432', dbname=database, user=role)
47:     if dict(parsed) != expected:
48:         raise GateError('gate_exact_connection_profile_required')
49:     return {**expected, 'hostaddr': '', 'connect_timeout': 2,
50:             'application_name': 'vibelearning-m52-' + profile}
51: 
52: 
53: def checked_path(path, *, directory=False, absent=False, uid=None):
54:     """lstat every existing component; do not chmod or follow secret symlinks.
55: 
56:     Ancestors may be root-owned, but cannot be group/world writable. The target
57:     is owned by this UID and exactly 0700 (directory) or 0600 (regular file).
58:     """
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/learning_sync/account_config.py

SHA-256: ee18ce558cec5c6a74e2cc4abe7a4e10b5463143cbcf8260ff8d83e3e8671e51

```text
1: """Explicit M5.2 composition. Never runs migrations or falls back to SQLite/memory."""
2: import os
3: from urllib.parse import urlparse
4: from uuid import UUID
5: from psycopg.conninfo import conninfo_to_dict
6: from .postgres import PostgresDatabase
7: from .account_repository import AccountLearningService
8: from .bff import BFFIdentity
9: from .oidc import GoogleOIDC
10: from .runtime import LearningRuntime
11: from .local_gate import (GateError, connection_parameters, credential_path,
12:                          validate_live_files, verify_connection, reject_libpq_environment)
13: 
14: def configured_runtime(env=None):
15:     env=os.environ if env is None else env
16:     if env.get('M52_ENABLED')!='true':return None
17:     names=['M52_DATABASE_DSN','M52_GOOGLE_CLIENT_ID','M52_GOOGLE_CLIENT_SECRET','M52_GOOGLE_REDIRECT_URI','M52_FRONTEND_ORIGIN','M52_BACKEND_ORIGIN','M52_SESSION_ENCRYPTION_KEY','M52_BETA_TENANT_ID']
18:     if any(not env.get(k) for k in names):raise ValueError('m52_configuration_incomplete')
19:     # Both process environment and injected configuration are checked before a pool
20:     # can open. Never surface parser exceptions containing a supplied DSN.
21:     reject_libpq_environment(os.environ)
22:     try:
23:         conn=connection_parameters(conninfo_to_dict(env['M52_DATABASE_DSN']),'runtime',env)
24:     except Exception:
25:         raise GateError('gate_exact_connection_profile_required') from None
26:     passfile=credential_path('runtime')
27:     validate_live_files()
28:     front,back=(env['M52_'+k+'_ORIGIN'] for k in ('FRONTEND','BACKEND'))
29:     for origin in (front,back):
30:         u=urlparse(origin)
31:         if u.username or u.password or u.path or u.query or u.fragment or not u.hostname or (u.scheme!='https' and not (u.scheme=='http' and u.hostname in ('localhost','127.0.0.1'))):raise ValueError('unsafe_origin')
32:     if urlparse(front).hostname!=urlparse(back).hostname:raise ValueError('same_host_bff_proxy_required')
33:     if env['M52_GOOGLE_REDIRECT_URI']!=back+'/api/auth/google/callback':raise ValueError('callback_origin_mismatch')
34:     tenant=str(UUID(env['M52_BETA_TENANT_ID']))
35:     db=PostgresDatabase('',connection_kwargs={**conn,'passfile':passfile},
36:       connection_guard=lambda connection:verify_connection(connection,'runtime'))
37:     provider=None
38:     try:
39:         # Reject an unverified live connection before contacting the IdP.
40:         with db.transaction():pass
41:         provider=GoogleOIDC(env['M52_GOOGLE_CLIENT_ID'],env['M52_GOOGLE_CLIENT_SECRET'],env['M52_GOOGLE_REDIRECT_URI'])
42:         provider.refresh()
43:         identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin=front,backend_origin=back,encryption_key=env['M52_SESSION_ENCRYPTION_KEY'])
44:         runtime=LearningRuntime(identity,AccountLearningService(db));runtime.readiness();return runtime
45:     except Exception:
46:         if provider is not None:provider.close()
47:         db.close();raise
```

## /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/state.ts

SHA-256: 1b64c7cbbdf98c6f4914a6651ea3218d742e18c630975b5e26c90bb21f531621

```text
1: import {createStore} from 'zustand/vanilla';
2: import contract from '../../../shared/learning-sync-v2.json';
3: import {setLearningOwner} from '../sync/scope';
4: import {createAccountHttp,LearningHttpError} from '../sync/http';
5: export const syncedActivity=(id:string)=>Object.hasOwn(contract.activities,id);
6: export interface Account {accountId:string;generation:number;expiresAt:number;csrfToken:string}
7: export interface Progress {activity_id:string;content_revision:string;assessment_revision:string;stage:number;completed_stages:number[];prediction_attempts:number;practice_attempts:number;prediction_correct:boolean;practice_correct:boolean;explored:boolean;completed:boolean;checkpoint:Record<string,unknown>;revision:number;last_activity_at:number}
8: export type AuthState='anonymous'|'signing-in'|'authenticated'|'not-invited'|'session-expired'|'unavailable'|'offline'|'signing-out';
9: export const accountStore=createStore(()=>({state:'anonymous' as AuthState,account:null as Account|null,epoch:0}));
10: let controller=new AbortController();
11: export const accountRequest=<T>(path:string,method='GET',body?:unknown)=>createAccountHttp(()=>accountStore.getState().account?.csrfToken??null,controller.signal)<T>(path,method,body);
12: export function clearAccount(state:AuthState){controller.abort();controller=new AbortController();setLearningOwner(null);accountStore.setState(s=>({state,account:null,epoch:s.epoch+1}));}
13: export async function refreshAccount(){const epoch=accountStore.getState().epoch;try{const value=await accountRequest<Account>('/auth/me');if(epoch!==accountStore.getState().epoch)return;
14:  if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/.test(value.accountId)||!Number.isSafeInteger(value.generation)||typeof value.csrfToken!=='string')throw Error('invalid_identity_response');
15:  const old=accountStore.getState().account;
16:  if(old&&(old.accountId!==value.accountId||old.generation!==value.generation)){clearAccount('anonymous');}
17:  accountStore.setState({state:'authenticated',account:value});
18:  }catch(e){if(epoch!==accountStore.getState().epoch)return;if(!navigator.onLine){accountStore.setState({state:'offline'});return;}
19:  clearAccount(e instanceof LearningHttpError&&e.status===401?(accountStore.getState().account?'session-expired':'anonymous'):'unavailable');}}
20: export async function logout(){controller.abort();controller=new AbortController();accountStore.setState(s=>({state:'signing-out',epoch:s.epoch+1}));try{await accountRequest('/auth/logout','POST',{});clearAccount('anonymous');}catch{accountStore.setState({state:'unavailable'});throw Error('logout_not_confirmed');}}
```

## /Users/mingyi/Projects/vibelearning-ai/frontend/src/account/useLearning.ts

SHA-256: 1b890d85e6cacd649032e146ef80c2f001eb66003673deda35e7c3aee84560c9

```text
1: import {checkpointAnswer} from './checkpoint';
2: import {useCallback,useEffect,useRef,useState} from 'react';
3: import {useStore} from 'zustand';
4: import {accountStore,accountRequest,refreshAccount,type Progress} from './state';
5: import {createAccountQueue,type LearningFact} from '../sync/queue';
6: import {LearningHttpError} from '../sync/http';
7: export const emptyProgress=(id:string):Progress=>({activity_id:id,content_revision:'1',assessment_revision:'1',stage:0,completed_stages:[],prediction_attempts:0,practice_attempts:0,prediction_correct:false,practice_correct:false,explored:false,completed:false,checkpoint:{},revision:0,last_activity_at:0});
8: interface Dashboard {generation:number;progress:Progress[]}
9: type Ack={version:number;generation:number;revision:number;progress:Progress;receipts:{id:string;sequence:number}[]};
10: export function useAccountLearning(id:string){
11:  const {account,epoch}=useStore(accountStore),[progress,setProgress]=useState(()=>emptyProgress(id)),[status,setStatus]=useState('loading'),[ready,setReady]=useState(false),[pending,setPending]=useState(0),[error,setError]=useState('');
12:  const queue=useRef<ReturnType<typeof createAccountQueue>|null>(null),busy=useRef(false),alive=useRef(true),retry=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),baseline=useRef<Progress>(emptyProgress(id)),tick=useRef<()=>Promise<void>>(async()=>{});
13:  const valid=()=>alive.current&&epoch===accountStore.getState().epoch&&account?.accountId===accountStore.getState().account?.accountId&&account?.generation===accountStore.getState().account?.generation&&accountStore.getState().state!=='signing-out';
14:  const project=useCallback((base:Progress,events:LearningFact[])=>{const p=structuredClone(base);for(const e of events){const x=e.payload;
15:  if(x.checkpoint)p.checkpoint=x.checkpoint;
16:  if(e.eventType==='stage_completed')p.stage=x.stage??0;
17:  if(e.eventType==='exploration_observed')p.explored=true;
18:  if(e.eventType==='lesson_completed')p.completed=true;
19:  // Numerical results remain provisional until independently acknowledged by the backend.
20:  if(e.eventType==='prediction_submitted'){p.prediction_attempts++;try{const n=checkpointAnswer(id,x.checkpoint!,false);p.prediction_correct||=Number.isFinite(n)&&Math.abs(n-x.answer!)<=1e-6*Math.max(1,Math.abs(n));}catch{/* unavailable model */}}
21:  if(e.eventType==='practice_submitted'){p.practice_attempts++;try{const n=checkpointAnswer(id,x.checkpoint!,true);p.practice_correct||=Number.isFinite(n)&&Math.abs(n-x.answer!)<=1e-6*Math.max(1,Math.abs(n));}catch{/* unavailable model */}}
22:  }return p;},[id]);
23:  useEffect(()=>{
24:   alive.current=true;baseline.current=emptyProgress(id);setReady(false);setStatus('loading');setProgress(emptyProgress(id));
25:   if(!account)return;
26:   try{queue.current=createAccountQueue(account.accountId,account.generation,id,localStorage);setPending(queue.current.snapshot().events.length);}catch{setStatus('storage-error');setError('queue_unavailable');return;}
27:   const refresh=async()=>{try{const data=await accountRequest<Dashboard>('/v1/learning/progress/'+id);if(!valid())return;
28:    if(data.generation!==account.generation){setStatus('generation-conflict');return;}
29:    baseline.current=data.progress[0]??emptyProgress(id);if(queue.current!.snapshot().revision===0)queue.current!.rebase(0,baseline.current.revision);setProgress(project(baseline.current,queue.current!.snapshot().events));setReady(true);setStatus(queue.current!.snapshot().events.length?'pending':'server-acknowledged');void tick.current();
30:    }catch{if(valid()){setStatus('unavailable');setError('server_state_required');}}};
31:   tick.current=async()=>{
32:    const q=queue.current;if(!q||busy.current||!valid())return;
33:    if(!navigator.onLine){setStatus('pending');return;}
34:    const s=q.snapshot();if(!s.events.length)return;busy.current=true;let blocked=false;setStatus('syncing');
35:    try{await accountRequest('/v1/learning/sessions','POST',{version:2,sessionId:s.sessionId,generation:s.generation,activityId:id,contentRevision:'1',assessmentRevision:'1'});if(!valid())return;
36:     const events=s.events.slice(0,2);const ack=await accountRequest<Ack>('/v1/learning/events','POST',{version:2,sessionId:s.sessionId,generation:s.generation,expectedRevision:s.revision,progressRevision:s.progressRevision,events});if(!valid())return;
37:     try{q.acknowledge(ack,events);}catch{blocked=true;setStatus('storage-error');setError('ack_storage_failed');return;}baseline.current=ack.progress;setProgress(project(ack.progress,q.snapshot().events));setPending(q.snapshot().events.length);setStatus(q.snapshot().events.length?'pending':'server-acknowledged');retry.current=0;
38:    }catch(e){if(!valid())return;
39:     if(e instanceof LearningHttpError&&e.status===409){blocked=true;
40:      // Rebase sequence metadata only; backend still validates every pending semantic fact.
41:      try{const [data,session]=await Promise.all([accountRequest<Dashboard>('/v1/learning/progress/'+id),accountRequest<{session:{revision:number}}>('/v1/learning/sessions/'+s.sessionId)]);if(!valid())return;q.rebase(session.session.revision,data.progress[0]?.revision??0);baseline.current=data.progress[0]??emptyProgress(id);setStatus('conflict-review');setError('concurrent_progress_retry_required');}catch{setStatus('unavailable');}
42:     }else if(e instanceof LearningHttpError&&[401,403,410,422].includes(e.status)){blocked=true;setStatus('blocked');setError(e.code);if(e.status===401)void refreshAccount();}
43:     else{setStatus('pending');retry.current++;}
44:    }finally{busy.current=false;if(valid()&&!blocked&&retry.current>0&&queue.current?.snapshot().events.length){clearTimeout(timer.current);timer.current=setTimeout(()=>{if(retry.current)void tick.current();},Math.min(30000,1000*2**Math.min(retry.current,5)*(.75+Math.random()*.5)));}}
45:    if(valid()&&!blocked&&q.snapshot().events.length&&retry.current===0)timer.current=setTimeout(()=>void tick.current(),50);
46:   };
47:   const online=()=>{retry.current=1;void tick.current();};window.addEventListener('online',online);void refresh();
48:   return()=>{alive.current=false;queue.current=null;clearTimeout(timer.current);window.removeEventListener('online',online);};
49:  },[id,account?.accountId,account?.generation,epoch,project]);
50:  const append=(eventType:LearningFact['eventType'],payload:LearningFact['payload'])=>{
51:   if(!ready||!valid()||!queue.current||['blocked','storage-error','generation-conflict','conflict-review'].includes(status))return false;
52:   try{queue.current.append({id:crypto.randomUUID(),idempotencyKey:crypto.randomUUID(),eventVersion:2,eventType,occurredAt:Date.now(),payload});setPending(queue.current.snapshot().events.length);setProgress(project(baseline.current,queue.current.snapshot().events));setStatus('pending');void tick.current();return true;}catch{setStatus('storage-error');setError('offline_write_failed');return false;}
53:  };
54:  return {progress,status,pending,error,ready,append,retry:()=>void tick.current()};
55: }
```

## /Users/mingyi/Projects/vibelearning-ai/backend/app/ml_lab/worker.py

SHA-256: 61b9ef94efcb6c97ddaa56b475c0c659ba149d944798f8591dbba115a9fcd478

```text
9:         raise ValueError('python_version_mismatch')
10:     actual = {name: importlib.metadata.version(name) for name in CONTRACT['dependencies']}
11:     if actual != CONTRACT['dependencies']:
12:         raise ValueError('dependency_version_mismatch')
13:     blobs = {}
14:     for rel, expected in CONTRACT['files'].items():
15:         path = root / rel
16:         if path.is_symlink() or not path.is_file() or not path.resolve().is_relative_to(root):
17:             raise ValueError('artifact_path_invalid')
18:         content = path.read_bytes()
19:         if hashlib.sha256(content).hexdigest() != expected:
20:             raise ValueError('artifact_integrity_failed')
21:         # Deserialize exactly the bytes just verified, avoiding a reopen race.
22:         if rel.endswith('.joblib') or rel.endswith('.json'):
23:             blobs[rel] = content
24:     return blobs, actual
25: 
26: def clean(value):
27:     if not isinstance(value,type) and hasattr(value, 'tolist'): return clean(value.tolist())
28:     if isinstance(value, dict): return {str(k): clean(v) for k,v in value.items()}
29:     if isinstance(value, (list,tuple)): return [clean(v) for v in value]
30:     if value is None or isinstance(value,(str,bool,int,float)): return value
31:     return str(value)
32: 
33: def validate(data, texts):
34:     if set(data) != {'operation','features','problem_id'}: raise ValueError('invalid_request')
35:     features = data['features']
36:     if not isinstance(features,list) or len(features)!=6: raise ValueError('invalid_features')
37:     for value, rule in zip(features, CONTRACT['features']):
38:         if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value): raise ValueError('invalid_features')
39:         if not rule['minimum'] <= value <= rule['maximum'] or (rule['integer'] and value != int(value)): raise ValueError('feature_out_of_range')
40:     if features[4] not in (.25,.5,.75): raise ValueError('invalid_difficulty')
41:     if data['problem_id'] not in texts: raise ValueError('unknown_problem')
42:     return features
43: 
44: def policy(risk):
45:     mode = 'Foundation' if risk >= .65 else 'Visualization' if risk >= .4 else 'Mastery'
46:     return {'mode':mode,'recommended_difficulty':'introductory' if risk>=.4 else 'intermediate','advisory_only':True,'certified_mastery':False}
47: 
48: def run(root, data):
49:     blobs, versions = verify(root)
50:     # No scientific imports/deserialization before compatibility and integrity checks.
51:     import joblib
52:     import numpy as np
53:     from sklearn.exceptions import InconsistentVersionWarning
54:     warnings.simplefilter('error', InconsistentVersionWarning)
55:     texts = json.loads(blobs['inputs/problem_text.json'])
56:     operation = data.get('operation')
```
