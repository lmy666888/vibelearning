/** Straight-line drawings for Plot2D: a gap between two pieces is a point without a height. */
export type Dot=[number,number];
export type Line=[number,number|null][];
export const segments=(s:readonly (readonly Dot[])[]):Line=>s.flatMap((p,i)=>[...(i?[[p[0][0],null] as [number,null]]:[]),...p]);
/** Removes rounding noise such as 1e-16, which would show up in the text description of a plot. */
export const tidy=(p:readonly Dot[]):Dot[]=>p.map(([x,y])=>[Math.round(x*1e6)/1e6+0,Math.round(y*1e6)/1e6+0]);
export const ring=(r:number,x=0,y=0,n=90):Dot[]=>tidy(Array.from({length:n+1},(_,i)=>[x+r*Math.cos(2*Math.PI*i/n),y+r*Math.sin(2*Math.PI*i/n)]));
/** Arrow from one point to another as part of a line drawing. */
export const pointer=([x,y]:Dot,[u,v]:Dot,head=.12):Dot[]=>{const l=Math.hypot(u-x,v-y)||1,a=(u-x)/l*head,b=(v-y)/l*head;return [[x,y],[u,v],[u-a-b/2,v-b+a/2],[u,v],[u-a+b/2,v-b-a/2]];};
