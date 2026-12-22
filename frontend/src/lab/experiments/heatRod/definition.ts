import {ok,type ExperimentDefinition} from '../../engine/types';
import {coolingRod,rms,stepHeat,type HeatScheme} from '../../../engines/pde';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Rod of 0.5 m, 100 °C at the start, both ends in ice water. Diffusivity in mm²/s. */
export const LENGTH=.5,TIMES=[60,200,500] as const,SENSORS=9,NOISE=.3,CELLS=[10,20,40] as const,STEPS=[.5,1,2,5,10,20] as const,CHOICES=['better','little','explode'] as const;
const NAMES={explicit:['explicit','显式'],implicit:['implicit','隐式'],'crank-nicolson':['Crank–Nicolson','Crank–Nicolson']} as const;
export interface HeatRun {alpha:number;cells:number;dt:number;scheme:HeatScheme;/** Calculated sensor temperatures, time by time; null if the run exploded. */values:number[]|null;/** Root mean square distance from the measurement. */off:number|null}
export interface HeatState {hidden:number;data:number[];alpha:number;cells:number;dt:number;scheme:HeatScheme;runs:HeatRun[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type HeatAction={type:'predict';value:typeof CHOICES[number]}|{type:'setup';alpha:number;cells:number;dt:number;scheme:HeatScheme}|{type:'run'}|{type:'claim';alpha:number};
export const ratio=(s:Pick<HeatRun,'alpha'|'cells'|'dt'>)=>s.alpha*1e-6*s.dt/(LENGTH/s.cells)**2;
export const exact=(alpha:number)=>TIMES.flatMap(t=>Array.from({length:SENSORS},(_,i)=>coolingRod((i+1)*LENGTH/10,t,LENGTH,alpha*1e-6,100)));
export function solve(alpha:number,cells:number,dt:number,scheme:HeatScheme):number[]|null{
 let u:number[]=Array.from({length:cells+1},(_,i)=>i===0||i===cells?0:100),now=0;const out:number[]=[],r=ratio({alpha,cells,dt});
 for(const t of TIMES){u=stepHeat(u,r,scheme,Math.round((t-now)/dt));now=t;if(u.some(v=>!Number.isFinite(v)||v<-20||v>120))return null;for(let i=1;i<=SENSORS;i++)out.push(u[i*cells/10]);}return out;
}
/** Two usable runs with the same diffusivity but at least twice as many cells: largest change of any temperature. */
export function gridChange(runs:readonly HeatRun[]){let best:{a:HeatRun;b:HeatRun;change:number}|null=null;for(const a of runs)for(const b of runs)if(a.values&&b.values&&a.alpha===b.alpha&&b.cells>=2*a.cells&&b.dt<=a.dt){const change=Math.max(...a.values.map((v,i)=>Math.abs(v-b.values![i])));if(!best||change<best.change)best={a,b,change};}return best;}

export const heatRodFit:ExperimentDefinition<HeatState,HeatAction>={
 id:'heat-rod-fit',domain:'science',stage:'advanced',title:L('Fit a simulation to a real rod','让模拟吻合真实的金属棒'),
 objectives:[L('Choose grid and time step so that the result can be trusted','选择网格和时间步，使结果可信'),L('Determine a material constant by comparing simulation and data','通过比较模拟与数据求出材料常数'),L('Know when the remaining difference is only noise','判断剩余差异是否只是噪声')],
 safetyRules:[L('A metal rod at 100 °C burns the skin: use gloves.','100 °C 的金属棒会烫伤皮肤，请戴手套。')],
 apparatus:[{id:'rod',name:L('Metal rod with nine sensors','装有九个传感器的金属棒'),detail:L('0.5 m long, 100 °C at the start, both ends in ice water; readings after 60, 200 and 500 s','长 0.5 m，起始 100 °C，两端浸在冰水中；在 60、200、500 秒时读数')},{id:'code',name:L('Heat simulation','热传导模拟')}],
 instruments:[{id:'d',name:L('Mean distance from the data','与数据的平均偏差'),observable:'off',unit:'°C',digits:2},{id:'r',name:L('r = α Δt / Δx²','r = α Δt / Δx²'),observable:'ratio',unit:'',digits:2}],
 init(seed){const g=createRng(seed),hidden=Math.round((60+60*uniform(g))*10)/10,data=exact(hidden).map(v=>{let z=-6;for(let i=0;i<12;i++)z+=uniform(g);return Math.round((v+NOISE*z)*10)/10;});return {hidden,data,alpha:50,cells:10,dt:5,scheme:'explicit',runs:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your runs.','记录本会把它与你的运行结果比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.runs.length===0});
  case 'setup':if(!(a.alpha>=20&&a.alpha<=200)||!(CELLS as readonly number[]).includes(a.cells)||!(STEPS as readonly number[]).includes(a.dt)||!['explicit','implicit','crank-nicolson'].includes(a.scheme))return refuse('bad_setup',['That setting is not available.','没有这个设置。'],['The diffusivity goes from 20 to 200 mm²/s, with fixed choices of grid and step.','热扩散率范围是 20 到 200 mm²/s，网格和步长有固定选项。'],['Choose values in the range.','请选择范围内的值。']);return ok({...s,alpha:a.alpha,cells:a.cells,dt:a.dt,scheme:a.scheme});
  case 'run':{if(s.runs.length>=80)return refuse('full',['The table is full.','表格已满。'],['Eighty runs are more than enough here.','这里八十次运行绰绰有余。'],['Undo some of them.','请撤销一些。']);const values=solve(s.alpha,s.cells,s.dt,s.scheme);return ok({...s,runs:[...s.runs,{alpha:s.alpha,cells:s.cells,dt:s.dt,scheme:s.scheme,values,off:values&&rms(values,s.data)}]});}
  case 'claim':if(s.runs.filter(r=>r.values).length<3)return refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['A best fit needs at least three usable runs to compare.','要找最佳拟合，至少需要三次可用的运行作比较。'],['Try values on both sides of the best one.','请在最佳值两侧各试一些值。']);
   if(!(a.alpha>=20&&a.alpha<=200))return refuse('bad_claim',['Give a value between 20 and 200 mm²/s.','请给出 20 到 200 mm²/s 之间的值。'],['Metals lie in this range.','金属都在这个范围附近。'],['Use the value with the smallest distance.','请使用偏差最小时的值。']);return ok({...s,claim:a.alpha});
 }},
 observe:s=>({off:s.runs.at(-1)?.off??0,ratio:ratio(s)}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first run','首次运行前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with an explicit run on the fine grid.','与细网格上的显式运行比较。'))},
  {id:'explode',label:L('Saw a run explode and knew why','见到一次运行爆炸并知道原因'),check:s=>{const r=s.runs.find(x=>!x.values);return r?{passed:true,detail:L(`r = ${ratio(r).toFixed(2)} was above ½, the limit of the explicit scheme.`,`r = ${ratio(r).toFixed(2)}，超过了显式格式的界限 ½。`)}:{passed:false,detail:L('Run the explicit scheme with r clearly above ½.','用显式格式、r 明显大于 ½ 运行一次。')};}},
  {id:'grid',label:L('Checked that the grid does not matter','确认结果与网格无关'),check:s=>{const g=gridChange(s.runs);return g&&g.change<=1?{passed:true,detail:L(`From ${g.a.cells} to ${g.b.cells} cells no temperature changed by more than ${g.change.toFixed(2)} °C.`,`从 ${g.a.cells} 格到 ${g.b.cells} 格，温度变化都不超过 ${g.change.toFixed(2)} °C。`)}:{passed:false,detail:g?L(`The temperatures still change by up to ${g.change.toFixed(1)} °C. Use finer steps.`,`温度仍会变化多达 ${g.change.toFixed(1)} °C，请用更细的步长。`):L('Repeat a run with the same diffusivity, twice as many cells and no larger time step.','用相同的热扩散率、两倍的格数和不更大的时间步，重复一次运行。')};}},
  {id:'fit',label:L('Diffusivity within 3 %, difference down to noise','热扩散率误差在 3% 以内，差异只剩噪声'),check:s=>{const best=Math.min(...s.runs.map(r=>r.off??Infinity));if(s.claim===null)return {passed:false,detail:L('Vary the diffusivity until the distance is smallest, then record it.','改变热扩散率直到偏差最小，然后记录。')};if(best>1.6*NOISE)return {passed:false,detail:L(`Your best run is still ${best.toFixed(2)} °C off; the sensors are good to about ${NOISE} °C.`,`最好的一次仍相差 ${best.toFixed(2)} °C，而传感器精度约为 ${NOISE} °C。`)};return Math.abs(s.claim/s.hidden-1)<=.03?{passed:true,detail:L(`Your value ${s.claim} mm²/s; the rod has ${s.hidden}. The remaining ${best.toFixed(2)} °C is sensor noise.`,`你的结果是 ${s.claim} mm²/s；金属棒的值是 ${s.hidden}。剩余的 ${best.toFixed(2)} °C 是传感器噪声。`)}:{passed:false,detail:L('Your value does not match the rod. Look for the lowest point of the distance.','你的结果与金属棒不符，请找偏差的最低点。')};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='better'?L('Predicted: better','预测：更好'):a.value==='little'?L('Predicted: hardly any change','预测：几乎不变'):L('Predicted: useless','预测：没用');case 'setup':return L(`α = ${a.alpha} mm²/s, ${a.cells} cells, ${a.dt} s, ${NAMES[a.scheme][0]}`,`α = ${a.alpha} mm²/s，${a.cells} 格，${a.dt} 秒，${NAMES[a.scheme][1]}`);case 'run':return L('Ran the simulation','运行模拟');case 'claim':return L(`Claimed α = ${a.alpha} mm²/s`,`提交 α = ${a.alpha} mm²/s`);}},
};
