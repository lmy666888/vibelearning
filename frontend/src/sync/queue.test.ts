import {it,expect} from 'vitest';
import {createSyncQueue,syncOnce,type Report} from './queue';
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
const owner=a+'/'+b;
const event=(i=1):Report=>({id:`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,idempotencyKey:`00000000-0000-4000-8000-${String(i+200).padStart(12,'0')}`,eventVersion:1,eventType:'activity_opened',occurredAt:1,payload:{}});
function storage(){const m=new Map<string,string>();return {m,getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};}
it('requires explicit owner and consent; never imports anonymous browser progress',()=>{
 const s=storage();s.m.set('vibelearning.learning-progress.v1','PRIVATE_ANONYMOUS_PROGRESS');expect(()=>createSyncQueue(owner,0,a,false,s)).toThrow();
 const q=createSyncQueue(owner,0,a,true,s);expect(q.status().pending).toBe(0);q.append(event());expect([...s.m.values()].filter(x=>x.includes('PRIVATE_ANONYMOUS_PROGRESS'))).toHaveLength(1);
});
it('retains a bounded durable batch after interruption and resumes stable event identities',async()=>{
 const s=storage(),q=createSyncQueue(owner,0,a,true,s);q.append(event());q.append(event());expect(q.status().pending).toBe(1);
 expect(await syncOnce(q,async()=>{throw Error();})).toBe('retry_later');const resumed=createSyncQueue(owner,0,a,true,s);expect(resumed.batch().events[0].id).toBe(event().id);
 const ack={version:1,generation:0,revision:1,receipts:[{id:event().id,sequence:1}],authority:'client-reported-only',trustedExam:false,masteryAuthority:false};
 expect(await syncOnce(resumed,async()=>({status:200,body:ack}))).toBe('acknowledged');expect(resumed.status().pending).toBe(0);
});
it('does not overwrite on stale revision, forged acknowledgements or unknown queue versions',async()=>{
 const s=storage(),q=createSyncQueue(owner,0,a,true,s);q.append(event());const raw=[...s.m.values()][0];
 expect(await syncOnce(q,async()=>({status:409,body:{}}))).toBe('needs_reconcile');expect([...s.m.values()][0]).toBe(raw);
 expect(await syncOnce(q,async()=>({status:200,body:{masteryAuthority:true}}))).toBe('retry_later');expect(q.status().pending).toBe(1);
 s.m.set([...s.m.keys()][0],'{"version":99}');const blocked=createSyncQueue(owner,0,a,true,s);expect(blocked.status().blocked).toBe(true);expect(()=>blocked.append(event(2))).toThrow();expect([...s.m.values()][0]).toBe('{"version":99}');
});
it('quarantines old generations so deleted reports cannot be silently re-sent',async()=>{
 const s=storage(),q=createSyncQueue(owner,0,a,true,s);q.append(event());expect(await syncOnce(q,async()=>({status:410,body:{}}))).toBe('generation_invalidated');expect(()=>q.batch()).toThrow();
 expect(createSyncQueue(owner,0,a,true,s).status().invalidated).toBe(true);expect(createSyncQueue(owner,1,a,true,s).status().blocked).toBe(true);
});
it('bounds queue/batches and rejects raw code or answer payloads',()=>{
 const q=createSyncQueue(owner,0,a,true,storage());for(let i=1;i<=100;i++)q.append(event(i));expect(q.batch().events).toHaveLength(20);expect(()=>q.append(event(101))).toThrow();
 const p=createSyncQueue(owner,0,a,true,storage());expect(()=>p.append({...event(),payload:{code:'PRIVATE'} as never})).toThrow();
});

it('keeps reports appended while a previous batch is in flight',async()=>{
 const q=createSyncQueue(owner,0,a,true,storage());q.append(event());
 const result=await syncOnce(q,async()=>{q.append(event(2));return {status:200,body:{version:1,generation:0,revision:1,receipts:[{id:event().id,sequence:1}],authority:'client-reported-only',trustedExam:false,masteryAuthority:false}};});
 expect(result).toBe('acknowledged');expect(q.batch().events.map(e=>e.id)).toEqual([event(2).id]);expect(q.status().revision).toBe(1);
});

it('adopts an owned server revision on a fresh device but never silently discards pending work',()=>{
 const q=createSyncQueue(owner,0,a,true,storage());q.reconcile({version:1,sessionId:a,generation:0,revision:3,authority:'client-reported-only'});expect(q.status().revision).toBe(3);q.append(event());
 expect(()=>q.reconcile({version:1,sessionId:a,generation:0,revision:4,authority:'client-reported-only'})).toThrow();expect(q.status().pending).toBe(1);
});
it('allows only one flush per queue at a time',async()=>{
 const q=createSyncQueue(owner,0,a,true,storage());q.append(event());let finish!:(value:{status:number;body:unknown})=>void;
 const first=syncOnce(q,()=>new Promise(resolve=>{finish=resolve;}));expect(await syncOnce(q,async()=>{throw Error('must_not_send');})).toBe('already_syncing');finish({status:503,body:{}});expect(await first).toBe('retry_later');expect(q.status().pending).toBe(1);
});
