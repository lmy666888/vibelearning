/** Canonical view contract. Existing engine stores remain the only playback owners. */
import type {TwinTrace} from './engine';
export interface CanonicalTimelineStep {version:1;id:string;scenarioId:string;index:number;source:string;destination:string;operation:string;memory:Readonly<Record<string,string|number>>;registers:Readonly<Record<string,string|number|null>>;layer:string;assumptions:{en:string;'zh-CN':string};highlights:readonly string[];flows:readonly {id:string;source:string;destination:string}[]}
export function canonicalAlgorithmStep(trace:TwinTrace,index:number):CanonicalTimelineStep{
 if(!Number.isInteger(index)||!trace.steps[index])throw Error('Invalid algorithm timeline index');const s=trace.steps[index],f=s.flows[0];
 return {version:1,id:s.id,scenarioId:trace.algorithm,index,source:f.source,destination:f.destination,operation:s.operation,memory:Object.fromEntries(s.memory.map(c=>[c.address,c.value])),registers:{...s.registers},layer:'reference-algorithm',assumptions:{en:'Reference pseudocode, logical cells and cache model, not Python execution or hardware addresses.','zh-CN':'参考伪代码、逻辑单元及缓存模型，不是Python执行或硬件地址。'},highlights:[...new Set(s.flows.flatMap(f=>[f.source,f.destination]))],flows:s.flows};
}
