/** Linear feedback loops, a digital PID controller with limits, and a pendulum balanced on a cart. */
import {eigenvalues,type Complex} from './linalg';
export class ControlError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new ControlError(code);};
/** Coefficients from the highest power down. */
export type Poly=number[];
export const polyMul=(a:Poly,b:Poly):Poly=>{const r=Array(a.length+b.length-1).fill(0) as number[];a.forEach((x,i)=>b.forEach((y,j)=>{r[i+j]+=x*y;}));return r;};
export const polyAdd=(a:Poly,b:Poly):Poly=>{const n=Math.max(a.length,b.length);return Array.from({length:n},(_,i)=>(a[i-n+a.length]??0)+(b[i-n+b.length]??0));};
/** Roots from the companion matrix. */
export function roots(p:Poly):Complex[]{const q=p.slice(p.findIndex(v=>v!==0));need(q.length>0&&q.length<=9&&q.every(Number.isFinite),'polynomial');if(q.length===1)return [];const n=q.length-1;return eigenvalues(Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===0?-q[j+1]/q[0]:+(i===j+1))));}
/** Closed loop with gain K around num/den and unit feedback. */
export const closedPoles=(num:Poly,den:Poly,K:number)=>roots(polyAdd(den,num.map(v=>v*K)));
export const stable=(poles:readonly Complex[])=>poles.every(p=>p.re<-1e-9);
/** Largest gain up to `max` for which the closed loop is stable, for loops that are stable at small gain and lose it once. */
export function criticalGain(num:Poly,den:Poly,max=1e4):number{need(stable(closedPoles(num,den,1e-3)),'unstable_at_start');let lo=1e-3,hi=max;if(stable(closedPoles(num,den,hi)))return Infinity;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(stable(closedPoles(num,den,m)))lo=m;else hi=m;}return (lo+hi)/2;}
/** Response of num/den to a unit step from rest, RK4 on the controllable form. */
export function stepResponse(num:Poly,den:Poly,T:number,n=400,sub=8):{t:number;y:number}[]{
 const d=den.slice(den.findIndex(v=>v!==0)),k=d.length-1;need(k>=1&&num.length<=k&&T>0,'transfer');const a=d.slice(1).map(v=>v/d[0]),b=[...Array(k-num.length).fill(0) as number[],...num].map(v=>v/d[0]),h=T/n/sub,f=(x:number[])=>x.map((_,i)=>i<k-1?x[i+1]:1-x.reduce((s,v,j)=>s+a[k-1-j]*v,0));
 let x=Array(k).fill(0) as number[];const out=[{t:0,y:0}],move=(u:number[],v:number[],s:number)=>u.map((q,i)=>q+s*v[i]);
 for(let i=1;i<=n;i++){for(let q=0;q<sub;q++){const k1=f(x),k2=f(move(x,k1,h/2)),k3=f(move(x,k2,h/2)),k4=f(move(x,k3,h));x=x.map((v,j)=>v+h/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j]));}out.push({t:T*i/n,y:x.reduce((s,v,j)=>s+b[k-1-j]*v,0)});}return out;
}
/** Unit step of ω²/(s² + 2ζωs + ω²). */
export function secondOrder(zeta:number,w:number,t:number):number{need(zeta>=0&&w>0,'second_order');if(t<=0)return 0;
 if(Math.abs(zeta-1)<1e-7)return 1-Math.exp(-w*t)*(1+w*t);if(zeta<1){const d=w*Math.sqrt(1-zeta*zeta);return 1-Math.exp(-zeta*w*t)*(Math.cos(d*t)+zeta*w/d*Math.sin(d*t));}
 const r=w*Math.sqrt(zeta*zeta-1),p=-zeta*w+r,q=-zeta*w-r;return 1+(q*Math.exp(p*t)-p*Math.exp(q*t))/(p-q);}
export const overshoot=(zeta:number)=>zeta>=1?0:Math.exp(-Math.PI*zeta/Math.sqrt(1-zeta*zeta));
/** Last time the response is further than `band` from 1. */
export function settling(zeta:number,w:number,band=.05):number{const T=60/w*Math.max(1,2*zeta,.1/Math.max(zeta,.02)),n=20000;for(let i=n;i>0;i--)if(Math.abs(secondOrder(zeta,w,T*i/n)-1)>band)return T*i/n;return 0;}

export interface Gains {kp:number;ki:number;kd:number}
export interface PidState {sum:number;last:number|null}
/** One controller step. The integral stops while the output is limited and the error would push it further, if `guard` is on. The derivative acts on the measurement, so a jump of the target gives no kick. */
export function pid(g:Gains,s:PidState,target:number,value:number,dt:number,[lo,hi]:readonly [number,number],guard=true):{u:number;raw:number;state:PidState}{
 need(dt>0&&hi>lo,'pid');const e=target-value,slope=s.last===null?0:(value-s.last)/dt,sum=s.sum+e*dt,raw=g.kp*e+g.ki*sum-g.kd*slope,u=Math.min(hi,Math.max(lo,raw)),hold=guard&&((raw>hi&&e>0)||(raw<lo&&e<0));return {u,raw,state:{sum:hold?s.sum:sum,last:value}};
}
/** A small oven: the heater (0–100 %) warms the plate, the plate warms the sensor, and heat leaks to the room. */
export const OVEN={room:20,/** Rise above the room at full power, °C. */full:200,/** Time constants of plate and sensor, s. */plate:60,sensor:8};
export interface OvenPoint {t:number;value:number;power:number}
export function oven(g:Gains,target:number|((t:number)=>number),T:number,{guard=true,load=0,dt=.5}:{guard?:boolean;/** Extra heat loss as a drop of the final temperature, °C, from half time on. */load?:number;dt?:number}={}):OvenPoint[]{
 const n=Math.round(T/dt);need(n>0&&n<=20000,'oven');let plate=OVEN.room,value=OVEN.room,s:PidState={sum:0,last:null};const out:OvenPoint[]=[],a=1-Math.exp(-dt/OVEN.plate),b=1-Math.exp(-dt/OVEN.sensor);
 for(let i=0;i<=n;i++){const t=i*dt,r=pid(g,s,typeof target==='number'?target:target(t),value,dt,[0,100],guard);s=r.state;out.push({t,value,power:r.u});plate+=a*(OVEN.room+OVEN.full*r.u/100-(t>=T/2?load:0)-plate);value+=b*(plate-value);}return out;
}

/** Cart (kg) with a point mass (kg) on a light rod (m). Angles in rad from upright; force in N to the right. */
export const CART={M:1,m:.2,l:.5,g:9.81,limit:20,track:2};
export type CartState=[x:number,v:number,angle:number,rate:number];
export function cartRates([,v,a,w]:CartState,F:number):CartState{const {M,m,l,g}=CART,s=Math.sin(a),c=Math.cos(a),acc=(F+m*s*(l*w*w-g*c))/(M+m*s*s);return [v,acc,w,(g*s-acc*c)/l];}
export const cartEnergy=([,v,a,w]:CartState)=>{const {M,m,l,g}=CART;return M*v*v/2+m*((v+l*w*Math.cos(a))**2+(l*w*Math.sin(a))**2)/2+m*g*l*Math.cos(a);};
export function moveCart(s:CartState,F:number,h:number):CartState{const go=(k:CartState,q:number)=>s.map((v,i)=>v+q*k[i]) as CartState,a=cartRates(s,F),b=cartRates(go(a,h/2),F),c=cartRates(go(b,h/2),F),d=cartRates(go(c,h),F);return s.map((v,i)=>v+h/6*(a[i]+2*b[i]+2*c[i]+d[i])) as CartState;}
/** Smallest proportional gain (N/rad) that can hold the rod up at all. */
export const criticalKp=()=>(CART.M+CART.m)*CART.g;
export interface BalanceSetup extends Gains {/** Starting tilt, degrees. */tilt:number;/** Steady sideways force on the cart, N. */push:number;/** Also bring the cart back to the middle. */centre:boolean}
export interface BalancePoint {t:number;x:number;angle:number;force:number}
export interface BalanceRun {points:BalancePoint[];end:'time'|'fell'|'track'}
/** Tilt asked for per metre away from the middle and per m/s, rad. */
export const CENTRE={x:.08,v:.12};
/** Digital controller at 100 Hz, force held between samples. Ends when the rod is 60° from upright or the cart hits a stop. */
export function balance(q:BalanceSetup,T=10,dt=.01):BalanceRun{
 need([q.kp,q.ki,q.kd].every(v=>v>=0)&&Math.abs(q.tilt)<=60&&T>0&&T<=60,'balance');let s:CartState=[0,0,q.tilt*Math.PI/180,0],sum=0;const points:BalancePoint[]=[],n=Math.round(T/dt);
 for(let i=0;i<=n;i++){const lean=q.centre?CENTRE.x*s[0]+CENTRE.v*s[1]:0,e=s[2]+lean,raw=q.kp*e+q.ki*sum+q.kd*s[3],F=Math.max(-CART.limit,Math.min(CART.limit,raw));if(Math.abs(raw)<CART.limit||raw*e<0)sum+=e*dt;
  points.push({t:i*dt,x:s[0],angle:s[2]*180/Math.PI,force:F});if(Math.abs(s[2])>=Math.PI/3)return {points,end:'fell'};if(Math.abs(s[0])>CART.track)return {points,end:'track'};for(let k=0;k<4;k++)s=moveCart(s,F+q.push,dt/4);}
 return {points,end:'time'};
}
/** Largest value of |f| over the last `seconds` of a run. */
export const tail=(r:BalanceRun,f:(p:BalancePoint)=>number,seconds=2)=>{const end=r.points.at(-1)!.t;return Math.max(...r.points.filter(p=>p.t>=end-seconds-1e-9).map(p=>Math.abs(f(p))));};
