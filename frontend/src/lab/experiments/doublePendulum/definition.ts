import {ok,type ExperimentDefinition} from '../../engine/types';
import {G,doubleEnergy,runDouble,type Double,type Integrator} from '../../../engines/mechanics';
import {L,predictedCheck,refuse} from '../parts';

/** A negative exponent, written small: 4 becomes ⁻⁴. */
export const power=(k:number)=>'⁻'+[...String(k)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
export const STEP=.005,LIMIT=60,FAR=1,GUESSES=['same','double','little'] as const;
export interface Attempt {angle:number;k:number;method:Integrator;t:number;/** Seconds until the two differ by 1 rad. */far:number|null;max:number;/** Largest energy error, as a share of the energy above the lowest position. */drift:number}
export interface PendulumState {angle:number;k:number;method:Integrator;t:number;a:number[];b:number[];sep:[number,number][];path:[number,number][];far:number|null;max:number;drift:number;past:Attempt[];prediction:typeof GUESSES[number]|null;predictedFirst:boolean}
export type PendulumAction={type:'predict';value:typeof GUESSES[number]}|{type:'setup';angle:number;k:number;method:Integrator}|{type:'advance';seconds:number};
const D=Math.PI/180,NAMES={rk4:['Runge–Kutta 4','四阶龙格–库塔'],midpoint:['implicit midpoint','隐式中点'],euler:['Euler','欧拉']} as const,METHODS=['rk4','midpoint','euler'] as const;
const tip=(y:readonly number[]):[number,number]=>[Math.sin(y[0])+Math.sin(y[1]),-Math.cos(y[0])-Math.cos(y[1])];
const fresh=(angle:number,k:number,method:Integrator)=>{const a:Double=[angle*D,angle*D,0,0];return {angle,k,method,t:0,a:[...a],b:[a[0]+10**-k,a[1],0,0],sep:[[0,10**-k]] as [number,number][],path:[tip(a)],far:null,max:10**-k,drift:0};};
export const current=(s:PendulumState):Attempt=>({angle:s.angle,k:s.k,method:s.method,t:s.t,far:s.far,max:s.max,drift:s.drift});
const all=(s:PendulumState)=>[...s.past,current(s)];
/** Two runs from the same large angle whose starting differences are at least a thousandfold apart; both separated. */
export function horizon(xs:readonly Attempt[]):[Attempt,Attempt]|null{for(const a of xs)for(const b of xs)if(a.far!==null&&b.far!==null&&a.angle===b.angle&&a.method===b.method&&a.method!=='euler'&&b.k-a.k>=3)return [a,b];return null;}

export const doublePendulum:ExperimentDefinition<PendulumState,PendulumAction>={
 id:'double-pendulum-chaos',domain:'science',stage:'advanced',title:L('Two nearly equal double pendulums','两个几乎相同的双摆'),
 objectives:[L('Tell regular from chaotic motion by the growth of a tiny difference','通过微小差异的增长区分规则运动与混沌运动'),L('Explain why better starting data extends a forecast only a little','解释为什么更准的初始数据只能稍微延长预测时间'),L('Use the energy to judge the integration method','用能量判断数值方法是否可信')],
 safetyRules:[],apparatus:[{id:'pair',name:L('Two double pendulums','两个双摆'),detail:L('Rigid light rods of 1 m, equal masses, no friction','1 m 长的轻质刚性杆，质量相等，无摩擦')},{id:'solver',name:L('Integrator with 5 ms steps','步长 5 ms 的积分器')}],
 instruments:[{id:'t',name:L('Time','时间'),observable:'time',unit:'s',digits:1},{id:'d',name:L('Difference','差异'),observable:'difference',unit:'rad',digits:6},{id:'e',name:L('Energy error','能量误差'),observable:'drift',unit:'%',digits:3}],
 init:()=>({...fresh(10,4,'rk4'),past:[],prediction:null,predictedFirst:false}),step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!GUESSES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your runs.','记录本会把它与你的运行结果比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.t===0&&!s.past.length});
  case 'setup':if(!(a.angle>=5&&a.angle<=170)||!Number.isInteger(a.k)||a.k<1||a.k>10||!METHODS.includes(a.method as 'rk4'))return refuse('bad_setup',['That start is not possible.','无法这样开始。'],['Angles go from 5° to 170°, the difference from 10⁻¹ to 10⁻¹⁰ rad.','角度范围是 5° 到 170°，差异范围是 10⁻¹ 到 10⁻¹⁰ rad。'],['Choose values in the range.','请选择范围内的值。']);
   return ok({...s,...fresh(a.angle,a.k,a.method),past:s.t>0?[...s.past,current(s)].slice(-20):s.past});
  case 'advance':{if(!Number.isInteger(a.seconds)||a.seconds<1||a.seconds>10||s.t+a.seconds>LIMIT)return refuse('bad_time',[`One run lasts at most ${LIMIT} s.`,`每次运行最多 ${LIMIT} 秒。`],['After that the difference tells nothing new.','再往后，差异不会带来新信息。'],['Set up a new start.','请重新设置起点。']);
   const n=a.seconds/STEP,x=runDouble(s.method,s.a as unknown as Double,STEP,n,10),y=runDouble(s.method,s.b as unknown as Double,STEP,n,10),E0=doubleEnergy([s.angle*D,s.angle*D,0,0]),scale=E0+3*G;
   if(x.length<=n/10||y.length<=n/10)return refuse('blew_up',['The calculation has blown up.','计算已经发散。'],['This method keeps adding energy.','这种方法不断增加能量。'],['Set up a new start with another method.','请换一种方法重新开始。']);
   let {far,max,drift}=s;const sep=[...s.sep],path=[...s.path];for(let i=1;i<x.length;i++){const d=Math.max(Math.abs(x[i].y[0]-y[i].y[0]),Math.abs(x[i].y[1]-y[i].y[1])),t=Math.round((s.t+x[i].t)*1000)/1000;max=Math.max(max,d);if(far===null&&d>=FAR)far=t;drift=Math.max(drift,Math.abs(doubleEnergy(x[i].y)-E0)/scale);if(i%2===0)sep.push([t,Math.max(d,1e-12)]);path.push(tip(x[i].y));}
   return ok({...s,t:s.t+a.seconds,a:x.at(-1)!.y,b:y.at(-1)!.y,sep,path,far,max,drift});}
 }},
 observe:s=>({time:s.t,difference:s.sep.at(-1)![1],drift:100*s.drift}),
 checks:[
  {id:'hypothesis',label:L('Predicted before starting','开始前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with your runs.','与你的运行结果比较。'))},
  {id:'regular',label:L('Small swings: the difference stays small','小幅摆动：差异保持很小'),check:s=>{const r=all(s).find(x=>x.angle<=20&&x.t>=20&&x.method!=='euler'&&x.max<50*10**-x.k);return {passed:!!r,detail:r?L(`From ${r.angle}° the difference grew at most ${Math.round(r.max*10**r.k)}-fold in ${r.t} s.`,`从 ${r.angle}° 出发，${r.t} 秒内差异最多增大到 ${Math.round(r.max*10**r.k)} 倍。`):L('Start from 20° or less and run for 20 s.','从不超过 20° 的角度开始，运行 20 秒。')};}},
  {id:'chaos',label:L('Large swings: a tiny difference takes over','大幅摆动：微小差异占据主导'),check:s=>{const r=all(s).find(x=>x.far!==null&&x.angle>=90&&x.k>=4&&x.method!=='euler');return {passed:!!r,detail:r?L(`From ${r.angle}° a difference of 10${power(r.k)} rad reached 1 rad after ${r.far!.toFixed(1)} s.`,`从 ${r.angle}° 出发，10${power(r.k)} rad 的差异在 ${r.far!.toFixed(1)} 秒后达到 1 rad。`):L('Start from 90° or more with a difference of 10⁻⁴ or less and run until the two part.','从不小于 90° 的角度、不大于 10⁻⁴ 的差异开始，运行到两者分开。')};}},
  {id:'horizon',label:L('A thousand times better start, compared','比较了精确一千倍的起点'),check:s=>{const h=horizon(all(s));return {passed:!!h,detail:h?L(`10${power(h[0].k)}: ${h[0].far!.toFixed(1)} s. 10${power(h[1].k)}: ${h[1].far!.toFixed(1)} s. The forecast lasts longer, but nowhere near a thousand times.`,`10${power(h[0].k)}：${h[0].far!.toFixed(1)} 秒；10${power(h[1].k)}：${h[1].far!.toFixed(1)} 秒。预测时间变长了，但远不到一千倍。`):L('From the same large angle, run twice until the two part, with differences at least 1000 times apart.','从同一个大角度出发运行两次，直到两者分开，两次的初始差异相差至少 1000 倍。')};}},
  {id:'energy',label:L('Exposed a method that invents energy','找出了会“编造”能量的方法'),check:s=>{const bad=all(s).find(x=>x.method==='euler'&&x.drift>.1),good=all(s).find(x=>x.method!=='euler'&&x.t>=10&&x.drift<.02);return {passed:!!bad&&!!good,detail:!bad?L('Run Euler’s method until its energy error passes 10 %.','用欧拉方法运行，直到能量误差超过 10%。'):!good?L('Now run another method for 10 s and compare.','再用另一种方法运行 10 秒作比较。'):L(`Euler: ${(100*bad.drift).toFixed(0)} %. The other method: ${(100*good.drift).toPrecision(2)} %.`,`欧拉：${(100*bad.drift).toFixed(0)}%；另一种方法：${(100*good.drift).toPrecision(2)}%。`)};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='same'?L('Predicted: not longer at all','预测：完全不会更长'):a.value==='little'?L('Predicted: a little longer','预测：稍长一点'):L('Predicted: a thousand times longer','预测：长一千倍');case 'setup':return L(`Start at ${a.angle}°, difference 10${power(a.k)} rad, ${NAMES[a.method][0]}`,`从 ${a.angle}° 开始，差异 10${power(a.k)} rad，${NAMES[a.method][1]}`);case 'advance':return L(`Ran ${a.seconds} s`,`运行 ${a.seconds} 秒`);}},
};
