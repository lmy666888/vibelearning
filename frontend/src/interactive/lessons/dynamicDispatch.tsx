import {run,vtable} from '../engines/interp';
import {classGraphSpec} from '../adapters';
import {Graph} from '../primitives';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Source,Visual,choice,ensureChoice,fb} from './common';

export const PROGRAM=`class Shape { field name; method area() = 0; method describe() = this.area() + 1000; }
class Rect extends Shape { field w; field h; method area() = this.w * this.h; }
class Square extends Rect { }
let s = new Square(1, 3, 3) in
s.describe()`;
export const VARIANT=`class Shape { field name; method area() = 0; method describe() = this.area() + 1000; }
class Rect extends Shape { field w; field h; method area() = this.w * this.h; }
class Square extends Rect { method area() = this.w * this.w; }
let r = new Rect(1, 2, 5) in
r.describe()`;
export const result=run(PROGRAM),variant=run(VARIANT);
const classes=new Map(result.program.classes.map(c=>[c.name,c]));

function VTable({cls,highlight,lang}:{cls:string;highlight?:string;lang:StageProps['lang']}){
 const zh=lang==='zh-CN';
 return <table className="lp-table" data-testid={`vtable-${cls}`}><caption style={{textAlign:'left',fontWeight:600}}>{zh?`${cls} 的虚表`:`vtable of ${cls}`}</caption><thead><tr><th>{zh?'方法槽':'Slot'}</th><th>{zh?'实际执行':'Runs'}</th><th>{zh?'覆盖了':'Overrides'}</th></tr></thead>
  <tbody>{vtable(classes,cls).map(s=><tr key={s.method} aria-current={s.method===highlight}><td><code>{s.method}</code></td><td>{s.impl}.{s.method}</td><td>{s.overrides?`${s.overrides}.${s.method}`:'—'}</td></tr>)}</tbody></table>;
}
function ExploreStage({frame,lang}:StageProps){
 const zh=lang==='zh-CN',d=result.dispatches[Math.min(frame,result.dispatches.length-1)];
 return <><Visual><Graph lang={lang} spec={classGraphSpec(result.program.classes,d.checked,d.found)} label={zh?'类层次结构':'Class hierarchy'} summary={zh?`查找 ${d.receiver}.${d.method}：依次检查 ${d.checked.join(' → ')}，在 ${d.found} 找到。`:`Lookup ${d.receiver}.${d.method}: checked ${d.checked.join(' → ')}, found in ${d.found}.`}/><VTable cls={d.receiver} highlight={d.method} lang={lang}/></Visual>
  <Controls label={zh?'方法查找':'Method lookup'}><p className="lp-detail" data-testid="dispatch-step"><code>{`this : ${d.receiver}`}</code> · <code>{`${d.method}()`}</code></p>
   <ol className="lp-detail">{d.checked.map(c=><li key={c}>{c===d.found?(zh?`${c}：找到 ✓`:`${c}: found ✓`):(zh?`${c}：没有定义，去父类找`:`${c}: not defined, go to parent`)}</li>)}</ol></Controls></>;
}
function TablesStage({lang}:StageProps){return <Visual>{['Shape','Rect','Square'].map(c=><VTable key={c} cls={c} lang={lang}/>)}</Visual>;}
function ProgramStage({lang}:StageProps){return <Visual><Source code={PROGRAM} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;}
function VariantStage({lang}:StageProps){return <Visual><Source code={VARIANT} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;}

const areaCall=result.dispatches.find(d=>d.method==='area')!;
const predictChoices=[choice('Shape','Shape.area (it is called from Shape)','Shape.area（因为是在 Shape 里调用的）'),choice('Rect','Rect.area','Rect.area'),choice('Square','Square.area','Square.area')];
const variantLookup=variant.dispatches.find(d=>d.method==='area')!.checked.join('>');
const variantChoices=[choice('Rect','Rect only','只检查 Rect'),choice('Square>Rect','Square, then Rect','先 Square，再 Rect'),choice('Rect>Shape','Rect, then Shape','先 Rect，再 Shape'),choice('Shape','Shape only','只检查 Shape')];
export const lesson:LessonDef={
 id:'pl-dynamic-dispatch',
 title:L('OOP dynamic dispatch','面向对象的动态分派'),
 lead:L('Follow a method call up the inheritance chain and see the vtable a compiler would build.','沿着继承链追踪一次方法调用，看看编译器会构建怎样的虚表。'),
 steps:[
  {id:'predict-area',kind:'predict',title:L('Predict','先预测'),Stage:ProgramStage,
   body:L('`s` is a `Square`. `s.describe()` runs `Shape.describe`, whose body calls `this.area()`.','`s` 是一个 `Square`。`s.describe()` 执行的是 `Shape.describe`，它的函数体里调用了 `this.area()`。'),
   question:{prompt:L('Which `area` runs?','执行的是哪个 `area`？'),choices:predictChoices,answer:ensureChoice(areaCall.found!,predictChoices),
    correct:L('Dispatch looks at the receiver’s run-time class (Square), not at the class whose code is running. Square has no area, so the lookup continues to Rect.','分派看的是接收者运行时的类（Square），而不是当前正在执行的代码属于哪个类。Square 没有定义 area，于是继续到 Rect 查找。'),
    hint:L('`this` is still the same Square object inside Shape.describe.','在 Shape.describe 里，`this` 仍然是那个 Square 对象。'),
    wrong:{Shape:fb(L('That would be static dispatch.','那是静态分派。'),L('`this.area()` is looked up from the class of `this` (Square), not from Shape.','`this.area()` 从 `this` 的类（Square）开始查找，而不是从 Shape。'),L('Start the lookup at Square and walk up.','从 Square 开始，向上查找。')),
     Square:fb(L('Square does not define area.','Square 并没有定义 area。'),L('Lookup starts at Square but continues to the parent when the method is missing.','查找从 Square 开始，但方法不存在时会继续到父类。'),L('Check which classes actually define area.','看看哪些类真正定义了 area。'))}}},
  {id:'explore',kind:'explore',title:L('Walk the lookup','跟着查找走一遍'),Stage:ExploreStage,frames:result.dispatches.length,
   body:L('Each frame is one method call made by the interpreter. Checked classes are dashed; the class that defines the method is marked ✓.\n\nThe result is computed too: 3 × 3 + 1000 = '+result.display+'.','每一帧是解释器执行的一次方法调用。被检查过的类用虚线框，定义了该方法的类标 ✓。\n\n结果也是算出来的：3 × 3 + 1000 = '+result.display+'。')},
  {id:'explain',kind:'explain',title:L('vtables','虚表'),Stage:TablesStage,
   body:L('Walking the chain at every call is slow. Compiled languages precompute a vtable per class: one slot per method, filled with the most derived implementation. Subclasses keep the parent’s slot order, so a call is one indexed load.\n\nOverriding replaces a slot; inheriting copies it.','每次调用都沿继承链查找太慢了。编译型语言会为每个类预先算好一张虚表：每个方法一个槽，填入最具体的实现。子类保持父类的槽顺序，所以一次调用只需一次按下标取值。\n\n覆盖就是替换槽里的实现，继承就是直接沿用。')},
  {id:'practice-variant',kind:'practice',title:L('Variation: a Rect receiver','变式：接收者是 Rect'),Stage:VariantStage,
   body:L('Now Square overrides area, but the receiver is a plain Rect.','现在 Square 覆盖了 area，但接收者是一个普通的 Rect。'),
   question:{prompt:L('When `this.area()` runs, which classes does the lookup check?','执行 `this.area()` 时，查找会检查哪些类？'),choices:variantChoices,answer:ensureChoice(variantLookup,variantChoices),
    correct:L('The lookup starts at the receiver’s class, Rect, which defines area. Subclasses such as Square are never consulted.','查找从接收者的类 Rect 开始，而 Rect 定义了 area。像 Square 这样的子类根本不会被查。'),
    hint:L('Lookup only goes upward, from the receiver’s class to its parents.','查找只会向上走：从接收者的类到它的父类。'),
    wrong:{'Square>Rect':fb(L('Square is a subclass; lookup never goes down.','Square 是子类，查找不会往下走。'),L('A Rect object knows nothing about classes that extend Rect.','Rect 对象对继承自 Rect 的类一无所知。'),L('Start from the receiver’s own class.','从接收者自己的类开始。')),
     'Rect>Shape':fb(L('The lookup stops early.','查找提前结束了。'),L('Rect defines area, so Shape is never checked.','Rect 定义了 area，所以不会去查 Shape。'),L('Stop at the first class that defines the method.','在第一个定义了该方法的类处停下。')),
     Shape:fb(L('Lookup does not start at the base class.','查找不是从基类开始的。'),L('It starts at the receiver’s run-time class.','它从接收者运行时的类开始。'),L('What is the class of `r`?','`r` 是什么类？'))}}},
  {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:TablesStage,
   body:L('Dynamic dispatch chooses the implementation from the receiver’s run-time class, walking up to the nearest definition.\n\nA vtable precomputes that walk: one slot per method, overridden slots replaced in subclasses.','动态分派根据接收者运行时的类选择实现，向上找到最近的定义。\n\n虚表把这次查找预先算好：每个方法一个槽，子类里被覆盖的槽换成新实现。')},
 ],
};
