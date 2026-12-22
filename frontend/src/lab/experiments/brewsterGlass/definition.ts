import {rng} from '../../engine/core';
import {ok,type ExperimentDefinition} from '../../engine/types';
import {fresnel} from '../../../engines/emwaves';
import {L,predictedCheck,refuse} from '../parts';

const D=Math.PI/180;export const CHOICES=['none','s','p'] as const;
export type Side='air'|'glass';export type Pol='s'|'p';
export interface GlassRow {side:Side;pol:Pol;angle:number;/** Reflected share in percent. */R:number}
export interface GlassState {seed:number;n:number;side:Side;pol:Pol;angle:number;rows:GlassRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type GlassAction={type:'predict';value:typeof CHOICES[number]}|{type:'side';side:Side}|{type:'pol';pol:Pol}|{type:'angle';angle:number}|{type:'record'}|{type:'claim';n:number};
/** Reflected share in percent at the flat face of the sample. */
export const reflected=(n:number,side:Side,pol:Pol,angle:number)=>{const f=side==='air'?fresnel(1,n,angle*D):fresnel(n,1,angle*D);return 100*(pol==='s'?f.Rs:f.Rp);};
/** Angle of an almost dark reflection that has brighter records on both sides. */
export function darkAngle(rows:readonly GlassRow[]):number|null{const p=rows.filter(r=>r.side==='air'&&r.pol==='p'),low=p.reduce<GlassRow|null>((a,r)=>!a||r.R<a.R?r:a,null);return low&&low.R<=.01&&p.some(r=>r.angle<low.angle&&r.R>low.R+.003)&&p.some(r=>r.angle>low.angle&&r.R>low.R+.003)?low.angle:null;}
/** Largest partly reflecting and smallest totally reflecting angle recorded from inside. */
export function totalFrom(rows:readonly GlassRow[]):[number,number]|null{const g=rows.filter(r=>r.side==='glass'),part=g.filter(r=>r.R<99.5).map(r=>r.angle),full=g.filter(r=>r.R>=99.5).map(r=>r.angle);return part.length&&full.length?[Math.max(...part),Math.min(...full)]:null;}

export const brewsterGlass:ExperimentDefinition<GlassState,GlassAction>={
 id:'brewster-glass',domain:'science',stage:'advanced',title:L('Which glass is it?','这是哪种玻璃？'),
 objectives:[L('Find the angle at which one polarization is not reflected','找出某种偏振光不被反射的角度'),L('Determine a refractive index from that angle','由该角度求出折射率'),L('Bracket the critical angle from inside the glass','从玻璃内部夹出临界角')],
 safetyRules:[L('Never look into a laser beam or its reflection.','不要直视激光束或它的反射光。')],
 apparatus:[{id:'sample',name:L('Half cylinder of unknown glass','未知玻璃制成的半圆柱'),detail:L('Light enters through the round side without bending','光从圆弧面进入时不偏折')},{id:'laser',name:L('Laser with polarizer','带偏振片的激光器')},{id:'meter',name:L('Power meter','光功率计'),detail:L('Good to 0.2 % of the reading, down to 0.0002 % of the beam','读数误差 0.2%，最低可测到入射光的 0.0002%')}],
 instruments:[{id:'r',name:L('Reflected power','反射功率'),observable:'reflected',unit:'%',digits:4}],
 init(seed){const [u]=rng(seed);return {seed,n:Math.round((1.42+.38*u)*1000)/1000,side:'air',pol:'s',angle:30,rows:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your readings.','记录本会把它与你的读数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'side':return ok({...s,side:a.side==='glass'?'glass':'air'});
  case 'pol':return ok({...s,pol:a.pol==='p'?'p':'s'});
  case 'angle':if(!(a.angle>=0&&a.angle<=88))return refuse('bad_angle',['The arm turns from 0° to 88°.','转臂范围是 0° 到 88°。'],['Closer to 90° the beam misses the sample.','更接近 90° 时光束会错过样品。'],['Choose an angle in the range.','请选择范围内的角度。']);return ok({...s,angle:a.angle});
  case 'record':{if(s.rows.length>=80)return refuse('full',['The table is full.','表格已满。'],['Eighty readings are more than enough here.','这里八十个读数绰绰有余。'],['Undo some of them.','请撤销一些。']);const [u]=rng(s.seed*1000+s.rows.length+1),R=Math.round(Math.max(0,Math.min(100,reflected(s.n,s.side,s.pol,s.angle)*(1+.004*(u-.5))+.0004*(u-.5)))*1e4)/1e4;return ok({...s,rows:[...s.rows,{side:s.side,pol:s.pol,angle:s.angle,R}]});}
  case 'claim':if(darkAngle(s.rows)===null&&!totalFrom(s.rows))return refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['The index follows from one of the two special angles.','折射率要由两个特殊角度之一求出。'],['Find the angle without p reflection first, with readings on both sides of it.','请先找到 p 光不反射的角度，并在它两侧都有读数。']);
   if(!(a.n>=1&&a.n<=3))return refuse('bad_claim',['Give an index between 1 and 3.','请给出 1 到 3 之间的折射率。'],['Glass lies between about 1.4 and 2.','玻璃大约在 1.4 到 2 之间。'],['Use tan θ = n.','使用 tan θ = n。']);return ok({...s,claim:a.n});
 }},
 observe:s=>({reflected:Math.round(reflected(s.n,s.side,s.pol,s.angle)*1e4)/1e4,angle:s.angle}),
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with your two curves.','与你的两条曲线比较。'))},
  {id:'dark',label:L('Found the angle without reflection','找到没有反射的角度'),check:s=>{const a=darkAngle(s.rows);return a===null?{passed:false,detail:L('From the air side, record angles around the darkest reflection, on both sides of it. Only one polarization can go dark.','从空气一侧，在反射最暗处的两边都记录读数。只有一种偏振光会变暗。')}:{passed:true,detail:L(`p light is almost gone at ${a}°.`,`p 光在 ${a}° 几乎消失。`)};}},
  {id:'index',label:L('Refractive index within 0.03','折射率误差在 0.03 以内'),check:s=>s.claim===null?{passed:false,detail:L('Work out n from the angle: tan θ = n.','由角度求出 n：tan θ = n。')}:Math.abs(s.claim-s.n)<=.03?{passed:true,detail:L(`Your value ${s.claim}; the sample has n = ${s.n}.`,`你的结果是 ${s.claim}；样品的 n = ${s.n}。`)}:{passed:false,detail:L('That does not agree with the sample. Locate the darkest angle more finely.','这与样品不符。请更精细地确定最暗的角度。')}},
  {id:'total',label:L('Bracketed the critical angle within 2°','把临界角夹在 2° 以内'),check:s=>{const t=totalFrom(s.rows);return t&&t[1]>t[0]&&t[1]-t[0]<=2?{passed:true,detail:L(`Total reflection begins between ${t[0]}° and ${t[1]}°.`,`全反射从 ${t[0]}° 与 ${t[1]}° 之间开始。`)}:{passed:false,detail:L('Let the light come from inside the glass and record just below and just above the start of total reflection.','让光从玻璃内部射出，在全反射刚开始处的前后各记录一次。')};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='none'?L('Predicted: neither goes dark','预测：两种都不会消失'):L(`Predicted: ${a.value} goes dark`,`预测：${a.value} 光会消失`);case 'side':return a.side==='air'?L('Light from the air side','光从空气一侧射入'):L('Light from inside the glass','光从玻璃内部射出');case 'pol':return L(`Polarizer set to ${a.pol}`,`偏振片设为 ${a.pol}`);case 'angle':return L(`Turned to ${a.angle}°`,`转到 ${a.angle}°`);case 'record':return L('Recorded the reflected power','记录反射功率');case 'claim':return L(`Claimed n = ${a.n}`,`提交 n = ${a.n}`);}},
};
