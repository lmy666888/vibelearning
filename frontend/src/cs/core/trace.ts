import type {AlgorithmId,AlgorithmInput,AlgorithmTrace,TraceStep} from './contracts';
export const LIMITS = Object.freeze({listNodes:12,objects:15,depth:8,steps:800,bytes:1_000_000,inputBytes:4000});
export function freeze<T>(value:T):T {
 if(value && typeof value==='object' && !Object.isFrozen(value)) {
  Object.values(value).forEach(freeze);Object.freeze(value);
 }
 return value;
}
export function identity(id:AlgorithmId,input:AlgorithmInput):string {
 let h=2166136261;for(const b of new TextEncoder().encode(JSON.stringify([1,id,1,input])))h=Math.imul(h^b,16777619)>>>0;
 return `cs-v1-${h.toString(16).padStart(8,'0')}`; // Correlation only, never authorization.
}
export function traceBuilder(id:AlgorithmId,input:AlgorithmInput,lines:number) {
 const steps:TraceStep[]=[];
 return {
  emit(step:Omit<TraceStep,'index'>) {
   if(steps.length>=LIMITS.steps)throw new Error('Trace step limit exceeded.');
   if(!Number.isInteger(step.sourceLine)||step.sourceLine<1||step.sourceLine>lines)throw new Error('Invalid source line.');
   steps.push(freeze(structuredClone({...step,index:steps.length})));
  },
  finish(result:readonly number[]):AlgorithmTrace {
   const trace:AlgorithmTrace={schemaVersion:1,algorithmId:id,algorithmVersion:1,input:structuredClone(input),traceId:identity(id,input),steps,result:[...result]};
   if(!steps.length||steps.at(-1)!.event.operation!=='complete')throw new Error('Incomplete trace.');
   if(new TextEncoder().encode(JSON.stringify(trace)).length>LIMITS.bytes)throw new Error('Serialized trace limit exceeded.');
   return freeze(trace);
  },
 };
}
export function validateValues(raw:unknown,nullable:boolean,max:number):(number|null)[] {
 if(!Array.isArray(raw)||raw.length>max)throw new Error(`Use an array with at most ${max} entries.`);
 if([...raw].some(v=>!(nullable&&v===null)&&!(typeof v==='number'&&Number.isInteger(v)&&Math.abs(v)<=999)))throw new Error('Use integers from −999 to 999; null is allowed only in trees.');
 return [...raw];
}
export function inputRecord(raw:unknown,keys:string[]):Record<string,unknown> {
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).sort().join(',')!==keys.sort().join(','))throw new Error('Invalid input fields.');
 return raw as Record<string,unknown>;
}
