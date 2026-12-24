/** Distillation of two liquids with a constant relative volatility α. x and y are mole fractions of the lighter one. */
export class DistillationError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new DistillationError(code);};
export const vapour=(x:number,alpha:number)=>alpha*x/(1+(alpha-1)*x);
export const boiling=(y:number,alpha:number)=>y/(alpha-(alpha-1)*y);
export interface Column {alpha:number;/** Feed, top and bottom product. */xf:number;xd:number;xb:number;/** Returned liquid per top product. */reflux:number;/** Share of liquid in the feed. */q?:number}
/** Repeated boiling and condensing without a column. */
export const repeated=(x:number,alpha:number,n:number)=>Array.from({length:n+1},(_,i)=>{const r=x/(1-x)*alpha**i;return r/(1+r);});
/** Smallest number of stages, with all liquid returned (Fenske). */
export const fewestStages=(c:Pick<Column,'alpha'|'xd'|'xb'>)=>Math.log(c.xd/(1-c.xd)*(1-c.xb)/c.xb)/Math.log(c.alpha);
/** Where the feed line meets the equilibrium curve. */
function pinch(c:Column){const q=c.q??1;if(Math.abs(q-1)<1e-9)return {x:c.xf,y:vapour(c.xf,c.alpha)};const line=(x:number)=>q/(q-1)*x-c.xf/(q-1);let lo=0,hi=1;const f=(x:number)=>vapour(x,c.alpha)-line(x);const s=Math.sign(f(lo+1e-12));for(let i=0;i<80;i++){const m=(lo+hi)/2;if(Math.sign(f(m))===s)lo=m;else hi=m;}return {x:lo,y:vapour(lo,c.alpha)};}
/** Below this reflux no number of stages is enough. */
export const leastReflux=(c:Column)=>{const p=pinch(c);return (c.xd-p.y)/(p.y-p.x);};
/** Point where the two operating lines cross. */
export function crossing(c:Column){const {reflux:R,xd,xf}=c,q=c.q??1;if(Math.abs(q-1)<1e-9)return {x:xf,y:(R*xf+xd)/(R+1)};const a=R/(R+1),b=xd/(R+1),m=q/(q-1),n=-xf/(q-1),x=(n-b)/(a-m);return {x,y:a*x+b};}
export interface Step {x:number;y:number}
/** McCabe–Thiele steps from the top. The feed enters where the steps pass the crossing. Null if the reflux is too small. */
export function stages(c:Column,most=100):{steps:Step[];count:number;feed:number}|null{
 const {alpha,xf,xd,xb,reflux:R}=c;need(alpha>1&&xb>0&&xb<xf&&xf<xd&&xd<1&&R>0,'column');if(R<=leastReflux(c)*(1+1e-9))return null;const k=crossing(c),steps:Step[]=[];let y=xd,feed=0,before=xd;
 for(let n=1;n<=most;n++){const x=boiling(y,alpha);steps.push({x,y});if(!feed&&x<k.x)feed=n;if(x<=xb)return {steps,count:n-1+(before-xb)/(before-x),feed};before=x;y=x>=k.x?(R*x+xd)/(R+1):xb+(x-xb)*(k.y-xb)/(k.x-xb);}
 return null;
}
/** Purities of a column with a fixed number of stages, feed stage and split: solved from the stage balances. */
export function perform(o:{alpha:number;xf:number;/** Top product per feed. */top:number;reflux:number;stages:number;feed:number}):{xd:number;xb:number;x:number[]}{
 const {alpha,xf,top:D,reflux:R,stages:N,feed:f}=o;need(alpha>1&&D>0&&D<1&&R>0&&Number.isInteger(N)&&N>=2&&N<=60&&Number.isInteger(f)&&f>=1&&f<=N,'column');const V=D*(R+1),B=1-D;
 // From the top down for a trial xd; the bottom product must close the overall balance. Stage N is the reboiler.
 const run=(xd:number)=>{const x:number[]=[];let y=xd;for(let n=1;n<=N;n++){const xn=boiling(y,alpha);x.push(xn);if(n===N)break;const L=R*D+(n>=f?1:0);y=(L*xn+D*xd-(n>=f?xf:0))/V;if(!(y>0&&y<1))return {x,gap:y<=0?-1:1};}return {x,gap:x[N-1]-(xf-D*xd)/B};};
 let lo=xf,hi=Math.min(1-1e-12,xf/D);for(let i=0;i<100;i++){const m=(lo+hi)/2;if(run(m).gap<0)lo=m;else hi=m;}const xd=(lo+hi)/2,x=run(xd).x;return {xd,xb:(xf-D*xd)/B,x};
}
/** Heat for the reboiler per feed: all vapour has to be boiled up. */
export const vapourFlow=(top:number,reflux:number)=>top*(reflux+1);
/** Top product per feed that the purities require. */
export const split=(xf:number,xd:number,xb:number)=>(xf-xb)/(xd-xb);
