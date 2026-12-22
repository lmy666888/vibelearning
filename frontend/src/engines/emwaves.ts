/** Electromagnetic waves: Fresnel's equations, a one-dimensional Yee solver, the oscillating dipole and the Michelson interferometer. */
export class WaveError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new WaveError(code);};
export interface Fresnel {/** Refraction angle, or null for total reflection. */refracted:number|null;Rs:number;Rp:number;Ts:number;Tp:number}
/** Light in medium n1 meets n2 at `angle` (radians, from the normal). s: E perpendicular to the plane of incidence. */
export function fresnel(n1:number,n2:number,angle:number):Fresnel{
 need(n1>=1&&n2>=1&&angle>=0&&angle<Math.PI/2,'interface');const s=n1*Math.sin(angle)/n2;if(s>=1)return {refracted:null,Rs:1,Rp:1,Ts:0,Tp:0};
 const a=Math.cos(angle),b=Math.sqrt(1-s*s),Rs=((n1*a-n2*b)/(n1*a+n2*b))**2,Rp=((n1*b-n2*a)/(n1*b+n2*a))**2;return {refracted:Math.asin(s),Rs,Rp,Ts:1-Rs,Tp:1-Rp};
}
export const brewster=(n1:number,n2:number)=>Math.atan(n2/n1);
export const critical=(n1:number,n2:number)=>n1>n2?Math.asin(n2/n1):null;

export interface Yee {/** Refractive index of each cell. */index:number[];E:number[];H:number[];t:number;/** Time step in cell crossings of light in vacuum. */S:number}
export const createYee=(index:readonly number[],S=.5):Yee=>{need(index.length>10&&index.every(n=>n>=1)&&S>0&&S<=1,'grid');return {index:[...index],E:index.map(()=>0),H:index.map(()=>0),t:0,S};};
/** Steps the fields; `source(t)` is added to E in cell `at`. Waves leave through both ends (first-order Mur boundary). */
export function stepYee(old:Yee,steps:number,source?:(t:number)=>number,at=1):Yee{
 const s={...old,E:[...old.E],H:[...old.H]},{E,H,index,S}=s,n=E.length,mur=(i:number)=>{const c=S/index[i];return (c-1)/(c+1);},ml=mur(0),mr=mur(n-1);
 for(let k=0;k<steps;k++){
  for(let i=0;i<n-1;i++)H[i]+=S*(E[i+1]-E[i]);
  const l0=E[0],l1=E[1],r0=E[n-1],r1=E[n-2];for(let i=1;i<n-1;i++)E[i]+=S/index[i]**2*(H[i]-H[i-1]);
  s.t+=S;if(source)E[at]+=S*source(s.t);
  E[0]=l1+ml*(E[1]-l0);E[n-1]=r1+mr*(E[n-2]-r0);
 }
 return s;
}
/** Field energy ½(εE² + H²) summed over cells [from, to). */
export const fieldEnergy=(s:Yee,from=0,to=s.E.length)=>{let e=0;for(let i=from;i<to;i++)e+=(s.index[i]**2*s.E[i]**2+((s.H[i]+(s.H[i-1]??s.H[i]))/2)**2)/2;return e;};

/** Oscillating dipole along z with unit moment, c = 1, Gaussian units. Complex amplitudes of e^(−iωt), k = ω. */
export function dipoleField(k:number,r:number,theta:number){
 need(k>0&&r>0,'dipole');const c=Math.cos(k*r),s=Math.sin(k*r),si=Math.sin(theta),turn=(a:number,b:number,f:number):[number,number]=>[f*(a*c-b*s),f*(a*s+b*c)];
 return {Etheta:turn(1/r**3-k*k/r,-k/r**2,si),Er:turn(1/r**3,-k/r**2,2*Math.cos(theta)),Bphi:turn(-k*k/r,-k/r**2,si)};
}
/** Time-averaged energy flow away from the dipole, per unit area. */
export function dipoleFlux(k:number,r:number,theta:number){const {Etheta:e,Bphi:b}=dipoleField(k,r,theta);return (e[0]*b[0]+e[1]*b[1])/(8*Math.PI);}
/** Total radiated power through a sphere of radius r, by integration over the angle. */
export function dipolePower(k:number,r:number,n=400){let s=0;for(let i=0;i<n;i++){const t=(i+.5)*Math.PI/n;s+=dipoleFlux(k,r,t)*2*Math.PI*r*r*Math.sin(t)*Math.PI/n;}return s;}

/** Michelson: relative intensity at the centre for a path difference `delta` (same unit as the wavelength). `coherence` is the 1/e length of the fringe contrast. */
export const michelson=(delta:number,wavelength:number,coherence=Infinity)=>{need(wavelength>0&&coherence>0,'light');return (1+Math.exp(-((delta/coherence)**2))*Math.cos(2*Math.PI*delta/wavelength))/2;};
/** Phase order δ/λ at angle θ from the axis, for mirror separation d: the rings of equal inclination. */
export const ringOrder=(d:number,wavelength:number,theta:number)=>2*d*Math.cos(theta)/wavelength;
