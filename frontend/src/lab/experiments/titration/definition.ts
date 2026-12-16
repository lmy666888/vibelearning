import {rng} from '../../engine/core';
import {err,ok,type ExperimentDefinition,type LabError} from '../../engine/types';
import type {Localized} from '../../../platform/domain/contracts';
import {ACIDS,INDICATORS,equivalenceVolumes,indicatorColor,jumpAt,pH,suitable,volumeAtPH,type Acid,type Indicator} from './chemistry';

export const DROP_ML=0.05,CAPACITY_ML=50,PARALLAX_ML=0.2,ENDPOINT_TOLERANCE_ML=0.1;
export type Eye='level'|'above'|'below';
export interface TitrationParams {acid:Acid['id'];ca:number;va:number;cb:number;unknown:boolean}
export interface TitrationState {
 seed:number;acid:Acid['id'];ca:number;va:number;cb:number;unknown:boolean;
 vb:number;indicator:Indicator['id']|null;prediction:number|null;predictedFirst:boolean;mixed:boolean;eye:Eye;
 log:{vb:number;ph:number}[];endpoint:{reading:number;eye:Eye;vb:number}|null;
}
export type TitrationAction=
 {type:'predict';volume:number}|{type:'indicator';id:Indicator['id']}|{type:'add';volume:number}|{type:'drop';count:number}|
 {type:'swirl'}|{type:'eye';eye:Eye}|{type:'endpoint'};

const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
const labErr=(code:string,m:[string,string],w:[string,string],f:[string,string]):LabError=>({code,message:L(...m),why:L(...w),fix:L(...f)});
export const DEFAULT_PARAMS:TitrationParams={acid:'acetic',ca:0.1,va:25,cb:0.1,unknown:false};
const r3=(x:number)=>Math.round(x*1000)/1000,r2=(x:number)=>Math.round(x*100)/100;

function parse(raw:unknown):TitrationParams{
 const p={...DEFAULT_PARAMS,...(raw&&typeof raw==='object'?raw as Partial<TitrationParams>:{})};
 if(!(p.acid in ACIDS))throw Error('acid');
 for(const [k,lo,hi] of [['ca',0.01,1],['va',5,50],['cb',0.01,1]] as const)if(!(Number.isFinite(p[k])&&p[k]>=lo&&p[k]<=hi))throw Error(k);
 return {acid:p.acid,ca:p.ca,va:p.va,cb:p.cb,unknown:!!p.unknown};
}
/** pH and equilibrium-derived quantities for the current state. */
export function analysis(s:Pick<TitrationState,'acid'|'ca'|'va'|'cb'>){
 const acid=ACIDS[s.acid],ve=equivalenceVolumes(acid,s.ca,s.va,s.cb).filter(v=>v<=CAPACITY_ML);
 const half=acid.strong?[]:ve.map((v,i)=>(i===0?v/2:(ve[i-1]+v)/2));
 const jumps=ve.map(v=>jumpAt(acid,s.ca,s.va,s.cb,v));
 return {acid,ve,half,jumps,phAt:(vb:number)=>pH({acid,ca:s.ca,va:s.va,cb:s.cb,vb})};
}
export const reading=(s:Pick<TitrationState,'vb'|'eye'>)=>r2(s.vb+(s.eye==='above'?-PARALLAX_ML:s.eye==='below'?PARALLAX_ML:0));
/** How far the indicator's colour change sits from the first equivalence point (mL); null if it never changes in range. */
export function indicatorError(s:Pick<TitrationState,'acid'|'ca'|'va'|'cb'|'indicator'>){
 if(!s.indicator)return null;const a=analysis(s);if(!a.ve.length)return null;
 const v=volumeAtPH(a.acid,s.ca,s.va,s.cb,INDICATORS[s.indicator].pKIn,CAPACITY_ML);return v===null?null:r3(v-a.ve[0]);
}
function addVolume(s:TitrationState,volume:number){
 if(!(Number.isFinite(volume)&&volume>0))return err(labErr('bad_volume',['Add a positive volume.','加入的体积必须为正。'],['A burette only delivers liquid; it cannot take it back.','滴定管只能放出液体，不能吸回。'],['Use Undo to go back instead.','想回退请使用“撤销”。']));
 if(s.vb+volume>CAPACITY_ML+1e-9)return err(labErr('burette_empty',[`The burette holds only ${CAPACITY_ML} mL.`,`滴定管只能装 ${CAPACITY_ML} mL。`],['Past that point there is no titrant left to deliver.','超过这个量就没有滴定剂可放了。'],['Undo, or use a more concentrated titrant.','请撤销，或改用更浓的滴定剂。']));
 const vb=r3(s.vb+volume),a=analysis(s);
 return ok({...s,vb,mixed:false,log:[...s.log,{vb,ph:a.phAt(vb)}].slice(-2000)});
}

export const titration:ExperimentDefinition<TitrationState,TitrationAction>={
 id:'acid-base-titration',domain:'science',stage:'high',title:L('Acid–base titration','酸碱滴定'),
 objectives:[L('Predict the equivalence volume before titrating.','滴定前预测等当点体积。'),L('Find the end point with a suitable indicator.','用合适的指示剂找到终点。'),L('Read the burette at eye level and explain the curve.','平视读数，并解释滴定曲线。')],
 safetyRules:[L('Wear goggles: sodium hydroxide damages eyes.','戴护目镜：氢氧化钠会伤害眼睛。'),L('Fill the burette below eye level, using a funnel.','用漏斗在低于视线的高度给滴定管加液。'),L('Rinse spills with plenty of water.','溅出时用大量清水冲洗。')],
 apparatus:[{id:'burette',name:L('50 mL burette (NaOH)','50 mL 滴定管（NaOH）')},{id:'flask',name:L('Conical flask with acid','装有酸的锥形瓶')},{id:'indicator',name:L('Indicator dropper','指示剂滴瓶')},{id:'ph-meter',name:L('pH meter','pH 计')}],
 instruments:[{id:'ph-meter',name:L('pH meter','pH 计'),observable:'pH',unit:'',digits:2},{id:'burette',name:L('Burette reading','滴定管读数'),observable:'reading',unit:'mL',digits:2}],
 init(seed,raw){
  const p=parse(raw);let ca=p.ca;
  if(p.unknown){const [u]=rng(seed);ca=r3(0.08+u*0.04);}
  const s:TitrationState={seed,acid:p.acid,ca,va:p.va,cb:p.cb,unknown:p.unknown,vb:0,indicator:null,prediction:null,predictedFirst:false,mixed:true,eye:'level',log:[],endpoint:null};
  return {...s,log:[{vb:0,ph:analysis(s).phAt(0)}]};
 },
 step:s=>s,
 apply(s,a){
  switch(a.type){
   case 'predict':
    if(!(Number.isFinite(a.volume)&&a.volume>0&&a.volume<=CAPACITY_ML))return err(labErr('bad_prediction',['Predict a volume between 0 and 50 mL.','请预测 0 到 50 mL 之间的体积。'],['The burette holds 50 mL.','滴定管容量是 50 mL。'],['Use n(acid) = n(base) to estimate it.','用 n(酸) = n(碱) 估算。']));
    return ok({...s,prediction:r2(a.volume),predictedFirst:s.vb===0});
   case 'indicator':
    if(s.vb>0)return err(labErr('indicator_late',['Add the indicator before titrating.','请在滴定前加入指示剂。'],['Its colour must already be in the flask so you can see the change happen.','指示剂要先在瓶中，才能看到颜色变化发生的那一刻。'],['Undo back to the start, then choose an indicator.','撤销回到开始，再选择指示剂。']));
    if(!(a.id in INDICATORS))return err(labErr('unknown_indicator',['Unknown indicator.','未知的指示剂。'],['Only the listed indicators are on the bench.','台面上只有列出的指示剂。'],['Pick one from the list.','请从列表中选择。']));
    return ok({...s,indicator:a.id});
   case 'add':return addVolume(s,a.volume);
   case 'drop':
    if(!(Number.isInteger(a.count)&&a.count>=1&&a.count<=20))return err(labErr('bad_drops',['Add between 1 and 20 drops at a time.','每次加 1 到 20 滴。'],['Drop mode is for careful work near the end point.','逐滴模式用于接近终点时的精细操作。'],['Use the tap for larger volumes.','大体积请用旋塞连续加入。']));
    return addVolume(s,a.count*DROP_ML);
   case 'swirl':return ok({...s,mixed:true});
   case 'eye':return ok({...s,eye:a.eye});
   case 'endpoint':
    if(s.vb===0)return err(labErr('no_titrant',['Nothing has been added yet.','还没有加入任何滴定剂。'],['The end point is where the indicator changes colour for good.','终点是指示剂颜色发生持久变化的那一点。'],['Add titrant until the colour changes and stays after swirling.','加入滴定剂，直到颜色改变且摇匀后不再褪去。']));
    return ok({...s,mixed:true,endpoint:{reading:reading(s),eye:s.eye,vb:s.vb}});
  }
 },
 observe(s){
  const a=analysis(s),ph=a.phAt(s.vb),ind=s.indicator?INDICATORS[s.indicator]:null,over=a.ve.length?s.vb-a.ve[0]:0;
  return {pH:Math.round(ph*100)/100,reading:reading(s),volume:s.vb,color:indicatorColor(ind,ph),mixed:s.mixed,
   // Unswirled: a local streak of the next colour shows where the titrant entered.
   streak:!s.mixed&&ind?indicatorColor(ind,Math.min(14,ph+3)):null,
   equivalence:a.ve.length?r2(a.ve[0]):null,halfEquivalence:a.half.length?r2(a.half[0]):null,
   overshoot:over>0.2?r2(over):null};
 },
 checks:[
  {id:'hypothesis',label:L('Predicted the equivalence volume before titrating','滴定前预测了等当点体积'),check:s=>{const ve=analysis(s).ve[0];
   if(s.prediction===null)return {passed:false,detail:L('No prediction yet. Use n(acid) = n(base): V = c(acid)·V(acid) / c(base).','还没有预测。用 n(酸) = n(碱)：V = c(酸)·V(酸) / c(碱)。')};
   if(!s.predictedFirst)return {passed:false,detail:L('The prediction was made after titrant had been added.','预测是在加入滴定剂之后才做的。')};
   return {passed:true,detail:L(`Predicted ${s.prediction} mL; the model gives ${r2(ve)} mL.`,`预测 ${s.prediction} mL；模型计算为 ${r2(ve)} mL。`)};}},
  {id:'indicator',label:L('Chose an indicator that changes inside the pH jump','选择了在 pH 突跃范围内变色的指示剂'),check:s=>{const a=analysis(s);
   if(!s.indicator)return {passed:false,detail:L('No indicator chosen.','还没有选择指示剂。')};
   const ind=INDICATORS[s.indicator],j=a.jumps[0],e=indicatorError(s);
   const range=`${j[0].toFixed(1)}–${j[1].toFixed(1)}`;
   return suitable(ind,j)?{passed:true,detail:L(`Its colour change (pH ${ind.pKIn}) lies inside the jump (pH ${range}).`,`它的变色点（pH ${ind.pKIn}）在突跃范围（pH ${range}）内。`)}
    :{passed:false,detail:L(`Its colour change (pH ${ind.pKIn}) is outside the jump (pH ${range}), so it changes ${e===null?'nowhere near':`${Math.abs(e).toFixed(2)} mL ${e<0?'before':'after'}`} the equivalence point.`,`它的变色点（pH ${ind.pKIn}）不在突跃范围（pH ${range}）内，会${e===null?'远离等当点才变色':`在等当点${e<0?'之前':'之后'} ${Math.abs(e).toFixed(2)} mL 处变色`}。`)};}},
  {id:'endpoint',label:L('Stopped at the end point and read the burette at eye level','在终点停下并平视读数'),check:s=>{const ve=analysis(s).ve[0];
   if(!s.endpoint)return {passed:false,detail:L('No end point recorded yet.','还没有记录终点。')};
   if(s.endpoint.eye!=='level')return {passed:false,detail:L(`Read from ${s.endpoint.eye}: parallax shifts the reading by ${PARALLAX_ML} mL. Read with your eye level with the meniscus.`,`从${s.endpoint.eye==='above'?'上方':'下方'}读数：视差使读数偏差 ${PARALLAX_ML} mL。请让视线与液面凹液面最低处相平。`)};
   const d=s.endpoint.reading-ve;
   return Math.abs(d)<=ENDPOINT_TOLERANCE_ML+1e-9?{passed:true,detail:L(`End point ${s.endpoint.reading} mL, ${Math.abs(d).toFixed(2)} mL from equivalence.`,`终点 ${s.endpoint.reading} mL，与等当点相差 ${Math.abs(d).toFixed(2)} mL。`)}
    :{passed:false,detail:L(`End point ${s.endpoint.reading} mL is ${Math.abs(d).toFixed(2)} mL ${d>0?'past':'before'} equivalence (tolerance ${ENDPOINT_TOLERANCE_ML} mL).${d>0?' Undo and add drop by drop near the end.':''}`,`终点 ${s.endpoint.reading} mL ${d>0?'超过':'早于'}等当点 ${Math.abs(d).toFixed(2)} mL（允许 ${ENDPOINT_TOLERANCE_ML} mL）。${d>0?'可以撤销，接近终点时逐滴加入。':''}`)};}},
 ],
 describe(a){
  switch(a.type){
   case 'predict':return L(`Predicted equivalence at ${a.volume} mL`,`预测等当点在 ${a.volume} mL`);
   case 'indicator':return L(`Added ${a.id.replace('-',' ')} indicator`,`加入指示剂：${({phenolphthalein:'酚酞','methyl-orange':'甲基橙','bromothymol-blue':'溴百里酚蓝'})[a.id]}`);
   case 'add':return L(`Added ${a.volume} mL NaOH`,`加入 ${a.volume} mL NaOH`);
   case 'drop':return L(`Added ${a.count} drop${a.count>1?'s':''}`,`加入 ${a.count} 滴`);
   case 'swirl':return L('Swirled the flask','摇动锥形瓶');
   case 'eye':return L(`Eye ${a.eye} with the meniscus`,`视线${({level:'平视',above:'俯视',below:'仰视'})[a.eye]}`);
   case 'endpoint':return L('Recorded the end point','记录终点');
  }
 },
};
