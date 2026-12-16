import {err,ok,type ExperimentDefinition,type LabError} from '../../engine/types';
import type {Localized} from '../../../platform/domain/contracts';
import {KINDS,busValue,checkWire,simulate,type Bit,type Circuit,type ComponentType,type PortRef,type WireError} from './sim';
import {LEVELS,levelById,type LevelId,type TestResult} from './levels';

export interface LogicState {level:LevelId;circuit:Circuit;next:number;inputs:Record<string,number>;lastTest:TestResult|null}
export type LogicAction=
 {type:'place';kind:ComponentType;x:number;y:number}|{type:'move';id:string;x:number;y:number}|{type:'remove';id:string}|
 {type:'connect';a:PortRef;b:PortRef}|{type:'disconnect';wire:string}|{type:'set';input:string;value:number}|{type:'test'};

const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
const e=(code:string,m:[string,string],w:[string,string],f:[string,string]):LabError=>({code,message:L(...m),why:L(...w),fix:L(...f)});
export const BOARD={w:760,h:460};
const NAMES:Record<ComponentType,[string,string]>={switch:['switch','开关'],led:['LED','LED'],clock:['clock','时钟'],not:['NOT','非门'],and:['AND','与门'],or:['OR','或门'],nand:['NAND','与非门'],nor:['NOR','或非门'],xor:['XOR','异或门'],dff:['D flip-flop','D 触发器'],'half-adder':['half adder','半加器'],'full-adder':['full adder','全加器'],'bus-in':['4-bit input','4 位输入'],'bus-out':['4-bit display','4 位显示']};
export const kindName=(k:ComponentType,lang:'en'|'zh-CN')=>NAMES[k][lang==='zh-CN'?1:0];
const WIRE:Record<WireError,LabError>={
 output_to_output:e('output_to_output',['Two outputs cannot be joined.','两个输出不能直接相连。'],['Both would drive the same wire; if one says 1 and the other 0 that is a short circuit.','两个输出同时驱动一根线，一个为 1 一个为 0 时就会短路。'],['Connect an output to an input.','请把输出接到输入上。']),
 input_to_input:e('input_to_input',['Two inputs cannot be joined.','两个输入不能直接相连。'],['Neither one produces a value, so the wire would float.','两者都不产生电平，这根线就会悬空。'],['Start the wire at an output (right side of a part).','连线请从输出端（元件右侧）开始。']),
 already_driven:e('already_driven',['That input already has a wire.','这个输入已经接了线。'],['An input reads exactly one signal.','一个输入只能读取一个信号。'],['Remove the old wire first, or use another input.','先删掉原来的线，或换一个输入。']),
 unknown_port:e('unknown_port',['There is no such pin.','没有这个引脚。'],['Wires connect pins on parts on the board.','连线只能连接板上元件的引脚。'],['Click a pin dot.','请点击引脚圆点。']),
 self_loop:e('self_loop',['A part cannot feed itself directly.','元件不能直接接回自己。'],['Its output would race its own input with no delay to settle it.','输出会和自己的输入互相竞争，无法稳定。'],['Route the signal through another part.','让信号经过另一个元件。']),
 duplicate:e('duplicate',['That wire already exists.','这根线已经存在。'],['Each pair of pins needs only one wire.','同一对引脚只需要一根线。'],['Nothing to do.','无需操作。']),
};
export const wireError=(c:WireError)=>WIRE[c];

/** Steady-state readings for the current input settings. */
export function readout(s:LogicState){
 const lvl=levelById(s.level)!,initial=new Map<string,Bit>();
 for(const i of lvl.inputs){const v=s.inputs[i.id]??0;if(i.bits===1)initial.set(`${i.id}.y`,(v&1) as Bit);else for(let b=0;b<4;b++)initial.set(`${i.id}.b${b}`,((v>>b)&1) as Bit);}
 const r=simulate(s.circuit,[],lvl.id==='counter-2bit'?5:10000,{initial});
 const outputs:Record<string,number|null>={};for(const o of lvl.outputs){if(o.bits===1){const v=r.read(o.id,'a');outputs[o.id]=v==='x'?null:v;}else outputs[o.id]=busValue(r,o.id);}
 return {outputs,settle:r.lastChange,oscillating:r.oscillating,values:r.values};
}

const changed=(s:LogicState,circuit:Circuit,next=s.next):LogicState=>({...s,circuit,next,lastTest:null});
export const logic:ExperimentDefinition<LogicState,LogicAction>={
 id:'digital-logic-adder',domain:'engineering',stage:'self',title:L('Digital logic: from NAND to a counter','数字逻辑：从与非门到计数器'),
 objectives:LEVELS.map(l=>l.goal),safetyRules:[],
 apparatus:Object.keys(KINDS).map(k=>({id:k,name:L(...NAMES[k as ComponentType])})),
 instruments:[{id:'analyzer',name:L('Logic analyzer','逻辑分析仪'),observable:'settle',unit:'gate delays',digits:0}],
 init(_seed,raw){const id=(raw as {level?:string}|undefined)?.level??'nand-universal',lvl=levelById(id);if(!lvl)throw Error('level');
  return {level:lvl.id,circuit:{components:lvl.io.map(c=>({...c})),wires:[]},next:1,inputs:{},lastTest:null};},
 step:s=>s,
 apply(s,a){
  const lvl=levelById(s.level)!,find=(id:string)=>s.circuit.components.find(c=>c.id===id);
  const inBoard=(x:number,y:number)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=BOARD.w-80&&y<=BOARD.h-40;
  switch(a.type){
   case 'place':{
    if(!lvl.palette.includes(a.kind))return err(e('not_in_palette',[`${NAMES[a.kind][0]} is not available in this level.`,`本关不能使用${NAMES[a.kind][1]}。`],[a.kind==='and'||a.kind==='or'||a.kind==='not'?'This level is about building it yourself from NAND gates.':'Each level limits the parts to what it is teaching.',a.kind==='and'||a.kind==='or'||a.kind==='not'?'本关的目的就是用与非门自己搭出它。':'每一关只提供与学习目标相关的元件。'],['Use the parts in the palette.','请使用元件栏里的元件。']));
    if(s.circuit.components.length>=60)return err(e('board_full',['The board is full (60 parts).','板上已满（60 个元件）。'],['Every level can be solved with far fewer parts.','每一关都可以用少得多的元件完成。'],['Remove parts you do not need.','删掉不需要的元件。']));
    if(!inBoard(a.x,a.y))return err(e('off_board',['That spot is off the board.','这个位置超出了电路板。'],['Parts must sit on the board to be wired.','元件必须在板上才能连线。'],['Drop it inside the board.','请放在板内。']));
    const id=`${a.kind}-${s.next}`;return ok(changed(s,{...s.circuit,components:[...s.circuit.components,{id,type:a.kind,x:Math.round(a.x),y:Math.round(a.y)}]},s.next+1));
   }
   case 'move':{const c=find(a.id);if(!c)return err(WIRE.unknown_port);if(!inBoard(a.x,a.y))return err(e('off_board',['That spot is off the board.','这个位置超出了电路板。'],['Parts must sit on the board to be wired.','元件必须在板上才能连线。'],['Drop it inside the board.','请放在板内。']));
    return ok({...s,circuit:{...s.circuit,components:s.circuit.components.map(x=>x.id===a.id?{...x,x:Math.round(a.x),y:Math.round(a.y)}:x)}});}
   case 'remove':{const c=find(a.id);if(!c)return err(WIRE.unknown_port);
    if(c.fixed)return err(e('fixed_part',['Level inputs and outputs cannot be removed.','关卡的输入和输出不能删除。'],['The tests drive these inputs and read these outputs.','测试会驱动这些输入并读取这些输出。'],['Remove the parts you added instead.','请删除你自己添加的元件。']));
    return ok(changed(s,{components:s.circuit.components.filter(x=>x.id!==a.id),wires:s.circuit.wires.filter(w=>w.from.c!==a.id&&w.to.c!==a.id)}));}
   case 'connect':{const r=checkWire(s.circuit,a.a,a.b);if('error' in r)return err(WIRE[r.error]);
    return ok(changed(s,{...s.circuit,wires:[...s.circuit.wires,{id:`w-${s.next}`,...r.wire}]},s.next+1));}
   case 'disconnect':if(!s.circuit.wires.some(w=>w.id===a.wire))return err(WIRE.unknown_port);return ok(changed(s,{...s.circuit,wires:s.circuit.wires.filter(w=>w.id!==a.wire)}));
   case 'set':{const i=lvl.inputs.find(x=>x.id===a.input);if(!i||!Number.isInteger(a.value)||a.value<0||a.value>=2**i.bits)return err(WIRE.unknown_port);return ok({...s,inputs:{...s.inputs,[a.input]:a.value}});}
   case 'test':return ok({...s,lastTest:lvl.test(s.circuit)});
  }
 },
 observe(s){const r=readout(s),o:Record<string,number|string|boolean|null>={settle:r.settle,oscillating:r.oscillating};for(const [k,v] of Object.entries(r.outputs))o[k]=v;return o;},
 checks:[{id:'tests',label:L('All test vectors pass','全部测试向量通过'),check:s=>!s.lastTest?{passed:false,detail:L('Run the tests.','请运行测试。')}
  :s.lastTest.passed?{passed:true,detail:L(`${s.lastTest.total} of ${s.lastTest.total} vectors pass.`,`${s.lastTest.total} 个向量全部通过。`)}
  :s.lastTest.problem==='missing_outputs'?{passed:false,detail:L('Some outputs are not connected yet.','还有输出没有接线。')}
  :s.lastTest.problem==='oscillation'?{passed:false,detail:L('The circuit never settles: a loop without a flip-flop keeps toggling.','电路无法稳定：一个不经过触发器的环路在不停翻转。')}
  :{passed:false,detail:L(`${s.lastTest.failed} of ${s.lastTest.total} vectors fail.`,`${s.lastTest.total} 个向量中有 ${s.lastTest.failed} 个失败。`)}}],
 describe(a){
  switch(a.type){
   case 'place':return L(`Placed ${NAMES[a.kind][0]}`,`放置${NAMES[a.kind][1]}`);
   case 'move':return L(`Moved ${a.id}`,`移动 ${a.id}`);
   case 'remove':return L(`Removed ${a.id}`,`删除 ${a.id}`);
   case 'connect':return L(`Wired ${a.a.c}.${a.a.port} – ${a.b.c}.${a.b.port}`,`连线 ${a.a.c}.${a.a.port} – ${a.b.c}.${a.b.port}`);
   case 'disconnect':return L(`Removed wire ${a.wire}`,`删除连线 ${a.wire}`);
   case 'set':return L(`Set ${a.input} = ${a.value}`,`设置 ${a.input} = ${a.value}`);
   case 'test':return L('Ran the test vectors','运行测试向量');
  }
 },
};
