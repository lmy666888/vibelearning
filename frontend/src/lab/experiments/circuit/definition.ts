import {err,ok,type ExperimentDefinition,type LabError} from '../../engine/types';
import type {Localized} from '../../../platform/domain/contracts';
import {solveNow,transient,type Element,type Netlist,type Solution} from './mna';

const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
const labErr=(code:string,m:[string,string],w:[string,string],f:[string,string]):LabError=>({code,message:L(...m),why:L(...w),fix:L(...f)});

/** Board: parts sit on the unit edges between neighbouring grid dots, so what is joined is always visible. */
export const COLS=6,ROWS=4;
export const NODES=COLS*ROWS;
export const nodeAt=(x:number,y:number)=>y*COLS+x;
export const nodeXY=(n:number)=>({x:n%COLS,y:Math.floor(n/COLS)});
export type EdgeId=`${number}-${number}`;
/** All edges as "low-high" node pairs: horizontal then vertical in reading order. */
export const EDGES:readonly EdgeId[]=Array.from({length:NODES},(_,n)=>{const {x,y}=nodeXY(n);return [...(x<COLS-1?[`${n}-${n+1}` as EdgeId]:[]),...(y<ROWS-1?[`${n}-${n+COLS}` as EdgeId]:[])];}).flat();
const EDGE_SET=new Set<string>(EDGES);
export const ends=(e:EdgeId)=>e.split('-').map(Number) as [number,number];

export type PartType='battery'|'resistor'|'capacitor'|'switch'|'wire';
/** `flip`: the battery's plus terminal is on the higher-numbered end. */
export interface Part {id:string;type:PartType;edge:EdgeId;value:number;flip?:boolean;closed?:boolean}
export const VALUES:Record<'battery'|'resistor'|'capacitor',readonly number[]>={battery:[1.5,3,5,6,9,12],resistor:[100,220,330,470,1000,2000,2200,3000,4700,10_000,22_000,47_000,100_000],capacitor:[10e-6,22e-6,47e-6,100e-6,220e-6,470e-6,1000e-6]};
export const DEFAULT_VALUE:Record<PartType,number>={battery:9,resistor:1000,capacitor:100e-6,switch:0,wire:0};
export const RUNS=[0.5,1,2,5] as const;
const WIRE_OHM=1e-5,SHORT_AMP=5,MAX_LOG=1200;
export type TaskId='ohm'|'divider'|'rc';
export const TASKS:{id:TaskId;name:Localized;goal:Localized;prompt:Localized;unit:string;max:number}[]=[
 {id:'ohm',name:L('Ohm’s law','欧姆定律'),goal:L('Build a closed loop: 9 V battery and a 1 kΩ resistor. Measure the voltage across the resistor.','搭一个闭合回路：9 V 电池和 1 kΩ 电阻，再测量电阻两端的电压。'),prompt:L('Before closing the loop: what current will flow, in mA?','闭合回路之前：预计电流是多少 mA？'),unit:'mA',max:1000},
 {id:'divider',name:L('Voltage divider','分压电路'),goal:L('Using only resistors, get 6 V out of a 9 V battery and prove it with the voltmeter.','只用电阻，从 9 V 电池得到 6 V，并用电压表证明。'),prompt:L('Two resistors in series share 9 V. If R1 = 1 kΩ (next to +) and R2 = 2 kΩ, what is the voltage across R2, in V?','两个电阻串联分 9 V。若 R1 = 1 kΩ（靠近正极）、R2 = 2 kΩ，R2 两端电压是多少 V？'),unit:'V',max:12},
 {id:'rc',name:L('RC charging','RC 充电'),goal:L('Close the switch, run time, and read the time constant off the oscilloscope.','闭合开关，让时间前进，从示波器上读出时间常数。'),prompt:L('R = 10 kΩ, C = 100 µF. After how many seconds does the capacitor reach 63 % of 9 V?','R = 10 kΩ，C = 100 µF。电容电压经过多少秒达到 9 V 的 63 %？'),unit:'s',max:1000},
];
export const taskById=(id:unknown)=>TASKS.find(t=>t.id===id);

export interface LogPoint {t:number;v:number[];i:Record<string,number>}
export interface CircuitState {
 task:TaskId;parts:Part[];red:number|null;black:number|null;
 t:number;vc:Record<string,number>;log:LogPoint[];closedAt:number|null;
 prediction:number|null;predictedFirst:boolean;tau:number|null;
}
export type CircuitAction=
 {type:'place';part:PartType;edge:EdgeId}|{type:'remove';edge:EdgeId}|{type:'value';edge:EdgeId;value:number}|{type:'flip';edge:EdgeId}|
 {type:'toggle';edge:EdgeId}|{type:'probe';lead:'red'|'black';node:number}|{type:'run';seconds:number}|{type:'discharge'}|{type:'predict';value:number}|{type:'tau';value:number};

export function netlist(parts:readonly Part[]):Netlist{
 const elements:Element[]=[];
 for(const p of parts){let [a,b]=ends(p.edge);
  if(p.type==='battery'){if(p.flip)[a,b]=[b,a];elements.push({id:p.id,type:'source',a,b,v:p.value});}
  else if(p.type==='capacitor')elements.push({id:p.id,type:'capacitor',a,b,c:p.value});
  else if(p.type==='resistor')elements.push({id:p.id,type:'resistor',a,b,r:p.value});
  else if(p.type==='wire'||p.closed)elements.push({id:p.id,type:'resistor',a,b,r:WIRE_OHM});
 }
 const battery=elements.find(e=>e.type==='source');
 return {nodes:NODES,ground:battery?.b??0,elements};
}
/** Dots joined by any conducting part (capacitors included: they still fix a voltage difference). */
export function connected(parts:readonly Part[],a:number,b:number){
 const seen=new Set([a]),queue=[a];
 while(queue.length){const n=queue.pop()!;if(n===b)return true;for(const p of parts){if(p.type==='switch'&&!p.closed)continue;const [x,y]=ends(p.edge),m=x===n?y:y===n?x:null;if(m!==null&&!seen.has(m)){seen.add(m);queue.push(m);}}}
 return false;
}
export const now=(s:Pick<CircuitState,'parts'|'vc'>):Solution|null=>solveNow(netlist(s.parts),s.vc);
const maxCurrent=(x:Solution)=>Math.max(0,...Object.values(x.i).map(Math.abs));
/** Voltmeter: null unless both leads are placed on dots of the same connected circuit. */
export function voltmeter(s:Pick<CircuitState,'parts'|'red'|'black'>,v:readonly number[]|undefined){
 return s.red===null||s.black===null||!v||!connected(s.parts,s.red,s.black)?null:v[s.red]-v[s.black];
}
const partAt=(s:CircuitState,e:EdgeId)=>s.parts.find(p=>p.edge===e);
const loopResistor=(s:CircuitState,x:Solution|null)=>s.parts.filter(p=>p.type==='resistor'&&x&&Math.abs(x.i[p.id])>1e-6);
/** 63.2 % rise time measured on the simulated trace itself, from the moment the circuit closed. Null until charging has settled. */
export function measuredTau(s:CircuitState):{tau:number;final:number}|null{
 const c=s.parts.find(p=>p.type==='capacitor');if(!c||s.closedAt===null)return null;
 const [a,b]=ends(c.edge),pts=s.log.filter(p=>p.t>=s.closedAt!-1e-9).map(p=>({t:p.t-s.closedAt!,v:Math.abs(p.v[a]-p.v[b])}));
 if(pts.length<3||pts[0].v>0.01*pts.at(-1)!.v)return null;
 const final=pts.at(-1)!.v,i0=Math.abs(s.log.find(p=>p.t>=s.closedAt!-1e-9)?.i[c.id]??0),iN=Math.abs(s.log.at(-1)!.i[c.id]);
 if(final<0.05||iN>0.01*i0)return null;
 const goal=final*(1-1/Math.E),k=pts.findIndex(p=>p.v>=goal);if(k<1)return null;
 return {final,tau:pts[k-1].t+(goal-pts[k-1].v)/(pts[k].v-pts[k-1].v)*(pts[k].t-pts[k-1].t)};
}

/** Any change to the wiring starts the clock again with empty capacitors: old traces would describe another circuit. */
function rewired(s:CircuitState,parts:Part[]):CircuitState{return {...s,parts,t:0,vc:{},log:[],closedAt:null,tau:null};}
/** One point per instant: at a switching moment the state just after switching wins. */
const append=(log:LogPoint[],...pts:LogPoint[])=>[...log.filter(p=>p.t<pts[0].t),...pts].slice(-MAX_LOG);
function safe(s:CircuitState):ReturnType<ExperimentDefinition<CircuitState,CircuitAction>['apply']>{
 const x=now(s);
 if(!x)return err(labErr('source_conflict',['These batteries contradict each other.','这些电池互相矛盾。'],['Two ideal batteries of different voltage are joined directly, so no voltage satisfies both.','两个电压不同的理想电池直接并联，没有任何电压能同时满足两者。'],['Put a resistor between them.','在它们之间加一个电阻。']));
 if(maxCurrent(x)>SHORT_AMP){const cap=s.parts.some(p=>p.type==='capacitor'&&Math.abs(x.i[p.id])>SHORT_AMP);
  return err(cap?labErr('inrush',['That would charge the capacitor with an enormous current.','这样会用极大的电流给电容充电。'],['An empty capacitor behaves like a wire for an instant; with no resistor in the loop, nothing limits the current.','未充电的电容在瞬间相当于导线；回路里没有电阻，电流就不受限制。'],['Put a resistor in series with the capacitor.','给电容串联一个电阻。'])
   :labErr('short_circuit',['Short circuit: that change was not made.','短路：没有执行这个改动。'],[`There would be a path from + to − with almost no resistance (over ${SHORT_AMP} A). A real battery would overheat.`,`正极到负极之间会出现几乎没有电阻的通路（超过 ${SHORT_AMP} A），真实电池会过热。`],['Make sure every path between the terminals goes through a resistor.','确保两极之间的每条通路都经过电阻。']));}
 return ok(s);
}
const noPart=()=>err(labErr('no_part',['There is no such part there.','那里没有对应的元件。'],['This action needs an existing part.','这个操作需要已有的元件。'],['Select a part on the board first.','请先在电路板上选中一个元件。']));

const edge=(x0:number,y0:number,x1:number,y1:number)=>`${nodeAt(x0,y0)}-${nodeAt(x1,y1)}` as EdgeId;
function initialParts(task:TaskId):Part[]{
 const battery:Part={id:'p1',type:'battery',edge:edge(1,1,1,2),value:9};
 if(task!=='rc')return [battery];
 return [battery,{id:'p2',type:'switch',edge:edge(1,1,2,1),value:0,closed:false},{id:'p3',type:'resistor',edge:edge(2,1,3,1),value:10_000},{id:'p4',type:'wire',edge:edge(3,1,4,1),value:0},
  {id:'p5',type:'capacitor',edge:edge(4,1,4,2),value:100e-6},...([[3,4],[2,3],[1,2]] as const).map(([a,b],k):Part=>({id:`p${6+k}`,type:'wire',edge:edge(a,2,b,2),value:0}))];
}
export function formatSI(x:number,unit:string,digits=3):string{
 if(!Number.isFinite(x))return `— ${unit}`;const a=Math.abs(x);if(a<1e-9)return `0 ${unit}`;
 const [f,p]=a>=1e6?[1e6,'M']:a>=1e3?[1e3,'k']:a>=1?[1,'']:a>=1e-3?[1e-3,'m']:a>=1e-6?[1e-6,'µ']:[1e-9,'n'];return `${Number((x/f).toPrecision(digits))} ${p}${unit}`;
}
export const PART_NAMES:Record<PartType,Localized>={battery:L('Battery','电池'),resistor:L('Resistor','电阻'),capacitor:L('Capacitor','电容'),switch:L('Switch','开关'),wire:L('Wire','导线')};
export const partValue=(p:Pick<Part,'type'|'value'>)=>p.type==='battery'?formatSI(p.value,'V'):p.type==='resistor'?formatSI(p.value,'Ω'):p.type==='capacitor'?`${Number((p.value*1e6).toPrecision(4))} µF`:'';
const near=(x:number,y:number,rel:number)=>Math.abs(x-y)<=Math.abs(y)*rel;

export const circuit:ExperimentDefinition<CircuitState,CircuitAction>={
 id:'rc-circuit-basics',domain:'engineering',stage:'high',title:L('DC and RC circuits','直流与 RC 电路'),
 objectives:[L('Predict and measure current with Ohm’s law.','用欧姆定律预测并测量电流。'),L('Design a voltage divider.','设计分压电路。'),L('Measure an RC time constant.','测量 RC 时间常数。')],
 safetyRules:[L('Never join battery terminals directly with a wire.','不要用导线直接连接电池两极。'),L('Check the polarity of electrolytic capacitors before connecting a real one.','接入真实的电解电容前，先确认极性。'),L('Discharge large capacitors through a resistor before touching them.','触碰大电容前，先通过电阻放电。')],
 apparatus:(Object.keys(PART_NAMES) as PartType[]).map(id=>({id,name:PART_NAMES[id]})),
 instruments:[{id:'voltmeter',name:L('Voltmeter','电压表'),observable:'voltage',unit:'V',digits:2},{id:'ammeter',name:L('Battery current','电池电流'),observable:'current',unit:'A',digits:4},{id:'scope',name:L('Oscilloscope','示波器'),observable:'time',unit:'s',digits:2}],
 init(_seed,raw){const task=taskById((raw as {task?:unknown}|undefined)?.task)?.id??'ohm',rc=task==='rc';
  return {task,parts:initialParts(task),red:rc?nodeAt(4,1):null,black:rc?nodeAt(4,2):null,t:0,vc:{},log:[],closedAt:null,prediction:null,predictedFirst:false,tau:null};},
 step:s=>s,
 apply(s,a){
  if('edge' in a&&!EDGE_SET.has(a.edge))return noPart();
  switch(a.type){
   case 'place':{
    if(partAt(s,a.edge))return err(labErr('occupied',['Something is already there.','那里已经有元件了。'],['One gap between two dots holds one part.','两个点之间只能放一个元件。'],['Remove it first, or use another gap to connect in parallel.','先删除它；想并联的话，请放到另一条间隙并用导线连接。']));
    const used=new Set(s.parts.map(p=>p.id));let k=1;while(used.has(`p${k}`))k++;
    return safe(rewired(s,[...s.parts,{id:`p${k}`,type:a.part,edge:a.edge,value:DEFAULT_VALUE[a.part],...(a.part==='switch'?{closed:false}:{})}]));}
   case 'remove':return partAt(s,a.edge)?ok(rewired(s,s.parts.filter(p=>p.edge!==a.edge))):noPart();
   case 'value':{const p=partAt(s,a.edge);if(!p||!(p.type in VALUES)||!VALUES[p.type as keyof typeof VALUES].includes(a.value))return noPart();return safe(rewired(s,s.parts.map(q=>q===p?{...p,value:a.value}:q)));}
   case 'flip':{const p=partAt(s,a.edge);if(p?.type!=='battery')return noPart();return safe(rewired(s,s.parts.map(q=>q===p?{...p,flip:!p.flip}:q)));}
   case 'toggle':{const p=partAt(s,a.edge);if(p?.type!=='switch')return noPart();
    // Switching keeps the capacitor's charge and the clock: that is how charging and discharging are studied.
    const r=safe({...s,parts:s.parts.map(q=>q===p?{...p,closed:!p.closed}:q)});if(!r.ok)return r;
    const x=now(r.value)!,point={t:s.t,v:x.v,i:x.i};
    return ok({...r.value,closedAt:p.closed?null:s.t,tau:null,log:append(s.log,point)});}
   case 'probe':if(!(Number.isInteger(a.node)&&a.node>=0&&a.node<NODES))return noPart();return ok({...s,[a.lead]:a.node});
   case 'run':{
    if(!(RUNS as readonly number[]).includes(a.seconds))return noPart();
    const start=now(s);if(!start)return safe(s);
    const r=transient(netlist(s.parts),s.vc,a.seconds);if(!r)return safe(s);
    const round=(x:number)=>Math.round(x*1e6)/1e6;
    return ok({...s,t:round(s.t+a.seconds),vc:r.vc,closedAt:s.closedAt??(maxCurrent(start)>1e-6?s.t:null),
     log:append(s.log,{t:s.t,v:start.v,i:start.i},...r.samples.map(p=>({t:round(s.t+p.t),v:p.v,i:p.i})))});}
   case 'discharge':return ok({...s,t:0,vc:{},log:[],closedAt:null,tau:null});
   case 'predict':{const t=taskById(s.task)!;
    if(!(Number.isFinite(a.value)&&a.value>=0&&a.value<=t.max))return err(labErr('bad_prediction',[`Enter a number from 0 to ${t.max} ${t.unit}.`,`请输入 0 到 ${t.max} ${t.unit} 之间的数。`],['Anything outside that range is not possible with these parts.','这些元件不可能得到范围外的值。'],['A rough estimate is fine: being wrong is useful too.','粗略估计即可：猜错也有收获。']));
    const x=now(s),live=s.t>0||!!x&&maxCurrent(x)>1e-6;return ok({...s,prediction:a.value,predictedFirst:!live});}
   case 'tau':if(!(Number.isFinite(a.value)&&a.value>0&&a.value<=1000))return err(labErr('bad_tau',['Enter a time in seconds.','请输入以秒为单位的时间。'],['The time constant is a positive time.','时间常数是一个正的时间。'],['Move the scope cursor to 63 % of the final voltage and read the time.','把示波器光标移到最终电压的 63 %，读出时间。']));
    return ok({...s,tau:a.value});
  }
 },
 observe(s){const x=now(s),v=voltmeter(s,x?.v),b=s.parts.find(p=>p.type==='battery');
  return {voltage:v===null?null:Math.round(v*1e4)/1e4,current:x&&b?Math.round(Math.abs(x.i[b.id])*1e7)/1e7:null,time:s.t};},
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>{const u=taskById(s.task)!.unit;
   return s.prediction===null?{passed:false,detail:L('No prediction yet.','还没有预测。')}:!s.predictedFirst?{passed:false,detail:L('The prediction was made after current was already flowing. Undo, predict, then continue.','预测是在电流已经流动之后做的。可以撤销，先预测再继续。')}:{passed:true,detail:L(`Predicted ${s.prediction} ${u}.`,`预测值：${s.prediction} ${u}。`)};}},
  {id:'build',label:L('The circuit does the job','电路达到目标'),check:s=>{
   const x=now(s),rs=loopResistor(s,x),v=voltmeter(s,x?.v);
   if(s.task==='ohm'){const r=rs.find(p=>p.value===1000&&near(Math.abs(x!.i[p.id]),9e-3,.01));
    return r?{passed:true,detail:L(`I = V / R = 9 V / 1 kΩ = ${formatSI(Math.abs(x!.i[r.id]),'A')}.`,`I = V / R = 9 V / 1 kΩ = ${formatSI(Math.abs(x!.i[r.id]),'A')}。`)}
     :{passed:false,detail:rs.length?L(`Current flows (${formatSI(Math.abs(x!.i[rs[0].id]),'A')}), but the goal is 9 V across a single 1 kΩ resistor.`,`有电流（${formatSI(Math.abs(x!.i[rs[0].id]),'A')}），但目标是 9 V 加在单个 1 kΩ 电阻上。`):L('No current yet: there must be an unbroken path from + through the resistor back to −.','还没有电流：从正极经电阻回到负极必须有一条不间断的通路。')};}
   if(s.task==='divider'){const right=v!==null&&near(Math.abs(v),6,.01)&&rs.length>=2&&s.parts.filter(p=>p.type==='battery').every(p=>p.value===9);
    return right?{passed:true,detail:L(`The voltmeter reads ${Math.abs(v).toFixed(2)} V from a 9 V battery: Vout = 9 · R2 / (R1 + R2).`,`电压表读数 ${Math.abs(v).toFixed(2)} V（9 V 电池）：Vout = 9 · R2 / (R1 + R2)。`)}
     :{passed:false,detail:v===null?L('Place both voltmeter leads on the circuit.','请把电压表的两支表笔都放到电路上。'):L(`The voltmeter reads ${Math.abs(v).toFixed(2)} V; the goal is 6 V from a 9 V battery and two or more resistors. The voltage divides in proportion to resistance.`,`电压表读数 ${Math.abs(v).toFixed(2)} V；目标是用 9 V 电池和两个以上电阻得到 6 V。电压按电阻的比例分配。`)};}
   const m=measuredTau(s);return m?{passed:true,detail:L(`The capacitor charged to ${m.final.toFixed(2)} V.`,`电容已充到 ${m.final.toFixed(2)} V。`)}:{passed:false,detail:L('Close the switch and run time until the trace is flat (about 5 time constants).','闭合开关并让时间前进，直到曲线变平（约 5 个时间常数）。')};}},
  {id:'measure',label:L('Measured the result','测量了结果'),check:s=>{
   const x=now(s),v=voltmeter(s,x?.v);
   if(s.task==='rc'){const m=measuredTau(s);if(s.tau===null)return {passed:false,detail:L('Use the scope cursor to find where the voltage reaches 63 %, then record that time after closing.','用示波器光标找到电压达到 63 % 的位置，记录从闭合开始经过的时间。')};
    if(!m)return {passed:false,detail:L('Let the capacitor finish charging first.','先让电容充满。')};
    return near(s.tau,m.tau,.05)?{passed:true,detail:L(`You read ${s.tau} s; the trace crosses 63.2 % at ${m.tau.toFixed(3)} s.`,`你读到 ${s.tau} s；曲线在 ${m.tau.toFixed(3)} s 处达到 63.2 %。`)}
     :{passed:false,detail:L(`${s.tau} s is more than 5 % away. Look for ${(m.final*(1-1/Math.E)).toFixed(2)} V on the trace and read the time since the switch closed.`,`${s.tau} s 的偏差超过 5 %。请在曲线上找到 ${(m.final*(1-1/Math.E)).toFixed(2)} V，读出从开关闭合起经过的时间。`)};}
   const want=s.task==='ohm'?9:6;
   return v!==null&&near(Math.abs(v),want,.01)&&loopResistor(s,x).length>0?{passed:true,detail:L(`The voltmeter reads ${v.toFixed(2)} V${v<0?' (negative: the red lead is on the lower side)':''}.`,`电压表读数 ${v.toFixed(2)} V${v<0?'（负号表示红表笔接在低电位一侧）':''}。`)}
    :{passed:false,detail:L(`Put the red and black leads on either side of the resistor. Expected about ${want} V while current flows.`,`把红、黑表笔分别放在电阻两端。有电流时应约为 ${want} V。`)};}},
 ],
 describe(a){
  switch(a.type){
   case 'place':return L(`Placed a ${PART_NAMES[a.part].en.toLowerCase()}`,`放置${PART_NAMES[a.part]['zh-CN']}`);
   case 'remove':return L('Removed a part','移除元件');
   case 'value':return L('Changed a part’s value','修改元件数值');
   case 'flip':return L('Reversed the battery','反转电池极性');
   case 'toggle':return L('Operated the switch','拨动开关');
   case 'probe':return L(`Moved the ${a.lead} lead`,`移动${a.lead==='red'?'红':'黑'}表笔`);
   case 'run':return L(`Ran ${a.seconds} s`,`运行 ${a.seconds} s`);
   case 'discharge':return L('Emptied the capacitors and reset the clock','电容放电并重置时间');
   case 'predict':return L(`Predicted ${a.value}`,`预测 ${a.value}`);
   case 'tau':return L(`Recorded a time constant of ${a.value} s`,`记录时间常数 ${a.value} s`);
  }
 },
};
