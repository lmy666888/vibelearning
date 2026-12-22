import {useMemo,useState} from 'react';
import {pendulumEnergy,pendulumPeriod} from '../../engines/mechanics';
import {solveSymplectic} from '../../engines/ode';
import {ParamSim} from '../primitives/ParamSim';
import type {LessonDef,StageProps} from '../player/types';
import {L,Visual,choice,ensureChoice} from './common';
import {Note,Table,closest,isZh,no,span,values} from './parts';

const D=Math.PI/180;
export const ratio=(deg:number)=>pendulumPeriod(deg*D)/pendulumPeriod(1e-6);
export const kind=(theta:number,w:number)=>{const e=pendulumEnergy(theta,w);return Math.abs(e-1)<1e-9?'edge':e<1?'swing':'turn';};
/** Level curves of the energy: ω = ±√(2(E + cos θ)). */
const contours=[-.75,-.25,.4,1,1.8,3].flatMap(E=>[1,-1].flatMap(s=>[...span(-Math.PI,Math.PI,160).map((q):[number,number|null]=>{const v=2*(E+Math.cos(q));return [q/D,v>=-1e-12?s*Math.sqrt(Math.max(0,v)):null];}),[180,null] as [number,null]]));
const wrap=(q:number)=>((q+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
/** Units: length and g are 1, so time is in √(l/g). */
export function track(deg:number,w:number,time=20){const r=solveSymplectic('leapfrog',q=>[-Math.sin(q[0])],[deg*D],[w],.01,time*100,4),out:[number,number|null][]=[];r.q.forEach(([q],i)=>{const x=wrap(q)/D;if(out.length&&Math.abs(x-out.at(-1)![0])>180)out.push([x,null]);out.push([x,r.v[i][0]]);});return out;}
function Explore({lang}:StageProps){
 const zh=isZh(lang),[deg,setDeg]=useState(60),[w,setW]=useState(0),line=useMemo(()=>track(deg,w),[deg,w]),k=kind(deg*D,w),top=k==='swing'?Math.acos(Math.max(-1,-pendulumEnergy(deg*D,w))):null;
 return <Visual><ParamSim lang={lang} label={zh?'单摆的相空间':'Phase space of a pendulum'} onChange={(id,v)=>id==='q'?setDeg(v):setW(v)} spec={{params:[{id:'q',label:zh?'起始角度':'Starting angle',min:-175,max:175,step:5,value:deg,unit:'°'},{id:'w',label:zh?'起始角速度':'Starting angular speed',min:-3,max:3,step:.1,value:w,unit:'√(g/l)'}],readouts:[{label:zh?'能量':'Energy',value:pendulumEnergy(deg*D,w),unit:'mgl'},...(top?[{label:zh?'最大角度':'Largest angle',value:top/D,unit:'°'},...(top>1e-3?[{label:zh?'周期 / 小摆动周期':'Period / small-swing period',value:ratio(top/D)}]:[])]:[])],
  plot:{x:{label:zh?'角度':'Angle',unit:'°',min:-180,max:180},y:{label:zh?'角速度':'Angular speed',unit:'√(g/l)',min:-3.4,max:3.4},series:[{id:'you',label:zh?'这次运动':'This motion',kind:'line',points:line},{id:'e',label:zh?'等能量线':'Lines of equal energy',kind:'line',points:contours}],markers:[{x:deg,y:w,label:zh?'起点':'start'}]}}}/>
  <Note id="phase-note">{k==='swing'?(zh?'来回摆动：闭合的回路。':'It swings back and forth: a closed loop.'):k==='turn'?(zh?'整圈转动：曲线从一侧一直走到另一侧。':'It turns over and over: the curve runs from side to side.'):(zh?'正好在分界线上：它会慢慢趋近最高点，永远到不了。':'Exactly on the border: it creeps up to the top and never arrives.')}</Note></Visual>;
}
function Periods({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption={zh?'周期随摆幅的变化':'Period against size of the swing'} head={[zh?'最大角度':'Largest angle',zh?'周期 / 小摆动周期':'Period / small-swing period']} rows={[10,45,90,150,170,179].map(a=>[`${a}°`,ratio(a).toFixed(3)])}/></Visual>;}
const rs=[.5,1,2.4],c1=values(rs,x=>x===1?'The same':Number(x)<1?'About half as long':`About ${x} times as long`,x=>x===1?'一样长':Number(x)<1?'大约一半':`大约 ${x} 倍`),c2=[choice('swing','It swings back','会摆回来'),choice('turn','It turns over the top','会越过最高点'),choice('edge','It stops upside down','会倒立停住')];
export const lesson:LessonDef={id:'am-phase-space',title:L('Every motion on one map','一张图看尽所有运动'),lead:L('Phase space shows all the motions of a pendulum at once.','相空间能同时展示单摆的所有运动。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('A pendulum on a rigid rod is released at rest from 170°, almost upside down. For small swings the period does not depend on the size of the swing.','用刚性杆做的单摆从 170° 处静止释放，几乎是倒立。小幅摆动时，周期与摆幅无关。'),
  question:{prompt:L('How long is its period, compared with small swings?','与小摆动相比，它的周期有多长？'),choices:c1,answer:ensureChoice(closest(ratio(170),rs),c1),correct:L(`${ratio(170).toFixed(2)} times as long: near the top the pull along the arc is weak, so it lingers there.`,`是小摆动的 ${ratio(170).toFixed(2)} 倍：在最高点附近，沿圆弧方向的力很弱，所以它在那里停留很久。`),hint:L('How strongly is it pulled back when it is almost upside down?','几乎倒立时，把它拉回来的力有多大？'),
   wrong:{'0.5':no(['It moves faster at the bottom, but lingers at the top.','它在底部更快，但在顶部停留更久。'],['The slow part takes longer than the fast part saves.','慢的部分多花的时间超过快的部分省下的。'],['Look at the readout for 170° in the next step.','到下一步看 170° 的读数。']),'1':no(['That holds only for small swings.','那只对小摆动成立。'],['The restoring force grows with sin θ, not with θ.','恢复力随 sin θ 而不是 θ 增长。'],['Compare 10° and 170° in the next step.','到下一步比较 10° 与 170°。'])}}},
 {id:'explore',kind:'explore',title:L('Walk through the map','在图上走一走'),Stage:Explore,body:L('Each point is a state: angle and angular speed. Each curve is a motion. Find a closed loop, a motion that turns over, and the border between them.','每个点是一个状态：角度和角速度。每条曲线是一种运动。找到一个闭合回路、一种整圈转动，以及它们的分界线。')},
 {id:'explain',kind:'explain',title:L('Why curves never cross','曲线为什么不相交'),Stage:Periods,body:L('The present state fixes the whole future, so two different curves cannot pass through the same point.\n\nWithout friction the energy is constant, so a motion stays on its line of equal energy. The line with energy mgl, called the separatrix, divides swinging from turning over.\n\nAreas on this map keep their size as time passes (Liouville’s theorem).','当前状态决定了整个未来，所以两条不同的曲线不可能经过同一点。\n\n没有摩擦时能量不变，运动始终留在自己的等能量线上。能量为 mgl 的那条线叫分界线，把摆动和整圈转动分开。\n\n随着时间推移，这张图上的面积保持不变（刘维尔定理）。')},
 {id:'practice',kind:'practice',title:L('Variation: a push at the bottom','变式：在最低点推一下'),body:L('The pendulum hangs at rest and gets a push to an angular speed of 2.1 √(g/l).','单摆静止下垂，被推了一下，角速度达到 2.1 √(g/l)。'),
  question:{prompt:L('What happens?','会发生什么？'),choices:c2,answer:ensureChoice(kind(0,2.1),c2),correct:L(`Its energy is ${pendulumEnergy(0,2.1).toFixed(2)} mgl, above the ${1} mgl needed at the top. The border is at a speed of exactly 2.`,`它的能量是 ${pendulumEnergy(0,2.1).toFixed(2)} mgl，超过到达最高点所需的 1 mgl。分界处的角速度正好是 2。`),hint:L('Energy: ½ω² − cos θ. How much is needed at θ = 180°?','能量：½ω² − cos θ。在 θ = 180° 处需要多少？'),
   wrong:{swing:no(['It has enough energy for the top.','它有足够的能量到达最高点。'],['½ · 2.1² − 1 is greater than 1.','½ · 2.1² − 1 大于 1。'],['Set the angle to 0 and the speed to 2.1 in the explore step.','到探索一步把角度设为 0、角速度设为 2.1。']),edge:no(['That needs exactly 2.','那需要正好等于 2。'],['Here some speed is left at the top.','这里到达最高点时仍有剩余速度。'],['Compare 2.0 and 2.1 in the explore step.','到探索一步比较 2.0 与 2.1。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Periods,body:L('A state is a point, a motion is a curve, and the energy sorts the curves.\n\nThe map is this simple because a pendulum has one angle. Two coupled pendulums need four dimensions, and there chaos becomes possible.','状态是点，运动是曲线，能量把曲线分类。\n\n这张图之所以简单，是因为单摆只有一个角度。两个耦合的摆需要四维相空间，那里就可能出现混沌。')},
]};
