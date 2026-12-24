/** Motion of a small body around one large one (two-body problem), in km, s and degrees. */
export class OrbitError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new OrbitError(code);};
export const EARTH={mu:398600.4418,R:6378.137,/** One turn against the stars, s. */day:86164.0905},SUN={mu:1.32712440018e11,AU:149597870.7};
/** Orbit radii of the planets, AU. */
export const PLANETS={venus:.7233,earth:1,mars:1.5237,jupiter:5.2028} as const;
export const circular=(r:number,mu=EARTH.mu)=>{need(r>0,'radius');return Math.sqrt(mu/r);};
export const escape=(r:number,mu=EARTH.mu)=>Math.SQRT2*circular(r,mu);
export const period=(a:number,mu=EARTH.mu)=>{need(a>0,'radius');return 2*Math.PI*Math.sqrt(a**3/mu);};
/** Radius of the circular orbit with a given period. */
export const radiusFor=(T:number,mu=EARTH.mu)=>{need(T>0,'period');return Math.cbrt(mu*(T/2/Math.PI)**2);};
/** Speed at distance r on an orbit with semi-major axis a. */
export const visViva=(r:number,a:number,mu=EARTH.mu)=>{const v2=mu*(2/r-1/a);need(r>0&&v2>=-1e-9,'off_orbit');return Math.sqrt(Math.max(0,v2));};
export interface Ellipse {a:number;e:number;near:number;far:number;period:number}
/** Orbit after a push along the direction of flight (negative: against it) on a circular orbit of radius r. Null when it escapes. */
export function push(r:number,dv:number,mu=EARTH.mu):Ellipse|null{const v=circular(r,mu)+dv;need(v>0,'burn');const inv=2/r-v*v/mu;if(inv<=1e-12)return null;const a=1/inv,other=2*a-r,near=Math.min(r,other),far=Math.max(r,other);return {a,e:(far-near)/(far+near),near,far,period:period(a,mu)};}
export interface Transfer {/** Speed changes, km/s, positive along the flight. */dv1:number;dv2:number;total:number;time:number;a:number}
/** Half an ellipse that touches both circles. */
export function hohmann(r1:number,r2:number,mu=EARTH.mu):Transfer{need(r1>0&&r2>0,'radius');const a=(r1+r2)/2,dv1=visViva(r1,a,mu)-circular(r1,mu),dv2=circular(r2,mu)-visViva(r2,a,mu);return {dv1,dv2,total:Math.abs(dv1)+Math.abs(dv2),time:period(a,mu)/2,a};}
/** How far the target must be ahead at the start, degrees (−180…180), so that both arrive together. */
export function lead(r1:number,r2:number,mu=EARTH.mu){const t=hohmann(r1,r2,mu).time,x=180-360*t/period(r2,mu);return ((x+180)%360+360)%360-180;}
/** Time between two equal positions of two circular orbits. */
export const synodic=(r1:number,r2:number,mu=EARTH.mu)=>{const a=1/period(r1,mu),b=1/period(r2,mu);need(a!==b,'same_orbit');return 1/Math.abs(a-b);};
/** Mass of fuel per kg of what arrives, exhaust speed in km/s. */
export const fuelPerKg=(dv:number,exhaust:number)=>{need(dv>=0&&exhaust>0,'rocket');return Math.exp(dv/exhaust)-1;};
/** Eccentric anomaly for a mean anomaly in radians. */
export function kepler(M:number,e:number){need(e>=0&&e<1,'eccentricity');const m=M-2*Math.PI*Math.floor(M/(2*Math.PI));let lo=0,hi=2*Math.PI,E=e<.8?m:Math.PI;for(let i=0;i<100;i++){const f=E-e*Math.sin(E)-m;if(f>0)hi=E;else lo=E;let n=E-f/(1-e*Math.cos(E));if(!(n>=lo&&n<=hi))n=(lo+hi)/2;if(Math.abs(n-E)<1e-14){E=n;break;}E=n;}return E+2*Math.PI*Math.floor(M/(2*Math.PI));}
export interface Motion {x:number;y:number;vx:number;vy:number}
/** Shape of the orbit through a state. Null when it does not come back. */
export function shape(s:Motion,mu=EARTH.mu):Ellipse&{/** Direction of the nearest point, rad. */turn:number;/** 1 anticlockwise. */way:1|-1}|null{const r=Math.hypot(s.x,s.y),v2=s.vx**2+s.vy**2,h=s.x*s.vy-s.y*s.vx,inv=2/r-v2/mu;need(r>0&&h!==0,'state');if(inv<=1e-12)return null;const a=1/inv,ex=s.vy*h/mu-s.x/r,ey=-s.vx*h/mu-s.y/r,e=Math.hypot(ex,ey);return {a,e,near:a*(1-e),far:a*(1+e),period:period(a,mu),turn:e<1e-10?0:Math.atan2(ey,ex),way:h>0?1:-1};}
/** Where the body is `t` seconds later, from Kepler's equation. */
export function coast(s:Motion,t:number,mu=EARTH.mu):Motion{const o=shape(s,mu);if(!o)throw new OrbitError('escapes');const {a,e,turn,way}=o,b=a*Math.sqrt(1-e*e),n=Math.sqrt(mu/a**3),c=Math.cos(turn),q=Math.sin(turn),px=s.x*c+s.y*q,py=way*(-s.x*q+s.y*c),E0=Math.atan2(py/b,px/a+e),E=kepler(E0-e*Math.sin(E0)+n*t,e),dE=n/(1-e*Math.cos(E)),X=a*(Math.cos(E)-e),Y=way*b*Math.sin(E),VX=-a*Math.sin(E)*dE,VY=way*b*Math.cos(E)*dE;return {x:X*c-Y*q,y:X*q+Y*c,vx:VX*c-VY*q,vy:VX*q+VY*c};}
/** Push along (positive) or against the direction of flight. */
export function burn(s:Motion,dv:number):Motion{const v=Math.hypot(s.vx,s.vy);need(v+dv>0,'burn');const k=(v+dv)/v;return {...s,vx:s.vx*k,vy:s.vy*k};}
