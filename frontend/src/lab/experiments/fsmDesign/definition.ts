import {ok,type ExperimentDefinition} from '../../engine/types';
import {detector,difference,minimalStates,reachable,run,type Machine} from '../../../engines/fsm';
import {createRng,integer} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Codes whose last bit is also their first, so that hits can overlap. */
export const CODES=['1011','1101','0110','1001'] as const,CHOICES=[3,5,16] as const,MAX=8,TAPE=24;
export interface Verdict {/** Shortest input on which the lamp is wrong, or null. */word:string|null;got:string;want:string;states:number}
export interface FsmState {code:string;machine:Machine;tape:string;/** Lamp lit twice with a shared bit in the learner's own test. */overlapSeen:boolean;verdicts:Verdict[];/** The last verdict is about the present table. */fresh:boolean;prediction:number|null;predictedFirst:boolean}
export type FsmAction={type:'predict';value:number}|{type:'add'}|{type:'remove'}|{type:'arrow';state:string;input:'0'|'1';to:string}|{type:'output';state:string;out:'0'|'1'}|{type:'send';bit:'0'|'1'}|{type:'reset'}|{type:'verify'};
const letter=(i:number)=>String.fromCharCode(65+i);
const changed=(s:FsmState,machine:Machine):FsmState=>({...s,machine,tape:'',fresh:false});
/** Positions (bits read so far) at which the machine's lamp is lit. */
export const lit=(m:Machine,word:string)=>run(m,[...word]).outputs.flatMap((o,i)=>o==='1'?[i]:[]);
export const overlaps=(s:Pick<FsmState,'code'|'machine'>,word:string)=>{const want=lit(detector(s.code),word),got=lit(s.machine,word);return want.join()===got.join()&&want.some((p,i)=>i>0&&p-want[i-1]<s.code.length);};
const unknown=()=>refuse('bad_state',['There is no such state.','没有这个状态。'],['An arrow must lead to a state in the table.','箭头必须指向表格中的状态。'],['Add the state first.','请先添加这个状态。']);

export const fsmDesign:ExperimentDefinition<FsmState,FsmAction>={
 id:'fsm-code-lock',domain:'engineering',stage:'intermediate',title:L('Design a code detector','设计密码检测器'),
 objectives:[L('Turn a description into states and transitions','把文字描述变成状态和转移'),L('Test a design with your own inputs, including overlaps','用自己的输入测试设计，包括重叠的情况'),L('Use a counterexample to repair a design','利用反例修正设计')],
 safetyRules:[L('No danger here. A real lock would also need a time limit and protection against guessing.','这里没有危险。真实的锁还需要时限和防止猜测的保护。')],
 apparatus:[{id:'table',name:L('State table','状态表'),detail:L(`Up to ${MAX} states; the output belongs to the state`,`最多 ${MAX} 个状态；输出属于状态`)},{id:'bench',name:L('Test bench','测试台'),detail:L('Send single bits, or let it compare your machine with the specification','逐位输入，或让它把你的状态机与要求比较')}],
 instruments:[{id:'lamp',name:L('Lamp','灯'),observable:'lamp',unit:'',digits:0},{id:'n',name:L('States','状态数'),observable:'states',unit:'',digits:0}],
 init(seed){const code=CODES[integer(createRng(seed),CODES.length)];return {code,machine:{inputs:['0','1'],start:'A',states:[{id:'A',out:'0',next:{'0':'A','1':'A'}}]},tape:'',overlapSeen:false,verdicts:[],fresh:false,prediction:null,predictedFirst:false};},step:s=>s,
 apply(s,a){const m=s.machine,ids=m.states.map(x=>x.id);switch(a.type){
  case 'predict':if(!(CHOICES as readonly number[]).includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your design.','记录本会把它与你的设计比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:m.states.length===1&&s.verdicts.length===0});
  case 'add':if(ids.length>=MAX)return refuse('too_many',['The table is full.','表格已满。'],[`More than ${MAX} states are never needed for a code of four bits.`,`四位密码绝不需要超过 ${MAX} 个状态。`],['Ask what two of your states remember differently.','想想你的两个状态记住的内容有什么不同。']);{const id=letter(ids.length);return ok(changed(s,{...m,states:[...m.states,{id,out:'0',next:{'0':'A','1':'A'}}]}));}
  case 'remove':{const id=ids.at(-1)!;if(ids.length===1)return refuse('last_state',['The start state must stay.','起始状态必须保留。'],['A machine is always in some state.','状态机总是处于某个状态。'],['Change its arrows instead.','请改为修改它的箭头。']);if(m.states.some(x=>x.id!==id&&Object.values(x.next).includes(id)))return refuse('still_used',[`An arrow still leads to ${id}.`,`仍有箭头指向 ${id}。`],['It would lead nowhere.','那样它就没有目标了。'],['Point that arrow to another state first.','请先让那个箭头指向别的状态。']);return ok(changed(s,{...m,states:m.states.slice(0,-1)}));}
  case 'arrow':if(!ids.includes(a.state)||!ids.includes(a.to)||(a.input!=='0'&&a.input!=='1'))return unknown();return ok(changed(s,{...m,states:m.states.map(x=>x.id===a.state?{...x,next:{...x.next,[a.input]:a.to}}:x)}));
  case 'output':if(!ids.includes(a.state)||(a.out!=='0'&&a.out!=='1'))return unknown();return ok(changed(s,{...m,states:m.states.map(x=>x.id===a.state?{...x,out:a.out}:x)}));
  case 'send':{if(a.bit!=='0'&&a.bit!=='1')return unknown();if(s.tape.length>=TAPE)return refuse('tape_full',['The tape is full.','纸带已满。'],[`It shows ${TAPE} bits.`,`它显示 ${TAPE} 位。`],['Reset the machine and go on.','请复位后继续。']);const tape=s.tape+a.bit;return ok({...s,tape,overlapSeen:s.overlapSeen||overlaps(s,tape)});}
  case 'reset':return ok({...s,tape:''});
  case 'verify':{const d=difference(m,detector(s.code));return ok({...s,fresh:true,verdicts:[...s.verdicts,{word:d?d.word.join(''):null,got:d?.got??'',want:d?.want??'',states:ids.length}]});}
 }},
 observe:s=>({lamp:Number(run(s.machine,[...s.tape]).outputs.at(-1)),states:s.machine.states.length}),
 checks:[
  {id:'hypothesis',label:L('Predicted the number of states first','先预测了状态数'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with your finished table.','与你完成的表格比较。'))},
  {id:'overlap',label:L('Tested two overlapping codes by hand','亲手测试了两个重叠的密码'),check:s=>s.overlapSeen?{passed:true,detail:L('The last bit of one code served as the first bit of the next, and your lamp was right.','前一个密码的最后一位同时是下一个的第一位，你的灯显示正确。')}:{passed:false,detail:L(`Send ${s.code}${s.code.slice(1)} bit by bit. The lamp must light twice.`,`逐位输入 ${s.code}${s.code.slice(1)}。灯必须亮两次。`)}},
  {id:'correct',label:L('Right for every possible input','对所有可能的输入都正确'),check:s=>{const v=s.fresh?s.verdicts.at(-1):undefined;return !v?{passed:false,detail:L('Let the test bench compare your present table with the specification.','让测试台把你当前的表格与要求比较。')}:v.word===null?{passed:true,detail:L('The comparison followed every pair of states that can occur and found no difference.','比较程序检查了所有可能出现的状态对，没有发现差别。')}:{passed:false,detail:L(`After “${v.word||'no input'}” the lamp shows ${v.got} instead of ${v.want}.`,`输入“${v.word||'空'}”之后，灯显示 ${v.got}，应为 ${v.want}。`)};}},
  {id:'minimal',label:L('No state too many','没有多余的状态'),check:s=>{const n=s.machine.states.length,v=s.fresh&&s.verdicts.at(-1)?.word===null;return !v?{passed:false,detail:L('First make the machine right.','请先让状态机正确。')}:n===minimalStates(s.machine)?{passed:true,detail:L(`${n} states, and no two of them could be merged.`,`${n} 个状态，任何两个都不能合并。`)}:{passed:false,detail:reachable(s.machine).length<n?L('One state is never reached.','有一个状态永远不会到达。'):L('Two states behave the same. Which ones?','有两个状态的行为相同。是哪两个？')};}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted ${a.value} states`,`预测 ${a.value} 个状态`);case 'add':return L('Added a state','添加状态');case 'remove':return L('Removed the last state','删除最后一个状态');case 'arrow':return L(`${a.state}: on ${a.input} go to ${a.to}`,`${a.state}：输入 ${a.input} 时到 ${a.to}`);case 'output':return L(`${a.state}: output ${a.out}`,`${a.state}：输出 ${a.out}`);case 'send':return L(`Sent ${a.bit}`,`输入 ${a.bit}`);case 'reset':return L('Reset','复位');case 'verify':return L('Compared with the specification','与要求比较');}},
};
