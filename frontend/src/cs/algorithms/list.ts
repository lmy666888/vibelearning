import type {AlgorithmDefinition,ListInput,ListNode,ListState,TraceEvent,Variables} from '../core/contracts';
import {freeze,inputRecord,LIMITS,traceBuilder,validateValues} from '../core/trace';
export const listCode = [
 'function reverse(head) {','  let prev = null, curr = head, nextNode = null;',
 '  while (curr !== null) {','    nextNode = curr.next;','    curr.next = prev;',
 '    prev = curr;','    curr = nextNode;','  }','  return prev;','}',
];
export function validateList(raw:unknown):ListInput {
 const p=inputRecord(raw,['kind','values']);if(p.kind!=='list')throw new Error('Expected list input.');
 return freeze({kind:'list',values:validateValues(p.values,false,LIMITS.listNodes) as number[]});
}
export function listTrace(raw:unknown) {
 const input=validateList(raw),nodes:ListNode[]=input.values.map((value,i)=>({id:`n${i}`,value,next:i+1<input.values.length?`n${i+1}`:null}));
 let prev:string|null=null,curr:string|null=nodes[0]?.id??null,nextNode:string|null=null;
 const head=curr,b=traceBuilder('reverse-linked-list',input,listCode.length);
 const emit=(sourceLine:number,event:TraceEvent,explanation:string,result:number[]=[])=>{
  const state:ListState={kind:'linked-list',nodes,head,prev,curr,nextNode};const variables:Variables={head,prev,curr,nextNode};
  b.emit({sourceLine,event,explanation,state,variables,frames:event.operation==='complete'?[]:[{id:'reverse-0',functionName:'reverse',locals:variables}],result});
 };
 emit(2,{operation:'initialize'},'Keep prev=null and curr=head. Node IDs are stable reference identities.');
 while(true) {
  emit(3,{operation:'compare',expression:'curr !== null',result:curr!==null,objects:curr?[curr]:[]},curr?'The current node exists; process one link.':'curr is null; all original nodes have been processed.');
  if(curr===null)break;
  const i=nodes.findIndex(n=>n.id===curr),node=nodes[i];const beforeNext=nextNode;nextNode=node.next;
  emit(4,{operation:'variable_assign',target:'nextNode',before:beforeNext,after:nextNode},`Save original successor ${nextNode??'null'} before overwriting ${curr}.next.`);
  nodes[i]={...node,next:prev};
  emit(5,{operation:'pointer_update',nodeId:curr,before:node.next,after:prev},`Reverse ${curr}.next: ${node.next??'null'} → ${prev??'null'}. The remaining list stays reachable through nextNode.`);
  const oldPrev=prev;prev=curr;emit(6,{operation:'variable_assign',target:'prev',before:oldPrev,after:prev},`Move prev to ${prev}, the new reversed-prefix head.`);
  const oldCurr=curr;curr=nextNode;emit(7,{operation:'variable_assign',target:'curr',before:oldCurr,after:curr},`Advance curr to saved successor ${curr??'null'}.`);
 }
 const result:number[]=[];let ref=prev;const seen=new Set<string>();
 while(ref!==null){if(seen.has(ref))throw new Error('Cycle in generated list.');seen.add(ref);const node=nodes.find(n=>n.id===ref)!;result.push(node.value);ref=node.next;}
 if(seen.size!==nodes.length)throw new Error('Lost list node.');
 emit(9,{operation:'return',value:prev},`Return ${prev??'null'}, not the original head.`,result);
 emit(10,{operation:'complete'},'Every node is preserved once; the final next reference is null.',result);
 return b.finish(result);
}
export const listDefinition:AlgorithmDefinition={id:'reverse-linked-list',version:1,title:'Reverse Linked List',difficulty:'easy',renderer:'linked-list',description:'Redirect an existing chain of objects without losing its remaining suffix.',objective:'Explain why saving the successor must precede reversing a reference.',concepts:['References','Loop invariant','In-place update'],constraints:'0–12 integers, −999…999. No user code execution.',invariants:['Every node keeps its identity and value.','The reversed prefix and remaining suffix preserve all nodes.','The final chain is acyclic.'],code:listCode,defaultInput:{kind:'list',values:[1,2,3,4]},validateInput:validateList,generateTrace:listTrace};
