import {it,expect,vi} from 'vitest';
import {createLearningHttp} from './http';
import {createSyncQueue} from './queue';
const uuid=()=>crypto.randomUUID();
const storage=()=>{const rows=new Map<string,string>();return {getItem:(k:string)=>rows.get(k)??null,setItem:(k:string,v:string)=>{rows.set(k,v);}};};
it('uses only fixed same-origin endpoints, bearer memory and no credentials/redirect/storage',async()=>{
 const fetcher=vi.fn(async()=>new Response(JSON.stringify({version:1}),{status:200}));const client=createLearningHttp(()=> 'synthetic',fetcher as typeof fetch);
 await client.profile();const [url,options]=fetcher.mock.calls[0] as unknown as [string,RequestInit];
 expect(url).toBe('/api/v1/learning/profile');expect(options).toMatchObject({credentials:'omit',redirect:'error',cache:'no-store',headers:{Authorization:'Bearer synthetic'}});
 await expect(createLearningHttp(()=>null,fetcher as typeof fetch).profile()).rejects.toMatchObject({status:401});expect(fetcher).toHaveBeenCalledTimes(1);
});
it('deletion tombstones stop retry; network error retains stable offline IDs',async()=>{
 const q=createSyncQueue(uuid()+'/'+uuid(),0,uuid(),true,storage());q.append({id:uuid(),idempotencyKey:uuid(),eventVersion:1,eventType:'activity_opened',occurredAt:Date.now(),payload:{}});
 const original=q.batch();const fail=createLearningHttp(()=> 'synthetic',vi.fn().mockRejectedValue(new Error('offline')));
 expect(await fail.sync(q)).toBe('retry_later');expect(q.batch()).toEqual(original);
 const deleted=createLearningHttp(()=> 'synthetic',vi.fn(async()=>new Response(JSON.stringify({detail:{code:'generation_invalidated'}}),{status:410})) as typeof fetch);
 expect(await deleted.sync(q)).toBe('generation_invalidated');expect(q.status().invalidated).toBe(true);
});
it('invalid and oversized responses are rejected without propagating provider text',async()=>{
 await expect(createLearningHttp(()=> 'synthetic',vi.fn(async()=>new Response('PRIVATE')) as typeof fetch).profile()).rejects.toMatchObject({code:'invalid_response'});
 await expect(createLearningHttp(()=> 'synthetic',vi.fn(async()=>new Response('x'.repeat(1048577))) as typeof fetch).profile()).rejects.toMatchObject({code:'response_too_large'});
});
