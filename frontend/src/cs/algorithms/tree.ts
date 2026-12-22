import type {AlgorithmDefinition,Frame,TreeInput,TreeNode,TraceEvent,TraversalOrder} from '../core/contracts';
import {freeze,inputRecord,LIMITS,traceBuilder,validateValues} from '../core/trace';
export const treeCode=[
 'function visit(node, order) {','  // enter this recursive call','  if (node === null) return;',
 '  if (order === "preorder") output(node);','  visit(node.left, order);',
 '  if (order === "inorder") output(node);','  visit(node.right, order);',
 '  if (order === "postorder") output(node);','  return;','}',
];
/** Compact breadth-first input: child slots belong only to non-null queued parents. */
export function treeNodes(values:readonly (number|null)[]):TreeNode[] {
 if(!values.length)return [];
 if(values[0]===null){if(values.slice(1).some(v=>v!==null))throw new Error('A null root cannot have descendants.');return [];}
 const nodes:TreeNode[]=[{id:'n0',value:values[0],left:null,right:null,depth:1}];let offset=1;
 for(let parent=0;parent<nodes.length&&offset<values.length;parent++) {
  for(const side of ['left','right'] as const) {
   if(offset>=values.length)break;const value=values[offset],id=`n${offset++}`;
   if(value===null)continue;
   const depth=nodes[parent].depth+1;if(depth>LIMITS.depth)throw new Error(`Tree depth must be at most ${LIMITS.depth}.`);
   nodes[parent]={...nodes[parent],[side]:id};nodes.push({id,value,left:null,right:null,depth});
  }
 }
 if(values.slice(offset).some(v=>v!==null))throw new Error('Unreachable tree entries after null child slots.');
 return nodes;
}
export function validateTree(raw:unknown):TreeInput {
 const p=inputRecord(raw,['kind','values','order']);
 if(p.kind!=='tree'||!['preorder','inorder','postorder'].includes(String(p.order)))throw new Error('Choose preorder, inorder or postorder.');
 const values=validateValues(p.values,true,LIMITS.objects);treeNodes(values);
 return freeze({kind:'tree',values,order:p.order as TraversalOrder});
}
export function treeTrace(raw:unknown) {
 const input=validateTree(raw),nodes=treeNodes(input.values),frames:Frame[]=[],visited:string[]=[],output:number[]=[];
 const b=traceBuilder('binary-tree-traversal',input,treeCode.length);let call=0;
 const emit=(sourceLine:number,event:TraceEvent,active:string|null,explanation:string)=>b.emit({sourceLine,event,explanation,state:{kind:'binary-tree',nodes,active,visited,output},variables:{node:active,order:input.order,depth:frames.length},frames,result:output});
 emit(1,{operation:'initialize'},null,`Start ${input.order}; recursive calls inspect both real and null child references.`);
 function visit(id:string|null) {
  const frame:Frame={id:`call-${call++}`,functionName:'visit',locals:{node:id,order:input.order}};frames.push(frame);
  emit(2,{operation:'stack_push',frameId:frame.id,nodeId:id},id,`Enter visit(${id??'null'}); the caller remains on the stack.`);
  emit(3,{operation:'compare',expression:'node === null',result:id===null,objects:id?[id]:[]},id,id?'This node is not null; continue in the selected traversal order.':'Null is the base case; return without visiting a value.');
  if(id!==null){
   const node=nodes.find(n=>n.id===id)!;
   const outputNode=(line:number)=>{visited.push(id);output.push(node.value);emit(line,{operation:'node_visit',nodeId:id},id,`Visit ${id} (value ${node.value}); append it to traversal output.`);};
   if(input.order==='preorder')outputNode(4);
   emit(5,{operation:'call',functionName:'visit',argument:node.left},id,`Call the left child ${node.left??'null'}; preserve this frame.`);visit(node.left);
   if(input.order==='inorder')outputNode(6);
   emit(7,{operation:'call',functionName:'visit',argument:node.right},id,`Call the right child ${node.right??'null'}; preserve this frame.`);visit(node.right);
   if(input.order==='postorder')outputNode(8);
  }
  emit(id===null?3:9,{operation:'return',value:null},id,`Return from visit(${id??'null'}).`);
  frames.pop();emit(id===null?3:9,{operation:'stack_pop',frameId:frame.id,nodeId:id},frames.at(-1)?.locals.node as string|null??null,'Remove the completed frame; control returns to its caller.');
 }
 visit(nodes[0]?.id??null);
 emit(10,{operation:'complete'},null,'Traversal finished; every reachable node was visited once and every call returned.');return b.finish(output);
}
export const treeDefinition:AlgorithmDefinition={id:'binary-tree-traversal',version:1,title:'Binary Tree Traversal',difficulty:'easy',renderer:'binary-tree',description:'Compare where a recursive traversal visits a node relative to its two child calls.',objective:'Predict visit order and explain the suspended caller frames.',concepts:['Recursion','Call stack','Traversal order'],constraints:'At most 15 compact breadth-first entries, integers −999…999 or null; depth ≤8.',invariants:['Each non-null node is visited once.','Every call push has a matching pop.','Child references never change.'],code:treeCode,defaultInput:{kind:'tree',values:[4,2,6,1,3,5,7],order:'inorder'},validateInput:validateTree,generateTrace:treeTrace};
