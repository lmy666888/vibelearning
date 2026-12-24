import {useState} from 'react';
import {overshoot,secondOrder,settling} from '../../engines/control';
import {ParamSim} from '../primitives/ParamSim';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Table,isZh,no,span,values} from './parts';

export const times={weak:settling(.1,2),medium:settling(.7,2),strong:settling(4,2)};
const quickest=(Object.keys(times) as (keyof typeof times)[]).reduce((a,b)=>times[b]<times[a]?b:a);
const fs=[2,4,8];
/** Factor for the spring stiffness that halves the settling time at equal damping ratio; ω grows like its root. */
export const stiffer=fs.reduce((a,b)=>{const at=(f:number)=>Math.abs(settling(.7,2*Math.sqrt(f))/times.medium-.5);return at(b)<at(a)?b:a;});
function Explore({lang}:StageProps){
 const zh=isZh(lang),[z,setZ]=useState(.2),[w,setW]=useState(2),T=12;
 return <><Visual><ParamSim lang={lang} label={zh?'从 0 走到 1':'Moving from 0 to 1'} onChange={(id,v)=>id==='z'?setZ(v):setW(v)} spec={{params:[{id:'z',label:zh?'阻尼比 ζ':'Damping ratio ζ',min:.05,max:3,step:.05,value:z},{id:'w',label:zh?'固有频率 ω':'Natural frequency ω',min:1,max:5,step:.5,value:w,unit:'1/s'}],readouts:[{label:zh?'过冲':'Overshoot',value:100*overshoot(z),unit:'%'},{label:zh?'稳定时间（误差保持在 5% 以内）':'Settling time (stays within 5 %)',value:settling(z,w),unit:'s'}],plot:{x:{label:zh?'时间':'Time',unit:'s',min:0,max:T},y:{label:zh?'位置':'Position',min:0,max:2},series:[{id:'y',label:zh?'位置':'Position',kind:'line',points:span(0,T,300).map(t=>[t,secondOrder(z,w,t)])},{id:'u',label:zh?'+5%':'+5 %',kind:'line',points:[[0,1.05],[T,1.05]]},{id:'l',label:zh?'−5%':'−5 %',kind:'line',points:[[0,.95],[T,.95]]}]}}}/></Visual>
  <Controls label={zh?'结果':'Outcome'}><Note id="damping-note">{z<1?(zh?'欠阻尼：越过目标后来回摆动。':'Underdamped: it passes the target and swings.'):z===1?(zh?'临界阻尼：不越过目标的最快方式。':'Critically damped: the fastest way without passing the target.'):(zh?'过阻尼：慢慢爬向目标。':'Overdamped: it creeps towards the target.')}</Note></Controls></>;
}
function Rows({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption={zh?'ω = 2/s 时':'For ω = 2/s'} head={['ζ',zh?'过冲':'Overshoot',zh?'稳定时间 (s)':'Settling time (s)']} rows={[.1,.3,.5,.7,1,2,4].map(z=>[z,`${(100*overshoot(z)).toFixed(0)}%`,settling(z,2).toFixed(1)])}/></Visual>;}
const c1=[choice('weak','Weak: the door moves fastest','弱：门动得最快'),choice('medium','Medium','中等'),choice('strong','Strong: nothing swings','强：完全不摆动')],c2=values(fs,x=>`${x} times`,x=>`${x} 倍`);
export const lesson:LessonDef={id:'ct-damping',title:L('The door that closes best','关得最好的门'),lead:L('Between slamming and creeping there is a setting that is quickest to come to rest.','在猛撞和慢爬之间，有一个最快停稳的设置。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('A swing door is pulled to the middle by a spring. A damper slows it down, and its strength can be adjusted. The door should come to rest in the middle as soon as possible.','弹簧把一扇摆门拉向中间，阻尼器让它减速，强度可以调节。希望门尽快在中间停稳。'),
  question:{prompt:L('Which damping do you choose?','应该选择怎样的阻尼？'),choices:c1,answer:ensureChoice(quickest,c1),correct:L('Medium. A weak damper lets the door swing for a long time; a strong one makes it creep. The best value allows a small overshoot of about 5 %.','中等。阻尼太弱，门会摆很久；太强，门会慢慢爬。最佳值允许约 5% 的小过冲。'),hint:L('What does the door do with a damper full of honey?','如果阻尼器里装满蜂蜜，门会怎样？'),
   wrong:{weak:no(['It is quick to arrive, not to stay.','到得快，但停不住。'],['It passes the middle and swings to and fro.','它越过中间，来回摆动。'],['Set ζ = 0.1 in the next step.','到下一步设 ζ = 0.1。']),strong:no(['No swinging, but much too slow.','不摆动，但太慢了。'],['The spring has to push the door through the strong damper.','弹簧要顶着很强的阻尼推门。'],['Set ζ = 3 in the next step.','到下一步设 ζ = 3。'])}}},
 {id:'explore',kind:'explore',title:L('Adjust the damper','调节阻尼'),Stage:Explore,body:L('Find the damping ratio with the shortest settling time. Then change ω: does the best ζ change?','找出稳定时间最短的阻尼比。然后改变 ω：最佳的 ζ 会变吗？')},
 {id:'explain',kind:'explain',title:L('Two numbers','两个数'),Stage:Rows,body:L('Many systems with inertia, a restoring force and friction obey the same equation: doors, car suspensions, positioning motors. Two numbers describe them.\n\nω tells how fast everything happens. ζ tells the shape: below 1 it swings, at 1 it just does not, above 1 it creeps. Changing ω only stretches the time axis.','许多同时具有惯性、回复力和摩擦的系统都遵循同一个方程：门、汽车悬架、定位电机。两个数就能描述它们。\n\nω 决定一切发生得多快。ζ 决定形状：小于 1 会摆动，等于 1 恰好不摆动，大于 1 则慢爬。改变 ω 只是拉伸时间轴。')},
 {id:'practice',kind:'practice',title:L('Variation: twice as quick','变式：快一倍'),body:L('The door should settle in half the time, with the same shape of the movement. You exchange the spring and adjust the damper to keep ζ. The natural frequency is ω = √(stiffness / mass).','希望门用一半的时间停稳，运动的形状不变。你更换弹簧，并调节阻尼器以保持 ζ 不变。固有频率为 ω = √(刚度 / 质量)。'),
  question:{prompt:L('How much stiffer must the spring be?','弹簧的刚度要变为几倍？'),choices:c2,answer:ensureChoice(String(stiffer),c2),correct:L('4 times. ω has to double, and it grows only with the square root of the stiffness.','4 倍。ω 必须加倍，而它只随刚度的平方根增长。'),hint:L('By what factor must ω change?','ω 要变为几倍？'),
   wrong:{'2':no(['That raises ω only by 1.41.','那只让 ω 变为 1.41 倍。'],['The time is proportional to 1/ω.','时间与 1/ω 成正比。'],['Solve √f = 2.','解 √f = 2。']),'8':no(['More than needed.','超过了需要。'],['√8 is about 2.8.','√8 约为 2.8。'],['Solve √f = 2.','解 √f = 2。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Rows,body:L('A damping ratio near 0.7 settles quickest within 5 %. Where any overshoot is dangerous, as with a robot near a wall, take ζ = 1 or more.\n\nReal doors also have dry friction and air resistance, which this linear model leaves out.','阻尼比约 0.7 时，最快稳定在 5% 以内。如果任何过冲都有危险，例如机器人靠近墙壁，就取 ζ = 1 或更大。\n\n真实的门还有干摩擦和空气阻力，这个线性模型没有考虑。')},
]};
