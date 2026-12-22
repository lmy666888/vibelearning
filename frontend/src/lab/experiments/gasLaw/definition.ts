import {rng} from '../../engine/core';
import {ok,type ExperimentDefinition} from '../../engine/types';
import {R} from '../../../engines/thermo';
import {L,predictedCheck,refuse} from '../parts';

export const K0=273.15,V_MIN=10,V_MAX=60,TAU=8;
export interface GasRow {V:number;bath:number;p:number;/** The gas had taken the temperature of the bath. */settled:boolean}
export interface GasState {seed:number;n:number;V:number;bath:number;/** Temperature of the gas, °C. */gas:number;time:number;rows:GasRow[];prediction:number|null;predictedFirst:boolean;claim:number|null}
export type GasAction={type:'predict';value:number}|{type:'volume';V:number}|{type:'bath';t:number}|{type:'wait';s:number}|{type:'record'}|{type:'claim';zero:number};
/** kPa from mol, mL and °C. */
export const pressureOf=(n:number,V:number,t:number)=>n*R*(t+K0)/V*1000;
export const settled=(s:Pick<GasState,'gas'|'bath'>)=>Math.abs(s.gas-s.bath)<.2;
const groups=(rows:readonly GasRow[],key:'V'|'bath')=>[...new Set(rows.map(r=>r[key]))].map(k=>rows.filter(r=>r.settled&&r[key]===k));
const distinct=(xs:readonly number[])=>[...new Set(xs)];
/** Settled readings at one temperature: at least four volumes, the largest at least twice the smallest. */
export const boyle=(rows:readonly GasRow[])=>groups(rows,'bath').find(g=>{const v=distinct(g.map(r=>r.V));return v.length>=4&&Math.max(...v)>=2*Math.min(...v);})??null;
/** Settled readings at one volume: at least four temperatures over 40 °C or more. */
export const charles=(rows:readonly GasRow[])=>groups(rows,'V').find(g=>{const t=distinct(g.map(r=>r.bath));return t.length>=4&&Math.max(...t)-Math.min(...t)>=40;})??null;
const rushed=(rows:readonly GasRow[])=>rows.some(a=>!a.settled&&rows.some(b=>b.settled&&b.V===a.V&&b.bath===a.bath&&Math.abs(a.p-b.p)>.02*b.p));

export const gasLaw:ExperimentDefinition<GasState,GasAction>={
 id:'gas-law-syringe',domain:'science',stage:'undergrad',title:L('Gas in a syringe','注射器中的气体'),
 objectives:[L('Find how pressure depends on volume at constant temperature','找出温度不变时压强与体积的关系'),L('Estimate absolute zero from ordinary temperatures','用普通温度下的数据估计绝对零度'),L('Explain why a quick push gives a different reading','解释为什么快速推压会得到不同的读数')],
 safetyRules:[L('Never heat a closed container without a pressure relief.','不要加热没有泄压装置的密闭容器。'),L('Water near 90 °C scalds: use tongs.','接近 90 °C 的水会烫伤，请用夹子。')],
 apparatus:[{id:'syringe',name:L('Sealed syringe with air','装有空气的密封注射器'),detail:L('10 to 60 mL','10 到 60 mL')},{id:'bath',name:L('Water bath','水浴'),detail:L('0 to 90 °C','0 到 90 °C')}],
 instruments:[{id:'p',name:L('Pressure','压强'),observable:'pressure',unit:'kPa',digits:1},{id:'v',name:L('Volume','体积'),observable:'volume',unit:'mL',digits:0}],
 init(seed){const [u]=rng(seed);return {seed,n:Math.round((.0018+.0008*u)*1e6)/1e6,V:40,bath:20,gas:20,time:0,rows:[],prediction:null,predictedFirst:false,claim:null};},
 step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(![.5,1,2,4].includes(a.value))return refuse('bad_prediction',['Choose one of the offered factors.','请从给出的倍数中选择。'],['The notebook compares them with your readings.','记录本会把它与你的读数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'volume':if(!(a.V>=V_MIN&&a.V<=V_MAX))return refuse('bad_volume',[`The plunger moves between ${V_MIN} and ${V_MAX} mL.`,`活塞只能在 ${V_MIN} 到 ${V_MAX} mL 之间移动。`],['Outside this range it would leak or touch the end.','超出范围会漏气或顶到底。'],['Choose a volume in the range.','请选择范围内的体积。']);
   // The push is quick, so no heat is exchanged while the plunger moves.
   return ok({...s,V:a.V,gas:(s.gas+K0)*(s.V/a.V)**.4-K0});
  case 'bath':if(!(a.t>=0&&a.t<=90))return refuse('bad_bath',['The bath works from 0 to 90 °C.','水浴的范围是 0 到 90 °C。'],['Beyond that the water freezes or boils.','超出范围水会结冰或沸腾。'],['Choose a temperature in the range.','请选择范围内的温度。']);return ok({...s,bath:a.t});
  case 'wait':if(!(a.s>0&&a.s<=120))return refuse('bad_wait',['Wait between 1 and 120 seconds.','请等待 1 到 120 秒。'],['The gas follows the bath within about a minute.','气体大约一分钟内就会达到水浴温度。'],['Use the button.','请使用按钮。']);return ok({...s,time:s.time+a.s,gas:s.bath+(s.gas-s.bath)*Math.exp(-a.s/TAU)});
  case 'record':{if(s.rows.length>=60)return refuse('full',['The table is full.','表格已满。'],['Sixty readings are more than enough here.','这里六十个读数绰绰有余。'],['Undo some of them.','请撤销一些。']);const [u]=rng(s.seed*1000+s.rows.length+1);return ok({...s,rows:[...s.rows,{V:s.V,bath:s.bath,p:Math.round(pressureOf(s.n,s.V,s.gas)*(1+.004*(u-.5))*10)/10,settled:settled(s)}]});}
  case 'claim':if(!charles(s.rows))return refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['A line needs settled readings at one volume and at least four temperatures, 40 °C apart or more.','要画出直线，需要在同一体积下、至少四个温度、跨度不小于 40 °C 的稳定读数。'],['Change only the bath, wait, and record.','只改变水浴温度，等待后记录。']);
   if(!(a.zero>=-400&&a.zero<=0))return refuse('bad_claim',['Give a temperature between −400 and 0 °C.','请给出 −400 到 0 °C 之间的温度。'],['The line of pressure meets zero far below the freezing point.','压强直线在远低于冰点处到达零。'],['Read where the line meets zero.','读出直线与零的交点。']);return ok({...s,claim:a.zero});
 }},
 observe:s=>({pressure:Math.round(pressureOf(s.n,s.V,s.gas)*10)/10,volume:s.V,bath:s.bath,settled:settled(s)}),
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>predictedCheck(s.predictedFirst,L(`You predicted a factor of ${s.prediction}. Compare with your table.`,`你预测的倍数是 ${s.prediction}，与你的表格比较。`))},
  {id:'boyle',label:L('Pressure × volume is constant at one temperature','温度不变时，压强 × 体积为常数'),check:s=>{const g=boyle(s.rows);if(!g)return {passed:false,detail:L('Record settled readings at four or more volumes in the same bath, the largest at least twice the smallest.','在同一水浴温度下，记录四个以上体积的稳定读数，最大体积至少是最小的两倍。')};const x=g.map(r=>r.p*r.V/1000),mean=x.reduce((a,b)=>a+b,0)/x.length,off=Math.max(...x.map(v=>Math.abs(v/mean-1)));return {passed:off<.01,detail:L(`p·V = ${mean.toFixed(2)} J; the readings differ from it by at most ${(100*off).toFixed(1)}%.`,`p·V = ${mean.toFixed(2)} J，各读数与它最多相差 ${(100*off).toFixed(1)}%。`)};}},
  {id:'rush',label:L('Saw that a quick push heats the gas','看到快速推压会使气体升温'),check:s=>rushed(s.rows)?{passed:true,detail:L('Same volume, same bath, different pressure: right after the push the gas was at another temperature than the water.','体积和水浴都相同，压强却不同：刚推完时气体的温度与水不同。')}:{passed:false,detail:L('Move the plunger, record at once, wait, and record again.','移动活塞后立刻记录，等一会儿再记录一次。')}},
  {id:'zero',label:L('Estimated absolute zero within 15 °C','对绝对零度的估计误差在 15 °C 以内'),check:s=>s.claim===null?{passed:false,detail:L('Record four or more temperatures at one volume, then read where the line meets zero pressure.','在同一体积下记录四个以上温度，然后读出直线到达零压强的位置。')}:Math.abs(s.claim+K0)<=15?{passed:true,detail:L(`${s.claim} °C; the accepted value is −273.15 °C.`,`${s.claim} °C；公认值是 −273.15 °C。`)}:{passed:false,detail:L('That is too far from where the line through your readings meets zero.','这与你的读数连线到达零的位置相差太远。')}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted a factor of ${a.value}`,`预测倍数 ${a.value}`);case 'volume':return L(`Moved the plunger to ${a.V} mL`,`把活塞移到 ${a.V} mL`);case 'bath':return L(`Set the bath to ${a.t} °C`,`把水浴设为 ${a.t} °C`);case 'wait':return L(`Waited ${a.s} s`,`等待 ${a.s} 秒`);case 'record':return L('Recorded the pressure','记录压强');case 'claim':return L(`Estimated absolute zero: ${a.zero} °C`,`估计绝对零度：${a.zero} °C`);}},
};
