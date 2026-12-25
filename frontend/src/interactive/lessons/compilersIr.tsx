import {useState} from 'react';
import {execute,lower,showInstr} from '../../engines/compiler';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Source,Visual,ensureChoice} from './common';
import {Note,Pick,Range,Steps,Table,isZh,no,useStep,values} from './parts';

export const SOURCE='x = (a + b) * (a + b) - 2';
const PROGRAMS=[SOURCE,'x = a - b * 3','x = a * a; y = x - b; x = y'];
export const code=lower(SOURCE),practice=lower('x = a - b * c');
function SourceStage({lang}:StageProps){return <Visual><Source code={SOURCE} label={isZh(lang)?'源代码':'Source'}/></Visual>;}
function Explore({lang}:StageProps){
 const zh=isZh(lang),[src,setSrc]=useState(SOURCE),[a,setA]=useState(3),[b,setB]=useState(2),ir=lower(src),[i,setI]=useStep(ir.length+1),env=execute(ir.slice(0,i),{a,b});
 return <><Visual><Source code={src} label={zh?'源代码':'Source'}/><Table caption={zh?'三地址码':'Three-address code'} head={['#',zh?'指令':'Instruction',zh?'写入的值':'Value written']} rows={ir.map((x,k)=>[k+1,<code>{showInstr(x)}</code>,k<i?execute(ir.slice(0,k+1),{a,b})[x.dst]:'—'])} current={i-1}/><Table caption={zh?'变量':'Variables'} head={[zh?'名称':'Name',zh?'值':'Value']} rows={Object.entries(env).map(([k,v])=>[k,v])}/></Visual>
  <Controls label={zh?'程序与步骤':'Program and steps'}><Pick label={zh?'程序':'Program'} value={src} options={PROGRAMS.map(p=>[p,p])} onChange={v=>{setSrc(v);setI(0);}}/><Range label={zh?"a 的值":"Value of a"} value={a} min={-5} max={9} onChange={setA}/><Range label={zh?"b 的值":"Value of b"} value={b} min={-5} max={9} onChange={setB}/><Steps lang={lang} at={i} length={ir.length+1} onChange={setI}/>
   <Note id="ir-note">{i?(zh?`执行 ${showInstr(ir[i-1])}。`:`Ran ${showInstr(ir[i-1])}.`):(zh?'尚未执行。':'Nothing has run yet.')}</Note></Controls></>;
}
function CodeStage({lang}:StageProps){const zh=isZh(lang);return <Visual><Source code={SOURCE} label={zh?'源代码':'Source'}/><Table caption={zh?'三地址码':'Three-address code'} head={['#',zh?'指令':'Instruction']} rows={code.map((x,k)=>[k+1,<code>{showInstr(x)}</code>])}/></Visual>;}
const counts=values([1,3,4,5]),firsts=values(['t1 = a - b','t1 = b * c','x = a - b']);
export const lesson:LessonDef={id:'compilers-ir',title:L('From tree to three-address code','从语法树到三地址码'),lead:L('Flatten nested expressions into simple instructions with one operation each.','把嵌套的表达式展平成每条只做一个运算的简单指令。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),Stage:SourceStage,body:L('In three-address code each instruction has at most one operator, such as `t1 = a + b`. The simplest translation walks the tree and emits one instruction per operator.','三地址码的每条指令最多有一个运算符，例如 `t1 = a + b`。最简单的翻译方法是遍历语法树，每个运算符生成一条指令。'),
  question:{prompt:L('How many instructions does it emit for this line?','这一行会生成几条指令？'),choices:counts,answer:ensureChoice(String(code.length),counts),correct:L('There are four operators in the tree: two `+`, one `*`, one `-`. The walk does not notice that `a + b` appears twice.','树里有四个运算符：两个 `+`、一个 `*`、一个 `-`。遍历时并不会发现 `a + b` 出现了两次。'),hint:L('Count the operators as written.','按写出来的样子数运算符。'),
   wrong:{'1':no(['It is one line of source, but not one operation.','源代码是一行，但不是一个运算。'],['A machine instruction cannot evaluate a nested expression.','一条机器指令无法计算嵌套表达式。'],['Count the operators.','数一数运算符。']),'3':no(['You reused `a + b`. A person sees that; this translation does not.','你复用了 `a + b`。人能看出来，这种翻译却不会。'],['Noticing repeats is the job of a later optimization pass.','发现重复是后面优化遍的工作。'],['Count each `+` separately here.','这里每个 `+` 都要单独算。']),'5':no(['The assignment to `x` needs no extra instruction.','给 `x` 赋值不需要额外的指令。'],['The last operator writes to `x` directly.','最后一个运算直接写入 `x`。'],['Look at the last line in the next step.','看看下一步里的最后一行。'])}}},
 {id:'explore',kind:'explore',title:L('Run the instructions','执行这些指令'),Stage:Explore,body:L('Change `a` and `b` and step through. Names such as `t1` are temporaries made by the compiler; each holds the value of one subtree.','改变 `a` 和 `b`，逐步执行。`t1` 这样的名字是编译器生成的临时变量，每个保存一棵子树的值。')},
 {id:'explain',kind:'explain',title:L('Why an extra language?','为什么要多一种语言？'),Stage:CodeStage,body:L('Operands are produced before they are used, so the order of the instructions is a post-order walk of the tree.\n\nThis intermediate form is independent of the source language and of the processor, so one set of optimizations serves many of both.','操作数在使用之前就要算好，所以指令的顺序就是语法树的后序遍历。\n\n这种中间形式既不依赖源语言，也不依赖处理器，因此同一套优化可以服务多种语言和多种机器。')},
 {id:'practice',kind:'practice',title:L('Variation: precedence','变式：优先级'),body:L('Translate `x = a - b * c`.','翻译 `x = a - b * c`。'),
  question:{prompt:L('Which instruction comes first?','哪条指令在最前面？'),choices:firsts,answer:ensureChoice(showInstr(practice[0]),firsts),correct:L('`a` is already a variable, so nothing is emitted for it. The right operand is a subtree and has to be computed first.','`a` 本来就是变量，不需要生成指令。右操作数是一棵子树，必须先算出来。'),hint:L('Draw the tree. Which operator is deepest?','画出语法树，最深的运算符是哪个？'),
   wrong:{'t1 = a - b':no(['That follows the text, not the tree.','这是按文本顺序，而不是按树的结构。'],['It would compute (a − b) · c.','那样算的是 (a − b) · c。'],['Multiplication binds tighter, so it is deeper.','乘法结合得更紧，所以在更深处。']),'x = a - b':no(['This overwrites x with an unfinished value.','这会用没算完的值覆盖 x。'],['And it subtracts before multiplying.','而且先做了减法再做乘法。'],['Find the operands of `-` first.','先找出 `-` 的两个操作数。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:CodeStage,body:L('One operator, one instruction, one fresh temporary; operands before operations.\n\nThe result is easy to analyse but wasteful. Removing the waste is what optimization passes do.','一个运算符、一条指令、一个新的临时变量；先操作数，后运算。\n\n结果容易分析，但有浪费。消除浪费是优化遍的工作。')},
]};
