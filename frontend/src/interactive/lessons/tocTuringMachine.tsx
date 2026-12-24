import {useState} from 'react';
import {ANBN,INCREMENT,runMachine,written,type Machine} from '../../engines/automata';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,ensureChoice} from './common';
import {Note,Pick,Steps,Table,isZh,no,useStep,values} from './parts';

export const CASES={aabb:[ANBN,'aabb'],aab:[ANBN,'aab'],abab:[ANBN,'abab'],'1011':[INCREMENT,'1011']} as const satisfies Record<string,readonly [Machine,string]>;
export const steps=(n:number)=>runMachine(ANBN,'a'.repeat(n)+'b'.repeat(n),1e5,1).steps;
const final=runMachine(ANBN,'aabb'),tape=written(ANBN,final.configs.at(-1)!);
function Tape({symbols,head,blank}:{symbols:string[];head:number;blank:string}){return <div className="ip-fig"><ol className="ip-tape" aria-label="Tape">{symbols.map((c,i)=><li key={i} aria-current={i===head?'true':undefined}>{c===blank?'␣':c}</li>)}</ol></div>;}
function RulesTable({m,lang,current}:{m:Machine;lang:StageProps['lang'];current?:number}){const zh=isZh(lang);return <Table caption={zh?'规则':'Rules'} head={[zh?'状态':'State',zh?'读到':'Reads',zh?'写入':'Writes',zh?'移动':'Moves',zh?'下一状态':'Next']} rows={m.rules.map(r=>[r.state,r.read===m.blank?'␣':r.read,r.write===m.blank?'␣':r.write,r.move>0?'→':r.move<0?'←':'·',r.next])} current={current}/>;}
function Intro({lang}:StageProps){return <Visual><Tape symbols={[...'aabb']} head={0} blank="_"/><RulesTable m={ANBN} lang={lang}/></Visual>;}
function Explore({lang}:StageProps){
 const zh=isZh(lang),[id,setId]=useState<keyof typeof CASES>('aabb'),[m,input]=CASES[id],r=runMachine(m,input),[i,setI]=useStep(r.configs.length),c=r.configs[i];
 return <><Visual><Tape symbols={c.tape} head={c.head-c.offset} blank={m.blank}/><RulesTable m={m} lang={lang} current={c.rule??undefined}/></Visual><Controls label={zh?'输入与步骤':'Input and steps'}><Pick label={zh?'输入':'Input'} value={id} options={[['aabb','aabb'],['aab','aab'],['abab','abab'],['1011',zh?'1011 加一':'1011 + 1']]} onChange={v=>{setId(v);setI(0);}}/><Steps lang={lang} at={i} length={r.configs.length} onChange={setI}/>
  <Note id="tm-note">{zh?`状态 ${c.state}。`:`State ${c.state}. `}{i===r.configs.length-1&&(r.status==='accept'?(zh?'机器停机并接受。':'The machine halts and accepts.'):(zh?'没有适用的规则：停机并拒绝。':'No rule applies: it halts and rejects.'))}</Note></Controls></>;
}
const NS=[1,2,3,4,5,6,7,8,9,10,11,12];
function Cost({lang}:StageProps){const zh=isZh(lang);return <Visual><Plot2D lang={lang} label={zh?'步数':'Steps'} spec={{x:{label:'n',min:0,max:13},y:{label:zh?'步数':'Steps',min:0,max:steps(12)*1.1},series:[{id:'steps',label:zh?'aⁿbⁿ 所需步数':'Steps for aⁿbⁿ',kind:'points',points:NS.map(n=>[n,steps(n)])}]}}/></Visual>;}
const tapes=values(['aabb','XXYY','blank'],x=>x==='blank'?'Nothing: the tape is blank':String(x),x=>x==='blank'?'什么都没有：纸带是空的':String(x)),ratio=steps(64)/steps(32),growth=values([2,4,8],x=>`About ${x} times as many`,x=>`大约 ${x} 倍`);
export const lesson:LessonDef={id:'toc-turing-machine',title:L('Turing machines','图灵机'),lead:L('A head, a tape and a table of rules: enough to do any computation.','一个读写头、一条纸带和一张规则表，就足以完成任何计算。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),Stage:Intro,body:L('No finite automaton can check that a word has as many `a` as `b`, because it cannot count without limit. A Turing machine can write on its tape.\n\nThis one crosses off one `a` (writes X) and one `b` (writes Y) per round trip.','有限自动机无法检查一个词里 `a` 和 `b` 是否一样多，因为它不能无限计数。图灵机可以在纸带上写字。\n\n这台机器每来回一趟划掉一个 `a`（写 X）和一个 `b`（写 Y）。'),
  question:{prompt:L('It starts on `aabb`. What is on the tape when it halts?','从 `aabb` 开始，停机时纸带上是什么？'),choices:tapes,answer:ensureChoice(tape||'blank',tapes),correct:L('The tape is its memory, and nothing restores the old symbols. The answer is the state it halts in, not what is left on the tape.','纸带就是它的内存，没有规则会恢复原来的符号。答案由停机状态给出，而不是纸带上剩下的内容。'),hint:L('Does any rule write `a` or `b` where an X or Y was?','有没有规则会把 X 或 Y 写回 `a` 或 `b`？'),
   wrong:{aabb:no(['The input is not kept.','输入不会被保留。'],['The machine marks symbols by overwriting them.','机器通过覆盖符号来做标记。'],['Look at the “Writes” column.','看看“写入”一列。']),blank:no(['Nothing writes a blank.','没有规则写入空白。'],['Every rule writes X, Y or the symbol it read.','每条规则写的都是 X、Y 或读到的符号。'],['Step through one round trip.','逐步走完一个来回。'])}}},
 {id:'explore',kind:'explore',title:L('Run the machine','运行机器'),Stage:Explore,body:L('The marked row is the rule just used. Compare `aabb` with `aab`, and try a machine that adds 1 to a binary number.','标出的一行是刚刚使用的规则。比较 `aabb` 和 `aab`，再试试给二进制数加 1 的机器。')},
 {id:'explain',kind:'explain',title:L('Simple, but not weak','简单，但不弱'),Stage:Cost,body:L('Each step reads one cell, writes one cell and moves by one. Yet every program in every ordinary programming language can be simulated this way; that is why Turing machines define what “computable” means.\n\nWhat suffers is speed: this machine walks back and forth, so its steps grow with n².','每一步只读一格、写一格、移动一格。然而普通编程语言里的任何程序都能这样模拟，所以人们用图灵机来定义“可计算”。\n\n受影响的是速度：这台机器来回走动，步数随 n² 增长。')},
 {id:'practice',kind:'practice',title:L('Variation: twice the input','变式：输入加倍'),Stage:Cost,body:L('The word grows from 32 `a` and 32 `b` to 64 of each.','词从 32 个 `a`、32 个 `b` 变成各 64 个。'),
  question:{prompt:L('How does the number of steps change?','步数如何变化？'),choices:growth,answer:ensureChoice(String([2,4,8].reduce((a,b)=>Math.abs(b-ratio)<Math.abs(a-ratio)?b:a)),growth),correct:L(`${steps(32)} becomes ${steps(64)}. There are twice as many round trips, and each is twice as long.`,`${steps(32)} 步变成 ${steps(64)} 步。来回的次数加倍，每次的路程也加倍。`),hint:L('How many round trips are there, and how long is each?','要来回多少次，每次走多远？'),
   wrong:{'2':no(['Only the number of trips was counted.','这只算了来回的次数。'],['Each trip also gets longer.','每次的路程也变长了。'],['Read two points off the plot.','从图上读两个点。']),'8':no(['That would be cubic growth.','那是立方增长。'],['There are two factors here, not three.','这里只有两个因素，不是三个。'],['Multiply trips by length.','用次数乘以路程。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Cost,body:L('State + tape + rules = a Turing machine. Unlimited tape is what a finite automaton lacks.\n\nIt can compute whatever a program can, only more slowly.','状态 + 纸带 + 规则 = 图灵机。有限自动机缺的正是无限的纸带。\n\n程序能算的它都能算，只是更慢。')},
]};
