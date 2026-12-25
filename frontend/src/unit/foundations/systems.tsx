import {useState} from 'react';
import {systemContext} from '../../computerTwin/systems/context';
import {createSystemTimeline} from '../../computerTwin/systems/store';
import {simulate,type SystemInput,type SystemTrace,type TimelineStep} from '../../computerTwin/systems/engine';
import type {SystemId} from '../../computerTwin/systems/definitions';
import {useSay} from '../../pages/ui';
import type {Language} from '../../stores/languageStore';
import {ExploreStage,Panels,Segmented,Slider} from '../ui';
import {Facts,Lines,type Kit,type Say} from './shell';

/** The engine of the system scenes, joined to the page. Its steps are used as they are; the words are plainer. */
type Pair=[string,string];type Id=Exclude<SystemId,'garbage-collection'>;
const PART:Record<string,[...Pair,...Pair,soft:boolean]>={
 user:['Your program','你的程序','An ordinary program. It may only touch its own memory and has to ask for everything else.','普通程序。它只能碰自己的内存，别的都要请操作系统帮忙。',true],
 kernel:['Operating system','操作系统','The kernel: the program that manages all others. It lies in main memory like they do. It is not a chip.','也叫内核，是管理其他程序的程序。它和别的程序一样放在内存里，不是芯片。',true],
 cpu:['Processor','处理器','Carries out instructions, whoever they come from.','执行指令，不管指令来自谁。',false],
 registers:['Registers','寄存器','A few places inside the processor for the numbers it is working on.','处理器里面的几个位置，放正在用的数。',false],
 cache:['Copies in memory','内存里的副本','Things read before are kept here, in case they are needed again.','以前读过的内容留在这里，以备再用。',false],
 ram:['Main memory','内存','Everything that is running lies here. Empty after switching off.','正在运行的东西都放在这里，断电后清空。',false],
 ssd:['Drive','硬盘','Keeps files without power, but is much slower than main memory.','断电也能保存文件，但比内存慢得多。',false],
 firmware:['Start-up program','启动固件','A small program on a chip of the main board. It is the first to run after switching on.','存在主板芯片里的小程序，开机后第一个运行。',true],
 loader:['Boot loader','引导程序','A small program with one job: fetch the operating system.','只有一个任务的小程序：把操作系统取进内存。',true],
 mmu:['Address translator','地址翻译部件','A part of the processor, called MMU. It turns every address of a program into a real place in memory.','处理器的一部分，叫 MMU。程序用的每个地址都由它换成内存里的真实位置。',false],
 tlb:['Recent translations','最近的翻译','A small memory in the processor, called TLB. It remembers translations that were used just now.','处理器里的小存储器，叫 TLB，记着刚用过的翻译。',false],
 'page-table':['Page table','页表','A list in main memory: which page lies where, and what is allowed there.','内存里的一张表：哪一页在哪里，允许做什么。',true],
 'thread-a':['Thread A','线程 A','One line of work in the program, with its own notes (stack).','程序里的一条工作线，有自己的笔记（栈）。',true],
 'thread-b':['Thread B','线程 B','A second line of work in the same program. It sees the same memory as A.','同一个程序里的另一条工作线，和 A 看到同样的内存。',true],
 'process-b':['Program Q','程序 Q','Another program with memory of its own.','另一个程序，有自己的内存。',true],
 jvm:['Java machine','Java 虚拟机','The JVM: a program that runs Java programs.','也叫 JVM，是用来运行 Java 程序的程序。',true],
 heap:['Heap','堆','The part of memory for objects that should outlive a single call.','内存中的一块，放那些不随一次调用结束而消失的对象。',true],
 gpu:['Graphics processor','图形处理器','Does the same small calculation for very many numbers at once.','同时对很多数做同样的小计算。',false],
 vram:['Graphics memory','显存','Memory on the graphics card. The graphics processor works on numbers that lie here.','显卡上的内存，图形处理器处理的数要放在这里。',false],
 pcie:['Card slot','显卡插槽','The way between main memory and the graphics card, called PCIe.','内存和显卡之间的通道，叫 PCIe。',false],
};
/** Some places mean something more exact in one scene. */
const HERE:Partial<Record<Id,Record<string,Pair>>>={'computer-hardware':{cache:['Cache','缓存']},'system-call':{cache:['File copies in memory','内存里的文件副本'],registers:['Request','请求']},'cpp-call':{'thread-a':['Function f and its stack','函数 f 和它的栈'],cpu:['Caller','调用者']},'cpp-allocation':{'thread-a':['Function f and its stack','函数 f 和它的栈'],cpu:['Caller','调用者']},'java-method':{'thread-a':['Method f and its stack','方法 f 和它的栈'],ssd:['Class file','类文件']},'java-allocation':{'thread-a':['Method f and its stack','方法 f 和它的栈'],ssd:['Class file','类文件']},'virtual-memory':{user:['Your program','你的程序']}};
export const partName=(id:Id,part:string,say:Say)=>say(...(HERE[id]?.[part]??[PART[part][0],PART[part][1]]));
const VALUE:Record<string,Pair>={
 userBuffer:['Place for the answer','放结果的位置'],requested:['Bytes asked for','想读几个字节'],bytesCopied:['Bytes copied','已复制几个字节'],authorized:['Allowed?','允许吗？'],storageReads:['Times the drive was read','读了几次硬盘'],bufferValue:['Value received','收到的值'],result:['Result','结果'],
 virtualAddress:['Address in the program','程序里的地址'],page:['Page number','页号'],offset:['Place within the page','页内位置'],pageSize:['Size of a page','一页的大小'],frame:['Frame in main memory','内存里的页框'],present:['Page is in memory?','这一页在内存里吗？'],writable:['Writing allowed?','允许写吗？'],physicalAddress:['Real address','真实地址'],access:['What the program wants','程序想做什么'],fault:['Stopped?','被拦下了吗？'],
 P_shared:['Number shared by A and B','A 和 B 共用的数'],Q_shared:['Number in program Q','程序 Q 里的数'],stackA:['Notes of A','A 的笔记'],stackB:['Notes of B','B 的笔记'],addressSpace:['Memory of program','谁的内存'],lock:['Locked?','上锁了吗？'],running:['Running now','正在运行'],savedPcA:['Line where A stopped','A 停在第几行'],
 kernelInRam:['Operating system in memory?','操作系统在内存里吗？'],bootStage:['Stage','第几步'],
 local:['Value inside f','f 里的值'],objectAlive:['Object exists?','对象还在吗？'],owned:['Has an owner?','有主人吗？'],destructorCalls:['Times it was cleaned up','清理了几次'],objectValue:['Value in the object','对象里的值'],reference:['Second name points to','第二个名字指向'],aliasValue:['Value read through the second name','通过第二个名字读到的值'],
 classLoaded:['Class loaded?','类已载入吗？'],roots:['Names that point to it','有几个名字指向它'],objects:['Objects made','造了几个对象'],eligible:['May be cleared away?','可以清理了吗？'],collected:['Cleared away?','已经清理了吗？'],referenceA:['A points to','A 指向'],referenceB:['B points to','B 指向'],
 host:['In main memory','内存里的数'],device:['In graphics memory','显存里的数'],ramValue:['In main memory','内存里的数'],cacheValue:['In the cache','缓存里的数'],registerValue:['In the register','寄存器里的数'],
};
const YES=new Set(['authorized','present','writable','fault','lock','kernelInRam','objectAlive','owned','classLoaded','eligible','collected']),WORDS:Record<string,Pair>={'mapped writable':['inside your program','在你的程序里'],unmapped:['belongs to nobody','不属于任何人'],write:['write','写入'],'frame A':['its own','它自己的'],'frame B':['its own','它自己的'],'object-1':['the object','这个对象'],expired:['nothing any more','已经没有了'],null:['nothing','空'],'method f':['method f','方法 f'],returned:['finished','已结束']};
/** `frame` names two different things in the engine: a page frame, or the call of a method. */
const valueName=(k:string,v:string|number,say:Say)=>k==='frame'&&typeof v==='string'?say('Running','正在执行'):say(...(VALUE[k]??[k,k]));
const valueText=(k:string,v:string|number,say:Say)=>YES.has(k)?(v?say('yes','是'):say('no','否')):typeof v==='string'?say(...(WORDS[v]??[v,v])):k==='physicalAddress'&&v===-1?say('not known yet','还不知道'):k==='result'&&v===-1?say('error (−1)','出错（−1）'):String(v).replace('-','−');

/** What each step does. The order is the engine's. */
export function systemWords(t:SystemTrace,i:number,lang:Language):string{
 const s=t.steps[i],m=s.memory,n=t.input.value,v=t.input.variant,say:Say=(a,b)=>lang==='zh-CN'?b:a,op=s.operation;
 switch(t.scenarioId as Id){
  case 'computer-hardware':return [
   say(`The program and the number ${n} are copied from the drive into main memory.`,`程序和数 ${n} 从硬盘复制到内存。`),say(`The processor needs ${n}. A copy goes into the cache, which is much nearer.`,`处理器要用 ${n}，先复制一份到近得多的缓存。`),say(`From the cache it goes into a register, right next to the calculator.`,`再从缓存放进寄存器，就在计算器旁边。`),say(`The processor adds 1: ${n} + 1 = ${m.result}.`,`处理器加 1：${n} + 1 = ${m.result}。`)][i];
  case 'system-call':switch(op){
   case 'request':return say('The program asks: read 4 bytes from the file and put them here.','程序提出请求：从文件读 4 个字节，放到这里。');
   case 'enter-kernel':return say('The processor switches to the operating system. The program waits.','处理器转去执行操作系统，程序先等着。');
   case 'validate':return v===2?say('Check: the place for the answer does not belong to the program. The request is refused.','检查：放结果的位置不属于这个程序，请求被拒绝。'):say('Check: may the program read this file, and is the place its own? Both are fine.','检查：程序可以读这个文件吗？放结果的位置是它自己的吗？都没问题。');
   case 'cache-hit':return say('The file was read before. Its copy is still in main memory, so the drive is not needed.','这个文件以前读过，内存里还有副本，不用读硬盘。');
   case 'storage-read':return say('There is no copy in main memory. The file is fetched from the drive, which takes much longer.','内存里没有副本，要从硬盘读，慢得多。');
   case 'copy':return say(`Exactly 4 bytes are copied to the program’s place. They contain ${n}.`,`正好 4 个字节复制到程序指定的位置，内容是 ${n}。`);
   default:return v===2?say('Back to the program with an error. Nothing was copied.','带着错误回到程序，什么都没有复制。'):say('Back to the program: 4 bytes were read.','回到程序：读到了 4 个字节。');}
  case 'virtual-memory':switch(op){
   case 'split-address':return say(`The program wants to write to address ${m.virtualAddress}. That is page ${m.page}, place ${m.offset}.`,`程序想写地址 ${m.virtualAddress}，也就是第 ${m.page} 页的第 ${m.offset} 个位置。`);
   case 'tlb-hit':return say('This page was translated just now, and the result is still remembered.','这一页刚翻译过，结果还记着。');
   case 'tlb-miss':return say('No recent translation for this page. That is not an error, it only takes longer.','最近没有翻译过这一页。这不是错误，只是要多花点时间。');
   case 'page-walk':return say(`Look up page ${m.page} in the page table.`,`到页表里查第 ${m.page} 页。`);
   case 'page-fault':return say('The page is not in main memory. The processor stops here and calls the operating system, which could fetch it.','这一页不在内存里。处理器停下来，交给操作系统，由它去取。');
   case 'protection-fault':return say('This page may only be read. The write is stopped before anything changes.','这一页只能读。写入被拦下，什么都没有改。');
   default:return say(`Page ${m.page} lies in frame ${m.frame}: ${m.frame} × ${m.pageSize} + ${m.offset} = ${m.physicalAddress}.`,`第 ${m.page} 页在页框 ${m.frame}：${m.frame} × ${m.pageSize} + ${m.offset} = ${m.physicalAddress}。`);}
  case 'process-threads':return [
   say(`Thread A runs. A and B belong to the same program and share the number ${n}. Program Q has its own number, 100.`,`线程 A 在运行。A 和 B 属于同一个程序，共用数 ${n}。程序 Q 有自己的数 100。`),say('The operating system pauses A. It writes down where A stopped.','操作系统暂停 A，记下它停在哪里。'),say('Now B may run.','现在轮到 B 运行。'),say('B locks the shared number. Nobody else may change it now.','B 给共用的数上锁，现在别人不能改。'),say(`B adds 1: ${n} becomes ${n+1}. The number of program Q stays 100.`,`B 加 1：${n} 变成 ${n+1}。程序 Q 的数还是 100。`),say(`B opens the lock. When A continues, it sees ${n+1} too.`,`B 打开锁。A 继续运行时，看到的也是 ${n+1}。`)][i];
  case 'boot-sequence':return [
   say('Power on. The processor runs the start-up program from a chip on the main board.','通电。处理器先执行主板芯片里的启动程序。'),say('The start-up program looks for memory, drives and a keyboard, and tests them.','启动程序查找并检查内存、硬盘和键盘等设备。'),say('It finds the boot loader on the drive and starts it.','它在硬盘上找到引导程序并启动它。'),say('The operating system is copied from the drive into main memory. Only now can it run.','操作系统从硬盘复制到内存，这时它才能运行。'),say('The boot loader hands over. From here on the operating system is in charge.','引导程序交接完毕，从这里开始由操作系统管理。'),say('It sets up the page table, so that every program will get its own memory.','它建立页表，让每个程序都有自己的内存。'),say('It prepares the devices, for example screen and network.','它准备好各种设备，例如屏幕和网络。'),say('It starts the first ordinary program, which starts all others.','它启动第一个普通程序，其他程序都由它启动。'),say('The login appears.','出现登录界面。'),say('You open an app. It is loaded into main memory like everything else.','你打开一个应用，它也和别的一样先载入内存。')][i];
  case 'cpp-call':return [
   say(`f is called. It gets its own place on the stack, with the value ${n}.`,`调用 f。它在栈上得到自己的位置，里面有值 ${n}。`),say('An object is made inside this place. No `new` is needed.','对象就造在这个位置里，不需要 `new`。').replaceAll('`',''),say(`alias is a second name for the same object. Reading it gives ${n}. No copy is made.`,`alias 是同一个对象的第二个名字，读到的是 ${n}，没有复制。`),say('f ends. The object is cleaned up automatically, exactly once.','f 结束，对象自动清理，正好一次。'),say(`A copy of the value, ${n}, goes back to the caller. The object is gone.`,`把值 ${n} 的副本交给调用者，对象已经没有了。`)][i];
  case 'cpp-allocation':return [
   say(`f is called and gets its own place on the stack.`,`调用 f，它在栈上得到自己的位置。`),say(`An object with the value ${n} is made on the heap. p, a unique_ptr on the stack, owns it.`,`在堆上造一个对象，值是 ${n}。栈上的 p（unique_ptr）是它的主人。`),say(`alias is a second name for the same object. It reads ${n}, but it owns nothing.`,`alias 是同一个对象的第二个名字，读到 ${n}，但它不是主人。`),say('f ends, so p ends too. Its last act is to clean up the object.','f 结束，p 也跟着结束。它最后做的事就是清理对象。'),say('The memory on the heap is given back. No `delete` had to be written.','堆上的内存还回去，不用自己写 `delete`。').replaceAll('`',''),say(`A copy of the value, ${n}, goes back to the caller. alias must not be used any more.`,`把值 ${n} 的副本交给调用者。alias 不能再用了。`)][i];
  case 'java-method':case 'java-allocation':switch(op){
   case 'class-load':return say('The Java machine loads the class file and checks it. Nothing of it runs yet.','Java 虚拟机载入类文件并检查，这时还没有执行。');
   case 'invoke':return say(`Method f is called. It gets its own place on the stack for its values, here ${n}.`,`调用方法 f。它在栈上得到自己的位置放变量，这里是 ${n}。`);
   case 'allocate':return say(`new makes one object on the heap, with the value ${n}. A on the stack only remembers where it is.`,`new 在堆上造一个对象，值是 ${n}。栈上的 A 只记着它在哪里。`);
   case 'alias':return say('B = A copies only the way to the object. Two names, still one object.','B = A 只复制“对象在哪里”。两个名字，对象还是一个。');
   case 'release':return say('A = null. B still leads to the object, so it stays.','A = null。B 还指向对象，所以它留着。');
   case 'eligible':return say('B = null as well. Nobody can reach the object now, so it may be cleared away. When this happens is open.','B 也设为 null。现在谁也找不到这个对象，它可以被清理了，但什么时候清理不一定。');
   case 'retain':return say('B keeps pointing to the object. As long as it does, the object must not be cleared away.','B 一直指向对象。只要还指着，对象就不能清理。');
   default:return say('f ends. Its place on the stack is gone, and A and B with it. Now nothing points to the object.','f 结束，它在栈上的位置没有了，A 和 B 也没有了。现在没有谁指向这个对象。');}
  default:return [
   say(`The number ${n} lies in main memory. The graphics card has a memory of its own, which is still empty.`,`数 ${n} 放在内存里。显卡有自己的显存，现在还是空的。`),say('The processor sends an order: copy this, then calculate.','处理器发出命令：先复制，再计算。'),say(`${n} travels through the card slot into graphics memory.`,`${n} 通过显卡插槽传到显存。`),say(`The graphics processor doubles it: ${m.device}.`,`图形处理器把它乘 2：${m.device}。`),say('The processor waits until the card says that it is finished.','处理器等显卡报告“做完了”。'),say(`The result ${m.result} is copied back into main memory. That is the second journey.`,`结果 ${m.result} 复制回内存。这是第二趟传输。`)][i];
 }
}
const partsOf=(id:Id)=>[...new Set(([0,1,2] as const).flatMap(variant=>simulate(id,{variant,value:1}).steps.flatMap(s=>[s.source,s.destination])))] as string[];
/** Two columns with a lane between them, so an arrow never runs behind a box. */
function SystemMap({t,i,plain=false}:{t:SystemTrace;i:number;plain?:boolean}){
 const {say,lang}=useSay(),id=t.scenarioId as Id,s=t.steps[i],[picked,setPicked]=useState<string|null>(null),ids=partsOf(id),rows=Math.ceil(ids.length/2),H=50,G=18,height=rows*(H+G)+G,same=s.source===s.destination,bad=s.operation.includes('fault')||s.operation==='validate'&&s.memory.authorized===0,color=bad?'var(--danger)':'var(--accent)';
 return <div className="u-stack"><ExploreStage label={say('Who hands something to whom.','谁把东西交给谁。')} summary={plain?say('Boxes with a dashed edge are programs, the others are parts of the computer.','虚线框是程序，实线框是计算机的部件。'):`${partName(id,s.source,say)}${same?'':` → ${partName(id,s.destination,say)}`}${say('.','。')} ${systemWords(t,i,lang)}`} minHeight={height} maxHeight={height} legend={[{id:'h',text:say('Part of the computer','计算机的部件'),color:'var(--border-strong)'},{id:'s',text:say('Program or data (dashed)','程序或数据（虚线框）'),color:'var(--border)'}]}>{({width})=>{
  const lane=Math.max(44,Math.min(150,width*.2)),w=Math.min(260,(width-lane-20)/2),left=(width-lane-2*w)/2,box=(p:string)=>{const k=ids.indexOf(p),c=k%2;return {x:left+c*(w+lane),y:G+Math.floor(k/2)*(H+G),c};},a=box(s.source),b=box(s.destination),mid=left+w+lane/2,ex=(p:{x:number;c:number})=>p.c?p.x:p.x+w,y1=a.y+H/2,y2=b.y+H/2,x2=ex(b)+(b.c?-6:6);
  return <div className="f-map" style={{width,height}}><svg width={width} height={height} aria-hidden="true"><defs><marker id="f-tip" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="9" markerHeight="9" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8z" fill={color}/></marker></defs>{!plain&&!same&&<path d={`M${ex(a)} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth="3" markerEnd="url(#f-tip)"/>}</svg>
   {ids.map(p=>{const q=box(p),on=!plain&&(p===s.source||p===s.destination);return <button key={p} style={{left:q.x,top:q.y,width:w,height:H}} data-soft={PART[p][4]||undefined} data-on={on||undefined} aria-pressed={picked===p} onClick={()=>setPicked(picked===p?null:p)}>{partName(id,p,say)}</button>;})}</div>;}}</ExploreStage>
  <p className="u-muted" aria-live="polite">{picked?<><b>{partName(id,picked,say)}</b> {say(PART[picked][2],PART[picked][3])}</>:say('Tap a box to see what it is.','点一个方框，看看它是什么。')}</p></div>;
}
const HARD:Record<string,string>={cpu:'cpu',registers:'cpu',cache:'cpu',mmu:'cpu',tlb:'cpu',ram:'ram',ssd:'ssd',firmware:'firmware',gpu:'gpu-package',vram:'vram',pcie:'pcie'};
/** Programs have no part of their own: they lie in main memory. In the file scene the copies lie there as well. */
const partFor=(id:Id,p:string)=>id==='system-call'&&p==='cache'?'ram':HARD[p]??'ram';
const RUNS:Record<TimelineStep['registers']['mode'],Pair>={user:['an ordinary program','普通程序'],kernel:['the operating system','操作系统'],firmware:['the start-up program','启动程序']};
export interface Choices {/** Situations the engine knows, in plain words. Left out where they make no difference. */scenes?:{id:'0'|'1'|'2';label:Pair}[];value?:Pair;/** Source shown next to the steps, with the line that belongs to each step. */code?:{lines:string[];at:(s:TimelineStep)=>number}}
export function systemKit(id:Id,c:Choices):Kit<SystemInput,SystemTrace>{return {
 run:q=>simulate(id,q),videoFacts:t=>systemContext(createSystemTimeline(id,t.input).getState(),'en').facts as Record<string,string|number>,frames:t=>t.steps.length,Picture:SystemMap,words:systemWords,
 views:(t,i,say)=>{const s=t.steps[i],old=i?t.steps[i-1].memory:{};return [
  {id:'vals',name:say('Values','变量'),node:<Facts empty={say('Nothing has a value yet.','现在还没有值。')} rows={Object.entries(s.memory).map(([k,v])=>({id:k,name:valueName(k,v,say),value:valueText(k,v,say),hot:i>0&&(old as Record<string,unknown>)[k]!==v}))}/>},
  ...(c.code?[{id:'code',name:say('Code','代码'),node:<Lines lines={c.code.lines} at={c.code.at(s)}/>}]:[]),
  {id:'cpu',name:say('Processor','处理器'),node:<Facts rows={[{id:'m',name:say('It is now running','它正在执行'),value:say(...RUNS[s.registers.mode]),hot:i>0&&t.steps[i-1].registers.mode!==s.registers.mode},{id:'p',name:say('Step counter','步骤计数'),value:s.registers.pc},{id:'r',name:say('Number in its register','寄存器里的数'),value:s.registers.r0}]}/>},
 ];},
 Input:function SystemInputs({input,onInput}){const {say}=useSay();return (c.scenes||c.value)&&<section className="u-controls" aria-label={say('Controls','调节')}>{c.scenes&&<Segmented label={say('Situation','情况')} options={c.scenes.map(x=>({id:x.id,label:say(...x.label)}))} value={String(input.variant) as '0'|'1'|'2'} onPick={v=>onInput({...input,variant:Number(v) as 0|1|2})}/>}{c.value&&<Slider label={say(...c.value)} value={input.value} min={0} max={255} step={1} onChange={value=>onInput({...input,value})}/>}</section>;},
 guess:(t,i,say)=>{const ids=partsOf(id),at=t.steps.findIndex((s,k)=>k>i&&k>0&&s.source!==s.destination&&t.steps[k-1].destination!==s.destination);if(at<0||at-1<i)return null;const s=t.steps[at],now=t.steps[at-1],others=ids.filter(p=>p!==s.destination&&p!==s.source).sort((a,b)=>Number(b===now.destination)-Number(a===now.destination)).slice(0,2);if(others.length<2)return null;
  return {from:at-1,at,prompt:say(`Next, “${partName(id,s.source,say)}” does something. Which box does the arrow point to?`,`接下来轮到“${partName(id,s.source,say)}”。箭头会指向哪个方框？`),choices:ids.filter(p=>p===s.destination||others.includes(p)).map(p=>({id:p,label:partName(id,p,say)})),answer:s.destination,right:systemWords(t,at,say('en','zh-CN') as Language),wrong:say('Think about what is still missing at this point.','想一想，到这一步还缺什么。')};},
 look:(t,i)=>{const s=t.steps[i],a=partFor(id,s.source),b=partFor(id,s.destination),active=[...new Set([a,b,...s.highlights,...(PART[s.source][4]||PART[s.destination][4]?['cpu']:[])])];return {kind:'board',active,flows:a===b?[]:[[a,b] as const]};},
 facts:(t,i)=>({moment:i+1,moments:t.steps.length,value:t.input.value}),
};}
/** The same idea in both languages. The text is shown, never run. */
export function TwoLanguages({cpp,java,cppNote,javaNote}:{cpp:string[];java:string[];cppNote:Pair;javaNote:Pair}){
 const {say}=useSay();return <Panels label={say('Two languages','两种语言')} panels={[{id:'cpp',name:'C++',node:<><Lines lines={cpp} label="C++"/><p>{say(...cppNote)}</p></>},{id:'java',name:'Java',node:<><Lines lines={java} label="Java"/><p>{say(...javaNote)}</p></>}]}/>;
}
/** The picture of one moment, for a question. */
export function SystemPicture({id,q,at,plain=false}:{id:Id;q:SystemInput;at:number;plain?:boolean}){return <SystemMap t={simulate(id,q)} i={at} plain={plain}/>;}
