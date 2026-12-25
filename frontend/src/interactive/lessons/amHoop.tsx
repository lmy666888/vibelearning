import {useMemo,useState} from 'react';
import {hoopAcceleration,hoopPotential,hoopRest} from '../../engines/mechanics';
import {solveSymplectic} from '../../engines/ode';
import {ParamSim} from '../primitives/ParamSim';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {L,Visual,ensureChoice} from './common';
import {Note,Table,closest,isZh,no,span,values} from './parts';

const D=Math.PI/180;
/** `s` = ω² in units of g/R; angles in degrees, time in √(R/g). */
export const rest=(s:number)=>hoopRest(Math.sqrt(s),1)/D;
function Explore({lang}:StageProps){
 const zh=isZh(lang),[s,setS]=useState(.5),[q,setQ]=useState(40),w=Math.sqrt(s),r=useMemo(()=>solveSymplectic('leapfrog',x=>[hoopAcceleration(x[0],w,1)],[q*D],[0],.02,1500,5),[q,w]),V=(d:number)=>hoopPotential(d*D,w,1),ys=span(-180,180,120).map(V);
 return <Visual><ParamSim lang={lang} label={zh?'旋转圆环上的珠子':'Bead on a turning hoop'} onChange={(id,v)=>id==='s'?setS(v):setQ(v)} spec={{params:[{id:'s',label:zh?'转速的平方 ω²':'Turning speed squared ω²',min:0,max:5,step:.1,value:s,unit:'g/R'},{id:'q',label:zh?'释放角度':'Release angle',min:-170,max:170,step:5,value:q,unit:'°'}],readouts:[{label:zh?'稳定位置':'Stable angle',value:rest(s),unit:'°'}],
  plot:{x:{label:zh?'离最低点的角度':'Angle from the bottom',unit:'°',min:-180,max:180},y:{label:zh?'等效势能':'Effective potential',unit:'mgR',min:Math.min(...ys)-.2,max:Math.max(...ys)+.3},series:[{id:'v',label:zh?'等效势能':'Effective potential',kind:'line',points:span(-180,180,120).map((d,i)=>[d,ys[i]])}],markers:[{x:q,y:V(q),label:zh?'释放处':'released here'}]}}}/>
  <Plot2D lang={lang} label={zh?'角度随时间的变化':'Angle against time'} spec={{x:{label:zh?'时间':'Time',unit:'√(R/g)',min:0,max:30},y:{label:zh?'角度':'Angle',unit:'°',min:-180,max:180},series:[{id:'q',label:zh?'珠子':'Bead',kind:'line',points:r.t.map((t,i)=>[t,r.q[i][0]/D])}]}}/>
  <Note id="hoop-note">{s<=1?(zh?'一个谷底：珠子围绕最低点振动。':'One valley: the bead swings around the bottom.'):(zh?`两个谷底，在 ±${rest(s).toFixed(0)}°；最低点变成了小山顶。`:`Two valleys, at ±${rest(s).toFixed(0)}°; the bottom has become a small hill.`)}</Note></Visual>;
}
export function Fork({lang}:StageProps){const zh=isZh(lang),up=span(0,5,200).map((s):[number,number]=>[s,rest(s)]);return <Visual><Plot2D lang={lang} label={zh?'稳定位置与转速':'Stable angle against speed'} spec={{x:{label:zh?'转速的平方 ω²':'Turning speed squared ω²',unit:'g/R',min:0,max:5},y:{label:zh?'稳定位置':'Stable angle',unit:'°',min:-90,max:90},series:[{id:'a',label:zh?'一侧':'one side',kind:'line',points:up},{id:'b',label:zh?'另一侧':'other side',kind:'line',points:up.map(([s,a])=>[s,-a])}]}}/></Visual>;}
export function Steps3({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption={zh?'拉格朗日方法的三步（质量 1）':'The three steps of the method (mass 1)'} head={['',zh?'旋转圆环':'Turning hoop']} rows={[[zh?'1. 选坐标':'1. Choose a coordinate',zh?'θ，离最低点的角度':'θ, the angle from the bottom'],[zh?'2. 写出 L = T − V':'2. Write L = T − V','½R²θ̇² + ½R²ω² sin²θ + gR cos θ'],[zh?'3. 欧拉–拉格朗日方程':'3. Euler–Lagrange equation','θ̈ = sin θ (ω² cos θ − g/R)']]}/></Visual>;}
const as=[0,30,60,90],c1=values(as,x=>`At ${x}°`,x=>`${x}°`),c2=values(as,x=>`At ${x}°`,x=>`${x}°`);
export const lesson:LessonDef={id:'am-hoop',title:L('Lagrange’s shortcut','拉格朗日的捷径'),lead:L('One well-chosen angle replaces a page of forces.','选对一个角度，胜过一整页受力分析。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('A bead slides without friction on a circular wire that turns about its vertical diameter. The hoop turns slowly: ω² is half of g/R.','一颗珠子在圆形金属丝上无摩擦滑动，圆环绕竖直直径旋转。圆环转得较慢：ω² 是 g/R 的一半。'),
  question:{prompt:L('Where can the bead rest stably, measured from the bottom?','珠子能稳定停在离最低点多少度的地方？'),choices:c1,answer:ensureChoice(closest(rest(.5),as),c1),correct:L('At the bottom. Slow turning does not lift it at all; it only makes the swinging slower.','在最低点。慢速旋转完全不会把它抬起来，只会让振动变慢。'),hint:L('Displace the bead a little. Which is stronger, the pull down along the wire or the outward throw?','把珠子稍微移开。沿金属丝向下的拉力和向外的“甩力”，哪个更强？'),
   wrong:Object.fromEntries(['30','60','90'].map(k=>[k,no(['It would slide back down.','它会滑回去。'],['The outward throw beats gravity only when ω² is greater than g/R.','只有当 ω² 大于 g/R 时，向外的甩力才胜过重力。'],['Set ω² to 0.5 in the next step and release it there.','到下一步把 ω² 设为 0.5，在那里释放。'])]))}},
 {id:'explore',kind:'explore',title:L('Turn it faster','转得更快'),Stage:Explore,body:L('Raise ω² slowly past 1 and watch the valley split in two. Release the bead at different angles.','慢慢把 ω² 提高到超过 1，看谷底如何一分为二。从不同角度释放珠子。')},
 {id:'explain',kind:'explain',title:L('Three steps, no forces','三步，不用分析力'),Stage:Steps3,body:L('The push of the wire on the bead never appears, because it does no work along the wire.\n\nThe part of L without θ̇ acts like a potential (per unit mass): V = −gR cos θ − ½R²ω² sin²θ. Its valleys are the stable places: θ = 0 up to ω² = g/R, then cos θ = g / (Rω²).','金属丝对珠子的推力从不出现，因为它沿金属丝方向不做功。\n\nL 中不含 θ̇ 的部分就像一个势能（按单位质量计）：V = −gR cos θ − ½R²ω² sin²θ。它的谷底就是稳定位置：ω² 不超过 g/R 时为 θ = 0，之后 cos θ = g / (Rω²)。')},
 {id:'practice',kind:'practice',title:L('Variation: twice the critical value','变式：临界值的两倍'),body:L('Now ω² is 2 g/R.','现在 ω² 等于 2 g/R。'),
  question:{prompt:L('Where does the bead rest stably?','珠子稳定停在哪里？'),choices:c2,answer:ensureChoice(closest(rest(2),as),c2),correct:L('cos θ = g / (Rω²) = ½, so θ = 60°, on either side. It reaches 90° only at unlimited speed.','cos θ = g / (Rω²) = ½，所以 θ = 60°，两侧都可以。只有转速无限大时才到 90°。'),hint:L('Set the bracket ω² cos θ − g/R to zero.','令括号 ω² cos θ − g/R 等于零。'),
   wrong:{'0':no(['The bottom is now a hill.','最低点现在是山顶。'],['Any small push makes the bead leave it.','稍微一推，珠子就会离开。'],['Set ω² to 2 in the explore step.','到探索一步把 ω² 设为 2。']),'30':no(['cos 30° is 0.87, not 0.5.','cos 30° 是 0.87，不是 0.5。'],['The condition is cos θ = g / (Rω²).','条件是 cos θ = g / (Rω²)。'],['Which angle has a cosine of ½?','哪个角的余弦是 ½？']),'90':no(['Gravity still pulls it down.','重力仍把它往下拉。'],['cos θ = 0 needs an unlimited ω.','cos θ = 0 需要无限大的 ω。'],['Which angle has a cosine of ½?','哪个角的余弦是 ½？'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Fork,body:L('Choose coordinates that respect the constraints, write T − V, differentiate. The rest is mathematics.\n\nThe fork in this curve is called a bifurcation. The hoop is kept at constant speed by a motor, so the energy of the bead alone is not conserved.','选择符合约束的坐标，写出 T − V，求导，剩下的就是数学。\n\n曲线上的分叉叫作分岔。圆环由电机保持匀速，所以珠子自身的能量并不守恒。')},
]};
