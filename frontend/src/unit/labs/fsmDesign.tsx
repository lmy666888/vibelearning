import {useState} from 'react';
import FsmDesignBench from '../../lab/experiments/fsmDesign/FsmDesignBench';
import {fsmDesign} from '../../lab/experiments/fsmDesign/definition';
import {detector,minimalStates,run} from '../../engines/fsm';
import {arrows} from '../../interactive/lessons/dlStateMachines';
import {StateMachine} from '../../interactive/primitives/StateMachine';
import {useSay} from '../../pages/ui';
import {faq as f,question as q,T} from '../lessons/write';
import {ControlPanel,Readout,Segmented} from '../ui';
import {Note,Two} from './draw';
import {guess} from './experiment';
import {labModule} from './fromLab';

/** A three-digit code for looking; the experiment asks for one with four digits. */
const CODE='110',M=detector(CODE),kept=(state:string,code=CODE)=>code.slice(0,Number(state.slice(1))),after=(code:string,word:string)=>run(detector(code),[...word]).states.at(-1)!;
function Machine({word}:{word:string}){
 const {say,lang}=useSay(),r=run(M,[...word]),now=r.states.at(-1)!,before=r.states.at(-2),edges=arrows(M);
 return <StateMachine lang={lang} label={say(`A machine that finds ${CODE}`,`寻找 ${CODE} 的状态机`)} spec={{states:M.states.map((s,i)=>({id:s.id,label:i?CODE.slice(0,i):'–',accepting:s.out==='1'})),start:M.start,transitions:edges,current:[now],taken:before===undefined?null:edges.findIndex(e=>e.from===before&&e.to===now&&e.label.includes(word.at(-1)!)),tape:{symbols:[...word],head:word.length}}}/>;
}
function Look(){
 const {say}=useSay(),[word,setWord]=useState(''),r=run(M,[...word]),k=kept(r.states.at(-1)!),lit=r.outputs.at(-1)==='1',full=word.length>=12;
 return <Two picture={<Machine word={word}/>}><ControlPanel><div className="u-row" role="group" aria-label={say('Digits','数字')}><button className="u-button" disabled={full} onClick={()=>setWord(word+'0')}>{say('Send 0','输入 0')}</button><button className="u-button" disabled={full} onClick={()=>setWord(word+'1')}>{say('Send 1','输入 1')}</button><button className="u-button" disabled={!word} onClick={()=>setWord('')}>{say('Start again','重新开始')}</button></div></ControlPanel>
  <Readout items={[{id:'l',label:say('Lamp','灯'),value:lit?say('on','亮'):say('off','灭'),main:true},{id:'w',label:say('Received','收到'),value:word||'–'}]}/>
  <Note>{k?say(`The machine remembers only “${k}”.${lit?' That is the whole code, so the lamp is on.':''}`,`机器只记得“${k}”。${lit?'这就是完整的密码，所以灯亮了。':''}`):say('The machine remembers nothing useful yet.','机器还没有记住有用的内容。')}</Note></Two>;
}
type Had='1'|'11'|'110';
function Why(){
 const {say}=useSay(),[had,setHad]=useState<Had>('11'),[bit,setBit]=useState<'0'|'1'>('1'),word=had+bit,k=kept(after(CODE,word)),cut=word.length-k.length;
 return <><Segmented label={say('Remembered so far','目前记得')} options={(['1','11','110'] as const).map(id=>({id,label:id}))} value={had} onPick={setHad}/><Segmented label={say('The next digit is','下一位是')} options={(['0','1'] as const).map(id=>({id,label:id}))} value={bit} onPick={setBit}/>
  <p className="u-bits" aria-hidden="true">{[...word].map((c,i)=><span key={i} data-kept={i>=cut||undefined}>{c}</span>)}</p>
  <Note>{k?say(`Of ${word} the ending ${k} is a beginning of ${CODE}. So the machine goes to the state “${k}”.`,`${word} 的结尾 ${k} 正好是 ${CODE} 的开头，所以机器进入状态“${k}”。`):say(`No ending of ${word} is a beginning of ${CODE}. The machine goes back to the start.`,`${word} 的任何结尾都不是 ${CODE} 的开头，机器回到起点。`)}</Note></>;
}
const g=guess('how-many-states',['The lamp depends on the last four digits. How many states does the smallest machine need?','灯取决于最近四位。最小的状态机需要几个状态？'],[[3,'3','3'],[5,'5','5'],[16,'16','16']],minimalStates(detector('1001')),['5: nothing yet, one, two, three or all four digits of the code.','5 个：什么都没有，以及密码的前一、二、三、四位。']);
const names=[['S0','Back to the start','回到起点'],['S1','To the state “1”','到状态“1”'],['S2','To the state “10”','到状态“10”']] as [string,string,string][];
export const module=labModule(fsmDesign,FsmDesignBench,{id:'fsm-code-lock',title:fsmDesign.title,level:'core',minutes:18,values:g.values,
 line:T('Design a code lock that no sequence of digits can fool.','设计一个密码锁，什么数字串都骗不过它。'),
 intro:T('A lock gets one digit per tick. Its lamp must light exactly when the last four digits were the code. You draw the arrows. Then a test bench looks for a sequence that fools your lock.','锁每个节拍收到一位数字，只有最近四位正好是密码时灯才亮。箭头由你来画，然后测试台会想办法找出能骗过它的数字串。'),
 goals:[T('Turn a task into states and arrows','把任务变成状态和箭头'),T('Handle codes that overlap','处理重叠的密码'),T('Use a failing input to repair a design','利用出错的输入改正设计')],
 guess:{body:T('The machine has no list of old digits. All it knows is the state it is in.','机器没有保存旧数字的清单。它只知道自己处在哪个状态。'),q:g.q},
 look:{title:T('Watch a finished one','看一台做好的'),body:T('This machine looks for 110. Send 1 1 1 0 and see what it remembers after each digit.','这台机器寻找 110。依次输入 1 1 1 0，看每一位之后它记住了什么。')},
 why:{title:T('Where does a wrong digit lead?','输错一位会去哪里？'),body:[T('A state stands for the longest ending of the input that is also a beginning of the code.','一个状态代表：输入的结尾中，同时也是密码开头的最长一段。'),T('So a wrong digit does not always lead back to the start. Ask which part of the ending is still useful.','所以输错一位并不总是回到起点。要问：结尾的哪一部分仍然有用？')]},
 lab:{title:T('Design your lock','设计你的锁'),body:[T('1. Add states and decide what each one remembers. 2. Choose for every state where 0 and 1 lead, and switch on the lamp in the last one. 3. Send two overlapping codes by hand. 4. Let the test bench compare. If it finds a failing input, follow it step by step.','1. 添加状态，想好每个状态记住什么。2. 为每个状态选好 0 和 1 的去向，并打开最后一个状态的灯。3. 亲手输入两个重叠的密码。4. 让测试台来比较。如果它找到出错的输入，就一步步跟着走一遍。')]},
 goal:T('Build a lock that is right for every input and has no state too many.','做出一个对任何输入都正确、又没有多余状态的锁。'),
 Intro:()=><Machine word="11"/>,Look,Why,
 post:[q('wrong-digit',['A lock for 1001 has received 1 0 and now gets a 1. Where does it go?','密码 1001 的锁已收到 1 0，现在来了一个 1。它去哪里？'],names,after('1001','101'),['To “1”. The new 1 can be the beginning of the code.','到“1”。这个新的 1 可能是密码的开头。'],{S0:['The last 1 would be lost.','那样最后的 1 就丢了。','Which ending of 101 is a beginning of 1001?','101 的哪段结尾是 1001 的开头？'],S2:['The last digit is a 1, not a 0.','最后一位是 1，不是 0。','Which ending of 101 is a beginning of 1001?','101 的哪段结尾是 1001 的开头？']}),
  q('after-the-hit',['The lock for 1001 has just found the code. The next digit is a 0. Where does it go?','密码 1001 的锁刚识别出密码，下一位是 0。它去哪里？'],names,after('1001','10010'),['To “10”. The last 1 of the code and the new 0 begin the next one.','到“10”。密码最后的 1 加上新的 0，正是下一次的开头。'],{S0:['Then an overlapping code would be missed.','那样会漏掉重叠的密码。','Look at the last two digits.','看最后两位。'],S1:['The last digit is a 0.','最后一位是 0。','Look at the last two digits.','看最后两位。']}),
  q('three-digits',['How many states does the smallest lock with a code of three digits need?','三位密码的最小的锁需要几个状态？'],[3,4,8],minimalStates(detector('110')),['4: nothing, one, two or three digits of the code.','4 个：什么都没有，以及密码的前一、二、三位。'],{'3':['The start state is missing.','少算了起始状态。','Count “nothing yet” as well.','把“还没有”也算上。'],'8':['That would be one for every group of three digits.','那是给每种三位组合一个状态。','Only beginnings of the code matter.','只有密码的开头才重要。']})],
 recap:[T('A state is what the machine still needs to know about the past.','状态就是机器对过去仍需知道的内容。'),T('After a wrong digit keep the longest ending that begins the code.','输错一位后，保留仍是密码开头的最长结尾。'),T('A failing input is a gift: follow it, and it shows you the wrong arrow.','出错的输入很宝贵：跟着它走一遍，就能找到画错的箭头。')],
 faq:[
  f('what-is-detector','intro',['What does this lock do exactly?','这个锁到底做什么？'],['It reads one digit after the other for ever. After each one it says whether the last four digits were the code: lamp on or off.','它不停地一位一位读数字。每读一位，就说明最近四位是不是密码：灯亮或灯灭。'],'when must the lamp be on|does the lock ever stop reading|what is a sequence detector|is there an enter key|what does the lamp tell me','灯什么时候该亮|锁会停止读数字吗|序列检测器是什么|有确认键吗|灯说明什么'),
  f('why-five','predict',['Why are five states enough?','为什么五个状态就够？'],['Only one thing matters: how much of the code the input ends with. That can be none, one, two, three or four digits.','只有一件事重要：输入的结尾已经是密码的前几位。可能是零、一、二、三或四位。'],'why not 16 for four digits|do I not have to store all digits|what do the five states stand for|how can so few be enough|does a longer code need more','四位为什么不是 16 个|不用保存所有数字吗|五个状态各代表什么|这么少为什么够|密码更长要更多吗'),
  f('three-ones-example','explore',['Why does it stay at “11” when another 1 comes?','再来一个 1，为什么停在“11”？'],['Of 111 the ending 11 is still a beginning of 110. Nothing useful is lost, so the machine keeps waiting for the 0.','111 的结尾 11 仍是 110 的开头，没有丢掉有用的内容，所以机器继续等 0。'],'why does an arrow lead to itself|what happens after 1 1 1|why not go back to the start with a third 1|what is it waiting for|why is one digit forgotten','箭头为什么指向自己|1 1 1 之后会怎样|第三个 1 为什么不回起点|它在等什么|为什么忘掉一位'),
  f('longest-ending','explain',['What is meant by the longest ending?','最长结尾是什么意思？'],['Write down what came in. Cut off digits at the front until the rest is a beginning of the code. What is left is the new state.','写下收到的数字，从前面一位一位划掉，直到剩下的是密码的开头。剩下的就是新状态。'],'how do I find the next state by hand|what do I do with a wrong digit|why cut off at the front|what if nothing is left|which part of the input is useful','怎样手工找出下一个状态|输错一位怎么办|为什么从前面划掉|什么都不剩怎么办|输入的哪一部分有用'),
  f('back-to-start','explain',['Does a wrong digit always lead back to the start?','输错一位总是回到起点吗？'],['No, and this is the most common mistake. The wrong digit may itself begin the code, or a longer ending may still fit.','不是，这是最常见的错误。这个错的数字本身可能就是密码的开头，或者更长的结尾仍然符合。'],'why is my lock wrong after a mistake|can I simply reset on every error|what is wrong with going to A each time|when is the start the right place|why does it miss a code after a wrong digit','出错之后我的锁为什么不对|每次出错都复位行吗|每次都回到 A 有什么问题|什么时候该回起点|输错之后为什么漏掉密码',true),
  f('use-table','lab',['How do I fill in the table?','表格怎么填？'],['Each row is a state. Under “0 →” and “1 →” choose where that digit leads. The button in the last column switches the lamp of this state.','每一行是一个状态。在“0 →”和“1 →”下选择这一位的去向。最后一列的按钮用来开关这个状态的灯。'],'what do the two columns mean|how do I draw an arrow|how do I add a state|where do I switch the lamp on|what do the letters A B C stand for','两列是什么意思|怎样画箭头|怎样添加状态|在哪里打开灯|字母 A、B、C 代表什么'),
  f('failing-input','lab',['The comparison found a failing input. What now?','比较发现了出错的输入，怎么办？'],['Press “Reset” and send exactly these digits. Watch the marked state after each one. At the first step that surprises you, the arrow is wrong.','点“复位”，然后逐位输入这串数字，每一步都看当前的状态。第一处让你意外的地方，箭头就是错的。'],'what is a counterexample|how do I repair my design|what does shortest failing input mean|which arrow is wrong|why does the lamp show 0 instead of 1','反例是什么|怎样改正设计|最短的出错输入是什么意思|哪条箭头错了|灯为什么显示 0 而不是 1'),
  f('one-too-many','lab',['How do I find a state too many?','怎样找出多余的状态？'],['Look for two states with the same lamp whose arrows lead to the same places. They can be merged. Or a state that no arrow leads to.','找灯相同、箭头去向也相同的两个状态，它们可以合并。也可能有一个状态没有任何箭头指向它。'],'which states can I merge|what does no state too many mean|my lock is right but not the smallest|what is a state that is never reached|how do I get rid of a state','哪些状态可以合并|没有多余状态是什么意思|我的锁是对的但不是最小|永远到不了的状态是什么|怎样去掉一个状态'),
  f('cannot-remove','lab',['Why can I not remove a state?','为什么删不掉某个状态？'],['Some arrow still leads to it. Point that arrow somewhere else first. Only the last state can be removed, and the start state must stay.','还有箭头指向它。请先让那条箭头指向别处。只能删除最后一个状态，起始状态必须保留。'],'what does still used mean|how do I delete the last one|why is the remove button off|can I delete the start state|an arrow still leads there','仍被使用是什么意思|怎样删掉最后一个|删除按钮为什么不能点|能删除起始状态吗|还有箭头指向它'),
  f('all-inputs','lab',['How can the bench check all inputs?','测试台怎么能检查所有输入？'],['It does not try endless sequences. It follows both machines side by side through every pair of states they can reach, and there are only a few.','它不会去试无穷多的数字串，而是让两台机器并排走遍所有可能到达的状态对，而这样的状态对只有几个。'],'is it really right for every sequence|how long would testing by hand take|how does the comparison work|can a lock still be wrong after the check|why is no test left out','真的对所有数字串都正确吗|手工测试要多久|比较是怎么进行的|检查之后锁还会有错吗|为什么不会漏掉情况'),
 ],
 limits:T('One digit per tick and no time limit. A real lock would also stop people from guessing.','每个节拍一位数字，没有时间限制。真实的锁还要防止别人乱猜。'),
 next:{id:'dl-datapath',why:T('A processor is a state machine too. Next: look inside one.','处理器也是一台状态机。接下来看看它的内部。')}});
