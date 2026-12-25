import {useMemo,useState} from 'react';
import {createGas,freeArea,heatTo,pressure,resetMeter,speedDensity,speeds,stepGas,temperature,type MolecularGas} from '../../engines/gas';
import {histogram,summarize,variance} from '../../engines/probability';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Range,closest,isZh,no,span,values} from './parts';

export const N=100,setup=(T:number)=>createGas({n:N,w:20,h:20,radius:.2,temperature:T,seed:7}),DT=.01;
/** Relative spread of the speeds: 0 when all are equal. */
export const spread=(s:MolecularGas)=>{const q=summarize(speeds(s));return Math.sqrt(variance(q))/q.mean;};
export const settled=stepGas(setup(2),DT,1500);
/** Mean speed goes with √T: the same gas, heated to twice the absolute temperature. */
export const speedRatio=(k:number)=>summarize(speeds(heatTo(settled,2*k))).mean/summarize(speeds(settled)).mean;
function Box({s,lang}:{s:MolecularGas;lang:StageProps['lang']}){const zh=isZh(lang);return <Plot2D lang={lang} inspect={false} label={zh?'盒子里的分子':'Molecules in the box'} summary={zh?`${N} 个分子，箭头表示速度。`:`${N} molecules; arrows show their velocities.`} spec={{equal:true,x:{label:'x',min:0,max:20},y:{label:'y',min:0,max:20},series:[{id:'m',label:zh?'分子':'Molecules',kind:'points',points:s.x.map((x,i)=>[x,s.y[i]])}],arrows:s.x.map((x,i)=>({x,y:s.y[i],dx:s.vx[i],dy:s.vy[i]}))}}/>;}
const history=(gases:MolecularGas[])=>gases.flatMap(speeds);
function Speeds({gases,T,lang}:{gases:MolecularGas[];T:number;lang:StageProps['lang']}){const zh=isZh(lang),v=history(gases),h=histogram(v,0,8,20);
 return <Plot2D lang={lang} label={zh?'速率分布':'Distribution of speeds'} spec={{x:{label:zh?'速率':'Speed',min:0,max:8},y:{label:zh?'所占比例密度':'Share per unit of speed',min:0,max:Math.max(.7,...h.counts.map(c=>c/v.length/h.width))},series:[{id:'sim',label:zh?'模拟':'Simulation',kind:'bars',points:h.counts.map((c,i)=>[(i+.5)*h.width,c/v.length/h.width])},{id:'law',label:zh?'麦克斯韦分布':'Maxwell’s law',kind:'line',points:span(0,8,80).map(x=>[x,speedDensity(x,T)])}]}}/>;}
export function Start({lang}:StageProps){return <Visual><Box s={useMemo(()=>setup(2),[])} lang={lang}/></Visual>;}
function Explore({lang}:StageProps){
 const zh=isZh(lang),[T,setT]=useState(2),[run,setRun]=useState(()=>({now:setup(2),past:[setup(2)]})),go=(steps:number)=>setRun(r=>{let s=r.now;const past=[...r.past];for(let i=0;i<5;i++){s=stepGas(s,DT,steps/5);past.push(s);}return {now:s,past:past.slice(-20)};}),{now}=run;
 const heat=(t:number)=>{setT(t);setRun(r=>{const s=resetMeter(heatTo(r.now,t));return {now:s,past:[s]};});};
 return <><Visual><Box s={now} lang={lang}/><Speeds gases={run.past} T={T} lang={lang}/></Visual><Controls label={zh?'模拟':'Simulation'}><Range label={zh?'温度':'Temperature'} value={T} min={1} max={4} step={.5} onChange={heat}/>
  <div className="lp-segmented"><button onClick={()=>go(50)}>{zh?'运行一小段':'Run a little'}</button><button onClick={()=>go(1000)}>{zh?'运行更久':'Run longer'}</button><button onClick={()=>{const s=setup(T);setRun({now:s,past:[s]});}}>{zh?'重新开始（速率相同）':'Restart with equal speeds'}</button></div>
  <Note id="gas-note">{zh?`时间 ${now.t.toFixed(1)}，撞墙 ${now.hits} 次。总能量不变：每个分子平均 ${temperature(now).toFixed(3)}。`:`Time ${now.t.toFixed(1)}, ${now.hits} hits on the walls. The energy stays the same: ${temperature(now).toFixed(3)} per molecule on average.`}</Note>
  <Note>{now.t-now.since>5?(zh?`墙上测得的压强 ${pressure(now).toFixed(3)}；理想气体 NT/A = ${(N*T/freeArea(now)).toFixed(3)}。`:`Pressure measured at the walls ${pressure(now).toFixed(3)}; ideal gas NT/A = ${(N*T/freeArea(now)).toFixed(3)}.`):(zh?'再运行一会儿，才能测出压强。':'Run longer to measure the pressure.')}</Note></Controls></>;
}
export function Settled({lang}:StageProps){const gases=useMemo(()=>{let s=settled;return Array.from({length:20},()=>s=stepGas(s,DT,60));},[]);return <Visual><Speeds gases={gases} T={2} lang={lang}/></Visual>;}
const c1=[choice('equal','They all still have the same speed','仍然都一样快'),choice('spread','Some are slow, some fast, in a fixed proportion','有慢有快，比例固定'),choice('stop','They have slowed down and nearly stopped','都变慢，几乎停下')],ks=[1,1.41,2,4],c2=values(ks,x=>`${x} times`,x=>`${x} 倍`);
export const lesson:LessonDef={id:'th-gas-molecules',title:L('What temperature and pressure are made of','温度和压强从何而来'),lead:L('Follow a hundred colliding molecules and measure the gas they form.','跟踪一百个相互碰撞的分子，测量它们组成的气体。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),Stage:Start,body:L('A hundred molecules start with exactly the same speed, each in its own direction. They bounce off each other and off the walls without losing energy.','一百个分子以完全相同的速率出发，方向各不相同。它们彼此碰撞，也撞墙，但不损失能量。'),
  question:{prompt:L('What do the speeds look like after many collisions?','经过许多次碰撞后，速率会怎样？'),choices:c1,answer:ensureChoice(spread(settled)>.3?'spread':'equal',c1),correct:L(`Collisions pass energy around. In this run the spread grew from 0 to ${Math.round(100*spread(settled))}% of the mean speed, and it stays about there.`,`碰撞会重新分配能量。在这次运行中，速率的离散程度从 0 增长到平均值的 ${Math.round(100*spread(settled))}%，之后大致保持不变。`),hint:L('What happens to a molecule that is hit from the side?','一个分子被从侧面撞到会怎样？'),
   wrong:{equal:no(['Equal speeds do not survive the first collisions.','相同的速率在最初几次碰撞后就不复存在。'],['Only the sum of the energies is kept, not each one.','守恒的只是能量总和，而不是每个分子的能量。'],['Run the simulation for a short time in the next step.','到下一步让模拟运行一小段时间。']),stop:no(['Nothing takes their energy away.','没有东西带走它们的能量。'],['Molecular collisions are not like collisions of clay: there is no friction left to heat something else.','分子碰撞不像泥团碰撞，没有摩擦去加热别的东西。'],['Watch the energy per molecule in the next step.','到下一步观察每个分子的平均能量。'])}}},
 {id:'explore',kind:'explore',title:L('Run the gas','让气体运行'),Stage:Explore,body:L('Run it until the bars follow the curve. Then change the temperature and compare the pressure with NT/A. The bars collect the last 20 moments.','一直运行到柱形贴合曲线。然后改变温度，把压强与 NT/A 比较。柱形汇总了最近 20 个时刻。')},
 {id:'explain',kind:'explain',title:L('Averages of motion','运动的平均'),Stage:Settled,body:L('Temperature is the average kinetic energy of the molecules, up to a constant. Pressure is the momentum they deliver to each piece of wall per second.\n\nNo single molecule has a temperature. The distribution of speeds is steady although every molecule keeps changing its own.\n\nThis model is flat, so its curve is the two-dimensional form of Maxwell’s law.','温度就是分子的平均动能（差一个常数）。压强是分子每秒交给单位墙面的动量。\n\n单个分子没有温度。每个分子的速率一直在变，速率的分布却是稳定的。\n\n这个模型是平面的，所以曲线是麦克斯韦分布的二维形式。')},
 {id:'practice',kind:'practice',title:L('Variation: twice as hot','变式：温度加倍'),body:L('The gas is heated until its absolute temperature has doubled.','把气体加热到绝对温度加倍。'),
  question:{prompt:L('By what factor does the average speed grow?','平均速率变为原来的多少倍？'),choices:c2,answer:ensureChoice(closest(speedRatio(2),ks),c2),correct:L('Kinetic energy goes with the square of the speed, so twice the energy needs only √2 times the speed.','动能与速率的平方成正比，所以能量加倍只需要速率变为 √2 倍。'),hint:L('Temperature measures energy, not speed.','温度衡量的是能量，不是速率。'),
   wrong:{'1':no(['Then the energy would not have changed.','那样能量就没有变化。'],['Hotter means more kinetic energy.','更热意味着更大的动能。'],['Write ½mv² ∝ T.','写出 ½mv² ∝ T。']),'2':no(['Twice the speed is four times the energy.','速率加倍，能量就是四倍。'],['Energy grows with v².','能量随 v² 增长。'],['Solve v² = 2.','解 v² = 2。']),'4':no(['That would be sixteen times the energy.','那样能量会是十六倍。'],['Energy grows with v².','能量随 v² 增长。'],['Solve v² = 2.','解 v² = 2。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Settled,body:L('Temperature: average energy of random motion. Pressure: momentum handed to the walls.\n\nHere the molecules are hard discs without attraction. Real gases near condensation need more than this.','温度：无规则运动的平均能量。压强：交给墙壁的动量。\n\n这里的分子是没有吸引力的硬圆盘。接近液化的真实气体需要更复杂的模型。')},
]};
