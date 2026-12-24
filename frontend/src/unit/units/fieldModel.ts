import {calculateParticleState} from '../../simulations/physics/uniform-electric-field/physics';
/** One charged particle in an even electric field, in everyday units. All motion comes from the existing exact engine. */
export interface Setup {/** nC */q:number;/** mg */m:number;/** N/C */ex:number;ey:number;/** m/s */vx:number;vy:number}
export const LIMITS:Record<keyof Setup,{min:number;max:number;step:number}>={q:{min:-10,max:10,step:.1},m:{min:.1,max:10,step:.1},ex:{min:-500,max:500,step:10},ey:{min:-500,max:500,step:10},vx:{min:-10,max:10,step:.1},vy:{min:-10,max:10,step:.1}};
export const PRESETS:Record<'positive'|'negative'|'strong'|'none',Setup>={positive:{q:2,m:1,ex:0,ey:100,vx:5,vy:0},negative:{q:-2,m:1,ex:0,ey:100,vx:5,vy:0},strong:{q:2,m:1,ex:0,ey:200,vx:5,vy:0},none:{q:2,m:1,ex:0,ey:0,vx:5,vy:0}};
export const START=PRESETS.positive;
export const same=(a:Setup,b:Setup)=>(Object.keys(LIMITS) as (keyof Setup)[]).every(k=>a[k]===b[k]);
export const validSetup=(v:unknown):v is Setup=>!!v&&typeof v==='object'&&(Object.keys(LIMITS) as (keyof Setup)[]).every(k=>{const x=(v as Setup)[k];return typeof x==='number'&&x>=LIMITS[k].min&&x<=LIMITS[k].max;});
export function at(s:Setup,time:number){
 const r=calculateParticleState({charge:s.q*1e-9,mass:s.m*1e-6,field:{x:s.ex,y:s.ey},initialPosition:{x:0,y:0},initialVelocity:{x:s.vx,y:s.vy}},time);
 return {x:r.position.x,y:r.position.y,vx:r.velocity.x,vy:r.velocity.y,ax:r.acceleration.x,ay:r.acceleration.y,/** nN */fx:r.force.x*1e9,fy:r.force.y*1e9,speed:Math.hypot(r.velocity.x,r.velocity.y),a:Math.hypot(r.acceleration.x,r.acceleration.y),f:Math.hypot(r.force.x,r.force.y)*1e9};
}
/** Where the path crosses a wall this far to the right, or null if it never gets there. */
export function heightAt(s:Setup,wall:number):{time:number;y:number}|null{
 const a=at(s,0).ax,b=s.vx,root=a?(Math.sqrt(b*b+2*a*wall)-b)/a:b>0?wall/b:NaN;return Number.isFinite(root)&&root>0&&root<=60?{time:root,y:at(s,root).y}:null;
}
export const TARGET={x:10,y:4,near:.25};
export const hits=(s:Setup)=>{const h=heightAt(s,TARGET.x);return !!h&&Math.abs(h.y-TARGET.y)<=TARGET.near;};
type Point={x:number;y:number};
/** Everything one picture needs, flat or in 3D. */
export interface Frame {setup:Setup;now:ReturnType<typeof at>;path:Point[];done:Point[];kept:Point[];box:{x0:number;x1:number;y0:number;y1:number};target?:typeof TARGET}
const along=(s:Setup,end:number,n:number):Point[]=>Array.from({length:n+1},(_,i)=>{const p=at(s,end*i/n);return {x:p.x,y:p.y};});
/** The window always holds the whole path; zoom looks closer around the particle. */
export function frameOf(setup:Setup,time:number,end:number,{kept,target,zoom=1}:{kept?:Setup|null;target?:typeof TARGET;zoom?:number}={}):Frame{
 const path=along(setup,end,60),old=kept?along(kept,end,60):[],done=time>0?along(setup,time,60):[],now=at(setup,time),all=[...path,...old,...(target?[target]:[]),{x:0,y:0}];
 const xs=all.map(p=>p.x),ys=all.map(p=>p.y),box={x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)},w=Math.max(box.x1-box.x0,1),h=Math.max(box.y1-box.y0,1);
 if(zoom>1)return {setup,now,path,done,kept:old,target,box:{x0:now.x-w/zoom/2,x1:now.x+w/zoom/2,y0:now.y-h/zoom/2,y1:now.y+h/zoom/2}};
 return {setup,now,path,done,kept:old,target,box:{x0:(box.x0+box.x1-w)/2,x1:(box.x0+box.x1+w)/2,y0:(box.y0+box.y1-h)/2,y1:(box.y0+box.y1+h)/2}};
}
