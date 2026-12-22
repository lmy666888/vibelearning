import {ok,type ExperimentDefinition} from '../../engine/types';
import {TC,createIsing,isingEnergy,magnetization,measureIsing,sweepIsing,type Ising} from '../../../engines/statmech';
import {L,predictedCheck,refuse} from '../parts';

export const SIZE=32,AVERAGE=50,GUESSES=[1,2.3,3.5] as const;
export interface MagnetRow {T:number;h:number;m:number;abs:number;e:number}
export interface MagnetState {s:Ising;T:number;h:number;rows:MagnetRow[];prediction:number|null;predictedFirst:boolean;/** Sweeps spent magnetized against the field. */against:number;hysteresis:boolean}
export type MagnetAction={type:'predict';value:number}|{type:'temperature';T:number}|{type:'field';h:number}|{type:'run';sweeps:number}|{type:'record'}|{type:'reset';start:'up'|'random'};
const cold=(s:MagnetState)=>s.rows.some(r=>r.h===0&&r.T<=2&&r.abs>.8),hot=(s:MagnetState)=>s.rows.some(r=>r.h===0&&r.T>=3&&r.abs<.3);
/** Closest pair of field-free records with order at the lower and disorder at the higher temperature. */
export function bracket(rows:readonly MagnetRow[]):[number,number]|null{let best:[number,number]|null=null;for(const a of rows)for(const b of rows)if(a.h===0&&b.h===0&&a.abs>.6&&b.abs<.4&&b.T>a.T&&(!best||b.T-a.T<best[1]-best[0]))best=[a.T,b.T];return best;}
function watch(s:MagnetState,sweeps:number):MagnetState{const m=magnetization(s.s),against=s.h!==0&&s.T<TC&&m*s.h<0&&Math.abs(m)>.5?s.against+sweeps:0;return {...s,against,hysteresis:s.hysteresis||against>=20};}

export const isingMagnet:ExperimentDefinition<MagnetState,MagnetAction>={
 id:'ising-magnet',domain:'science',stage:'advanced',title:L('A magnet near its critical point','临界点附近的磁体'),
 objectives:[L('Bracket the critical temperature from measurements','用测量结果夹出临界温度'),L('Show that a cold magnet keeps its direction against a weak field','说明低温磁体能抵抗弱磁场而保持方向'),L('Tell equilibrium values from states that have not settled','区分平衡值与尚未稳定的状态')],
 safetyRules:[],apparatus:[{id:'lattice',name:L('32 × 32 spins','32 × 32 个自旋'),detail:L('Edges are joined, so there is no border','边缘相连，没有边界')},{id:'heat',name:L('Heat bath and magnetic field','热浴和磁场')}],
 instruments:[{id:'m',name:L('Magnetization','磁化强度'),observable:'magnetization',unit:'',digits:2},{id:'e',name:L('Energy per spin','每个自旋的能量'),observable:'energy',unit:'J',digits:2}],
 init:seed=>({s:createIsing(SIZE,seed),T:3.5,h:0,rows:[],prediction:null,predictedFirst:false,against:0,hysteresis:false}),step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!(GUESSES as readonly number[]).includes(a.value))return refuse('bad_prediction',['Choose one of the offered temperatures.','请从给出的温度中选择。'],['They lie far enough apart to be told apart here.','它们相差足够大，可以在这里分辨。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'temperature':if(!(a.T>=.5&&a.T<=5))return refuse('bad_temperature',['The heat bath works from 0.5 to 5.','热浴的范围是 0.5 到 5。'],['Close to zero the spins practically never flip.','接近零时，自旋几乎不会翻转。'],['Choose a temperature in the range.','请选择范围内的温度。']);return ok({...s,T:a.T});
  case 'field':if(!(Math.abs(a.h)<=1))return refuse('bad_field',['The field goes from −1 to 1.','磁场范围是 −1 到 1。'],['Stronger fields simply align everything.','更强的磁场只会让所有自旋对齐。'],['Choose a field in the range.','请选择范围内的磁场。']);return ok({...s,h:a.h,against:0});
  case 'run':if(!Number.isInteger(a.sweeps)||a.sweeps<1||a.sweeps>200)return refuse('bad_run',['Run 1 to 200 sweeps at a time.','每次运行 1 到 200 轮。'],['Longer runs would freeze the page.','更长的运行会让页面卡住。'],['Press the button several times.','请多按几次按钮。']);return ok(watch({...s,s:sweepIsing(s.s,s.T,s.h,a.sweeps)},a.sweeps));
  case 'record':{if(s.rows.length>=60)return refuse('full',['The table is full.','表格已满。'],['Sixty records are enough.','六十条记录已足够。'],['Undo some of them.','请撤销一些。']);const m=measureIsing(s.s,s.T,AVERAGE,0,s.h),r=(x:number)=>Math.round(x*1000)/1000;return ok(watch({...s,s:m.state,rows:[...s.rows,{T:s.T,h:s.h,m:r(m.m),abs:r(m.abs),e:r(m.e)}]},AVERAGE));}
  case 'reset':return ok({...s,s:createIsing(SIZE,s.s.sweeps+s.rows.length+1,a.start),against:0});
 }},
 observe:s=>({magnetization:magnetization(s.s),energy:isingEnergy(s.s,s.h),temperature:s.T,field:s.h}),
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>predictedCheck(s.predictedFirst,L(`You predicted about ${s.prediction}. Bracket it with your records.`,`你预测约为 ${s.prediction}，用你的记录把它夹出来。`))},
  {id:'phases',label:L('Recorded both phases without a field','在无磁场时记录到两种相'),check:s=>({passed:cold(s)&&hot(s),detail:!hot(s)?L('Record at T = 3 or above without a field, after some sweeps.','在 T ≥ 3、无磁场时，先运行几轮再记录。'):!cold(s)?L('Cool to T = 2 or below and run until one direction has won. A weak field helps; switch it off before you record.','降到 T ≤ 2，运行到某个方向占优。加弱磁场会有帮助，记录前请关掉。'):L('Ordered when cold, disordered when hot.','低温有序，高温无序。')})},
  {id:'critical',label:L('Bracketed the critical temperature within 0.4','把临界温度夹在 0.4 以内'),check:s=>{const b=bracket(s.rows);return b&&b[1]-b[0]<=.4001?{passed:true,detail:L(`Between ${b[0]} and ${b[1]}. For an unlimited lattice the exact value is ${TC.toFixed(3)}.`,`在 ${b[0]} 与 ${b[1]} 之间。无限大晶格的精确值是 ${TC.toFixed(3)}。`)}:{passed:false,detail:b?L(`So far between ${b[0]} and ${b[1]}. Record closer together, without a field.`,`目前在 ${b[0]} 与 ${b[1]} 之间。请在更接近的温度、无磁场时记录。`):L('You need one record with order (above 0.6) and one at a higher temperature without (below 0.4).','需要一条有序的记录（大于 0.6）和一条更高温度的无序记录（小于 0.4）。')};}},
  {id:'hysteresis',label:L('A cold magnet resisted an opposite field','低温磁体抵抗了反向磁场'),check:s=>({passed:s.hysteresis,detail:s.hysteresis?L('It stayed magnetized against the field for 20 sweeps or more. That is how a magnet stores a bit.','它在反向磁场中保持磁化 20 轮以上。磁体就是这样存储一个比特的。'):L('Magnetize it well below the critical temperature, then apply a weak field in the opposite direction and run 20 sweeps.','在远低于临界温度时使它磁化，再施加较弱的反向磁场并运行 20 轮。')})},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted a critical temperature of ${a.value}`,`预测临界温度为 ${a.value}`);case 'temperature':return L(`Set the temperature to ${a.T}`,`把温度设为 ${a.T}`);case 'field':return L(`Set the field to ${a.h}`,`把磁场设为 ${a.h}`);case 'run':return L(`Ran ${a.sweeps} sweeps`,`运行 ${a.sweeps} 轮`);case 'record':return L(`Recorded an average over ${AVERAGE} sweeps`,`记录 ${AVERAGE} 轮的平均值`);case 'reset':return a.start==='up'?L('Restarted with all spins up','重新开始：全部向上'):L('Restarted with random spins','重新开始：随机自旋');}},
};
