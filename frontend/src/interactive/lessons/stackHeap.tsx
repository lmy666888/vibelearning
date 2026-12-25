import {run} from '../engines/interp';
import {escapedObjects} from '../engines/gc';
import {evalSpec,stackHeapSpec} from '../adapters';
import {CallStackHeap,EvalTrace} from '../primitives';
import {word} from '../primitives/words';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Source,Visual,choice,ensureChoice,fb} from './common';

export const PROGRAM=`class Node { field value; field next; }
let make = fun(v) => new Node(v, null) in
let a = make(1) in
let b = make(2) in
a.next := b; gc()`;
export const result=run(PROGRAM);
const checkpoint=result.checkpoints[0].snapshot;
const firstNode=checkpoint.heap.find(o=>o.cls==='Node')!.id;
const deepest=Math.max(...result.steps.map(s=>s.snapshot.frames.length));

function Stage({frame,lang}:StageProps){
 const s=result.steps[Math.min(frame,result.steps.length-1)],zh=lang==='zh-CN';
 return <><Visual><EvalTrace lang={lang} spec={evalSpec(result,frame)} label={zh?'当前执行位置':'Where execution is'}/>
  <CallStackHeap lang={lang} spec={stackHeapSpec(s.snapshot,new Map(),s.kind==='alloc'&&s.value?Number(s.value.slice(1)):null)} label={zh?'调用栈与堆':'Call stack and heap'}/></Visual>
  <Controls label={zh?'步骤说明':'Step'}><p className="lp-detail"><b>{word(lang,s.kind)}</b> · {word(lang,s.label)}</p>
   <p className="lp-detail">{s.kind==='call'?(zh?'调用：压入一个新的栈帧，参数存在帧里。':'Call: a new frame is pushed; parameters live in it.'):s.kind==='return'?(zh?'返回：栈帧弹出，帧里的局部变量随之消失。':'Return: the frame is popped and its locals disappear.'):s.kind==='alloc'?(zh?'分配：对象放在堆上，栈里只保存指向它的引用。':'Allocate: the object goes on the heap; the stack only holds a reference to it.'):(zh?'看看代码里高亮的部分。':'Look at the highlighted part of the program.')}</p></Controls></>;
}
function CheckpointStage({lang}:StageProps){
 const zh=lang==='zh-CN';
 return <><Visual><CallStackHeap lang={lang} spec={stackHeapSpec(checkpoint)} label={zh?'程序结束前的栈与堆':'Stack and heap at the end'}/></Visual>
  <Controls label={zh?'逃逸的对象':'Escaped objects'}><p className="lp-detail">{zh?`逃逸对象：${escapedObjects(checkpoint).map(id=>'#'+id).join('、')}。它们由已经返回的 make 帧分配，但仍被引用。`:`Escaped: ${escapedObjects(checkpoint).map(id=>'#'+id).join(', ')}. They were allocated by a make frame that has returned, yet are still referenced.`}</p></Controls></>;
}
function ProgramStage({lang}:StageProps){return <Visual><Source code={PROGRAM} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;}

const where=[choice('gone','It is destroyed with the frame','随栈帧一起销毁'),choice('heap','It stays on the heap, and `a` refers to it','留在堆上，由 `a` 引用'),choice('copied','It is copied into main\'s frame','被复制进 main 的栈帧')];
const depthChoices=[1,2,3,4].map(n=>choice(`d${n}`,`${n}`,`${n}`));
export const lesson:LessonDef={
 id:'pl-stack-heap',
 title:L('Stack vs heap','栈与堆'),
 lead:L('Watch frames being pushed and popped while objects live on in the heap.','观察栈帧的压入与弹出，以及对象如何在堆上继续存活。'),
 steps:[
  {id:'predict-escape',kind:'predict',title:L('Predict','先预测'),Stage:ProgramStage,
   body:L('`make` creates a `Node` inside its own call. When `make(1)` returns, its stack frame is popped.','`make` 在自己的调用里创建了一个 `Node`。`make(1)` 返回时，它的栈帧被弹出。'),
   question:{prompt:L('What happens to the Node that `make(1)` created?','`make(1)` 创建的 Node 会怎样？'),choices:where,answer:ensureChoice(escapedObjects(checkpoint).includes(firstNode)?'heap':'gone',where),
    correct:L('Objects are allocated on the heap. The frame only held a reference; returning copies that reference into `a`, so the object outlives the frame — it escapes.','对象分配在堆上，栈帧里只存了引用。返回时这个引用被复制给 `a`，所以对象比栈帧活得更久——这叫“逃逸”。'),
    hint:L('What does the frame of `make` actually store: the object, or a reference to it?','`make` 的栈帧里存的到底是对象本身，还是指向它的引用？'),
    wrong:{gone:fb(L('If it were destroyed, `a` would point at freed memory.','如果它被销毁，`a` 就会指向已释放的内存。'),L('That is the dangling-pointer bug of returning a pointer to a stack local in C. Here the object is on the heap, so it survives.','这正是 C 语言里返回栈上局部变量指针时的“悬垂指针”错误。这里对象在堆上，所以会继续存在。'),L('In the next step, watch the heap after the return.','到下一步看看返回之后的堆。')),
     copied:fb(L('Nothing is copied except the reference.','除了引用，什么都没有被复制。'),L('`a` holds a reference (#id) to the heap object, not a copy of its fields.','`a` 保存的是指向堆对象的引用（#id），不是字段的副本。'),L('Look at the value shown for `a` in the main frame.','看看 main 帧里 `a` 显示的值。'))}}},
  {id:'explore',kind:'explore',title:L('Step through calls','逐步执行调用'),Stage,frames:result.steps.length,
   body:L('Each call pushes a frame on top of the stack; each return pops it. Arrows show references from variables and fields to heap objects.','每次调用在栈顶压入一个帧，每次返回把它弹出。箭头表示变量和字段指向堆对象的引用。')},
  {id:'explain',kind:'explain',title:L('Escape and dangling pointers','逃逸与悬垂指针'),Stage:CheckpointStage,
   body:L('An object escapes when it is still reachable after the frame that created it returned. Such objects cannot live in that frame — they need the heap, where a garbage collector (or the programmer) decides when they can be freed.\n\nIn languages with manual memory management, returning the address of a stack local leaves a dangling pointer. Escape analysis finds objects that never escape. Go can then keep them on the stack; the HotSpot JVM can skip creating the object and keep only its fields.','如果创建对象的栈帧已经返回，对象却仍然可达，就说它“逃逸”了。这样的对象不能放在那个栈帧里，只能放在堆上，由垃圾回收器（或程序员）决定何时释放。\n\n在手动管理内存的语言里，返回栈上局部变量的地址会留下悬垂指针。逃逸分析用来找出不会逃逸的对象：Go 可以把它们留在栈上；HotSpot JVM 则可以不创建对象，只保留它的字段。')},
  {id:'practice-depth',kind:'practice',title:L('Variation: stack depth','变式：栈深度'),Stage:ProgramStage,
   body:L('Count frames, including `main`.','数一数栈帧，`main` 也算。'),
   question:{prompt:L('At the deepest point of this program, how many frames are on the stack?','这段程序执行到最深处时，栈上有几个帧？'),choices:depthChoices,answer:ensureChoice(`d${deepest}`,depthChoices),
    correct:L('`main` plus one `make` frame. The two calls happen one after the other, so they are never on the stack at the same time.','`main` 加一个 `make` 帧。两次调用是先后发生的，不会同时在栈上。'),
    hint:L('Are the two calls to `make` nested, or one after the other?','两次 `make` 调用是嵌套的，还是一个接一个？'),
    wrong:{d1:fb(L('`main` is not alone at the deepest point.','最深处时不只有 `main`。'),L('While `make` runs, its frame sits on top of `main`.','`make` 运行时，它的帧压在 `main` 之上。'),L('Go back to the playback and stop inside a call.','回到播放那一步，停在某次调用内部看看。')),
     d3:fb(L('The two `make` calls do not overlap.','两次 `make` 调用并不重叠。'),L('`make(1)` returns before `make(2)` starts.','`make(1)` 返回之后 `make(2)` 才开始。'),L('Watch the return step between the two calls.','观察两次调用之间的返回步骤。')),
     d4:fb(L('That would need nested calls.','那需要嵌套调用。'),L('Nothing here calls a function from inside another function body.','这里没有在一个函数体内部调用另一个函数。'),L('Count the frames at the "call" steps.','数一数“call”步骤时的帧数。'))}}},
  {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:CheckpointStage,
   body:L('Stack: one frame per active call, freed automatically on return.\n\nHeap: objects that may outlive the call that created them; the stack and other objects hold references to them.','栈：每个正在执行的调用对应一个帧，返回时自动释放。\n\n堆：可能比创建它的调用活得更久的对象；栈和其他对象通过引用指向它们。')},
 ],
};
