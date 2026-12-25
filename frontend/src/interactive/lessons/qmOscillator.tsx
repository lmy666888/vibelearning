import {useMemo,useState} from 'react';
import {boundStates,oscillatorQuantum} from '../../engines/quantum';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Pick,Range,Table,closest,isZh,no,values} from './parts';

const NX=500,WIDE=6;
export type Shape='spring'|'box'|'double';
const xs=Array.from({length:NX},(_,i)=>(i+1)*WIDE/(NX+1)-WIDE/2);
/** Potential energy in eV; `k` is the stiffness in eV/nm². */
export const potential=(shape:Shape,k:number)=>xs.map(x=>shape==='spring'?k*x*x/2:shape==='box'?(Math.abs(x)<1?0:3):Math.min(3,k*(x*x-1)**2/2));
export const solve=(shape:Shape,k:number,n=6)=>boundStates(potential(shape,k),WIDE/(NX+1),n);
const base=solve('spring',2),soft=solve('spring',.5);
export const zero=base[0].E/oscillatorQuantum(2),stiffer=(base[1].E-base[0].E)/(soft[1].E-soft[0].E);
function Explore({lang}:StageProps){
 const zh=isZh(lang),[shape,setShape]=useState<Shape>('spring'),[k,setK]=useState(2),[n,setN]=useState(0),V=useMemo(()=>potential(shape,k),[shape,k]),s=useMemo(()=>solve(shape,k),[shape,k]),top=Math.max(1.2,s[5].E*1.25);
 return <><Visual><Plot2D lang={lang} label={zh?'能级与概率分布':'Levels and where the particle is'} spec={{x:{label:zh?'位置':'Position',unit:'nm',min:-3,max:3},y:{label:zh?'能量':'Energy',unit:'eV',min:0,max:top},series:[{id:'v',label:zh?'势能':'Potential energy',kind:'line',points:xs.map((x,i)=>[x,V[i]<=top*1.05?V[i]:null])},{id:'d',label:zh?`状态 ${n} 的概率（画在它的能量处）`:`Probability in state ${n}, drawn at its energy`,kind:'line',points:xs.map((x,i)=>[x,s[n].E+s[n].psi[i]**2*top*.13])},{id:'l',label:zh?'能级':'Levels',kind:'line',points:s.flatMap(l=>[[-3,l.E],[3,l.E],[3,null]] as [number,number|null][])}]}}/>
   <Table caption={zh?'最低的六个能量':'The six lowest energies'} head={['n',zh?'能量 (eV)':'Energy (eV)',zh?'与上一级之差 (eV)':'Step from the one below (eV)']} rows={s.map((l,i)=>[i,l.E.toFixed(3),i?(l.E-s[i-1].E).toFixed(3):'—'])} current={n}/></Visual>
  <Controls label={zh?'势阱':'Well'}><Pick label={zh?'形状':'Shape'} value={shape} options={[['spring',zh?'弹簧':'spring'],['box',zh?'有限深的盒子':'box with finite walls'],['double',zh?'双谷':'two valleys']]} onChange={setShape}/>{shape!=='box'&&<Range label={zh?'劲度':'Stiffness'} value={k} min={.5} max={6} step={.5} unit="eV/nm²" onChange={setK}/>}<Range label={zh?'状态':'State'} value={n} min={0} max={5} onChange={setN}/>{shape==='spring'&&<Note id="osc-note">{zh?`ħω = ${oscillatorQuantum(k).toFixed(3)} eV。`:`ħω = ${oscillatorQuantum(k).toFixed(3)} eV.`}</Note>}</Controls></>;
}
export function Ladder({lang}:StageProps){const zh=isZh(lang),w=oscillatorQuantum(2);return <Visual><Table caption={zh?'弹簧，劲度 2 eV/nm²':'Spring with stiffness 2 eV/nm²'} head={['n',zh?'数值解 (eV)':'Solved numerically (eV)','(n + ½) ħω (eV)']} rows={base.slice(0,5).map((l,i)=>[i,l.E.toFixed(3),((i+.5)*w).toFixed(3)])}/></Visual>;}
const c1=[choice('zero','Zero: it can sit still at the bottom','零：可以静止在底部'),choice('half','More than zero','大于零')],gs=[1,2,4],c2=values(gs,x=>x===1?'They stay the same':`They become ${x} times as large`,x=>x===1?'不变':`变为 ${x} 倍`);
export const lesson:LessonDef={id:'qm-oscillator',title:L('A spring that never rests','永不静止的弹簧'),lead:L('Solve for the levels of a mass on a spring and compare them with other wells.','求出弹簧振子的能级，并与其他势阱比较。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('An electron is held by a tiny spring. All the energy that can be removed has been removed.','一个电子被微小的“弹簧”束缚着。所有能取走的能量都已取走。'),
  question:{prompt:L('How much energy does it have left, measured from the bottom of the well?','从势阱底部算起，它还剩多少能量？'),choices:c1,answer:ensureChoice(zero>.01?'half':'zero',c1),correct:L('½ ħω. Sitting still at one point would mean a sharp position and a sharp momentum at once, and no wave can have both.','½ ħω。静止在一点意味着位置和动量同时确定，而没有任何波能同时做到。'),hint:L('How would the wave look if the electron sat exactly at the bottom?','如果电子正好停在底部，它的波会是什么样子？'),
   wrong:{zero:no(['There is no such state.','不存在这样的状态。'],['A wave squeezed into one point has a very large spread of momentum, so a large energy.','挤在一点的波，动量范围非常大，能量也就很大。'],['Look at the lowest level in the next step.','到下一步看最低的能级。'])}}},
 {id:'explore',kind:'explore',title:L('Compare the wells','比较不同势阱'),Stage:Explore,body:L('Look at the steps between the levels: equal for the spring, growing for the box. Then choose the two valleys and find levels that come in close pairs.','观察能级之间的间隔：弹簧是相等的，盒子则越来越大。然后选择双谷，找出成对靠近的能级。')},
 {id:'explain',kind:'explain',title:L('Equal steps','相等的阶梯'),Stage:Ladder,body:L('The spring has energies (n + ½) ħω with ω = √(k/m), the same ω as in classical mechanics.\n\nThe probability reaches beyond the points where a classical mass would turn round. In higher states it is largest near those turning points, where a classical mass moves slowly.\n\nThe numbers in the table come from solving the Schrödinger equation on 500 points, not from the formula.','弹簧的能量是 (n + ½) ħω，ω = √(k/m)，与经典力学中的 ω 相同。\n\n概率会延伸到经典振子折返的位置之外。在较高的状态中，概率在折返点附近最大，因为经典振子在那里运动得慢。\n\n表中的数值来自在 500 个点上求解薛定谔方程，而不是直接代公式。')},
 {id:'practice',kind:'practice',title:L('Variation: a stiffer spring','变式：更硬的弹簧'),body:L('The spring is replaced by one that is four times as stiff.','换上一根劲度为四倍的弹簧。'),
  question:{prompt:L('What happens to the steps between the levels?','能级间隔会怎样？'),choices:c2,answer:ensureChoice(closest(stiffer,gs),c2),correct:L('ω = √(k/m), so four times the stiffness gives twice the step. Stiff chemical bonds therefore absorb infrared light of shorter wavelength.','ω = √(k/m)，所以劲度变为四倍，间隔加倍。因此较硬的化学键吸收波长更短的红外光。'),hint:L('The step is ħω. How does ω depend on the stiffness?','间隔是 ħω。ω 与劲度是什么关系？'),
   wrong:{'1':no(['A stiffer spring swings faster.','更硬的弹簧振动更快。'],['The step is ħω.','间隔是 ħω。'],['Change the stiffness in the explore step.','到探索一步改变劲度。']),'4':no(['The frequency goes with the root.','频率与平方根成正比。'],['ω = √(k/m).','ω = √(k/m)。'],['Take the root of 4.','对 4 开平方。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Ladder,body:L('Any smooth valley looks like a spring near its bottom, so this ladder appears in molecules, crystals and light itself.\n\nReal bonds are not perfect springs: their steps get smaller higher up.','任何光滑的谷底附近都像弹簧，所以这种阶梯出现在分子、晶体乃至光本身中。\n\n真实的化学键不是完美的弹簧：越往上，间隔越小。')},
]};
