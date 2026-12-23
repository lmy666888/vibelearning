/** Earthquake waves: distances and places from arrival times, and rays through a simple Earth. */
export class SeismicError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new SeismicError(code);};
export const CRUST={p:6,s:3.5} as const;
/** Distance (km) from the time between the P and the S wave. */
export const distanceFrom=(gap:number,v:{p:number;s:number}=CRUST)=>{need(gap>=0&&v.p>v.s&&v.s>0,'gap');return gap/(1/v.s-1/v.p);};
export interface Station {x:number;y:number;d:number}
/** Place that fits the measured distances best (Gauss–Newton), with the remaining misfit. Null if the stations lie on one line. */
export function locate(st:readonly Station[]):{x:number;y:number;misfit:number}|null{need(st.length>=3&&st.every(s=>s.d>=0&&Number.isFinite(s.x+s.y+s.d)),'stations');const n=st.length,mx=st.reduce((s,q)=>s+q.x,0)/n,my=st.reduce((s,q)=>s+q.y,0)/n;let sxx=0,syy=0,sxy=0;for(const s of st){sxx+=(s.x-mx)**2;syy+=(s.y-my)**2;sxy+=(s.x-mx)*(s.y-my);}if(sxx*syy-sxy*sxy<1e-6*(sxx+syy)**2)return null;
 // Differences of the squared equations give a linear start.
 let a=0,b=0,c=0,e=0,f=0;const s0=st[0];for(const s of st.slice(1)){const u=2*(s.x-s0.x),v=2*(s.y-s0.y),r=s0.d**2-s.d**2+s.x**2-s0.x**2+s.y**2-s0.y**2;a+=u*u;b+=u*v;c+=v*v;e+=u*r;f+=v*r;}let D=a*c-b*b,x=(c*e-b*f)/D,y=(a*f-b*e)/D;
 for(let i=0;i<60;i++){a=1e-9;b=0;c=1e-9;e=0;f=0;for(const s of st){const q=Math.hypot(x-s.x,y-s.y)||1e-9,u=(x-s.x)/q,v=(y-s.y)/q,r=s.d-q;a+=u*u;b+=u*v;c+=v*v;e+=u*r;f+=v*r;}D=a*c-b*b;const dx=(c*e-b*f)/D,dy=(a*f-b*e)/D;x+=dx;y+=dy;if(Math.hypot(dx,dy)<1e-10)break;}
 return {x,y,misfit:Math.sqrt(st.reduce((s,q)=>s+(Math.hypot(x-q.x,y-q.y)-q.d)**2,0)/n)};}
/** Two shells with speed a − b·r² (km/s, r in km), roughly the measured speeds (the thin, slower layers at the top are left out). S waves cannot cross the liquid core. */
export const EARTH={R:6371,core:3480,mantle:{P:{top:10,bottom:12.9},S:{top:5.5,bottom:7.1}},inside:{top:8.06,centre:10.4}} as const;
export type Wave='P'|'S';
const speedIn=(r:number,wave:Wave,core:boolean)=>{const R=EARTH.R,c=EARTH.core;if(core)return EARTH.inside.centre+(EARTH.inside.top-EARTH.inside.centre)*(r/c)**2;const m=EARTH.mantle[wave],b=(m.bottom-m.top)/(R*R-c*c);return m.top+b*(R*R-r*r);};
export const speed=(r:number,wave:Wave)=>{need(r>=0&&r<=EARTH.R,'radius');return r<EARTH.core?wave==='S'?0:speedIn(r,'P',true):speedIn(r,wave,false);};
export interface Ray {/** Points [angle in rad, radius in km] on the way. */way:[number,number][];/** Angle covered, degrees; null if the wave ends at the core. */to:number|null;time:number;core:boolean}
/** Ray that leaves the surface at an angle (degrees) from straight down. */
export function ray(angle:number,wave:Wave,n=160):Ray{need(angle>0&&angle<90,'angle');const p=EARTH.R*Math.sin(angle*Math.PI/180)/speed(EARTH.R,wave),eta=(r:number,core:boolean)=>r/speedIn(r,wave,core),half:[number,number,number][]=[[0,EARTH.R,0]];
 // Goes down from r1 to r2; the step shrinks as the square near r2, which removes the infinite slope at the turning point.
 const down=(r1:number,r2:number,core:boolean)=>{let [th,,t]=half.at(-1)!;const h=1/n,d=r1-r2;for(let i=0;i<n;i++){const u=1-(i+.5)*h,r=r2+d*u*u,e=eta(r,core),q=Math.sqrt(Math.max(1e-300,e*e-p*p)),dr=2*d*u*h;th+=p/(r*q)*dr;t+=e*e/(r*q)*dr;half.push([th,r2+d*(1-(i+1)*h)**2,t]);}};
 const turning=(lo:number,hi:number,core:boolean)=>{for(let i=0;i<100;i++){const m=(lo+hi)/2;if(eta(m,core)>p)hi=m;else lo=m;}return hi;},hits=eta(EARTH.core,false)>p;
 if(!hits)down(EARTH.R,turning(EARTH.core,EARTH.R,false),false);else{down(EARTH.R,EARTH.core,false);if(wave==='S')return {way:half.map(q=>[q[0],q[1]]),to:null,time:half.at(-1)![2],core:true};if(eta(EARTH.core,true)<=p)return {way:half.map(q=>[q[0],q[1]]),to:null,time:half.at(-1)![2],core:true};down(EARTH.core,turning(0,EARTH.core,true),true);}
 const [end,,t]=half.at(-1)!;return {way:[...half.map(q=>[q[0],q[1]] as [number,number]),...half.slice(0,-1).reverse().map(q=>[2*end-q[0],q[1]] as [number,number])],to:2*end*180/Math.PI,time:2*t,core:hits};}
/** Distances (degrees) that direct P waves leave out. */
export function shadow(){let from=0,to=360;for(let a=.25;a<90;a+=.05){const r=ray(a,'P');if(r.to===null)continue;if(r.core)to=Math.min(to,r.to);else from=Math.max(from,r.to);}return {from,to};}
