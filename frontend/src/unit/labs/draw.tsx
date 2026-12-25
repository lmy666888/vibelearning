import type {ReactNode} from 'react';
/** Small pieces shared by the pictures of the experiments. */
export function Arrow({x,y,dx,dy,color,width=3}:{x:number;y:number;/** Pixels, y down. */dx:number;dy:number;color:string;width?:number}){
 const d=Math.hypot(dx,dy);if(d<1)return null;const ux=dx/d,uy=dy/d,h=Math.min(9,d*.6),ex=x+dx,ey=y+dy;
 return <g><path d={`M${x} ${y}L${ex-ux*h*.8} ${ey-uy*h*.8}`} stroke={color} strokeWidth={width} fill="none"/><path d={`M${ex} ${ey}L${ex-ux*h-uy*h*.55} ${ey-uy*h+ux*h*.55}L${ex-ux*h+uy*h*.55} ${ey-uy*h-ux*h*.55}z`} fill={color}/></g>;
}
export const Two=({picture,children}:{picture:ReactNode;children:ReactNode})=><div className="u-split"><div>{picture}</div><div>{children}</div></div>;
/** Says what the picture shows. The tutor reads out the same words. */
export const Note=({children}:{children:ReactNode})=><p data-say aria-live="polite">{children}</p>;
export const line=(p:readonly (readonly [number,number])[])=>p.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
export const range=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
export const minus=(v:number,digits=2)=>v.toFixed(digits).replace('-','−');
