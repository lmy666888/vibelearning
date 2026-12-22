import {freeze} from '../cs/core/trace';
import {links,type FlowCategory} from './hardware';
export const algorithms=['quick-sort','heap-sort','binary-search','bst','hash-table'] as const;
export type TwinAlgorithm=typeof algorithms[number];
export const operations=['input','initialize','frame-push','pivot','compare','swap','partition','frame-pop','read','insert','collision','found','complete'] as const;
export type Operation=typeof operations[number];
export const operationText:Record<Operation,{en:string;'zh-CN':string}>={input:{en:'Read input','zh-CN':'读取输入'},initialize:{en:'Initialize','zh-CN':'初始化'},'frame-push':{en:'Push stack frame','zh-CN':'压入栈帧'},pivot:{en:'Select pivot','zh-CN':'选择基准'},compare:{en:'Compare','zh-CN':'比较'},swap:{en:'Swap / write','zh-CN':'交换 / 写入'},partition:{en:'Finish partition','zh-CN':'完成分区'},'frame-pop':{en:'Pop stack frame','zh-CN':'弹出栈帧'},read:{en:'Read cell','zh-CN':'读取单元'},insert:{en:'Insert','zh-CN':'插入'},collision:{en:'Resolve collision','zh-CN':'解决冲突'},found:{en:'Search result','zh-CN':'搜索结果'},complete:{en:'Complete','zh-CN':'完成'}};
export const pseudocode:Record<TwinAlgorithm,readonly string[]>={
 'quick-sort':['read input; load program','quicksort(lo, hi): push frame','pivot = a[hi]; i = lo','for j = lo .. hi-1: compare a[j] <= pivot','if true: swap(a[i], a[j]); i++','swap(a[i], a[hi]); partition at i','quicksort(lo,i-1); quicksort(i+1,hi)','pop frame; return'],
 'heap-sort':['read input; load program','build max heap bottom-up','compare parent with children','swap with larger child; sift down','swap root with end; shrink heap','repeat until sorted'],
 'binary-search':['read sorted input; load program','lo=0; hi=n-1','mid=floor((lo+hi)/2)','compare a[mid] with target','move lo or hi past mid','return index or -1'],
 bst:['read input; load program','root = null','compare key with node','follow left if smaller; right if larger','insert missing leaf; duplicate keys share a node','search target from root','return node index or -1'],
 'hash-table':['read input; load program','allocate 17 empty slots','slot = ((key % 17)+17)%17','if occupied by other key: linear probe','write key into empty slot; duplicates reuse slot','lookup target with same probe sequence','return slot or -1']
};
export interface Flow {id:string;source:string;destination:string;category:FlowCategory;stepId:string;connectionId:string;durationMs:number;direction:'source-to-destination';visualState:'active';logicalAddress?:string;reason:Operation}
export interface Frame {id:string;lo:number;hi:number;pivot:number|null}
export interface TwinStep {id:string;index:number;operation:Operation;line:number;array:readonly number[];active:readonly number[];pivot:number|null;frames:readonly Frame[];memory:readonly {address:string;value:number}[];registers:{pc:number;ir:Operation;r0:number|null;r1:number|null};cache:{levels:readonly (readonly (number|null)[])[];access:'none'|'L1 hit'|'L2 hit'|'L3 hit'|'RAM';address:number|null};flows:readonly Flow[];comparisons:number;writes:number;table:readonly (number|null)[];nodes:readonly {key:number;left:number|null;right:number|null}[];searchResult:number|null;locals:Readonly<Record<string,number|null>>}
export interface TwinTrace {version:1;modelVersion:1;id:string;algorithm:TwinAlgorithm;input:readonly number[];target:number;steps:readonly TwinStep[];result:readonly number[];searchResult:number|null}
export function validateInput(values:unknown):number[]{if(!Array.isArray(values)||values.length>16||[...values].some(x=>typeof x!=='number'||!Number.isInteger(x)||Math.abs(x)>999))throw Error('Use at most 16 integers from -999 to 999.');return [...values];}
export function execute(algorithm:TwinAlgorithm,raw:unknown,target=3):TwinTrace{
 if(!algorithms.includes(algorithm)||!Number.isInteger(target)||Math.abs(target)>999)throw Error('Invalid algorithm or target.');
 const a=validateInput(raw),input=[...a];if(algorithm==='binary-search'&&a.some((x,i)=>i>0&&a[i-1]>x))throw Error('Binary search requires ascending input.');
 const signature=JSON.stringify([1,algorithm,input,target]);let hash=2166136261;for(const c of signature)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;const id=`twin-v1-${hash.toString(16)}`;
 const steps:TwinStep[]=[],frames:Frame[]=[],cache:(number|null)[][]=[Array(2).fill(null),Array(4).fill(null),Array(8).fill(null)],table:(number|null)[]=Array(17).fill(null),nodes:{key:number;left:number|null;right:number|null}[]=[];
 let locals:Record<string,number|null>={};
 let pivot:number|null=null,comparisons=0,writes=0,searchResult:number|null=null,frameId=0;
 function emit(operation:Operation,line:number,active:number[]=[],write=false){
  if(steps.length>=4096||frames.length>16)throw Error('Trace budget exceeded.');
  const index=steps.length,stepId=`${id}:${index}`,flows:Flow[]=[];let access:TwinStep['cache']['access']='none';const address=active[0]??null;
  function flow(source:string,destination:string,category:FlowCategory,logicalAddress?:string){const connectionId=`${source}>${destination}`;if(!links.some(x=>x.id===connectionId))throw Error('Undefined data flow.');flows.push({id:`${stepId}:f${flows.length}`,source,destination,category,stepId,connectionId,durationMs:700,direction:'source-to-destination',visualState:'active',reason:operation,...(logicalAddress?{logicalAddress}:{})});}
  flow('pc','ir','instruction');flow('ir','core','instruction');flow('core','registers','control');
  if(operation==='input')flow('input','core','control');
  if(operation==='initialize'){flow('ssd','storage-controller','storage');flow('storage-controller','memory-controller','storage');flow('memory-controller','ram','write');}
  if(address!==null){
   const block=Math.floor(address/2),path=['l1','l2','l3'];flow('registers','l1',write?'write':'read',`cell[${address}]`);
   let hit=cache.findIndex(level=>level[block%level.length]===block);access=hit===-1?'RAM':(['L1 hit','L2 hit','L3 hit'] as const)[hit];
   for(let level=0;level<(hit===-1?3:hit);level++)flow(path[level],level===2?'memory-controller':path[level+1],'read');
   if(hit===-1){flow('memory-controller','ram','read');flow('ram','memory-controller','read');flow('memory-controller','l3','read');hit=2;}
   for(let level=hit;level>0;level--)flow(path[level],path[level-1],'read');flow('l1','registers','read');
   for(const level of cache)level[block%level.length]=block;
   if(write){writes+=active.length;flow('registers','memory-controller','write',`cell[${address}]`);flow('memory-controller','ram','write');}
  }
  flow('core','display-controller','display');flow('display-controller','display','display');
  steps.push(freeze(structuredClone({id:stepId,index,operation,line,array:a,active,pivot,frames,memory:a.map((value,i)=>({address:`cell[${i}]`,value})),registers:{pc:line,ir:operation,r0:address===null?null:a[address]??null,r1:active[1]===undefined?pivot:a[active[1]]??null},cache:{levels:cache,access,address},flows,comparisons,writes,table,nodes,searchResult,locals})));
 }
 emit('input',1);emit('initialize',1);
 if(algorithm==='quick-sort'){
  function sort(lo:number,hi:number){if(lo>=hi)return;const frame={id:`frame-${frameId++}`,lo,hi,pivot:null as number|null};frames.push(frame);locals={lo,hi};emit('frame-push',2);pivot=a[hi];frame.pivot=pivot;emit('pivot',3,[hi]);let i=lo;
   for(let j=lo;j<hi;j++){locals={lo,hi,i,j};comparisons++;emit('compare',4,[j,hi]);if(a[j]<=a[hi]){[a[i],a[j]]=[a[j],a[i]];emit('swap',5,[i,j],true);i++;}}
   locals={lo,hi,i};[a[i],a[hi]]=[a[hi],a[i]];emit('partition',6,[i,hi],true);sort(lo,i-1);sort(i+1,hi);frames.pop();pivot=frames.at(-1)?.pivot??null;locals=frames.length?{lo:frames.at(-1)!.lo,hi:frames.at(-1)!.hi}:{};emit('frame-pop',8);
  }sort(0,a.length-1);
 }else if(algorithm==='heap-sort'){
  function sift(n:number,i:number){while(true){locals={heapSize:n,parent:i};let largest=i;for(const child of [2*i+1,2*i+2])if(child<n){comparisons++;emit('compare',3,[child,largest]);if(a[child]>a[largest])largest=child;}if(largest===i)return;[a[i],a[largest]]=[a[largest],a[i]];emit('swap',4,[i,largest],true);i=largest;}}
  for(let i=Math.floor(a.length/2)-1;i>=0;i--)sift(a.length,i);for(let end=a.length-1;end>0;end--){locals={heapSize:end};[a[0],a[end]]=[a[end],a[0]];emit('swap',5,[0,end],true);sift(end,0);}
 }else if(algorithm==='binary-search'){
  let lo=0,hi=a.length-1;searchResult=-1;while(lo<=hi){const mid=Math.floor((lo+hi)/2);locals={lo,hi,mid,target};emit('read',3,[mid]);comparisons++;emit('compare',4,[mid]);if(a[mid]===target){searchResult=mid;break;}if(a[mid]<target)lo=mid+1;else hi=mid-1;}emit('found',6,searchResult<0?[]:[searchResult]);
 }else if(algorithm==='bst'){
  for(let i=0;i<a.length;i++){if(!nodes.length){nodes.push({key:a[i],left:null,right:null});emit('insert',5,[i],true);continue;}let n=0;while(true){locals={inputIndex:i,node:n,key:nodes[n].key};comparisons++;emit('compare',3,[i]);if(a[i]===nodes[n].key)break;const side=a[i]<nodes[n].key?'left':'right',next=nodes[n][side];if(next===null){nodes[n][side]=nodes.length;nodes.push({key:a[i],left:null,right:null});emit('insert',5,[i],true);break;}n=next;}}
  searchResult=-1;let n:number|null=nodes.length?0:null;while(n!==null){locals={node:n,key:nodes[n].key,target};comparisons++;emit('read',6);if(nodes[n].key===target){searchResult=n;break;}n=nodes[n][target<nodes[n].key?'left':'right'];}emit('found',7);
 }else{
  const slot=(v:number)=>((v%17)+17)%17;
  for(let i=0;i<a.length;i++){let p=slot(a[i]);for(let probe=0;probe<17;probe++){locals={slot:p,probe,key:a[i]};comparisons++;emit('compare',3,[i]);if(table[p]===null||table[p]===a[i])break;emit('collision',4,[i]);p=(p+1)%17;}locals={slot:p,key:a[i]};table[p]=a[i];emit('insert',5,[i],true);}
  searchResult=-1;let p=slot(target);for(let probe=0;probe<17;probe++){locals={slot:p,probe,target};emit('read',6);if(table[p]===target){searchResult=p;break;}if(table[p]===null)break;p=(p+1)%17;}emit('found',7);
 }
 if(algorithm==='heap-sort')locals={heapSize:0};pivot=null;emit('complete',pseudocode[algorithm].length);
 const trace:TwinTrace={version:1,modelVersion:1,id,algorithm,input,target,steps,result:[...a],searchResult};if(new TextEncoder().encode(JSON.stringify(trace)).length>2_097_152)throw Error('Trace byte budget exceeded.');return freeze(trace);
}
