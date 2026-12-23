/** Robot arm with two links in a plane. Lengths in m, angles in degrees; the second angle is measured from the first link. */
export class ArmError extends Error {}
export interface Arm {l1:number;l2:number}
export type Pose=[q1:number,q2:number];
export type Point=[x:number,y:number];
const D=Math.PI/180,need=(ok:boolean,code:string)=>{if(!ok)throw new ArmError(code);},check=(a:Arm)=>need(a.l1>0&&a.l2>0,'arm');
export function forward(a:Arm,[q1,q2]:Pose):{elbow:Point;tip:Point}{check(a);const e:Point=[a.l1*Math.cos(q1*D),a.l1*Math.sin(q1*D)];return {elbow:e,tip:[e[0]+a.l2*Math.cos((q1+q2)*D),e[1]+a.l2*Math.sin((q1+q2)*D)]};}
export const reach=(a:Arm):[number,number]=>{check(a);return [Math.abs(a.l1-a.l2),a.l1+a.l2];};
const wrap=(d:number)=>((d+180)%360+360)%360-180;
/** All poses that bring the tip to p: none, one (stretched or folded) or two. The first has the positive elbow angle. */
export function inverse(a:Arm,[x,y]:Point):Pose[]{check(a);const c=(x*x+y*y-a.l1**2-a.l2**2)/(2*a.l1*a.l2);if(Math.abs(c)>1+1e-12)return [];if(x===0&&y===0)return [[0,180]];const q=Math.acos(Math.max(-1,Math.min(1,c))),pose=(b:number):Pose=>[wrap((Math.atan2(y,x)-Math.atan2(a.l2*Math.sin(b),a.l1+a.l2*Math.cos(b)))/D),b/D];return q<1e-7||Math.PI-q<1e-7?[pose(q)]:[pose(q),pose(-q)];}
/** Tip velocity per unit of joint speed (rad/s). */
export function jacobian(a:Arm,[q1,q2]:Pose):[[number,number],[number,number]]{const s1=Math.sin(q1*D),c1=Math.cos(q1*D),s=Math.sin((q1+q2)*D),c=Math.cos((q1+q2)*D);return [[-a.l1*s1-a.l2*s,-a.l2*s],[a.l1*c1+a.l2*c,a.l2*c]];}
/** l1·l2·sin q2: zero when the arm is stretched or folded and cannot move along its own direction. */
export const freedom=(a:Arm,q:Pose)=>a.l1*a.l2*Math.sin(q[1]*D);
/** Joint speeds, °/s, that move the tip with velocity v (m/s). Null in a singular pose. */
export function rates(a:Arm,q:Pose,[vx,vy]:Point):Pose|null{const [[a11,a12],[a21,a22]]=jacobian(a,q),d=freedom(a,q);return Math.abs(d)<1e-9*a.l1*a.l2?null:[(a22*vx-a12*vy)/d/D,(a11*vy-a21*vx)/d/D];}
/** Poses along a straight line of the tip, staying on one side of the elbow. Points out of reach are null. */
export function line(a:Arm,from:Point,to:Point,n:number,up:boolean):(Pose|null)[]{need(Number.isInteger(n)&&n>=1&&n<=2000,'line');return Array.from({length:n+1},(_,i)=>{const s=inverse(a,[from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n]);return s.length?(up?s[0]:s.at(-1)!):null;});}
