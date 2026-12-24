import {describe,expect,it} from 'vitest';
import {ICE,SIGMA,TIPS,absorbed,blankets,follow,forcing,gain,greenhouse,rests,settle,warming} from './climate';
import {FLOW,change,forever,joos,pulse,run,toPpm} from './carbon';
import {MANTLE,TURNS,depth,erf,heat,meanDepth,normal,parting,sinking,stiff} from './plates';
import {CRUST,EARTH,distanceFrom,locate,ray,shadow,speed} from './seismic';
import {absolute,apparent,colour,luminosity,mainSequence,parsecs,radius,temperature,turnOff} from './stars';
import {G,SPIRAL,demanded,haloInside,orbitYears,rotation,speedAt,visibleInside,weigh,wobble} from './masses';
import {LINES,age,balmer,hubbleTime,identify,recession,redshift,seenFrom,shifted} from './redshift';

describe('climate',()=>{
 it('bare planet 255 K, one blanket 303 K, 78 % gives today; every layer closes its balance',()=>{expect(blankets(0)).toBeCloseTo(254.6,1);expect(blankets(1)/blankets(0)).toBeCloseTo(2**.25,12);expect(greenhouse(1).surface).toBeCloseTo(blankets(1),9);expect(greenhouse(0).surface).toBeCloseTo(blankets(0),9);const g=greenhouse(.78);expect(g.surface).toBeCloseTo(288,0);expect(absorbed()+g.back).toBeCloseTo(SIGMA*g.surface**4,9);expect((1-.78)*g.up+g.back).toBeCloseTo(absorbed(),9);expect(.78*g.up).toBeCloseTo(2*.78*SIGMA*g.air**4,9);});
 it('each doubling adds the same',()=>{expect(forcing(556)).toBeCloseTo(3.71,2);expect(forcing(1112)-forcing(556)).toBeCloseTo(forcing(556),12);expect(warming(556)).toBe(3);});
 it('ice: rests are zeros of the balance, two stable states, tips where they meet',()=>{for(const s of [.9,1,1.2,1.4])for(const r of rests(s)){expect(gain(r.T,s)).toBeCloseTo(0,9);expect(gain(r.T+.01,s)<0).toBe(r.stable);}expect(rests(1).map(r=>r.stable)).toEqual([true,false,true]);expect(rests(TIPS.freeze-.001).filter(r=>r.stable)).toHaveLength(1);expect(rests(TIPS.freeze+.001)).toHaveLength(3);expect(rests(TIPS.melt+.001)).toHaveLength(1);
  // Same end as following the balance in time.
  for(const [T0,s] of [[16,.9],[-40,1.2],[5,1],[-30,1.4]]){let T=T0;for(let i=0;i<40000;i++)T+=gain(T,s)*86400*10/ICE.heat;expect(T).toBeCloseTo(settle(T0,s),6);}
  const down=follow(16.7,[1,.97,.93,.97,1]);expect(down[0]).toBeGreaterThan(15);expect(down[4]).toBeLessThan(-30);});
});
describe('carbon',()=>{
 it('nothing is lost, and the end is the balance of the flows',()=>{const p=pulse(3000);for(const b of p)expect(b.reduce((a,c)=>a+c,0)).toBeCloseTo(1,9);const e=forever();expect(e.reduce((a,b)=>a+b,0)).toBeCloseTo(1,12);change(e,0).forEach(v=>expect(v).toBeCloseTo(0,12));p.at(-1)!.forEach((v,i)=>expect(v).toBeCloseTo(e[i],2));expect(FLOW.airSea).toBeGreaterThan(0);});
 it('stays close to the mean of 16 published models',()=>{const p=pulse(1000);for(const t of [5,10,20,50,100,200,500,1000])expect(Math.abs(p[t][0]-joos(t)),`${t}: ${p[t][0].toFixed(3)} ${joos(t).toFixed(3)}`).toBeLessThan(.03);});
 it('constant emissions keep raising the air, none let it fall slowly',()=>{const a=run(200,()=>10);for(let i=1;i<a.length;i++)expect(a[i][0]).toBeGreaterThan(a[i-1][0]);const b=run(100,()=>0,a[100]);expect(b[100][0]).toBeLessThan(b[0][0]);expect(b[100][0]).toBeGreaterThan(.4*b[0][0]);expect(toPpm(212.4)).toBeCloseTo(378,9);});
});
describe('plates',()=>{
 it('field, speed, error function',()=>{expect(normal(.5)).toBe(true);expect(normal(1.5)).toBe(false);expect(normal(1.02)).toBe(true);expect(normal(2)).toBe(false);expect(normal(3)).toBe(true);expect(parting(9.7,TURNS[0])).toBeCloseTo(25.1,1);for(const [x,v] of [[.5,.5204998778],[1,.8427007929],[2,.995322265],[3,.9999779095]])expect(erf(x)).toBeCloseTo(v,9);});
 it('sinking equals the weight balance of the shrunken column; root of the age',()=>{for(const t of [10,50,90]){let s=0;const h=50;for(let z=h/2;z<400000;z+=h)s+=(MANTLE.dT-heat(z,t))*h;expect(sinking(t)).toBeCloseTo(MANTLE.rho*MANTLE.alpha*s/(MANTLE.rho-MANTLE.water),1);}expect(sinking(100)/sinking(25)).toBeCloseTo(2,12);expect(depth(100)).toBeGreaterThan(5500);expect(depth(100)).toBeLessThan(6500);expect(stiff(80)/stiff(20)).toBeCloseTo(2,9);expect(heat(1000*stiff(60),60)).toBeCloseTo(1100,6);let m=0;for(let i=0;i<1e5;i++)m+=depth((i+.5)/1e5*80)/1e5;expect(meanDepth(80)).toBeCloseTo(m,3);});
});
describe('seismic',()=>{
 it('distances and places',()=>{expect(distanceFrom(120/CRUST.s-120/CRUST.p)).toBeCloseTo(120,9);const at=[37,-21],st=[[0,0],[100,10],[40,90],[-60,-50]].map(([x,y])=>({x,y,d:Math.hypot(x-at[0],y-at[1])}));for(const n of [3,4]){const r=locate(st.slice(0,n))!;expect(r.x).toBeCloseTo(37,7);expect(r.y).toBeCloseTo(-21,7);expect(r.misfit).toBeLessThan(1e-7);}expect(locate([0,1,2].map(i=>({x:i*10,y:i*10,d:30})))).toBeNull();
  // No neighbour fits noisy distances better.
  const bad=st.map((s,i)=>({...s,d:s.d+(i%2?2:-1.5)})),r=locate(bad)!,f=(x:number,y:number)=>Math.sqrt(bad.reduce((s,q)=>s+(Math.hypot(x-q.x,y-q.y)-q.d)**2,0)/4);expect(f(r.x,r.y)).toBeCloseTo(r.misfit,9);for(const [u,v] of [[.1,0],[-.1,0],[0,.1],[0,-.1]])expect(f(r.x+u,r.y+v)).toBeGreaterThan(r.misfit);});
 it('rays: speeds, circle arcs, times of travel',()=>{expect(speed(EARTH.R,'P')).toBe(10);expect(speed(EARTH.core+.001,'P')).toBeCloseTo(12.9,4);expect(speed(1000,'S')).toBe(0);
  // Where the speed is a − b·r², a ray is an arc of a circle: three points fix it, the others must lie on it.
  const q=ray(60,'P'),xy=q.way.map(([t,r])=>[r*Math.sin(t),r*Math.cos(t)]),[A,B,C]=[xy[0],xy[160],xy.at(-1)!],d=2*(A[0]*(B[1]-C[1])+B[0]*(C[1]-A[1])+C[0]*(A[1]-B[1])),n2=(p:number[])=>p[0]**2+p[1]**2,cx=(n2(A)*(B[1]-C[1])+n2(B)*(C[1]-A[1])+n2(C)*(A[1]-B[1]))/d,cy=(n2(A)*(C[0]-B[0])+n2(B)*(A[0]-C[0])+n2(C)*(B[0]-A[0]))/d,R=Math.hypot(A[0]-cx,A[1]-cy);for(const p of xy)expect(Math.abs(Math.hypot(p[0]-cx,p[1]-cy)/R-1)).toBeLessThan(2e-4);
  expect(ray(25,'P',2000).to).toBeCloseTo(ray(25,'P').to!,1);
  // Fermat: dT/dΔ equals the ray parameter.
  const a=ray(50,'P',1500),b=ray(50.2,'P',1500),p=EARTH.R*Math.sin(50.1*Math.PI/180)/10;expect((b.time-a.time)/((b.to!-a.to!)*Math.PI/180)/p).toBeCloseTo(1,2);});
 it('shadow of the core',()=>{const s=shadow();expect(s.from).toBeGreaterThan(95);expect(s.from).toBeLessThan(110);expect(s.to).toBeGreaterThan(130);expect(s.to).toBeLessThan(155);expect(ray(10,'S').to).toBeNull();expect(ray(1,'P').to).toBeGreaterThan(170);const t=ray(1,'P').time/60;expect(t).toBeGreaterThan(18);expect(t).toBeLessThan(22);});
});
describe('stars',()=>{
 it('Sun, brightness, colour',()=>{expect(luminosity(1,5772)).toBe(1);expect(radius(luminosity(7,4000),4000)).toBeCloseTo(7,12);expect(temperature(.65)).toBeGreaterThan(5700);expect(temperature(.65)).toBeLessThan(5850);expect(temperature(colour(9000))).toBeCloseTo(9000,6);const s=mainSequence(1);expect(s).toMatchObject({L:1,R:1,T:5772,life:10});const b=mainSequence(8);expect(luminosity(b.R,b.T)).toBeCloseTo(b.L,6);expect(mainSequence(turnOff(1.3)).life).toBeCloseTo(1.3,9);});
 it('magnitudes',()=>{expect(absolute(1)).toBe(4.74);expect(absolute(100)).toBeCloseTo(-.26,12);expect(apparent(1,1/206264.8)).toBeCloseTo(-26.83,2);expect(parsecs(apparent(3,440)-absolute(3))).toBeCloseTo(440,9);});
});
describe('masses',()=>{
 it('Kepler: Jupiter, the centre of the Milky Way, wobbles',()=>{expect(weigh(5.2028,11.862)).toBeCloseTo(1,2);expect(weigh(1000,16)/1e6).toBeCloseTo(3.9,1);expect(orbitYears(4,1)).toBe(8);expect(speedAt(1,1)).toBeCloseTo(2*Math.PI*149597870.7/(365.25*86400),3);expect(wobble(1,11.862,1)).toBeCloseTo(12.5,1);expect(wobble(.46,4.23/365.25,1.11)).toBeCloseTo(54,-1);});
 it('galaxy: masses are the integrals of their densities; the halo keeps the curve flat',()=>{const g=SPIRAL;let m=0;for(let i=0;i<20000;i++){const r=(i+.5)*10/20000;m+=g.visible/(2*g.a**3)*r*r*Math.exp(-r/g.a)*10/20000;}expect(visibleInside(g,10)/m).toBeCloseTo(1,6);let h=0;for(let i=0;i<20000;i++){const r=(i+.5)*10/20000;h+=g.halo**2/G*r*r/(r*r+g.core**2)*10/20000;}expect(haloInside(g,10)/h).toBeCloseTo(1,6);const v=rotation(g,8);expect(demanded(8,v.total)).toBeCloseTo(visibleInside(g,8)+haloInside(g,8),-2);const [a,b]=[rotation(g,10),rotation(g,30)];expect(b.total/a.total).toBeGreaterThan(.9);expect(b.total/a.total).toBeLessThan(1.05);expect(b.visible/a.visible).toBeLessThan(.63);});
});
describe('redshift',()=>{
 it('lines follow Rydberg; shifts and speeds',()=>{for(const [n,id] of [[3,'Hα'],[4,'Hβ'],[5,'Hγ'],[6,'Hδ']] as const)expect(Math.abs(balmer(n)/1.00028-LINES.find(l=>l.id===id)!.nm)).toBeLessThan(.05);expect(redshift(shifted(486.13,.158),486.13)).toBeCloseTo(.158,12);expect(recession(.01)/299792.458).toBeCloseTo(.01,4);expect(recession(1)/299792.458).toBeCloseTo(.6,12);expect(identify([393.37,486.13,656.28].map(x=>x*1.32)).z).toBeCloseTo(.32,6);});
 it('ages, and no galaxy is special',()=>{expect(hubbleTime(70)).toBeCloseTo(13.97,2);expect(age(67.4)).toBeCloseTo(13.8,1);expect(age(70,1)).toBeCloseTo(9.31,2);let t=0;const n=200000;for(let i=0;i<n;i++){const a=(i+.5)/n;t+=1/(a*Math.sqrt(.315/a**3+.685))/n;}expect(age(67.4)/(hubbleTime(67.4)*t)).toBeCloseTo(1,6);const p=[-7,-2,0,3,11];for(const k of [0,2,4])for(const g of seenFrom(p,k,70))expect(g.v).toBeCloseTo(70*g.d,9);});
});
