/** Slender parts that give way sideways: Euler columns, and a shallow two-bar arch that snaps through. SI units. */
export class BucklingError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new BucklingError(code);};
export type Ends='pinned'|'flagpole'|'fixed-pinned'|'fixed';
/** First positive solution of tan x = x. */
const TAN=(()=>{let lo=4.4,hi=4.6;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(Math.sin(m)-m*Math.cos(m)>0)lo=m;else hi=m;}return lo;})();
/** Effective length divided by real length. */
export const EFFECTIVE:Record<Ends,number>={pinned:1,flagpole:2,'fixed-pinned':Math.PI/TAN,fixed:.5};
export const eulerLoad=(EI:number,L:number,ends:Ends='pinned')=>{need(EI>0&&L>0,'column');return Math.PI**2*EI/(EFFECTIVE[ends]*L)**2;};
export interface Column {E:number;yield:number;A:number;/** Smallest second moment of area. */I:number;L:number;ends?:Ends;/** Equal parts between sideways props. */parts?:number}
/** Load at which a perfect column fails: it buckles or is squashed, whichever comes first. */
export function column(c:Column){const {parts=1}=c;need(c.E>0&&c.yield>0&&c.A>0&&Number.isInteger(parts)&&parts>=1,'column');const buckle=eulerLoad(c.E*c.I,c.L/parts,c.ends),squash=c.yield*c.A;return {buckle,squash,load:Math.min(buckle,squash),mode:buckle<squash?'buckles' as const:'squashes' as const};}
/** Two equal bars from supports 2b apart to a joint at height h. */
export interface Arch {b:number;h:number;EA:number}
/** Force that holds the joint at height y (N, downwards positive), bars unstressed at y = h. */
export function archForce(a:Arch,y:number){need(a.b>0&&a.h>0&&a.EA>0,'arch');const l0=Math.hypot(a.b,a.h),l=Math.hypot(a.b,y);return 2*a.EA*(l0-l)/l0*y/l;}
/** Largest load before the snap, the height where it happens, and the height the joint jumps to under the same load. */
export function snap(a:Arch){need(a.b>0&&a.h>0&&a.EA>0,'arch');const l0=Math.hypot(a.b,a.h);
 // dF/dy = 0 gives l³ = l0·b².
 const l=Math.cbrt(l0*a.b*a.b),y=Math.sqrt(l*l-a.b*a.b),load=archForce(a,y);let lo=-a.h*3-a.b,hi=-a.h;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(archForce(a,m)>load)lo=m;else hi=m;}return {load,at:y,to:(lo+hi)/2};}
/** Heights taken while the load rises from 0 to `top` and, optionally, falls back to 0: the joint always settles at the nearest stable height. */
export function loadPath(a:Arch,loads:readonly number[]):number[]{const s=snap(a);let below=false;return loads.map(F=>{if(!below&&F>s.load)below=true;if(below&&F<-s.load)below=false;let lo:number,hi:number;if(below){lo=-a.h*3-a.b;hi=-s.at;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(archForce(a,m)>F)lo=m;else hi=m;}}else{lo=s.at;hi=a.h*3+a.b;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(archForce(a,m)>F)lo=m;else hi=m;}}return (lo+hi)/2;});}
