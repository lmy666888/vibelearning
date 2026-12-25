import {useState} from 'react';
import {run,type RunResult,type Strategy} from '../engines/interp';
import {evalSpec,stackHeapSpec} from '../adapters';
import {CallStackHeap,EvalTrace} from '../primitives';
import {word} from '../primitives/words';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Source,Visual,choice,ensureChoice,fb,t} from './common';

export const SQUARE='let square = fun(x) => x * x in\nsquare(1 + 2)';
export const UNUSED='let first = fun(a, b) => a in\nfirst(1, 2 * 3 * 4)';
export const STRATEGIES:Strategy[]=['value','name','need'];
const NAMES:Record<Strategy,[string,string]>={value:['Call-by-value','传值调用'],name:['Call-by-name','传名调用'],need:['Call-by-need','传需求调用']};
export const squareRuns=Object.fromEntries(STRATEGIES.map(s=>[s,run(SQUARE,{strategy:s})])) as Record<Strategy,RunResult>;
export const unusedRuns=Object.fromEntries(STRATEGIES.map(s=>[s,run(UNUSED,{strategy:s})])) as Record<Strategy,RunResult>;
const longest=Math.max(...STRATEGIES.map(s=>squareRuns[s].steps.length));

function Compare({runs,param,current,lang,caption}:{runs:Record<Strategy,RunResult>;param:string;current?:Strategy;lang:StageProps['lang'];caption:string}){
 const zh=lang==='zh-CN';
 return <table className="lp-table" data-testid="strategy-compare"><caption style={{textAlign:'left',fontWeight:600}}>{caption}</caption><thead><tr><th>{zh?'策略':'Strategy'}</th><th>{zh?'参数求值次数':'Argument evalu\u00ADations'}</th><th>{zh?'创建的 thunk':'Thunks created'}</th><th>{zh?'缓存命中':'Cache hits'}</th><th>{zh?'结果':'Result'}</th></tr></thead>
  <tbody>{STRATEGIES.map(s=><tr key={s} aria-current={s===current} data-strategy={s}><th scope="row">{NAMES[s][zh?1:0]}</th><td data-testid={`evals-${s}`}>{runs[s].stats.byParam[param]??0}</td><td>{runs[s].stats.thunksCreated}</td><td>{runs[s].stats.thunkHits}</td><td>{runs[s].display}</td></tr>)}</tbody></table>;
}
function PredictStage({lang}:StageProps){return <Visual><Source code={SQUARE} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;}
function ExploreStage({frame,lang}:StageProps){
 const [s,setS]=useState<Strategy>('name'),r=squareRuns[s],zh=lang==='zh-CN';
 return <><Visual><EvalTrace lang={lang} spec={evalSpec(r,frame)} label={zh?'逐步求值':'Step-by-step evaluation'}/><Compare runs={squareRuns} param="square.x" current={s} lang={lang} caption={zh?'square(1 + 2)：参数 x':'square(1 + 2): parameter x'}/></Visual>
  <Controls label={zh?'求值策略':'Evaluation strategy'}><div className="lp-segmented">{STRATEGIES.map(x=><button key={x} aria-pressed={x===s} onClick={()=>setS(x)}>{NAMES[x][zh?1:0]}</button>)}</div>
   <p className="lp-detail">{s==='value'?(zh?'调用前先把实参算成值，再传入。':'The argument is evaluated to a value before the call.'):s==='name'?(zh?'传入未求值的表达式（thunk），每次使用参数都重新计算。':'An unevaluated expression (a thunk) is passed and re-evaluated at every use.'):(zh?'同样传 thunk，但第一次计算后缓存结果，之后直接复用。':'A thunk is passed too, but its value is cached after the first use and reused.')}</p></Controls></>;
}
const hitStep=squareRuns.need.steps.findIndex(s=>s.kind==='hit');
function ExplainStage({frame,lang}:StageProps){
 const steps=squareRuns.need.steps,i=Math.min(frame,steps.length-1),zh=lang==='zh-CN';
 return <><Visual><CallStackHeap lang={lang} spec={stackHeapSpec(steps[i].snapshot)} label={zh?'传需求调用时的栈与堆':'Stack and heap under call-by-need'}/></Visual>
  <Controls label={zh?'当前步骤':'Current step'}><p className="lp-detail">{word(lang,steps[i].label)}</p></Controls></>;
}
function PracticeStage({lang}:StageProps){return <Visual><Source code={UNUSED} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;}
function SummaryStage({lang}:StageProps){const zh=lang==='zh-CN';return <Visual><Compare runs={squareRuns} param="square.x" lang={lang} caption={zh?'square(1 + 2)：参数 x 用了两次':'square(1 + 2): parameter x used twice'}/><Compare runs={unusedRuns} param="first.b" lang={lang} caption={zh?'first(1, 2 * 3 * 4)：参数 b 从未使用':'first(1, 2 * 3 * 4): parameter b never used'}/></Visual>;}

const predictChoices=[0,1,2,3].map(n=>choice(`n${n}`,`${n}`,`${n}`));
const unusedSet=STRATEGIES.filter(s=>(unusedRuns[s].stats.byParam['first.b']??0)>0).join('+');
const practiceChoices=[choice('value','Only call-by-value','只有传值调用'),choice('name+need','Call-by-name and call-by-need','传名和传需求调用'),choice('value+name+need','All three','三种都会'),choice('none','None of them','都不会')];

export const lesson:LessonDef={
 id:'pl-evaluation-strategy',
 title:L('Call-by-value vs call-by-name vs call-by-need','传值、传名与传需求调用'),
 lead:L('Run one program under three evaluation strategies and count how often each argument is really computed.','用三种求值策略运行同一段程序，数一数参数到底被计算了几次。'),
 steps:[
  {id:'predict-name',kind:'predict',title:L('Predict','先预测'),Stage:PredictStage,
   body:L('`square` uses its parameter twice: `x * x`.\n\nUnder call-by-name, the caller passes the expression `1 + 2` itself, not its value.','`square` 用了两次参数：`x * x`。\n\n传名调用时，调用方传入的是表达式 `1 + 2` 本身，而不是它的值。'),
   question:{prompt:L('Under call-by-name, how many times is `1 + 2` evaluated?','传名调用下，`1 + 2` 会被计算几次？'),choices:predictChoices,
    answer:ensureChoice(`n${squareRuns.name.stats.byParam['square.x']}`,predictChoices),
    correct:L('Each use of `x` re-evaluates the passed expression, so two uses mean two evaluations.','每次使用 `x` 都会重新计算传入的表达式，用两次就算两次。'),
    hint:L('Count how many times `x` appears in the body of `square`.','数一数 `x` 在 `square` 的函数体里出现了几次。'),
    wrong:{n0:fb(L('Zero would mean the argument is never needed.','0 次意味着参数从未被用到。'),L('`x * x` needs the value of `x`, so it must be computed at least once.','`x * x` 需要 `x` 的值，所以至少要计算一次。'),L('Look at where `x` is used in the body.','看看函数体里哪里用了 `x`。')),
     n1:fb(L('Once is what call-by-value (and call-by-need) do.','1 次是传值调用（和传需求调用）的行为。'),L('Call-by-name keeps no cached value: every use evaluates the expression again.','传名调用不缓存值：每次使用都重新计算。'),L('Predict per use of `x`, not per call.','按 `x` 的使用次数来预测，而不是按调用次数。')),
     n3:fb(L('Three is one too many.','3 次多了一次。'),L('Only uses of `x` trigger evaluation; the call itself does not.','只有使用 `x` 才会触发计算，调用本身不会。'),L('Count the occurrences of `x` in `x * x`.','数一数 `x * x` 里 `x` 出现了几次。'))}}},
  {id:'explore',kind:'explore',title:L('Run all three','三种策略都跑一遍'),Stage:ExploreStage,frames:longest,
   body:L('The highlighted code is what is being computed right now.\n\nSwitch between the three ways and compare the table: same answer, different amounts of work.','高亮的代码就是当前正在计算的部分。\n\n切换三种做法，对比表格：答案相同，工作量不同。')},
  {id:'explain',kind:'explain',title:L('Thunks and caching','thunk 与缓存'),Stage:ExplainStage,frames:squareRuns.need.steps.length,
   body:L(`A thunk is a suspended computation: the expression plus the variables it needs. It lives on the heap.\n\nCall-by-need is call-by-name plus memoisation: step ${hitStep+1} reuses the cached value instead of recomputing (see "cache hits" on the thunk). Lazy languages such as Haskell use call-by-need.`,`thunk 是“暂缓的计算”：表达式加上它需要的变量，存放在堆上。\n\n传需求调用 = 传名调用 + 记忆化：第 ${hitStep+1} 步直接复用缓存值，不再重新计算（看 thunk 上的“缓存命中”）。Haskell 这类惰性语言用的就是传需求调用。`)},
  {id:'practice-unused',kind:'practice',title:L('Variation: an unused argument','变式：没用到的参数'),Stage:PracticeStage,
   body:L('`first` ignores its second parameter `b`.','`first` 完全不使用第二个参数 `b`。'),
   question:{prompt:L('Which strategies evaluate `2 * 3 * 4` at all?','哪些策略会去计算 `2 * 3 * 4`？'),choices:practiceChoices,answer:ensureChoice(unusedSet||'none',practiceChoices),
    correct:L('Call-by-value computes every argument before the call, needed or not. Name and need only compute an argument when it is used, and `b` never is.','传值调用在调用前计算所有实参，不管用不用得到。传名和传需求只在用到时才计算，而 `b` 从未被使用。'),
    hint:L('Which strategy evaluates arguments before knowing whether the body uses them?','哪种策略在不知道函数体是否使用参数之前就先求值？'),
    wrong:{'name+need':fb(L('These two are exactly the ones that skip it.','恰恰是这两种会跳过它。'),L('They pass a thunk and only force it when the body uses `b`.','它们传的是 thunk，只有函数体用到 `b` 时才求值。'),L('Think about the eager strategy.','想想“急切”的那种策略。')),
     'value+name+need':fb(L('Not all three.','不是三种都会。'),L('A thunk that is never forced is never evaluated.','从未被求值的 thunk 就不会被计算。'),L('Ask: which strategies are lazy?','问问自己：哪些策略是惰性的？')),
     none:fb(L('One strategy does evaluate it.','有一种策略会计算它。'),L('Call-by-value evaluates every argument before entering the function.','传值调用在进入函数前计算所有实参。'),L('Look at “Argument evaluations” in the table where you compared all three.','回到比较三种做法的那一步，看看表里的“参数求值次数”。'))}}},
  {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:SummaryStage,
   body:L('Value: evaluate once, before the call, even if unused.\n\nName: evaluate at every use, never if unused.\n\nNeed: evaluate at the first use and cache, never if unused.','传值：调用前计算一次，即使用不到也算。\n\n传名：每次使用都计算，用不到就不算。\n\n传需求：第一次使用时计算并缓存，用不到就不算。')},
 ],
};
export const strategyName=(s:Strategy,lang:StageProps['lang'])=>t(lang,L(...NAMES[s]));
