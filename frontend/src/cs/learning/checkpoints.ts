import type {AlgorithmTrace,TraceStep} from '../core/contracts';
export interface Checkpoint {stepIndex:number;question:string;options:readonly string[];answer:string;explanation:string}
export function checkpoint(trace:AlgorithmTrace):Checkpoint {
 if(trace.algorithmId==='reverse-linked-list') {
  const step=trace.steps.find(s=>s.event.operation==='pointer_update');
  return {stepIndex:Math.max(0,(step?.index??1)-1),question:'Which reference saves the original successor before curr.next is reversed?',options:['prev','curr','nextNode'],answer:'nextNode',explanation:'nextNode saves the original successor, keeping the unprocessed suffix reachable after the link is overwritten.'};
 }
 if(trace.algorithmId==='binary-tree-traversal') {
  const step=trace.steps.find(s=>s.event.operation==='node_visit');const id=step?.event.operation==='node_visit'?step.event.nodeId:'null';
  const state=trace.steps[0].state;const options=state.kind==='binary-tree'?state.nodes.map(n=>n.id):[];
  return {stepIndex:Math.max(0,(step?.index??1)-1),question:`Which node ID is visited first in this ${trace.input.kind==='tree'?trace.input.order:''} trace?`,options:[...options,'null'],answer:id,explanation:id==='null'?'An empty tree visits no values.':`The trace first appends ${id} according to the selected traversal order.`};
 }
 const step=trace.steps.find(s=>s.event.operation==='array_swap');
 if(step?.event.operation==='array_swap')return {stepIndex:step.index-1,question:'Which array index will exchange with the current parent next?',options:Array.from({length:trace.input.values.length},(_,i)=>String(i)),answer:String(step.event.right),explanation:'Heapify selects the smallest candidate among the parent and its existing children before swapping.'};
 return {stepIndex:0,question:'Does this input need any swaps to become a min heap?',options:['Yes','No'],answer:'No',explanation:'The deterministic trace contains no swap: every required subtree already satisfies the heap property.'};
}
export function assessPrediction(value:string,c:Checkpoint):{correct:boolean;feedback:string} {
 const correct=value===c.answer;return {correct,feedback:correct?`Correct. ${c.explanation}`:'Try again. Inspect the highlighted source line and current references or candidate indices.'};
}
export function invariantFacts(step:TraceStep):string[] {
 if(step.state.kind==='linked-list')return ['Node identities and values do not change.','Null represents no object reference.','The processed prefix is reversed; the saved successor preserves the suffix.'];
 if(step.state.kind==='binary-tree')return ['The tree edges never change.','The stack retains suspended callers.','The output contains precisely the node_visit events already reached.'];
 return ['Array index i maps to the same tree position i.','Child indices are 2i+1 and 2i+2 when in bounds.','A heap is partially ordered, not a sorted array.'];
}
