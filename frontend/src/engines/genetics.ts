/** Inheritance in families and populations: Mendel, linkage, Hardy–Weinberg and genetic drift. */
import {createRng,uniform,type Rng} from './random';
export class GeneticsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new GeneticsError(code);};
export type Genotype='AA'|'Aa'|'aa';
export const GENOTYPES:readonly Genotype[]=['AA','Aa','aa'];
/** Four equally likely squares of a Punnett grid. */
export const punnett=(mother:Genotype,father:Genotype):Genotype[]=>[...mother].flatMap(m=>[...father].map(f=>[m,f].sort().join('') as Genotype));
export const share=(mother:Genotype,father:Genotype,g:Genotype)=>punnett(mother,father).filter(x=>x===g).length/4;
/** Chance that a healthy child of two carriers is a carrier. */
export const carrierIfHealthy=()=>share('Aa','Aa','Aa')/(1-share('Aa','Aa','aa'));
export type Gamete='AB'|'Ab'|'aB'|'ab';
/** Gametes of a parent AB/ab whose genes recombine with frequency r ≤ ½. */
export const gametes=(r:number):Record<Gamete,number>=>{need(r>=0&&r<=.5,'recombination');return {AB:(1-r)/2,Ab:r/2,aB:r/2,ab:(1-r)/2};};
/** Offspring of AB/ab × AB/ab by appearance: both dominant, only A, only B, neither. */
export function selfed(r:number){const g=gametes(r),ks=Object.keys(g) as Gamete[],out={both:0,A:0,B:0,neither:0};for(const x of ks)for(const y of ks){const s=x+y,a=s.includes('A'),b=s.includes('B');out[a&&b?'both':a?'A':b?'B':'neither']+=g[x]*g[y];}return out;}
/** Recombination frequency from the counts of a test cross. */
export const recombinants=(rare:number,total:number)=>{need(total>0&&rare>=0&&rare<=total,'counts');return rare/total;};
/** Haldane: recombination over a map distance in centimorgans. */
export const haldane=(cM:number)=>.5*(1-Math.exp(-2*cM/100));
export const hardyWeinberg=(p:number):Record<Genotype,number>=>{need(p>=0&&p<=1,'frequency');return {AA:p*p,Aa:2*p*(1-p),aa:(1-p)**2};};
/** One round of random mating from any mix of genotypes. */
export function nextGeneration(g:Record<Genotype,number>):Record<Genotype,number>{const total=GENOTYPES.reduce((s,k)=>s+g[k],0);need(Math.abs(total-1)<1e-9,'genotypes');const out={AA:0,Aa:0,aa:0};for(const m of GENOTYPES)for(const f of GENOTYPES)for(const c of GENOTYPES)out[c]+=g[m]*g[f]*share(m,f,c);return out;}
/** Share of carriers when a recessive condition affects a share q² of the population. */
export const carriers=(affected:number)=>{const q=Math.sqrt(affected);return 2*q*(1-q);};
/** Allele count from one generation to the next: 2N draws (Wright–Fisher). */
const draw=(g:Rng,copies:number,p:number)=>{let k=0;for(let i=0;i<copies;i++)if(uniform(g)<p)k++;return k;};
export function drift(N:number,p0:number,generations:number,seed:number):number[]{need(Number.isInteger(N)&&N>=1&&N<=2000&&p0>=0&&p0<=1&&generations<=1000,'drift');const g=createRng(seed),copies=2*N,out=[p0];for(let t=0;t<generations;t++)out.push(draw(g,copies,out[t])/copies);return out;}
/** Chance that a neutral allele ends up in everyone, by solving the chain exactly. */
export function fixation(N:number,k:number):number{const n=2*N;need(Number.isInteger(k)&&k>=0&&k<=n&&n<=60,'fixation');let v:number[]=Array.from({length:n+1},(_,i)=>+(i===k));const log=[0];for(let i=1;i<=n;i++)log.push(log[i-1]+Math.log(i));
 const P=v.map((_,i)=>v.map((_,j)=>i===0?+(j===0):i===n?+(j===n):Math.exp(log[n]-log[j]-log[n-j]+j*Math.log(i/n)+(n-j)*Math.log(1-i/n))));
 for(let t=0;t<4000&&v[0]+v[n]<1-1e-10;t++)v=v.map((_,j)=>v.reduce((s:number,x,i)=>s+x*P[i][j],0));return v[n];}
/** Share of the original variety left on average. */
export const varietyLeft=(N:number,t:number)=>(1-1/(2*N))**t;
