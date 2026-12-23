/** Weighing with Kepler's third law: stars, black holes, planets and galaxies. */
export class MassError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new MassError(code);};
/** Mass in Suns from the half axis (AU) and the period (years). */
export const weigh=(au:number,years:number)=>{need(au>0&&years>0,'orbit');return au**3/years**2;};
export const orbitYears=(au:number,suns:number)=>{need(au>0&&suns>0,'orbit');return Math.sqrt(au**3/suns);};
/** Speed on a circle, km/s; the Earth's orbit has 29.78. */
export const speedAt=(au:number,suns:number)=>{need(au>0&&suns>=0,'orbit');return 29.7853*Math.sqrt(suns/au);};
/** Swing of a star's speed (m/s) caused by a planet of m Jupiters on a circle seen from the side. */
export const wobble=(jupiters:number,years:number,suns:number)=>{need(jupiters>0&&years>0&&suns>0,'planet');const m=jupiters*9.5458e-4,M=suns+m;return 29784.7*m/M*Math.cbrt(M/years);};
/** Galaxy: visible mass 10¹⁰ Suns that thins out with the length a (kpc), and a dark halo. G in kpc·(km/s)²/Sun. */
export const G=4.30091e-6;
export interface Galaxy {visible:number;a:number;/** Final speed of the halo alone, km/s, and its core, kpc. */halo:number;core:number}
export const SPIRAL:Galaxy={visible:9e10,a:2,halo:190,core:6};
export const visibleInside=(g:Galaxy,r:number)=>{need(r>=0&&g.a>0,'radius');const x=r/g.a;return g.visible*(1-Math.exp(-x)*(1+x+x*x/2));};
export const haloInside=(g:Galaxy,r:number)=>{need(r>=0&&g.core>0,'radius');return g.halo**2/G*(r-g.core*Math.atan(r/g.core));};
/** Speed on a circle at r kpc, treating both masses as spheres. */
export const rotation=(g:Galaxy,r:number)=>{need(r>0,'radius');const vis=Math.sqrt(G*visibleInside(g,r)/r),dark=Math.sqrt(G*haloInside(g,r)/r);return {visible:vis,dark,total:Math.hypot(vis,dark)};};
/** Mass inside r that a measured speed demands. */
export const demanded=(r:number,v:number)=>{need(r>0&&v>=0,'speed');return v*v*r/G;};
