// @vitest-environment jsdom
import {beforeEach,expect,it,vi} from 'vitest';
beforeEach(()=>{vi.resetModules();localStorage.clear();sessionStorage.clear();});
const me={accountId:'11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222',generation:1,expiresAt:9e9,csrfToken:'x'};
/** An answer given just before leaving a page, while the account check was still running. */
async function leaveEarly(){const e=await import('./evidence');expect(e.recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:true,attempts:1,hintUsed:false})).toBe(true);window.dispatchEvent(new Event('pagehide'));expect(e.readLog()).toEqual([]);}
it('files an answer kept from the previous page when the account check finished before this module loaded',async()=>{
 await leaveEarly();vi.resetModules();const {accountStore}=await import('../account/state');accountStore.setState({state:'authenticated',account:me});
 const e=await import('./evidence');expect(e.readLog().map(x=>x.eventType)).toEqual(['answer_submitted']);expect(e.readOutbox()).toHaveLength(1);
});
it('files it once the check finishes when the module loaded first',async()=>{
 await leaveEarly();vi.resetModules();const e=await import('./evidence'),{accountStore}=await import('../account/state');expect(e.readLog()).toEqual([]);
 accountStore.setState({state:'authenticated',account:me});expect(e.readOutbox()).toHaveLength(1);
});
it('does not file an answer as anonymous when leaving the page breaks off the account check',async()=>{
 const e=await import('./evidence'),{accountStore}=await import('../account/state');e.recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:true,attempts:1,hintUsed:false});
 accountStore.setState({state:'unavailable'});window.dispatchEvent(new Event('pagehide'));expect(e.readLog('anonymous')).toEqual([]);
 vi.resetModules();const next=await import('./evidence'),{accountStore:store}=await import('../account/state');store.setState({state:'authenticated',account:me});expect(next.readOutbox()).toHaveLength(1);
});
it('still keeps answers in this browser when the server really cannot be reached',async()=>{
 vi.useFakeTimers();try{const e=await import('./evidence'),{accountStore}=await import('../account/state');e.recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:true,attempts:1,hintUsed:false});
 accountStore.setState({state:'unavailable'});vi.advanceTimersByTime(300);expect(e.readLog('anonymous')).toHaveLength(1);}finally{vi.useRealTimers();}
});
