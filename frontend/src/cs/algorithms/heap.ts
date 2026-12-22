import type {AlgorithmDefinition,HeapInput,HeapItem,TraceEvent,Variables} from '../core/contracts';
import {freeze,inputRecord,LIMITS,traceBuilder,validateValues} from '../core/trace';
export const heapCode=[
 'function buildMinHeap(a) {','  for (i = floor(a.length / 2) - 1; i >= 0; i--) {',
 '    root = i;','    while (true) {','      min = root;',
 '      if (left(root) < a.length && a[left(root)] < a[min]) min = left(root);',
 '      if (right(root) < a.length && a[right(root)] < a[min]) min = right(root);',
 '      if (min === root) break;','      swap(a[root], a[min]);','      root = min;','    }','  }','  return a;','}',
];
export function validateHeap(raw:unknown):HeapInput {const p=inputRecord(raw,['kind','values']);if(p.kind!=='heap')throw new Error('Expected heap input.');return freeze({kind:'heap',values:validateValues(p.values,false,LIMITS.objects) as number[]});}
export function heapTrace(raw:unknown) {
 const input=validateHeap(raw),items:HeapItem[]=input.values.map((value,i)=>({id:`h${i}`,value})),b=traceBuilder('min-heap',input,heapCode.length);
 let i=Math.floor(items.length/2)-1,root=i,min=i;let active:number[]=[];
 const emit=(sourceLine:number,event:TraceEvent,explanation:string)=>{
  const variables:Variables={i,root:root<0?null:root,min:min<0?null:min,length:items.length};
  b.emit({sourceLine,event,explanation,variables,state:{kind:'binary-heap',items,active,selected:min<0?null:min,heapSize:items.length},frames:event.operation==='complete'?[]:[{id:'build-0',functionName:'buildMinHeap',locals:variables}],result:items.map(v=>v.value)});
 };
 emit(1,{operation:'initialize'},'Array cells and tree positions refer to the same stable element IDs.');
 for(;i>=0;i--) {
  root=i;min=root;active=[root];emit(3,{operation:'heapify',index:i},`Restore the subtree at index ${i}; its child subtrees are already heaps.`);
  while(true){
   const previousMin=min;min=root;active=[root];emit(5,{operation:'variable_assign',target:'min',before:previousMin,after:min},`Start with parent index ${root} as the minimum candidate.`);
   for(const [child,line] of [[2*root+1,6],[2*root+2,7]]) {
    const exists=child<items.length,smaller=exists&&items[child].value<items[min].value;active=exists?[min,child]:[min];
    emit(line,{operation:'compare',expression:`index ${child} exists and a[${child}] < a[${min}]`,result:smaller,objects:active.map(j=>items[j].id)},exists?`Compare ${items[child].value} at index ${child} with candidate ${items[min].value} at index ${min}: ${smaller}.`:`Child index ${child} is outside the array; do not dereference it.`);
    if(smaller){const previous=min;min=child;emit(line,{operation:'variable_assign',target:'min',before:previous,after:min},`Choose child index ${min} as the smaller candidate.`);}
   }
   active=[root,min];emit(8,{operation:'compare',expression:'min === root',result:min===root,objects:[items[root].id,items[min].id]},min===root?'The parent is already no larger than its children.':'A smaller child must exchange positions with the parent.');
   if(min===root)break;
   const objects=[items[root].id,items[min].id];[items[root],items[min]]=[items[min],items[root]];
   emit(9,{operation:'array_swap',left:root,right:min,objects},`Swap array positions ${root} and ${min}; the same IDs move in the tree.`);
   const before=root;root=min;emit(10,{operation:'variable_assign',target:'root',before,after:root},`Continue sifting down at index ${root}.`);
  }
 }
 active=[];const result=items.map(v=>v.value);
 if(items.some((v,j)=>j>0&&items[Math.floor((j-1)/2)].value>v.value))throw new Error('Generated heap violates parent order.');
 emit(13,{operation:'return',value:'a'},'Return a min heap; a heap is not a globally sorted array.');
 emit(14,{operation:'complete'},'Every parent value is ≤ each child value. Stable IDs preserve duplicate elements.');return b.finish(result);
}
export const heapDefinition:AlgorithmDefinition={id:'min-heap',version:1,title:'Min Heap / Heapify',difficulty:'medium',renderer:'binary-heap',description:'Build a complete binary min heap by sifting internal nodes down from right to left.',objective:'Choose the smaller child and connect array indices to complete-tree positions.',concepts:['Heap invariant','Array indexing','Bottom-up construction'],constraints:'0–15 integers, −999…999. Equal values keep distinct element identities.',invariants:['Every input element is preserved once.','Index i has children 2i+1 and 2i+2 when in bounds.','At completion each parent is ≤ its children.'],code:heapCode,defaultInput:{kind:'heap',values:[9,4,7,1,3,6,2]},validateInput:validateHeap,generateTrace:heapTrace};
