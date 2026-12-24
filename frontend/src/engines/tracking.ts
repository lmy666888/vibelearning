/** A small wheeled robot that has to follow a line: heading and position from its speed and turn rate. SI units, angles in rad. */
export class TrackingError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new TrackingError(code);};
export interface Robot {x:number;y:number;/** Heading, 0 along x, anticlockwise. */a:number}
/** Exact motion during dt with constant speed v and turn rate w. */
export function drive(r:Robot,v:number,w:number,dt:number):Robot{const h=w*dt,s=Math.abs(h)<1e-8?1:Math.sin(h/2)/(h/2);return {x:r.x+v*dt*s*Math.cos(r.a+h/2),y:r.y+v*dt*s*Math.sin(r.a+h/2),a:r.a+h};}
export interface LineSetup {/** Turn rate per metre beside the line, per m/s away from it and per metre-second. */kp:number;kd:number;ki:number;v:number;/** Starting distance beside the line, m. */off:number;/** Turn rate the wheels add by themselves, rad/s. */bias?:number;/** Largest turn rate. */limit?:number;/** Time constant with which the wheels answer, s. */lag?:number}
export interface LinePoint {t:number;x:number;y:number;w:number}
/** Follows the line y = 0 with a PID controller at 50 Hz. The robot reads only its distance from the line. */
export function followLine(s:LineSetup,T=10,dt=.02):LinePoint[]{need(s.v>0&&s.kp>=0&&s.kd>=0&&s.ki>=0&&T>0&&T<=120&&(s.limit??2)>0&&(s.lag??0)>=0,'line');const top=s.limit??2,keep=s.lag?Math.exp(-dt/s.lag):0,out:LinePoint[]=[];let r:Robot={x:0,y:s.off,a:0},sum=0,last=s.off,turn=0;for(let i=0,n=Math.round(T/dt);i<=n;i++){const d=(r.y-last)/dt;last=r.y;const raw=-(s.kp*r.y+s.kd*d+s.ki*(sum+r.y*dt)),w=Math.max(-top,Math.min(top,raw));if(raw===w)sum+=r.y*dt;turn=w+(turn-w)*keep;out.push({t:i*dt,x:r.x,y:r.y,w});r=drive(r,s.v,turn+(s.bias??0),dt);}return out;}
/** Time after which the robot stays within `band` metres, or null if it never does. */
export function settled(p:readonly LinePoint[],band:number):number|null{let i=p.length;while(i>0&&Math.abs(p[i-1].y)<=band)i--;return i===p.length?null:p[i].t;}
/** Mean distance over the last `seconds`. */
export const remaining=(p:readonly LinePoint[],seconds=2)=>{const q=p.filter(x=>x.t>=p.at(-1)!.t-seconds);return q.reduce((s,x)=>s+x.y,0)/q.length;};
export type Way=readonly (readonly [number,number])[];
/** Nearest place on a polyline: distance from it and length along it. */
export function nearest(way:Way,x:number,y:number){let best={d:Infinity,s:0},s=0;for(let i=1;i<way.length;i++){const [ax,ay]=way[i-1],dx=way[i][0]-ax,dy=way[i][1]-ay,l=Math.hypot(dx,dy),u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(l*l))),d=Math.hypot(ax+u*dx-x,ay+u*dy-y);if(d<best.d)best={d,s:s+u*l};s+=l;}return best;}
export function along(way:Way,s:number):[number,number]{for(let i=1;i<way.length;i++){const l=Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]);if(s<=l||i===way.length-1){const u=Math.min(1,s/l);return [way[i-1][0]+u*(way[i][0]-way[i-1][0]),way[i-1][1]+u*(way[i][1]-way[i-1][1])];}s-=l;}return [...way[0]] as [number,number];}
export interface PursuitRun {points:(Robot&{t:number;off:number;w:number})[];/** Largest and mean distance from the way after the start-up. */worst:number;mean:number;arrived:boolean}
/** Pure pursuit: steer on the circle that leads to the point `ahead` metres further along the way. The steering answers with a delay of `lag` seconds. */
export function pursue(way:Way,o:{v:number;ahead:number;start?:Robot;lag?:number;limit?:number},T=60,dt=.02):PursuitRun{need(way.length>=2&&o.v>0&&o.ahead>0&&T>0&&T<=200,'pursuit');const total=wayTotal(way),lag=o.lag??.3,top=o.limit??3;let r:Robot=o.start??{x:way[0][0],y:way[0][1],a:Math.atan2(way[1][1]-way[0][1],way[1][0]-way[0][0])},w=0,at=0,arrived=false;const points:PursuitRun['points']=[];
 for(let i=0;i<=T/dt;i++){const n=nearest(way,r.x,r.y);at=Math.max(at,Math.min(n.s,at+4*o.v*dt+.05));points.push({...r,t:i*dt,off:n.d,w});if(at>=total-.05){arrived=true;break;}const [gx,gy]=along(way,at+o.ahead),dx=gx-r.x,dy=gy-r.y,d2=Math.max(1e-6,dx*dx+dy*dy),side=-Math.sin(r.a)*dx+Math.cos(r.a)*dy,want=Math.max(-top,Math.min(top,o.v*2*side/d2));w+=(want-w)*(1-Math.exp(-dt/lag));r=drive(r,o.v,w,dt);}
 return {points,worst:Math.max(...points.map(p=>p.off)),mean:points.reduce((s,p)=>s+p.off,0)/points.length,arrived};}
export const wayTotal=(way:Way)=>way.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-way[i][0],q[1]-way[i][1]),0);
