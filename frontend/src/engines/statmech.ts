import {createRng,integer,uniform,type Rng} from './random';
/** Counting states, thermal populations and the two-dimensional Ising model (J = k = 1). */
export class StatmechError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new StatmechError(code);};
/** Ways to spread q equal energy packets over n oscillators, exactly. */
export function multiplicity(n:number,q:number):bigint{need(Number.isInteger(n)&&n>0&&n<=1000&&Number.isInteger(q)&&q>=0&&q<=1000,'solid');let r=1n;for(let i=1;i<=q;i++)r=r*BigInt(n-1+i)/BigInt(i);return r;}
/** ln of a positive big integer. */
export function lnBig(x:bigint){const s=x.toString();return Math.log(Number(`0.${s.slice(0,17)}`))+s.length*Math.LN10;}
export interface Split {qa:number;ways:bigint;p:number}
/** All splits of q packets between two solids in contact; every single microstate is equally likely. */
export function splits(na:number,nb:number,q:number):{rows:Split[];total:bigint}{
 const w=Array.from({length:q+1},(_,qa)=>multiplicity(na,qa)*multiplicity(nb,q-qa)),total=w.reduce((a,b)=>a+b,0n),ln=lnBig(total);return {total,rows:w.map((ways,qa)=>({qa,ways,p:Math.exp(lnBig(ways)-ln)}))};
}
/** Boltzmann populations of levels with the given energies (same unit as kT). */
export function populations(levels:readonly {E:number;g?:number}[],kT:number){
 need(kT>0&&levels.length>0,'temperature');const low=Math.min(...levels.map(l=>l.E)),w=levels.map(l=>(l.g??1)*Math.exp(-(l.E-low)/kT)),Z=w.reduce((a,b)=>a+b,0),p=w.map(x=>x/Z),U=p.reduce((s,x,i)=>s+x*levels[i].E,0);
 return {p,U,C:p.reduce((s,x,i)=>s+x*(levels[i].E-U)**2,0)/kT**2,S:-p.reduce((s,x,i)=>s+(x?x*Math.log(x/(levels[i].g??1)):0),0)};
}
export const TC=2/Math.log(1+Math.SQRT2);
/** Onsager and Yang: magnetization of the infinite lattice without a field. */
export const exactMagnetization=(T:number)=>T>=TC?0:(1-Math.sinh(2/T)**-4)**.125;
export interface Ising {L:number;spins:number[];rng:Rng;sweeps:number}
export function createIsing(L:number,seed:number,start:'up'|'random'='random'):Ising{need(Number.isInteger(L)&&L>=2&&L<=128,'size');const rng=createRng(seed);return {L,spins:Array.from({length:L*L},()=>start==='up'?1:uniform(rng)<.5?-1:1),rng,sweeps:0};}
/** Metropolis: one sweep offers L² random spins a flip. Returns a new state. */
export function sweepIsing(old:Ising,T:number,h=0,sweeps=1):Ising{
 need(T>0&&Number.isFinite(h),'temperature');const {L}=old,s=[...old.spins],rng:Rng={s:[...old.rng.s]},N=L*L;
 for(let k=sweeps*N;k>0;k--){const i=integer(rng,N),c=i%L,r=i-c,sum=s[r+(c+1)%L]+s[r+(c+L-1)%L]+s[(i+L)%N]+s[(i+N-L)%N],dE=2*s[i]*(sum+h);if(dE<=0||uniform(rng)<Math.exp(-dE/T))s[i]=-s[i];}
 return {L,spins:s,rng,sweeps:old.sweeps+sweeps};
}
export const magnetization=(s:Ising)=>s.spins.reduce((a,b)=>a+b,0)/s.spins.length;
/** Energy per spin; each bond counted once. */
export function isingEnergy(s:Ising,h=0){const {L,spins}=s,N=L*L;let e=0;for(let i=0;i<N;i++){const c=i%L;e-=spins[i]*(spins[i-c+(c+1)%L]+spins[(i+L)%N]+h);}return e/N;}
/** Averages after `skip` sweeps, one sample per sweep. */
export function measureIsing(start:Ising,T:number,sweeps:number,skip:number,h=0){let s=sweepIsing(start,T,h,skip),m=0,a=0,e=0;for(let i=0;i<sweeps;i++){s=sweepIsing(s,T,h);const x=magnetization(s);m+=x;a+=Math.abs(x);e+=isingEnergy(s,h);}return {m:m/sweeps,abs:a/sweeps,e:e/sweeps,state:s};}
