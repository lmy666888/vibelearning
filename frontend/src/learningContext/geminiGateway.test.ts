import {afterEach,it,expect,vi} from 'vitest';
import {previewDevGemini,executeDevGemini} from './gateway';
import {baseContext} from './context';
import {defaultFunction} from '../math/core/functions';
const context=()=>baseContext('math-derivatives','en',{...defaultFunction,a:1,h:.01});
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
function mock(scenario='ok'){
 const fetch=vi.fn(async(path:unknown,options:RequestInit)=>{
  const body=JSON.parse(String(options.body));
  if(String(path).endsWith('/session'))return Response.json({csrfToken:'synthetic-csrf'});
  if(String(path).endsWith('/preview'))return Response.json({payload:body.payload,digest:'a'.repeat(64),developmentOnly:true,model:'gemini-2.5-flash-lite',destination:scenario==='destination'?'https://evil.invalid':'https://generativelanguage.googleapis.com',reservedMicroUsd:1024});
  if(String(path).endsWith('/grant'))return Response.json({grant:'synthetic-grant'});
  const c=body.payload.context;
  const value={mode:'gemini-dev',snapshotId:c.snapshotId,stepIndex:c.stepIndex,explanation:'Synthetic contract response only.',conceptIds:[c.conceptId],stepIds:[c.stepIndex],inspectionTargets:[],nextAction:'inspect',limitations:['Not a grade.'],resourceIds:[],provider:'gemini',model:'gemini-2.5-flash-lite',usage:{inputTokens:200,outputTokens:30,reservedMicroUsd:1024}};
  if(scenario==='grade')Object.assign(value,{grade:'mastered'});
  if(scenario==='stale')value.snapshotId='old-snapshot';
  if(scenario==='model')value.model='unapproved-model';
  if(scenario==='usage')value.usage.outputTokens=513;
  return Response.json(value);
 });vi.stubGlobal('fetch',fetch);return fetch;
}
it('explicit preview and one-time approval preserve minimized payload; simulated response never becomes a grade',async()=>{const spy=mock(),p=await previewDevGemini(context(),'Why?',new AbortController().signal);expect(spy).toHaveBeenCalledTimes(2);const result=await executeDevGemini(p,new AbortController().signal);expect(result.mode).toBe('gemini-dev');expect(spy).toHaveBeenCalledTimes(4);expect(JSON.stringify(p)).not.toContain('api_key');expect('grade' in result).toBe(false);});
it.each(['destination','grade','stale','model','usage'])('rejects forged or ungrounded dev transport %s',async scenario=>{mock(scenario);const flow=async()=>{const p=await previewDevGemini(context(),'Why?',new AbortController().signal);return executeDevGemini(p,new AbortController().signal);};await expect(flow()).rejects.toThrow();});
it('preserves safe disabled/quota errors but redacts unknown detail strings',async()=>{for(const code of ['LIVE_DEV_DISABLED','BUDGET_EXHAUSTED','private diagnostic with secret']){vi.stubGlobal('fetch',vi.fn(async()=>Response.json({detail:{code}},{status:503})));await expect(previewDevGemini(context(),'Why?',new AbortController().signal)).rejects.toThrow(code.startsWith('private')?'GATEWAY_UNAVAILABLE':code);}});
it('aborts on cancellation and enforces deadline without external calls',async()=>{vi.useFakeTimers();vi.stubGlobal('fetch',vi.fn((_url,_options)=>new Promise(()=>{})));const cancel=new AbortController(),promise=previewDevGemini(context(),'Why?',cancel.signal),caught=expect(promise).rejects.toThrow('cancelled');cancel.abort();await caught;const timed=previewDevGemini(context(),'Why?',new AbortController().signal),timeout=expect(timed).rejects.toThrow('timeout');await vi.advanceTimersByTimeAsync(3001);await timeout;});
