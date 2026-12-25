import {useState,type ReactNode} from 'react';
import {execute,pseudocode,type TwinAlgorithm,type TwinStep,type TwinTrace} from '../../computerTwin/engine';
import {useSay} from '../../pages/ui';
import type {Language} from '../../stores/languageStore';
import {Feedback,Readout,Segmented,Slider} from '../ui';
import {Amounts,Cells,Figure,Tree,type Tone} from './draw';
import {NumberField,readNumbers} from './list';
import {Facts,Lines,type Kit,type Say} from './shell';

/** The engine of the five algorithms, joined to the page. */
export interface TwinAsk {values:readonly number[];target?:number}
export const runTwin=(a:TwinAlgorithm,q:TwinAsk):TwinTrace=>execute(a,[...q.values],q.target??3);
export const minus=(v:number)=>v<0?`−${-v}`:String(v);
const many=(v:readonly number[])=>v.map(minus).join(', '),loc=(s:TwinStep,k:string)=>s.locals[k]??null;
/** The slot a key belongs to when nothing is in the way. */
export const home=(k:number)=>((k%17)+17)%17;
const cell=(v:number,all:readonly number[])=>{const lo=Math.min(0,...all),hi=Math.max(1,...all);return (v-lo)/(hi-lo);};

/** Places that never change again: dividers, and parts with a single number next to them. */
function settled(t:TwinTrace,i:number):Set<number>{
 const out=new Set<number>();if(t.steps[i].operation==='complete')return new Set(t.steps[i].array.keys());if(t.input.length===1&&i>0)out.add(0);
 for(const s of t.steps.slice(0,i+1))if(s.operation==='partition'){const p=s.active[0],lo=Number(s.locals.lo),hi=Number(s.locals.hi);out.add(p);if(p-1===lo)out.add(lo);if(p+1===hi)out.add(hi);}return out;
}
function Sorting({t,i,plain}:{t:TwinTrace;i:number;plain:boolean}){
 const {say}=useSay(),s=t.steps[i],fixed=settled(t,i),lo=loc(s,'lo'),hi=loc(s,'hi'),working=lo!==null&&s.operation!=='complete';
 const tone=(k:number):Tone=>plain&&s.operation!=='complete'?'idle':fixed.has(k)?'done':working&&(k<lo||k>Number(hi))?'dim':s.operation!=='partition'&&s.pivot!==null&&k===hi&&s.operation!=='frame-push'?'pick':!plain&&s.active.includes(k)?'look':'idle';
 return <Figure label={say('The list.','这组数。')} summary={many(s.array)+say('.','。')} legend={plain?[]:[{id:'p',text:say('Divider (pivot)','分界的数（基准）'),tone:'pick'},{id:'l',text:say('Being compared or moved','正在比较或移动'),tone:'look'},{id:'d',text:say('In its final place','已经到最终位置'),tone:'done'}]}>
  <Cells cells={s.array.map((v,k)=>({text:minus(v),tone:tone(k),place:String(k),bar:cell(v,s.array),mark:plain?undefined:['i','j'].filter(m=>loc(s,m)===k).join(' ')||(s.operation==='compare'&&k===-1?'':undefined)}))}/></Figure>;
}
function Heap({t,i,plain}:{t:TwinTrace;i:number;plain:boolean}){
 const {say}=useSay(),s=t.steps[i],size=loc(s,'heapSize')??s.array.length,row=s.array.slice(0,size),tone=(k:number):Tone=>k>=size?'done':!plain&&s.active.includes(k)?(k===s.active[0]?'pick':'look'):'idle';
 return <><Figure label={say('The list.','这组数。')} summary={many(s.array)+say('.','。')} legend={plain?[]:[{id:'l',text:say('Being compared or moved','正在比较或移动'),tone:'look'},{id:'d',text:say('In its final place','已经到最终位置'),tone:'done'}]}><Cells cells={s.array.map((v,k)=>({text:minus(v),tone:tone(k),place:String(k)}))}/></Figure>
  {size>0&&<Tree label={say('The unsorted part as a tree.','还没排好的部分，画成树。')} summary={say(`Place 0 is on top. Below place k are places 2k + 1 and 2k + 2.`,`位置 0 在最上面。位置 k 的下面是位置 2k + 1 和 2k + 2。`)} root="0" nodes={row.map((v,k)=>({id:String(k),text:minus(v),left:2*k+1<size?String(2*k+1):null,right:2*k+2<size?String(2*k+2):null,tone:tone(k)}))}/>}</>;
}
function Halving({t,i,plain}:{t:TwinTrace;i:number;plain:boolean}){
 const {say}=useSay(),s=t.steps[i],lo=loc(s,'lo'),hi=loc(s,'hi'),mid=loc(s,'mid'),end=s.operation==='found'||s.operation==='complete',r=t.searchResult??-1;
 const tone=(k:number):Tone=>plain&&!end?'idle':end?(k===r?'done':'dim'):lo===null?'idle':k<lo||k>Number(hi)?'dim':k===mid?'pick':'look';
 return <Figure label={say('The sorted list.','排好序的数。')} summary={end?(r<0?say(`${minus(t.target)} is not in it.`,`里面没有 ${minus(t.target)}。`):say(`${minus(t.target)} is at place ${r}.`,`${minus(t.target)} 在位置 ${r}。`)):say(`We are looking for ${minus(t.target)}.`,`要找的是 ${minus(t.target)}。`)} legend={plain?[]:[{id:'m',text:say('Middle','中间'),tone:'pick'},{id:'r',text:say('Still possible','还有可能'),tone:'look'},{id:'o',text:say('Ruled out','已经排除'),tone:'dim'}]}>
  <Cells cells={s.array.map((v,k)=>({text:minus(v),tone:tone(k),place:String(k)}))}/></Figure>;
}
function Search({t,i,plain}:{t:TwinTrace;i:number;plain:boolean}){
 const {say}=useSay(),s=t.steps[i],at=loc(s,'node'),end=s.operation==='found'||s.operation==='complete',news=s.operation==='insert'?s.nodes.length-1:null,k=s.active[0];
 const tone=(n:number):Tone=>end?(n===t.searchResult?'done':'idle'):plain?'idle':news!==null?(n===news?'done':'idle'):n===at?'pick':'idle';
 return <><Tree label={say('The tree.','这棵树。')} summary={say('Smaller numbers hang on the left, larger ones on the right.','小的数挂在左边，大的数挂在右边。')} root={s.nodes.length?'0':null} nodes={s.nodes.map((n,x)=>({id:String(x),text:minus(n.key),left:n.left===null?null:String(n.left),right:n.right===null?null:String(n.right),tone:tone(x)}))} legend={plain?[]:[{id:'h',text:say('Compared now','正在比较'),tone:'pick'},{id:'n',text:say('New or found','新加入或找到'),tone:'done'}]}/>
  {!plain&&<Figure label={say('Numbers to put in, from left to right.','要放进去的数，从左到右。')} summary=""><Cells cells={s.array.map((v,x)=>({text:minus(v),tone:x===k?'look':s.nodes.some(n=>n.key===v)?'dim':'idle'}))}/></Figure>}</>;
}
function Slots({t,i,plain}:{t:TwinTrace;i:number;plain:boolean}){
 const {say}=useSay(),s=t.steps[i],at=loc(s,'slot'),end=s.operation==='found'||s.operation==='complete',full=s.table.filter(x=>x!==null).length;
 const tone=(k:number):Tone=>end?(k===t.searchResult?'done':s.table[k]===null?'dim':'idle'):!plain&&k===at?(s.operation==='insert'?'done':'pick'):s.table[k]===null?'dim':'idle';
 return <Figure label={say('17 slots, numbered 0 to 16.','17 个格子，编号 0 到 16。')} summary={full?say(`${full} of them ${full===1?'is':'are'} taken.`,`其中 ${full} 个有数。`):say('All are empty.','现在都是空的。')} legend={plain?[]:[{id:'h',text:say('Looked at now','正在看'),tone:'pick'},{id:'n',text:say('Put in or found','放入或找到'),tone:'done'}]}>
  <Cells small cells={s.table.map((v,k)=>({text:v===null?'':minus(v),tone:tone(k),place:String(k)}))}/></Figure>;
}
const PICTURES={'quick-sort':Sorting,'heap-sort':Heap,'binary-search':Halving,bst:Search,'hash-table':Slots};
export function TwinPicture({a,q,at=-1,plain=true}:{a:TwinAlgorithm;q:TwinAsk;at?:number;plain?:boolean}){const t=runTwin(a,q),P=PICTURES[a];return <P t={t} i={at<0?t.steps.length+at:at} plain={plain}/>;}

export function twinWords(t:TwinTrace,i:number,lang:Language):string{
 const s=t.steps[i],say:Say=(a,b)=>lang==='zh-CN'?b:a,a=s.array,[x,y]=s.active,v=(k:number)=>minus(a[k]),goal=minus(t.target),alg=t.algorithm;
 if(s.operation==='input')return a.length?say('The numbers arrive.','读入这些数。'):say('The list is empty.','列表是空的。');
 if(s.operation==='initialize')return alg==='binary-search'?say('Every place is still possible.','现在每个位置都有可能。'):alg==='bst'?say('The tree is still empty.','树还是空的。'):alg==='hash-table'?say('All 17 slots are empty.','17 个格子都是空的。'):say('Nothing is sorted yet.','还没有开始排。');
 if(alg==='quick-sort'){const lo=loc(s,'lo'),hi=loc(s,'hi');switch(s.operation){
  case 'frame-push':return say(`Now sort the part from place ${lo} to place ${hi}.`,`现在排位置 ${lo} 到位置 ${hi} 这一段。`);
  case 'pivot':return say(`The last number of this part, ${v(x)}, becomes the divider.`,`用这一段的最后一个数 ${v(x)} 来分界。`);
  case 'compare':return a[x]<=a[y]?say(`${v(x)} is not larger than ${v(y)}, so it belongs on the left.`,`${v(x)} 不大于 ${v(y)}，应该放到左边。`):say(`${v(x)} is larger than ${v(y)}, so it stays on the right.`,`${v(x)} 比 ${v(y)} 大，留在右边。`);
  case 'swap':return x===y?say(`${v(x)} already stands at the next free place on the left. Nothing moves.`,`${v(x)} 已经在左边的下一个空位上，不用动。`):say(`${v(x)} moves to place ${x} on the left, ${v(y)} goes to place ${y}.`,`${v(x)} 换到左边的位置 ${x}，${v(y)} 换到位置 ${y}。`);
  case 'partition':return say(`${v(x)} goes between the two sides, to place ${x}. There it stays for good.`,`${v(x)} 放到两边中间，也就是位置 ${x}，以后不再动。`);
  case 'frame-pop':return s.frames.length?say('This part is sorted. Back to the larger part it belongs to.','这一段排好了，回到它所在的大段。'):say('This part is sorted, and with it the whole list.','这一段排好了，整个列表也就排好了。');}}
 if(alg==='heap-sort')switch(s.operation){
  case 'compare':return a[x]>a[y]?say(`${v(x)} is larger than ${v(y)}, so it is the largest here so far.`,`${v(x)} 比 ${v(y)} 大，目前这里最大的是它。`):say(`${v(x)} is not larger than ${v(y)}. ${v(y)} is still the largest here.`,`${v(x)} 不比 ${v(y)} 大，这里最大的还是 ${v(y)}。`);
  case 'swap':return s.line===5?say(`The largest number, ${v(y)}, goes to place ${y} at the end. ${v(x)} takes its place on top.`,`最大的数 ${v(y)} 放到末尾的位置 ${y}，${v(x)} 换到最上面。`):say(`${v(x)} moves up and ${v(y)} moves down.`,`${v(x)} 换到上面，${v(y)} 换到下面。`);}
 if(alg==='binary-search'){const mid=Number(loc(s,'mid')),m=minus(a[mid]);switch(s.operation){
  case 'read':return say(`Look in the middle: place ${mid} holds ${m}.`,`看中间：位置 ${mid} 上是 ${m}。`);
  case 'compare':return a[mid]===t.target?say(`${m} is the number we want.`,`${m} 就是要找的数。`):a[mid]<t.target?say(`${m} is too small. Everything up to place ${mid} is ruled out.`,`${m} 太小了，位置 ${mid} 和它左边的都可以排除。`):say(`${m} is too large. Everything from place ${mid} on is ruled out.`,`${m} 太大了，位置 ${mid} 和它右边的都可以排除。`);
  case 'found':return s.searchResult===null||s.searchResult<0?say(`No place is left. ${goal} is not in the list, and the answer is −1.`,`没有剩下的位置了。列表里没有 ${goal}，答案是 −1。`):say(`Found: ${goal} is at place ${s.searchResult}.`,`找到了：${goal} 在位置 ${s.searchResult}。`);}}
 if(alg==='bst'){const key=loc(s,'key'),k=key===null?'':minus(key),n=s.nodes.length-1,side=(w:number,h:number)=>w<h;switch(s.operation){
  case 'compare':return a[x]===key?say(`${v(x)} is already in the tree. It is not added twice.`,`${v(x)} 已经在树里了，不会重复放。`):side(a[x],Number(key))?say(`${v(x)} is smaller than ${k}: go left.`,`${v(x)} 比 ${k} 小，往左走。`):say(`${v(x)} is larger than ${k}: go right.`,`${v(x)} 比 ${k} 大，往右走。`);
  case 'insert':return n?say(`Nothing is there yet, so ${v(x)} is hung there, below ${k}.`,`那里是空的，就把 ${v(x)} 挂在 ${k} 下面。`):say(`${v(x)} comes first and becomes the top of the tree.`,`${v(x)} 是第一个，成为树的最上面。`);
  case 'read':return key===t.target?say(`Searching for ${goal}: this is it.`,`查找 ${goal}：就是它。`):t.target<Number(key)?say(`Searching for ${goal}: it is smaller than ${k}, so go left.`,`查找 ${goal}：它比 ${k} 小，往左走。`):say(`Searching for ${goal}: it is larger than ${k}, so go right.`,`查找 ${goal}：它比 ${k} 大，往右走。`);
  case 'found':return s.searchResult===null||s.searchResult<0?say(`Nothing hangs there. ${goal} is not in the tree.`,`那里是空的，树里没有 ${goal}。`):say(`${goal} is in the tree.`,`${goal} 在树里。`);}}
 if(alg==='hash-table'){const p=Number(loc(s,'slot')),probe=Number(loc(s,'probe')??0),k=loc(s,'key')??t.target,seen=s.table[p]??null,first=(w:string,z:string)=>probe?['','']:[w,z];switch(s.operation){
  case 'compare':{const [e,z]=first(`${minus(k)} belongs to slot ${home(k)} (the remainder after dividing by 17). `,`${minus(k)} 该去格子 ${home(k)}（除以 17 的余数）。`);return seen===null?say(`${e}Slot ${p} is free.`,`${z}格子 ${p} 是空的。`):seen===k?say(`${e}It is already there.`,`${z}它已经在那里了。`):say(`${e}Slot ${p} holds ${minus(seen)} already.`,`${z}格子 ${p} 里已经有 ${minus(seen)}。`);}
  case 'collision':return say(`Slot ${p} is taken, so try the next one, slot ${(p+1)%17}.`,`格子 ${p} 被占了，试下一个：格子 ${(p+1)%17}。`);
  case 'insert':return say(`${minus(k)} goes into slot ${p}.`,`${minus(k)} 放进格子 ${p}。`);
  case 'read':return say(`Searching for ${goal}: look into slot ${p}. `,`查找 ${goal}：看格子 ${p}。`)+(seen===null?say('It is empty, so we can stop.','是空的，可以停了。'):seen===t.target?say('Here it is.','就在这里。'):say(`It holds ${minus(seen)}, so look one further.`,`里面是 ${minus(seen)}，再看下一个。`));
  case 'found':return s.searchResult===null||s.searchResult<0?say(`${goal} is not in the table.`,`表里没有 ${goal}。`):say(`${goal} is in slot ${s.searchResult}.`,`${goal} 在格子 ${s.searchResult} 里。`);}}
 return alg==='quick-sort'||alg==='heap-sort'?say(`Done: ${many(a)||'nothing to sort'}.`,`排好了：${many(a)||'没有要排的数'}。`):say(`Done after ${s.comparisons} comparison${s.comparisons===1?'':'s'}.`,`完成，一共比较了 ${s.comparisons} 次。`);
}
const LOCALS:Record<string,[string,string]>={lo:['lo (first place)','lo（开头位置）'],hi:['hi (last place)','hi（结尾位置）'],i:['i (next place on the left)','i（左边的下一个空位）'],j:['j (place being checked)','j（正在检查的位置）'],mid:['mid (middle place)','mid（中间位置）'],target:['Number we look for','要找的数'],heapSize:['Size of the unsorted part','没排好的部分有几个数'],parent:['Place being tidied','正在整理的位置'],inputIndex:['Which number is put in','正在放第几个（从 0 数）'],node:['Node number (from 0)','节点编号（从 0 数）'],key:['Number here','这里的数'],slot:['Slot','格子'],probe:['Slots skipped so far','已经跳过几个格子']};
const NEAR:Record<string,[string,string]>={none:['nowhere: no number was needed','不用取数'],'L1 hit':['L1 cache, the nearest','L1 缓存，离得最近'],'L2 hit':['L2 cache','L2 缓存'],'L3 hit':['L3 cache','L3 缓存'],RAM:['main memory, the slowest way','内存，最慢的一种']};
export const twinKit=(a:TwinAlgorithm):Kit<TwinAsk,TwinTrace>=>({
 run:q=>runTwin(a,q),frames:t=>t.steps.length,words:twinWords,
 Picture:({t,i,plain=false})=>{const P=PICTURES[a];return <P t={t} i={i} plain={plain}/>;},
 views:(t,i,say)=>{const s=t.steps[i],before=t.steps[Math.max(0,i-1)],pair=(b:number|null)=>b===null?say('empty','空'):`${2*b}–${2*b+1}`,rows=Object.entries(s.locals).filter(([,v])=>v!==null).map(([k,v])=>({id:k,name:say(...(LOCALS[k]??[k,k])),value:minus(v!),hot:before.locals[k]!==v}));return [
  {id:'code',name:say('Code','代码'),node:<Lines lines={pseudocode[a]} at={s.line}/>},
  {id:'vars',name:say('Values','变量'),node:<Facts rows={[...rows,...(a==='quick-sort'&&s.pivot!==null?[{id:'pv',name:say('Divider (pivot)','分界的数（基准）'),value:minus(s.pivot)}]:[]),...(a==='quick-sort'?[{id:'f',name:say('Parts waiting to be finished','等着做完的段'),value:s.frames.map(f=>`${f.lo}–${f.hi}`).join(' › ')||say('none','没有')}]:[]),{id:'c',name:say('Comparisons so far','到现在比较了几次'),value:s.comparisons},{id:'w',name:say('Places written so far','到现在写了几个位置'),value:s.writes}]}/>},
  {id:'mem',name:say('Memory','内存'),node:<><Facts rows={[{id:'a',name:say('Place of the number needed','要用的数在第几个位置'),value:s.cache.address??'—'},{id:'n',name:say('Found in','在哪里找到'),value:say(...NEAR[s.cache.access]),hot:s.cache.access!=='none'},{id:'r',name:say('In the registers','寄存器里'),value:[s.registers.r0,s.registers.r1].filter((x):x is number=>x!==null).map(minus).join(', ')||'—'},...s.cache.levels.map((l,k)=>({id:`l${k}`,name:say(`Places kept in L${k+1}`,`L${k+1} 里存着的位置`),value:l.filter(b=>b!==null).map(pair).join(', ')||say('empty','空')}))]}/><p className="u-muted">{say('A small model of a cache: two neighbouring numbers are always fetched together.','这是一个很小的缓存模型：每次总是把相邻的两个数一起取来。')}</p></>},
 ];},
 Input:function TwinInput({input,onInput}){
  const {say}=useSay(),search=a==='binary-search',looks=search||a==='bst'||a==='hash-table',[note,setNote]=useState(false);
  return <div className="u-split"><div><NumberField label={search?say('Your sorted numbers','你的数（从小到大）'):say('Your numbers','你的数')} help={say('Up to 16 whole numbers with commas between them.','最多 16 个整数，用逗号隔开。')} start={input.values.join(', ')} onRead={text=>{const v=readNumbers(text,16);if(!v)return say('Use at most 16 whole numbers between −999 and 999.','请输入最多 16 个整数，范围 −999 到 999。');const w=search?[...v].sort((x,y)=>x-y):v;setNote(search&&w.some((x,k)=>x!==v[k]));onInput({...input,values:w});}}/>{note&&<Feedback tone="note" title={say('Put in order first','先排好了序')}><p>{say('This search only works on sorted numbers, so we sorted yours.','这种查找只能用在排好序的数上，所以先替你排好了。')}</p></Feedback>}</div>
   <div>{looks&&<Slider label={say('Number to look for','要找的数')} value={input.target??3} min={-20} max={100} step={1} onChange={target=>onInput({...input,target})}/>}<Segmented label={say('Or try these','或者试试这些')} options={samples(a,say).map(x=>({id:x.id,label:x.label}))} value={samples(a,say).find(x=>x.values.join()===input.values.join())?.id??''} onPick={id=>{const x=samples(a,say).find(y=>y.id===id)!;setNote(false);onInput({...input,values:x.values});}}/></div></div>;},
 Result:function TwinResult({t}){const {say}=useSay(),e=t.steps.at(-1)!,where=t.searchResult??-1;return <Readout items={[a==='quick-sort'||a==='heap-sort'?{id:'r',label:say('Sorted','排好后'),value:many(t.result)||'—',main:true}:{id:'r',label:say(`Is ${minus(t.target)} there?`,`有没有 ${minus(t.target)}？`),value:where<0?say('No','没有'):a==='bst'?say('Yes','有'):a==='hash-table'?say(`Yes, in slot ${where}`,`有，在格子 ${where}`):say(`Yes, at place ${where}`,`有，在位置 ${where}`),main:true},{id:'c',label:say('Comparisons','比较次数'),value:say(`${e.comparisons}`,`${e.comparisons} 次`)},...(a==='binary-search'?[]:[{id:'w',label:say('Places written','写入的位置'),value:say(`${e.writes}`,`${e.writes} 个`)}])]}/>;},
 guess:(t,i,say)=>next(a,t,i,say),look:(t,i)=>{const f=t.steps[i].flows;return {kind:'inside',active:[...new Set(f.flatMap(x=>[x.source,x.destination]))],flows:f.map(x=>[x.source,x.destination] as const)};},
 facts:(t,i)=>({moment:i+1,moments:t.steps.length,comparisons:t.steps.at(-1)!.comparisons,writes:t.steps.at(-1)!.writes,count:t.input.length}),
});
function samples(a:TwinAlgorithm,say:Say){const m=(id:string,en:string,zh:string,values:number[])=>({id,label:say(en,zh),values});
 return a==='binary-search'?[m('five','5 numbers','5 个数',[1,3,5,7,8]),m('twelve','12 numbers','12 个数',[2,3,5,8,13,21,34,42,55,60,72,89])]:a==='hash-table'?[m('mix','Mixed','混合',[8,3,7,1,5]),m('clash','All want slot 3','都想去格子 3',[3,20,37,54]),m('wrap','At the very end','挤在末尾',[16,33,50])]
  :[m('mix','Mixed','打乱的',[8,3,7,1,5]),m('up','Already in order','本来就排好的',[1,3,5,7,8]),m('down','Backwards','倒着的',[8,7,5,3,1])];}
function next(a:TwinAlgorithm,t:TwinTrace,i:number,say:Say){
 const S=t.steps,find=(ok:(s:TwinStep,k:number)=>boolean)=>S.findIndex((s,k)=>k>i+1&&ok(s,k)),num=(ids:number[],text=(n:number)=>String(n))=>[...new Set(ids)].sort((x,y)=>x-y).map(n=>({id:String(n),label:text(n)}));
 if(a==='quick-sort'){const at=find(s=>s.operation==='partition'&&Number(s.locals.hi)-Number(s.locals.lo)>=2);if(at<0)return null;let from=at;while(S[from].operation!=='pivot')from--;if(from<i)return null;const s=S[at],lo=Number(s.locals.lo),hi=Number(s.locals.hi),p=s.active[0],p0=minus(S[from].pivot!);
  return {from,at,prompt:say(`${p0} is the divider. At which place will it end up?`,`${p0} 是分界的数。它最后会在哪个位置？`),choices:num([lo,hi,p,...(p===lo||p===hi?[lo+1]:[])]),answer:String(p),right:say('Count the numbers that are not larger. They all go before it.','数一数不大于它的有几个，它们都排在它前面。'),wrong:say('How many numbers in this part are not larger than it?','这一段里，不大于它的数有几个？')};}
 if(a==='heap-sort'){const at=find(s=>s.operation==='swap'&&s.line===5&&new Set(s.array.slice(0,s.active[1]+1)).size>=3);if(at<0)return null;const s=S[at],end=s.active[1],top=s.array[end],rest=S[at-1].array.slice(0,end+1),others=[S[at-1].array[end],...rest].filter((v,k,x)=>v!==top&&x.indexOf(v)===k).slice(0,2);
  return {from:at-1,at,prompt:say('Which number goes to the end next?','下一个放到末尾的是哪个数？'),choices:num([top,...others],minus),answer:String(top),right:say('It is on top, so it is the largest of the rest.','它在最上面，所以是剩下的数里最大的。'),wrong:say('Look at the top of the tree.','看看树的最上面。')};}
 if(a==='binary-search'){const at=find(s=>s.operation==='compare'&&s.array[Number(s.locals.mid)]!==t.target);if(at<0)return null;const s=S[at],small=s.array[Number(s.locals.mid)]<t.target;
  return {from:at-1,at,prompt:say(`The middle number is ${minus(s.array[Number(s.locals.mid)])}, and we look for ${minus(t.target)}. Which side can be ruled out?`,`中间是 ${minus(s.array[Number(s.locals.mid)])}，要找的是 ${minus(t.target)}。哪一边可以排除？`),choices:[{id:'left',label:say('The left side','左边')},{id:'right',label:say('The right side','右边')}],answer:small?'left':'right',right:small?say('Everything on the left is even smaller.','左边的数更小，不可能是它。'):say('Everything on the right is even larger.','右边的数更大，不可能是它。'),wrong:say('The list is sorted. On which side are the numbers that do not fit?','这些数是排好序的。不可能的数都在哪一边？')};}
 if(a==='bst'){const at=find(s=>s.operation==='compare'&&s.array[s.active[0]]!==s.locals.key);if(at<0)return null;const s=S[at],k=s.array[s.active[0]],h=Number(s.locals.key);
  return {from:at-1,at,prompt:say(`${minus(k)} meets ${minus(h)}. Which way does it go?`,`${minus(k)} 遇到 ${minus(h)}，往哪边走？`),choices:[{id:'left',label:say('Left','左边')},{id:'right',label:say('Right','右边')}],answer:k<h?'left':'right',right:say('Smaller to the left, larger to the right.','小的往左，大的往右。'),wrong:say('Compare the two numbers.','比较一下这两个数。')};}
 const at=find(s=>s.operation==='insert');if(at<0)return null;const s=S[at],p=Number(s.locals.slot),k=Number(s.locals.key);let from=at-1;while(from>0&&S[from].locals.key===k&&S[from].operation!=='insert')from--;if(from<i)return null;
 return {from,at,prompt:say(`${minus(k)} is next. 17 goes into it with remainder ${home(k)}. In which slot does it end up?`,`下一个是 ${minus(k)}，除以 17 余 ${home(k)}。它最后放进哪个格子？`),choices:num([p,home(k),(p+1)%17,...(p===home(k)?[(p+16)%17]:[])]),answer:String(p),right:p===home(k)?say('Its own slot was free.','它自己的格子正好空着。'):say('Its own slot was taken, so it moved on to the next free one.','它自己的格子被占了，所以往后找到下一个空的。'),wrong:say('Start at the remainder. Is that slot free?','从余数那一格开始，那里空着吗？')};
}
/** The numbers 1 to n in a mixed but fixed order. */
const MIXED:Record<number,number[]>={4:[2,4,1,3],8:[5,2,7,8,1,3,6,4],16:[9,4,13,2,15,6,11,1,8,3,16,10,5,14,12,7]};
export const mixed=(n:number)=>MIXED[n],up=(n:number)=>Array.from({length:n},(_,i)=>i+1);
export const compares=(a:TwinAlgorithm,values:number[],target?:number)=>runTwin(a,{values,target}).steps.at(-1)!.comparisons;
/** Most looks any search needs: every number is searched once. */
export const worstSearch=(a:'binary-search'|'bst'|'hash-table',values:number[])=>Math.max(...values.map(target=>runTwin(a,{values,target}).steps.filter(s=>s.operation==='read').length));
/** The same work for more and more numbers, counted by running the engine. */
export function Growth({label,rows,note}:{label:[string,string];rows:(n:number)=>{id:string;name:[string,string];value:number;main?:boolean}[];note:(n:number,say:Say)=>ReactNode}){
 const {say}=useSay(),[n,setN]=useState<'4'|'8'|'16'>('8');return <div className="u-split"><div><Amounts label={say(...label)} items={rows(+n).map(r=>({...r,name:say(...r.name)}))}/></div><div><Segmented label={say('How many numbers?','有多少个数？')} options={(['4','8','16'] as const).map(id=>({id,label:id}))} value={n} onPick={setN}/><p aria-live="polite">{note(+n,say)}</p></div></div>;
}
