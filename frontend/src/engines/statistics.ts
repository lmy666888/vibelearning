/** Sampling experiments and classical tests. Randomness comes only from a seeded generator. */
import {binomialPmf,normalCdf,normalQuantile,shuffle,studentCdf,summarize,variance} from './probability';
import {uniform,type Rng} from './random';
export class StatisticsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new StatisticsError(code);};
const count=(n:number,max=1e6)=>Number.isInteger(n)&&n>0&&n<=max;
export const mean=(x:readonly number[])=>x.reduce((a,b)=>a+b,0)/x.length;
export const sd=(x:readonly number[])=>Math.sqrt(variance(summarize(x)));
export function skewness(x:readonly number[]){const m=mean(x),v=mean(x.map(a=>(a-m)**2));return mean(x.map(a=>(a-m)**3))/v**1.5;}
/** Means of `groups` samples of size n. */
export function sampleMeans(g:Rng,draw:(g:Rng)=>number,n:number,groups:number):number[]{need(count(n)&&count(groups)&&n*groups<=5e6,'samples');return Array.from({length:groups},()=>{let s=0;for(let i=0;i<n;i++)s+=draw(g);return s/n;});}
/** Student quantile by bisection. */
export function studentQuantile(p:number,df:number){need(p>0&&p<1&&df>=1,'quantile');let lo=-1e4,hi=1e4;for(let i=0;i<120;i++){const m=(lo+hi)/2;if(studentCdf(m,df)<p)lo=m;else hi=m;}return (lo+hi)/2;}
export type Factor='normal'|'student';
/** Interval for a mean. `normal` treats the sample's own spread as if it were known exactly. */
export function interval(x:readonly number[],confidence:number,factor:Factor='student'):[number,number]{need(x.length>1&&confidence>0&&confidence<1,'interval');const q=factor==='student'?studentQuantile(.5+confidence/2,x.length-1):normalQuantile(.5+confidence/2),e=q*sd(x)/Math.sqrt(x.length),m=mean(x);return [m-e,m+e];}
/** Exact share of such intervals that contain the true mean of a normal population. */
export const coverage=(n:number,confidence:number,factor:Factor='student')=>{need(n>1,'coverage');return factor==='student'?confidence:2*studentCdf(normalQuantile(.5+confidence/2),n-1)-1;};
/** Share of a normal population inside mean ± z·σ/√n. */
export const shareInside=(n:number,confidence:number)=>2*normalCdf(normalQuantile(.5+confidence/2)/Math.sqrt(n))-1;
/** Two-sided p-value of a difference in means: all regroupings if there are at most 20,000, else `rounds` random ones. */
export function permutationTest(a:readonly number[],b:readonly number[],g:Rng,rounds=2000):{difference:number;p:number;exact:boolean;differences:number[]}{
 need(a.length>1&&b.length>1&&count(rounds,1e5),'groups');const all=[...a,...b],n=all.length,k=a.length,total=all.reduce((s,v)=>s+v,0),gap=(sum:number)=>sum/k-(total-sum)/(n-k),difference=mean(a)-mean(b),differences:number[]=[];let ways=1;for(let i=1;i<=k;i++)ways=ways*(n-k+i)/i;
 const exact=ways<=20000;if(exact){const go=(from:number,left:number,sum:number)=>{if(!left){differences.push(gap(sum));return;}for(let i=from;i<=n-left;i++)go(i+1,left-1,sum+all[i]);};go(0,k,0);}
 else for(let r=0;r<rounds;r++)differences.push(gap(shuffle(g,all).slice(0,k).reduce((s,v)=>s+v,0)));
 const extreme=differences.filter(d=>Math.abs(d)>=Math.abs(difference)-1e-12).length;return {difference,p:exact?extreme/differences.length:(extreme+1)/(differences.length+1),exact,differences};
}
/** Two-sided exact test of a fair coin. */
export function fairCoinP(heads:number,n:number){need(count(n,1e4)&&heads>=0&&heads<=n,'coin');const far=Math.abs(heads-n/2);let p=0;for(let k=0;k<=n;k++)if(Math.abs(k-n/2)>=far-1e-9)p+=binomialPmf(k,n,.5);return Math.min(1,p);}
/** Chance of at least one false alarm in independent tests without any real effect. */
export const falseAlarm=(tests:number,level:number)=>1-(1-level)**tests;
/** Fair coins, tested at several sample sizes, stopping at the first p below the level: share of runs that raise an alarm. */
export function peeking(g:Rng,looks:readonly number[],level:number,runs:number):number{
 need(looks.length>0&&looks.every((n,i)=>count(n,2000)&&(!i||n>looks[i-1]))&&count(runs,1e5),'looks');const limit=looks.map(n=>{let d=Math.ceil(n/2);while(d<=n&&fairCoinP(d,n)>=level)d++;return d;});let alarms=0;
 for(let r=0;r<runs;r++){let heads=0,n=0;for(let i=0;i<looks.length;i++){for(;n<looks[i];n++)if(uniform(g)<.5)heads++;if(Math.max(heads,n-heads)>=limit[i]){alarms++;break;}}}return alarms/runs;
}
