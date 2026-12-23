/** Lift of thin wings and the drag of a whole aircraft in steady flight. SI units, angles in degrees. */
import {solve} from './linalg';
export class AirfoilError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new AirfoilError(code);};
export const AIR=1.225,rad=(d:number)=>d*Math.PI/180;
/** Thin plate bent to a parabola of height `camber` (share of the chord), as `n` vortices at the quarter points of n panels. Returns the lift coefficient and the pressure difference over the chord. */
export function plate(alpha:number,camber=0,n=40){need(Math.abs(alpha)<=20&&Math.abs(camber)<=.1&&Number.isInteger(n)&&n>=1&&n<=60,'plate');const y=(x:number)=>4*camber*x*(1-x),ends=Array.from({length:n+1},(_,i)=>i/n),p=ends.slice(1).map((b,i)=>{const a=ends[i],dx=b-a,dy=y(b)-y(a),l=Math.hypot(dx,dy);return {x:a+.25*dx,y:y(a)+.25*dy,cx:a+.75*dx,cy:y(a)+.75*dy,nx:-dy/l,ny:dx/l,l};}),A=p.map(c=>p.map(v=>{const dx=c.cx-v.x,dy=c.cy-v.y,r2=dx*dx+dy*dy;return (dy*c.nx-dx*c.ny)/(2*Math.PI*r2);})),a=rad(alpha),g=solve(A,p.map(c=>-(Math.cos(a)*c.nx+Math.sin(a)*c.ny)))!;return {cl:2*g.reduce((s,v)=>s+v,0),/** Pressure difference divided by ½ρv², at each vortex. */load:p.map((q,i)=>({x:q.x,dcp:2*g[i]/q.l}))};}
/** Theory of thin wings: 2π(α + 2·camber). */
export const thinLift=(alpha:number,camber=0)=>2*Math.PI*(rad(alpha)+2*camber);
export interface Wing {area:number;/** Span² / area. */aspect:number;/** Camber, share of the chord. */camber:number;/** Largest lift coefficient before the flow separates. */max:number}
/** Lift coefficient of a whole wing: the finite span weakens the slope, and lift is limited by stall. */
export function wingLift(w:Wing,alpha:number){need(w.aspect>0&&w.max>0,'wing');const slope=2*Math.PI/(1+2/w.aspect),free=slope*(rad(alpha)+2*w.camber);return {cl:Math.max(-w.max,Math.min(w.max,free)),stalled:Math.abs(free)>w.max};}
export const liftForce=(cl:number,area:number,v:number,rho=AIR)=>rho*v*v/2*area*cl;
export interface Craft {/** Weight, N. */W:number;area:number;aspect:number;/** Drag coefficient without lift. */cd0:number;/** Span efficiency. */e:number;max:number}
export const stallSpeed=(c:Craft,rho=AIR)=>Math.sqrt(2*c.W/(rho*c.area*c.max));
/** Drag in level flight at speed v: skin and shape, and the price of lift. */
export function levelDrag(c:Craft,v:number,rho=AIR){need(v>0&&c.W>0&&c.area>0&&c.aspect>0&&c.cd0>0&&c.e>0,'craft');const q=rho*v*v/2*c.area,cl=c.W/q,shape=q*c.cd0,lift=q*cl*cl/(Math.PI*c.aspect*c.e);return {cl,shape,lift,total:shape+lift,power:(shape+lift)*v,flies:cl<=c.max};}
/** Speed of least drag, which is also the speed of the flattest glide. */
export function bestGlide(c:Craft,rho=AIR){const cl=Math.sqrt(c.cd0*Math.PI*c.aspect*c.e),v=Math.sqrt(2*c.W/(rho*c.area*cl));return {v,cl,ratio:cl/(2*c.cd0)};}
/** Speed of least power: slowest sinking, longest time in the air. */
export const leastPower=(c:Craft,rho=AIR)=>bestGlide(c,rho).v/3**.25;
