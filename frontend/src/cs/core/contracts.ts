/** Built-in, read-only pseudocode traces. IDs are object identities, never addresses. */
export type AlgorithmId = 'reverse-linked-list' | 'binary-tree-traversal' | 'min-heap';
export type TraversalOrder = 'preorder' | 'inorder' | 'postorder';
export type Ref = string | null;
export type Scalar = string | number | boolean | null;
export type Variables = Readonly<Record<string, Scalar>>;
export interface ListInput { readonly kind:'list'; readonly values:readonly number[] }
export interface TreeInput { readonly kind:'tree'; readonly values:readonly (number|null)[]; readonly order:TraversalOrder }
export interface HeapInput { readonly kind:'heap'; readonly values:readonly number[] }
export type AlgorithmInput = ListInput | TreeInput | HeapInput;
export interface ListNode { readonly id:string; readonly value:number; readonly next:Ref }
export interface TreeNode { readonly id:string; readonly value:number; readonly left:Ref; readonly right:Ref; readonly depth:number }
export interface HeapItem { readonly id:string; readonly value:number }
export interface ListState { readonly kind:'linked-list'; readonly nodes:readonly ListNode[]; readonly head:Ref; readonly prev:Ref; readonly curr:Ref; readonly nextNode:Ref }
export interface TreeState { readonly kind:'binary-tree'; readonly nodes:readonly TreeNode[]; readonly active:Ref; readonly visited:readonly string[]; readonly output:readonly number[] }
export interface HeapState { readonly kind:'binary-heap'; readonly items:readonly HeapItem[]; readonly active:readonly number[]; readonly selected:number|null; readonly heapSize:number }
export type VisualizationState = ListState | TreeState | HeapState;
export interface Frame { readonly id:string; readonly functionName:string; readonly locals:Variables }
export type TraceEvent =
 | {readonly operation:'initialize'}
 | {readonly operation:'compare'; readonly expression:string; readonly result:boolean; readonly objects:readonly string[]}
 | {readonly operation:'variable_assign'; readonly target:string; readonly before:Scalar; readonly after:Scalar}
 | {readonly operation:'pointer_update'; readonly nodeId:string; readonly before:Ref; readonly after:Ref}
 | {readonly operation:'call'; readonly functionName:string; readonly argument:Ref}
 | {readonly operation:'node_visit'; readonly nodeId:string}
 | {readonly operation:'stack_push'|'stack_pop'; readonly frameId:string; readonly nodeId:Ref}
 | {readonly operation:'heapify'; readonly index:number}
 | {readonly operation:'array_swap'; readonly left:number; readonly right:number; readonly objects:readonly string[]}
 | {readonly operation:'return'; readonly value:Scalar}
 | {readonly operation:'complete'};
export interface TraceStep {
 readonly index:number; readonly sourceLine:number; readonly event:TraceEvent;
 readonly variables:Variables; readonly state:VisualizationState; readonly frames:readonly Frame[];
 readonly explanation:string; readonly result:readonly number[];
}
export interface AlgorithmTrace {
 readonly schemaVersion:1; readonly algorithmId:AlgorithmId; readonly algorithmVersion:1;
 readonly input:AlgorithmInput; readonly traceId:string; readonly steps:readonly TraceStep[]; readonly result:readonly number[];
}
export interface AlgorithmDefinition {
 readonly id:AlgorithmId; readonly version:1; readonly title:string; readonly difficulty:'easy'|'medium';
 readonly description:string; readonly objective:string; readonly concepts:readonly string[];
 readonly constraints:string; readonly invariants:readonly string[]; readonly code:readonly string[];
 readonly renderer:VisualizationState['kind']; readonly defaultInput:AlgorithmInput;
 validateInput:(raw:unknown)=>AlgorithmInput; generateTrace:(input:AlgorithmInput)=>AlgorithmTrace;
}
