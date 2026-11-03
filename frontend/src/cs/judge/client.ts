import {runtimeStates,type Capability,type SubmissionResult,type ProblemId,type Verdict} from './contracts';
const base=()=>`${import.meta.env.VITE_API_BASE_URL??''}/api/v2/cs`;
const verdicts:Verdict[]=['ACCEPTED','WRONG_ANSWER','TIME_LIMIT_EXCEEDED','MEMORY_LIMIT_EXCEEDED','RUNTIME_ERROR','COMPILATION_ERROR','INVALID_SUBMISSION','INTERNAL_ERROR'];
export const judgeErrorCodes=['judge_disabled','judge_not_ready','judge_local_only','judge_rate_limited','judge_daily_limit','judge_capacity','invalid_submission','judge_unavailable','judge_session_invalid','judge_origin_denied','request_too_large'] as const;
export type JudgeErrorCode=typeof judgeErrorCodes[number];
export class JudgeClientError extends Error {constructor(public code:JudgeErrorCode){super(code);}}
async function boundedJSON(response:Response){
 const reader=response.body?.getReader();if(!reader)throw new JudgeClientError('judge_unavailable');
 const chunks:Uint8Array[]=[];let size=0;
 try{for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>65536){await reader.cancel();throw new JudgeClientError('judge_unavailable');}chunks.push(part.value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}return JSON.parse(new TextDecoder().decode(bytes));
}
async function json(path:string,signal:AbortSignal,body?:unknown):Promise<unknown> {
 const r=await fetch(base()+path,{method:body===undefined?'GET':'POST',credentials:'include',signal,headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const value=await boundedJSON(r).catch(()=>{throw new JudgeClientError('judge_unavailable');});
 if(!r.ok){const code=value?.detail?.code;throw new JudgeClientError(judgeErrorCodes.includes(code)?code:r.status===429?'judge_rate_limited':r.status===422?'invalid_submission':'judge_unavailable');}
 return value;
}
export function validateCapability(value:unknown):Capability {
 const d=value as Capability;
 if(!d||d.schemaVersion!==1||typeof d.executionEnabled!=='boolean'||typeof d.message!=='string'||d.message.length>1000)throw new JudgeClientError('judge_unavailable');
 if(d.readiness!==undefined){const s=d.readiness;
  if(!s||!runtimeStates.includes(s.status)||d.status!==s.status||d.executionEnabled!==s.ready||!['configured','reachable','smokePassed','isolationAttested','ready'].every(k=>typeof s[k as keyof typeof s]==='boolean')||s.checkedAt!==null&&(typeof s.checkedAt!=='string'||s.checkedAt.length>40||!Number.isFinite(Date.parse(s.checkedAt)))||!Number.isInteger(s.expiresInSeconds)||s.expiresInSeconds<0||s.expiresInSeconds>15||!Number.isInteger(s.retryAfterSeconds)||s.retryAfterSeconds<0||s.retryAfterSeconds>10||s.ready&&(!s.configured||!s.reachable||!s.smokePassed||!s.isolationAttested||s.status!=='ready'||s.checkedAt===null))throw new JudgeClientError('judge_unavailable');
 }
 return d;
}
export async function capabilities(signal:AbortSignal,refresh=false):Promise<Capability>{return validateCapability(await json(refresh?'/readiness':'/capabilities',signal,refresh?{}:undefined));}

function array(value:unknown,nullable=false):boolean{return Array.isArray(value)&&value.length<=64&&value.every(v=>nullable&&v===null||typeof v==='number'&&Number.isInteger(v)&&Math.abs(v)<=999);}
function metric(value:unknown,max:number,integer=false):boolean{return value===null||typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=max&&(!integer||Number.isInteger(value));}
export function validateResult(value:unknown,id:ProblemId,mode:'run'|'submit'):SubmissionResult {
 const d=value as SubmissionResult;
 if(!d||d.schemaVersion!==1||d.problemId!==id||d.problemVersion!=='1'||d.mode!==mode||! /^[a-f0-9]{32}$/.test(d.submissionId)||!['QUEUED','RUNNING','COMPLETED','CANCELLED'].includes(d.state)||d.verdict!==null&&!verdicts.includes(d.verdict)||!Number.isInteger(d.total)||d.total<1||d.total>12||!Number.isInteger(d.passed)||d.passed<0||d.passed>d.total||!Array.isArray(d.cases)||d.cases.length>5||typeof d.diagnostic!=='string'||d.diagnostic.length>1000||mode==='submit'&&d.cases.length!==0||d.state==='COMPLETED'&&d.verdict===null||d.state!=='COMPLETED'&&d.verdict!==null)throw new Error('Invalid or mismatched judge result.');
 if(!metric(d.durationMs,60000)||d.state==='COMPLETED'&&d.verdict==='ACCEPTED'&&d.passed!==d.total)throw new Error('Invalid judge metrics or pass count.');
 for(const c of d.cases){if(!Number.isInteger(c.caseIndex)||c.caseIndex<0||c.caseIndex>=d.total||!metric(c.durationMs,100000)||!metric(c.memoryKb,1000000,true)||!verdicts.includes(c.verdict)||!array(c.input,true)||!array(c.expected)||c.actual!==null&&!array(c.actual)||typeof c.stdout!=='string'||c.stdout.length>4096||typeof c.diagnostic!=='string'||c.diagnostic.length>1000)throw new Error('Invalid case result.');}
 return d;
}
export async function runCode(id:ProblemId,sourceCode:string,customTests:(number|null)[][],signal:AbortSignal){return validateResult(await json('/run',signal,{problemId:id,problemVersion:'1',language:'python3',sourceCode,customTests}),id,'run');}
export async function submitCode(id:ProblemId,sourceCode:string,signal:AbortSignal){return validateResult(await json('/submit',signal,{problemId:id,problemVersion:'1',language:'python3',sourceCode}),id,'submit');}
export async function pollSubmission(ident:string,id:ProblemId,signal:AbortSignal){const result=validateResult(await json('/submissions/'+ident,signal),id,'submit');if(result.submissionId!==ident)throw new Error('Mismatched submission identity.');return result;}
export async function cancelSubmission(ident:string,signal:AbortSignal){await json('/submissions/'+ident+'/cancel',signal,{});}
export function pause(ms:number,signal:AbortSignal):Promise<void> {return new Promise((resolve,reject)=>{if(signal.aborted){reject(new DOMException('Aborted','AbortError'));return;}const abort=()=>{clearTimeout(timer);signal.removeEventListener('abort',abort);reject(new DOMException('Aborted','AbortError'));};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},ms);signal.addEventListener('abort',abort,{once:true});});}
