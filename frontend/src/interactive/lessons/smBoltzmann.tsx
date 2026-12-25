import {useState} from 'react';
import {populations} from '../../engines/statmech';
import {ParamSim} from '../primitives/ParamSim';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,ensureChoice} from './common';
import {Pick,Table,closest,isZh,no,small,span,values} from './parts';

export type System='two'|'ladder'|'rotor';
export const levels=(s:System,gap:number)=>s==='two'?[{E:0},{E:gap}]:s==='ladder'?Array.from({length:9},(_,i)=>({E:i*gap})):Array.from({length:7},(_,j)=>({E:gap*j*(j+1)/2,g:2*j+1}));
export const upper=(gap:number,kT:number)=>populations(levels('two',gap),kT).p[1];
function Explore({lang}:StageProps){
 const zh=isZh(lang),[sys,setSys]=useState<System>('two'),[gap,setGap]=useState(10),[kT,setT]=useState(10),ls=levels(sys,gap),r=populations(ls,kT);
 return <><Visual><ParamSim lang={lang} label={zh?'能级的占据':'Occupied levels'} onChange={(id,v)=>id==='gap'?setGap(v):setT(v)} spec={{params:[{id:'gap',label:zh?'第一个能级间隔':'First gap',min:2,max:60,step:1,value:gap,unit:'meV'},{id:'t',label:zh?'热能 kT':'Thermal energy kT',min:1,max:200,step:1,value:kT,unit:'meV'}],readouts:[{label:zh?'温度':'Temperature',value:kT/.08617333,unit:'K'},{label:zh?'平均能量':'Mean energy',value:r.U,unit:'meV'},{label:zh?'热容 / k':'Heat capacity / k',value:r.C}],
   plot:{x:{label:zh?'能级编号':'Level number',min:-.6,max:ls.length-.4},y:{label:zh?'占据比例':'Share of particles',min:0,max:1},series:[{id:'p',label:zh?'占据比例':'Share',kind:'bars',points:r.p.map((p,i)=>[i,p])}]}}}/>
   <Plot2D lang={lang} label={zh?'热容随温度的变化':'Heat capacity against temperature'} spec={{x:{label:'kT',unit:'meV',min:1,max:200,scale:'log'},y:{label:zh?'热容 / k':'Heat capacity / k',min:0,max:1.6},series:[{id:'c',label:zh?'热容':'Heat capacity',kind:'line',points:span(0,1,120).map(x=>{const t=200**x;return [t,populations(ls,t).C];})}],markers:[{x:kT,y:r.C,label:zh?'现在':'now'}]}}/></Visual>
  <Controls label={zh?'系统':'System'}><Pick label={zh?'能级':'Levels'} value={sys} options={[['two',zh?'两个能级':'two levels'],['ladder',zh?'九级等距阶梯':'ladder of nine'],['rotor',zh?'转动分子（7 级）':'rotating molecule (7 levels)']]} onChange={setSys}/></Controls></>;
}
export function Ratios({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption={zh?'两个能级，间隔 ΔE':'Two levels with gap ΔE'} head={['kT / ΔE',zh?'上能级 / 下能级':'Upper per lower',zh?'上能级的比例':'Share in the upper level']} rows={[.1,.5,1,3,100].map(t=>[t,small(Math.exp(-1/t),3),`${(100*upper(1,t)).toFixed(1)}%`])}/></Visual>;}
const ps=[0,50,100],c1=values(ps,x=>`About ${x} %`,x=>`约 ${x}%`),rs=[.14,.37,.5,1],c2=values(rs);
export const hotShare=100*upper(1,1e6),perLower=populations(levels('two',1),1);
export const lesson:LessonDef={id:'sm-boltzmann',title:L('Who gets the energy?','能量归谁？'),lead:L('One exponential decides how particles spread over energy levels.','一个指数函数决定粒子如何分布在能级上。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('Each particle has only two possible energies. At low temperature nearly all are in the lower level. Now the temperature rises without limit.','每个粒子只有两种可能的能量。低温时几乎都在下能级。现在温度不断升高，没有上限。'),
  question:{prompt:L('What share ends up in the upper level?','最终有多大比例处在上能级？'),choices:c1,answer:ensureChoice(closest(hotShare,ps),c1),correct:L('Half. At high temperature the gap no longer matters, so both levels are equally likely. More than half never happens in equilibrium.','一半。高温下能级间隔不再重要，两个能级同样可能。平衡时永远不会超过一半。'),hint:L('What does exp(−ΔE / kT) become when T is very large?','当 T 很大时，exp(−ΔE / kT) 趋于多少？'),
   wrong:{'0':no(['Heating does move particles up.','加热确实会让粒子上升。'],['The factor exp(−ΔE / kT) grows with T.','因子 exp(−ΔE / kT) 随 T 增大。'],['Raise kT in the next step.','到下一步提高 kT。']),'100':no(['Heat does not favour the upper level, it only stops penalizing it.','热并不偏爱上能级，只是不再“惩罚”它。'],['The ratio upper to lower never exceeds 1.','上下能级之比永远不超过 1。'],['Raise kT to its maximum in the next step.','到下一步把 kT 调到最大。'])}}},
 {id:'explore',kind:'explore',title:L('Fill the levels','填充能级'),Stage:Explore,body:L('Change the gap and the temperature. When is the heat capacity largest? For the rotating molecule the higher levels come in several versions: 1, 3, 5 … states each.','改变能级间隔和温度。热容什么时候最大？转动分子的较高能级各有多个状态：1、3、5……个。')},
 {id:'explain',kind:'explain',title:L('Boltzmann’s factor','玻尔兹曼因子'),Stage:Ratios,body:L('A particle that takes energy E leaves its surroundings with fewer arrangements, by the factor exp(−E / kT). So each single state is occupied in proportion to that factor.\n\nThe heat capacity is small when kT is far below the gap, because nothing can be excited, and small again far above it when every level is already filled evenly.','粒子拿走能量 E，周围环境的排列方式就减少为 exp(−E / kT) 倍。所以每个状态的占据概率与这个因子成正比。\n\nkT 远小于能级间隔时，什么都激发不了，热容很小；远大于最高能级时，各能级已经均匀占据，热容又变小。')},
 {id:'practice',kind:'practice',title:L('Variation: gap equal to kT','变式：间隔等于 kT'),body:L('Two levels are separated by exactly kT.','两个能级的间隔正好等于 kT。'),
  question:{prompt:L('How many particles are in the upper level for each one in the lower?','下能级每有一个粒子，上能级有多少个？'),choices:c2,answer:ensureChoice(closest(perLower.p[1]/perLower.p[0],rs),c2),correct:L('e⁻¹ ≈ 0.37. So thermal energy equal to the gap already excites a good quarter of all particles.','e⁻¹ ≈ 0.37。热能等于间隔时，已经有四分之一以上的粒子被激发。'),hint:L('Put ΔE / kT = 1 into the factor.','把 ΔE / kT = 1 代入因子。'),
   wrong:{'0.14':no(['That is e⁻², for a gap of 2 kT.','那是 e⁻²，对应间隔 2 kT。'],['Here the gap is 1 kT.','这里的间隔是 1 kT。'],['Use exp(−1).','用 exp(−1)。']),'0.5':no(['The step is not halving but dividing by e.','每增加一个 kT 不是减半，而是除以 e。'],['The factor is exponential.','这个因子是指数函数。'],['Use exp(−1).','用 exp(−1)。']),'1':no(['Equal numbers need a very high temperature.','数量相等需要非常高的温度。'],['The gap is not negligible here.','这里的间隔不可忽略。'],['Use exp(−1).','用 exp(−1)。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Ratios,body:L('Occupation of a state ∝ exp(−E / kT). Compare every energy with kT: about 25 meV at room temperature.\n\nParticles are treated as independent; crowded quantum gases follow other laws.','状态的占据概率 ∝ exp(−E / kT)。把每个能量与 kT 比较：室温下约 25 meV。\n\n这里把粒子当作相互独立；拥挤的量子气体遵守别的规律。')},
]};
