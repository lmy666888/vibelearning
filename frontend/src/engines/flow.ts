/** Incompressible flow in pipes: Bernoulli's balance, and losses by friction. SI units. */
export class FlowError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new FlowError(code);};
export const FLUIDS={water:{rho:998,mu:1.002e-3},oil:{rho:880,mu:.1},air:{rho:1.204,mu:1.82e-5}} as const;
export type Fluid={rho:number;/** Viscosity, Pa·s. */mu:number};
export const area=(D:number)=>Math.PI*D*D/4;
export const speed=(Q:number,D:number)=>{need(Q>=0&&D>0,'pipe');return Q/area(D);};
/** Pressure (Pa) in a level pipe where its width changes to D, without friction. */
export function bernoulli(p1:number,Q:number,D1:number,D:number,rho=FLUIDS.water.rho){const v1=speed(Q,D1),v=speed(Q,D);return {v,p:p1+rho*(v1*v1-v*v)/2};}
/** Flow (m³/s) from the pressure difference between the wide part and the throat. */
export function venturi(dp:number,D1:number,D2:number,rho=FLUIDS.water.rho){need(dp>=0&&D1>D2&&D2>0,'venturi');return area(D2)*Math.sqrt(2*dp/rho/(1-(D2/D1)**4));}
export const reynolds=(f:Fluid,v:number,D:number)=>{need(v>=0&&D>0&&f.mu>0&&f.rho>0,'reynolds');return f.rho*v*D/f.mu;};
export type Regime='laminar'|'transition'|'turbulent';
export const LAMINAR=2300,TURBULENT=4000;
export const regime=(Re:number):Regime=>Re<LAMINAR?'laminar':Re<TURBULENT?'transition':'turbulent';
/** Colebrook's equation, solved by iteration. `rough` is roughness divided by diameter. */
export function colebrook(Re:number,rough=0){need(Re>0&&rough>=0&&rough<=.1,'colebrook');let x=7;for(let i=0;i<60;i++)x=-2*Math.log10(rough/3.7+2.51*x/Re);return 1/(x*x);}
/** Darcy friction factor. Between the two regimes real flow switches back and forth; here the factor is blended. */
export function friction(Re:number,rough=0){need(Re>0,'reynolds');if(Re<=LAMINAR)return 64/Re;if(Re>=TURBULENT)return colebrook(Re,rough);const s=(Re-LAMINAR)/(TURBULENT-LAMINAR);return (1-s)*64/LAMINAR+s*colebrook(TURBULENT,rough);}
/** Pressure lost along a straight pipe, Pa, and the pump power that replaces it, W. */
export function pipeDrop(f:Fluid,Q:number,D:number,L:number,rough=0){need(L>=0,'pipe');const v=speed(Q,D),Re=reynolds(f,v,D);if(Q===0)return {v,Re,f:0,dp:0,power:0};const k=friction(Re,rough),dp=k*L/D*f.rho*v*v/2;return {v,Re,f:k,dp,power:dp*Q};}
/** Speed at a distance r from the axis: a parabola for laminar flow, the 1/7 power law for turbulent flow. */
export function profile(kind:'laminar'|'turbulent',mean:number,r:number,R:number){need(R>0&&Math.abs(r)<=R,'radius');const x=Math.abs(r)/R;return kind==='laminar'?2*mean*(1-x*x):mean*60/49*(1-x)**(1/7);}
