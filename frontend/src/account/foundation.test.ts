// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {act,cleanup,renderHook,waitFor} from '@testing-library/react';
import {accountStore,clearAccount,refreshAccount,logout} from './state';
import {useAccountLearning} from './useLearning';
import {createAccountQueue} from '../sync/queue';
const owner='11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222';
const account={accountId:owner,generation:0,expiresAt:9999999999,csrfToken:'synthetic-only'};
const json=(v:unknown)=>new Response(JSON.stringify(v),{status:200});
function deferred<T>(){let resolve!:(v:T)=>void;const promise=new Promise<T>(r=>{resolve=r;});return {promise,resolve};}
beforeEach(()=>{localStorage.clear();clearAccount('anonymous');vi.stubGlobal('fetch',vi.fn(()=>Promise.reject(Error('unmocked request forbidden'))));});
afterEach(()=>{cleanup();clearAccount('anonymous');vi.unstubAllGlobals();vi.restoreAllMocks();});

describe('M5.2-A delayed response and generation fences (mock only)',()=>{
 it('ignores /me success arriving after local deletion invalidation',async()=>{const d=deferred<Response>();vi.stubGlobal('fetch',vi.fn(()=>d.promise));const work=refreshAccount();clearAccount('session-expired');d.resolve(json(account));await work;expect(accountStore.getState().account).toBeNull();expect(accountStore.getState().state).toBe('session-expired');});
 it('ignores /me success arriving after logout',async()=>{const d=deferred<Response>();vi.stubGlobal('fetch',vi.fn((url:string)=>url.endsWith('/auth/me')?d.promise:Promise.resolve(json({signedOut:true}))));const work=refreshAccount();await logout();d.resolve(json(account));await work;expect(accountStore.getState().account).toBeNull();expect(accountStore.getState().state).toBe('anonymous');});
 it('does not replace a newly verified owner with a stale identity response',async()=>{const d=deferred<Response>();vi.stubGlobal('fetch',vi.fn(()=>d.promise));const work=refreshAccount();clearAccount('anonymous');const other={...account,accountId:'33333333-3333-4333-8333-333333333333/44444444-4444-4444-8444-444444444444'};accountStore.setState({state:'authenticated',account:other});d.resolve(json(account));await work;expect(accountStore.getState().account).toEqual(other);});
 it('keeps a stale-generation ACK from clearing the pending queue',()=>{const q=createAccountQueue(owner,1,'reverse-linked-list',localStorage),e={id:crypto.randomUUID(),idempotencyKey:crypto.randomUUID(),eventVersion:2 as const,eventType:'lesson_started' as const,occurredAt:Date.now(),payload:{checkpoint:{values:[1,2,3],step:0}}};q.append(e);expect(()=>q.acknowledge({version:2,generation:0,revision:1,progress:{revision:1},receipts:[{id:e.id,sequence:1}]},[e])).toThrow('invalid_ack');expect(q.snapshot().events).toHaveLength(1);});
 it('ignores an in-flight event ACK after generation invalidation',async()=>{
  const d=deferred<Response>();let eventSent=false;
  vi.stubGlobal('fetch',vi.fn((url:string)=>{
   if(url.endsWith('/progress/reverse-linked-list'))return Promise.resolve(json({generation:0,progress:[]}));
   if(url.endsWith('/sessions'))return Promise.resolve(json({}));
   if(url.endsWith('/events')){eventSent=true;return d.promise;}
   return Promise.reject(Error('unmocked request forbidden'));
  }));
  accountStore.setState({state:'authenticated',account});
  const h=renderHook(()=>useAccountLearning('reverse-linked-list'));
  await waitFor(()=>expect(h.result.current.ready).toBe(true));
  act(()=>{expect(h.result.current.append('lesson_started',{checkpoint:{values:[1,2,3],step:0}})).toBe(true);});
  await waitFor(()=>expect(eventSent).toBe(true));
  const q=createAccountQueue(owner,0,'reverse-linked-list',localStorage),event=q.snapshot().events[0];
  act(()=>clearAccount('session-expired'));
  await act(async()=>{d.resolve(json({version:2,generation:0,revision:1,progress:{revision:1,completed:true},receipts:[{id:event.id,sequence:1}]}));await d.promise;});
  expect(createAccountQueue(owner,0,'reverse-linked-list',localStorage).snapshot().events).toHaveLength(1);
  expect(accountStore.getState().account).toBeNull();expect(h.result.current.progress.completed).toBe(false);
 });
});
