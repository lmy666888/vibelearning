/**
 * Initial value problems y' = f(t, y). Pure and deterministic: the same call always gives the same numbers,
 * and every result is plain JSON. Fixed-step Euler, midpoint and RK4; adaptive Dormand–Prince 5(4);
 * symplectic integrators for separable mechanics (q' = v, v' = a(q)).
 * Not for stiff systems: the adaptive solver then reports `max_steps` instead of returning a wrong curve.
 */
export type Rhs=(t:number,y:readonly number[])=>number[];
export interface Trajectory {t:number[];y:number[][]}
export type OdeStatus='ok'|'max_steps'|'step_underflow'|'non_finite';
export interface OdeResult extends Trajectory {status:OdeStatus;accepted:number;rejected:number;evaluations:number}
export type FixedMethod='euler'|'midpoint'|'rk4';

export class OdeError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new OdeError(code);};
const finite=(y:readonly number[])=>y.every(Number.isFinite);
/** y + h Σ cᵢ kᵢ */
const combine=(y:readonly number[],h:number,c:readonly number[],k:readonly (readonly number[])[])=>y.map((v,i)=>{let s=0;for(let j=0;j<c.length;j++)if(c[j])s+=c[j]*k[j][i];return v+h*s;});

export function fixedStep(method:FixedMethod,f:Rhs,t:number,y:readonly number[],h:number):number[]{
 const k1=f(t,y);
 if(method==='euler')return combine(y,h,[1],[k1]);
 const k2=f(t+h/2,combine(y,h,[.5],[k1]));
 if(method==='midpoint')return combine(y,h,[0,1],[k1,k2]);
 const k3=f(t+h/2,combine(y,h,[0,.5],[k1,k2])),k4=f(t+h,combine(y,h,[0,0,1],[k1,k2,k3]));
 return combine(y,h,[1/6,1/3,1/3,1/6],[k1,k2,k3,k4]);
}
/** `steps` equal steps from t0. Times are computed as t0 + i·h, so they do not accumulate rounding. */
export function solveFixed(method:FixedMethod,f:Rhs,t0:number,y0:readonly number[],h:number,steps:number):OdeResult{
 need(Number.isFinite(t0)&&finite(y0)&&y0.length>0,'initial_state');need(Number.isFinite(h)&&h!==0,'step');need(Number.isInteger(steps)&&steps>=1&&steps<=1e6,'steps');
 const t=[t0],y=[[...y0]],per={euler:1,midpoint:2,rk4:4}[method];
 for(let i=0;i<steps;i++){const n=fixedStep(method,f,t[i],y[i],h);if(!finite(n))return {t,y,status:'non_finite',accepted:i,rejected:0,evaluations:(i+1)*per};t.push(t0+(i+1)*h);y.push(n);}
 return {t,y,status:'ok',accepted:steps,rejected:0,evaluations:steps*per};
}

// Dormand & Prince (1980), 5(4) pair with first-same-as-last.
const C=[0,1/5,3/10,4/5,8/9,1,1],A=[[],[1/5],[3/40,9/40],[44/45,-56/15,32/9],[19372/6561,-25360/2187,64448/6561,-212/729],[9017/3168,-355/33,46732/5247,49/176,-5103/18656],[35/384,0,500/1113,125/192,-2187/6784,11/84]];
const E=[71/57600,0,-71/16695,71/1920,-17253/339200,22/525,-1/40];
export interface AdaptiveOptions {rtol?:number;atol?:number;maxStep?:number;maxSteps?:number;
 /** Times to report, increasing in the direction of integration. The solver lands on them exactly. Default: every accepted step. */
 at?:readonly number[]}
export function solveAdaptive(f:Rhs,t0:number,y0:readonly number[],t1:number,o:AdaptiveOptions={}):OdeResult{
 const {rtol=1e-6,atol=1e-9,maxStep=Infinity,maxSteps=100_000,at}=o,dir=Math.sign(t1-t0);
 need(Number.isFinite(t0)&&Number.isFinite(t1)&&dir!==0,'interval');need(finite(y0)&&y0.length>0,'initial_state');need(rtol>=1e-13&&atol>0&&maxStep>0,'tolerance');
 if(at)need(at.every((x,i)=>Number.isFinite(x)&&(x-t0)*dir>=0&&(t1-x)*dir>=0&&(i===0||(x-at[i-1])*dir>0)),'sample_times');
 let t=t0,y=[...y0],k0=f(t,y),accepted=0,rejected=0,evaluations=1,next=0;
 const out:Trajectory={t:[],y:[]},push=()=>{out.t.push(t);out.y.push([...y]);};
 const end=(status:OdeStatus):OdeResult=>({...out,status,accepted,rejected,evaluations});
 if(!finite(k0))return end('non_finite');
 if(at){while(next<at.length&&at[next]===t0){push();next++;}}else push();
 const norm=(v:readonly number[],a:readonly number[],b:readonly number[])=>Math.sqrt(v.reduce((s,x,i)=>s+(x/(atol+rtol*Math.max(Math.abs(a[i]),Math.abs(b[i]))))**2,0)/v.length);
 // Hairer, Nørsett & Wanner's starting step.
 const d0=norm(y,y,y),d1=norm(k0,y,y);
 let h=Math.min(maxStep,Math.abs(t1-t0),d0<1e-5||d1<1e-5?1e-6*Math.max(1,Math.abs(t1-t0)):.01*d0/d1),lastRejected=false;
 while((t1-t)*dir>0){
  if(accepted+rejected>=maxSteps)return end('max_steps');
  const stop=at&&next<at.length?at[next]:t1,left=Math.abs(stop-t),hit=h>=left*(1-1e-12),size=hit?left:h;
  if(size<=Math.abs(t)*2**-52)return end('step_underflow');
  const k=[k0];for(let i=1;i<7;i++)k.push(f(t+dir*size*C[i],combine(y,dir*size,A[i],k)));evaluations+=6;
  const yNew=combine(y,dir*size,A[6],k),err=combine(y.map(()=>0),size,E,k),e=finite(yNew)&&finite(k[6])?norm(err,y,yNew):Infinity;
  if(e<=1){
   t=hit?stop:t+dir*size;y=yNew;k0=k[6];accepted++;
   if(at){if(hit&&next<at.length){push();next++;}}else push();
   const grow=Math.min(lastRejected?1:5,e===0?5:.9*e**-.2);
   // A step shortened only to land on a sample time must not shrink the ones after it.
   h=Math.min(maxStep,Math.max(hit?h:0,size*Math.max(.2,grow)));lastRejected=false;
  }else{rejected++;lastRejected=true;h=size*(Number.isFinite(e)?Math.max(.2,.9*e**-.2):.1);}
 }
 return end('ok');
}

/** Acceleration as a function of position only: that is what makes the methods below symplectic. */
export type Acceleration=(q:readonly number[])=>number[];
export type SymplecticMethod='symplectic-euler'|'leapfrog'|'yoshida4';
export interface MechanicsResult {t:number[];q:number[][];v:number[][];status:'ok'|'non_finite'}
const W1=1/(2-Math.cbrt(2)),W0=1-2*W1;
export function solveSymplectic(method:SymplecticMethod,a:Acceleration,q0:readonly number[],v0:readonly number[],h:number,steps:number,every=1):MechanicsResult{
 need(q0.length>0&&q0.length===v0.length&&finite(q0)&&finite(v0),'initial_state');need(Number.isFinite(h)&&h!==0,'step');need(Number.isInteger(steps)&&steps>=1&&steps<=1e7&&Number.isInteger(every)&&every>=1,'steps');
 const q=[...q0],v=[...v0],out:MechanicsResult={t:[0],q:[[...q]],v:[[...v]],status:'ok'};
 let acc=a(q);
 const kick=(d:number)=>{for(let i=0;i<v.length;i++)v[i]+=d*acc[i];},drift=(d:number)=>{for(let i=0;i<q.length;i++)q[i]+=d*v[i];acc=a(q);};
 const frog=(d:number)=>{kick(d/2);drift(d);kick(d/2);};
 for(let n=1;n<=steps;n++){
  if(method==='symplectic-euler'){kick(h);drift(h);}else if(method==='leapfrog')frog(h);else{frog(W1*h);frog(W0*h);frog(W1*h);}
  if(!finite(q)||!finite(v))return {...out,status:'non_finite'};
  if(n%every===0||n===steps){out.t.push(n*h);out.q.push([...q]);out.v.push([...v]);}
 }
 return out;
}
