import {MATH_KEY,validateMath} from '../../math/state';
import {breaks,families,valueAt,type Family,type FunctionModel} from '../../math/core/functions';
import type {Limit} from '../../math/core/functions';
import {sampleCurve} from '../../math/visualization/scene';
import type {Localized} from '../../platform/domain/contracts';
import {formatValue} from '../format';
import {line} from '../labs/draw';
import {T} from '../lessons/write';
import type {Knob} from '../sims/sim';
import {earlier,type View} from './plane';

/** The part that the units on curves share: which curve it is and how it was moved and stretched. */
export interface Curve {f:Family;A:number;k:number;b:number;c:number}
export const CURVE_LIMITS={A:[-10,10],k:[-5,5],b:[-10,10],c:[-10,10]} as const,CURVE_LISTS={f:families};
export const BASIC:Curve={f:'quadratic',A:1,k:1,b:0,c:0};
export const model=(p:Curve):FunctionModel=>({family:p.f,amplitude:p.A,scale:p.k,shift:p.b,offset:p.c});
export const at=(p:Curve,x:number)=>valueAt(model(p),x);
export const w=(x:number|null)=>x===null?'—':formatValue(Math.abs(x)<1e-9?0:x);
/** For sentences: a number, or the words for a missing one. */
export const orNone=(x:number|null):Localized=>x===null?T('no value','没有值'):T(w(x),w(x));
export const FAMILY:Record<Family,string>={constant:'1',linear:'x',quadratic:'x²',cubic:'x³',sin:'sin x',cos:'cos x',exp:'eˣ',log:'ln x',absolute:'|x|',reciprocal:'1/x',removable:'(x² − 1)/(x − 1)',jump:'sign x'};
/** The rule as one would write it by hand, for example −(x + 2)² + 3. */
export function rule(p:Curve):string{
 const plus=(n:number)=>n===0?'':n>0?` + ${w(n)}`:` − ${w(-n)}`;if(p.A===0)return `y = ${w(p.c)}`;
 const shifted=p.b===0?'x':`x${plus(-p.b)}`,u=p.k===0?'0':p.k===1?shifted:`${p.k===-1?'−':w(p.k)}${p.b===0?'x':`(${shifted})`}`,whole=/^x$|^0$/.test(u)?u:`(${u})`;
 const body:Record<Family,string>={constant:'1',linear:whole,quadratic:`${whole}²`,cubic:`${whole}³`,sin:`sin ${whole}`,cos:`cos ${whole}`,exp:`exp ${whole}`,log:`ln ${whole}`,absolute:`|${u}|`,reciprocal:`1/${whole}`,removable:`(${whole}² − 1)/(${whole} − 1)`,jump:`sign ${whole}`};
 if(p.f==='constant')return `y = ${w(p.A+p.c)}`;
 if(p.f==='linear'&&p.A===1)return `y = ${u}${plus(p.c)}`;
 return `y = ${p.A===1?'':p.A===-1?'−':`${w(p.A)} · `}${body[p.f]}${plus(p.c)}`;
}
export const curveKnobs=<P extends Curve>():Record<'f'|'A'|'k'|'b'|'c',Knob<P>>=>({
 f:{id:'f',more:true,name:T('Kind of curve','曲线的种类'),options:families.map(f=>[f,T(FAMILY[f],FAMILY[f])] as const),pick:p=>p.f,choose:(p,f)=>({...p,f:f as Family})},
 A:{id:'A',name:T('Stretch upwards','上下拉伸'),min:-10,max:10,step:.25,get:p=>p.A,put:(p,A)=>({...p,A})},
 k:{id:'k',name:T('Squeeze sideways','左右压缩'),min:-5,max:5,step:.25,get:p=>p.k,put:(p,k)=>({...p,k})},
 b:{id:'b',name:T('Move right','向右移动'),min:-10,max:10,step:.25,get:p=>p.b,put:(p,b)=>({...p,b})},
 c:{id:'c',name:T('Move up','向上移动'),min:-10,max:10,step:.25,get:p=>p.c,put:(p,c)=>({...p,c})},
});
export const curveProblem=(p:Curve)=>p.k!==0&&Math.abs(p.k)<.05?T('Squeeze by at least 0.05, or choose 0.','左右压缩至少是 0.05，或者选 0。'):null;
/** The curve inside a picture, broken where it has no value. */
export const drawn=(p:Curve,v:View,slope=false)=>sampleCurve(model(p),{cx:(v.box.x0+v.box.x1)/2,cy:0,spanX:Math.min(80,v.box.x1-v.box.x0),spanY:10},slope).map(c=>line(c.points.map(q=>[v.X(q.x),Math.max(-3000,Math.min(4000,v.Y(q.y)))] as const))).join('');
export const hole=(p:Curve)=>p.f==='removable'&&p.k!==0&&p.A!==0?{x:breaks(model(p))[0],y:2*p.A+p.c}:null;
export const old=()=>earlier(MATH_KEY,validateMath);
export const oldCurve=(m:FunctionModel):Curve=>({f:m.family,A:m.amplitude,k:m.scale,b:m.shift,c:m.offset});
export const curveFacts={family:'quadratic',amplitude:1,scale:1,shift:0,offset:0,a:1,h:1,lower:0,upper:2,subdivisions:8,probe:1};
export const limitWords=(l:Limit):Localized=>l.kind==='finite'?T(w(l.value),w(l.value)):l.kind==='positive_infinity'?T('rises without end','无限上升'):l.kind==='negative_infinity'?T('falls without end','无限下降'):l.kind==='outside_domain'?T('no curve there','那里没有曲线'):T('none','不存在');
