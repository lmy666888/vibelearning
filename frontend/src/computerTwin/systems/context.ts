import {baseContext,validateContext,type LearningContext} from '../../learningContext/context';
import type {SystemStore} from './store';
export function systemContext(s:ReturnType<SystemStore['getState']>,locale:LearningContext['locale']):LearningContext{
 const step=s.trace.steps[s.index],m=step.memory,n=(k:string,fallback=-1)=>typeof m[k]==='number'?m[k] as number:fallback;
 return validateContext({...baseContext(s.trace.scenarioId,locale,{systemOperation:step.operation,source:step.source,destination:step.destination,layer:step.layer,mode:step.registers.mode,variant:s.trace.input.variant,value:s.trace.input.value,result:n('result'),virtualAddress:n('virtualAddress'),physicalAddress:n('physicalAddress'),offset:n('offset'),roots:n('roots'),eligible:n('eligible'),bytesCopied:n('bytesCopied'),storageReads:n('storageReads')}),snapshotId:step.id,stepIndex:s.index,selectedComponent:s.selected,selectedConnection:step.flows[0].id});
}
