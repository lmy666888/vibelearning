import {createRng,uniform,type Rng} from './random';
/**
 * Elastic hard discs in a two-dimensional box, moved in small steps. Units: disc mass = 1 and Boltzmann constant = 1,
 * so the mean kinetic energy per disc equals the temperature (two directions, ½ T each).
 */
export class GasError extends Error {}
export interface MolecularGas {w:number;h:number;radius:number;x:number[];y:number[];vx:number[];vy:number[];t:number;/** Momentum handed to the walls since `since`. */impulse:number;since:number;/** Speed of the right wall; positive = expanding. */wall:number;hits:number}
export interface GasSetup {n:number;w:number;h:number;radius:number;temperature:number;seed:number;/** Everyone gets the same speed in a random direction. */equal?:boolean}
export function createGas({n,w,h,radius,temperature,seed,equal=true}:GasSetup):MolecularGas{
 const cols=Math.ceil(Math.sqrt(n*w/h)),rows=Math.ceil(n/cols);
 if(!(Number.isInteger(n)&&n>0&&n<=400&&temperature>0&&radius>0&&w/cols>2*radius&&h/rows>2*radius))throw new GasError('setup');
 const g:Rng=createRng(seed),s:MolecularGas={w,h,radius,x:[],y:[],vx:[],vy:[],t:0,impulse:0,since:0,wall:0,hits:0},v=Math.sqrt(2*temperature);
 for(let i=0;i<n;i++){const a=2*Math.PI*uniform(g),u=equal?v:v*Math.sqrt(-Math.log1p(-uniform(g)));s.x.push((i%cols+.5)*w/cols);s.y.push((Math.floor(i/cols)+.5)*h/rows);s.vx.push(u*Math.cos(a));s.vy.push(u*Math.sin(a));}
 return equal?s:heatTo(s,temperature);
}
export const energy=(s:MolecularGas)=>s.vx.reduce((e,v,i)=>e+(v*v+s.vy[i]**2)/2,0);
export const temperature=(s:MolecularGas)=>energy(s)/s.x.length;
/** Rescales all speeds, like a quick contact with a heater or cooler. */
export function heatTo(s:MolecularGas,t:number):MolecularGas{if(!(t>0))throw new GasError('temperature');const k=Math.sqrt(t/temperature(s));return {...s,vx:s.vx.map(v=>v*k),vy:s.vy.map(v=>v*k)};}
export const speeds=(s:MolecularGas)=>s.vx.map((v,i)=>Math.hypot(v,s.vy[i]));
export const resetMeter=(s:MolecularGas):MolecularGas=>({...s,impulse:0,since:s.t,hits:0});
/** Average force per unit length on all four walls since the meter was reset. */
export const pressure=(s:MolecularGas)=>s.t>s.since?s.impulse/(s.t-s.since)/(2*(s.w+s.h)):0;
/** The area the centres can reach. */
export const freeArea=(s:MolecularGas)=>(s.w-2*s.radius)*(s.h-2*s.radius);
export function stepGas(old:MolecularGas,dt:number,steps=1):MolecularGas{
 const s={...old,x:[...old.x],y:[...old.y],vx:[...old.vx],vy:[...old.vy]},{x,y,vx,vy,radius:r}=s,n=x.length,d2=4*r*r;
 for(let k=0;k<steps;k++){
  s.w+=s.wall*dt;if(s.w<4*r)throw new GasError('no_room');
  for(let i=0;i<n;i++){
   x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;
   if(x[i]<r&&vx[i]<0){s.impulse-=2*vx[i];vx[i]=-vx[i];x[i]=2*r-x[i];s.hits++;}
   else if(x[i]>s.w-r&&vx[i]>s.wall){const u=2*s.wall-vx[i];s.impulse+=vx[i]-u;vx[i]=u;x[i]=2*(s.w-r)-x[i];s.hits++;}
   if(y[i]<r&&vy[i]<0){s.impulse-=2*vy[i];vy[i]=-vy[i];y[i]=2*r-y[i];s.hits++;}
   else if(y[i]>s.h-r&&vy[i]>0){s.impulse+=2*vy[i];vy[i]=-vy[i];y[i]=2*(s.h-r)-y[i];s.hits++;}
  }
  for(let i=1;i<n;i++)for(let j=0;j<i;j++){const dx=x[i]-x[j];if(dx>2*r||dx<-2*r)continue;const dy=y[i]-y[j],q=dx*dx+dy*dy;if(q>=d2||q===0)continue;
   const a=((vx[i]-vx[j])*dx+(vy[i]-vy[j])*dy)/q;if(a<0){vx[i]-=a*dx;vy[i]-=a*dy;vx[j]+=a*dx;vy[j]+=a*dy;}}
  s.t+=dt;
 }
 return s;
}
/** Maxwell distribution of speed in two dimensions. */
export const speedDensity=(v:number,t:number)=>v/t*Math.exp(-v*v/(2*t));
