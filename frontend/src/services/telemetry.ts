/** No error messages, prompts, stack traces, URLs or identifiers are transmitted. */
/** Set by the experiment runtime; a plain variable keeps the physics engines out of the first page load. */
import {STATIC} from '../deployment';
let currentExperiment='uniform-electric-field';
export function setTelemetryExperiment(id:string){currentExperiment=id;}
const sent=new Map<string,number>();
export function reportClientError(kind:'runtime'|'scientific'){
 if(STATIC)return;
 const experiment_id=currentExperiment,key=kind+':'+experiment_id,now=Date.now();
 if(now-(sent.get(key)??0)<60000)return;sent.set(key,now);
 void fetch('/api/telemetry/client-error',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,experiment_id}),credentials:'omit',keepalive:true}).catch(()=>{});
}
export function installErrorReporting(){if(STATIC)return()=>{};const report=()=>reportClientError('runtime');window.addEventListener('error',report);window.addEventListener('unhandledrejection',report);return()=>{window.removeEventListener('error',report);window.removeEventListener('unhandledrejection',report);};}
