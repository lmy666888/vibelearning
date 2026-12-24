import {GATES,applyGate,probabilities,rotateY,zeros,type Gate,type Register} from './qubits';
/** Quantum circuits as lists of steps, and what famous ones do. Qubit 0 is the lowest bit. */
export class CircuitError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new CircuitError(code);};
export type Step={gate:keyof typeof GATES;on:number;controls?:readonly number[]}|{gate:'oracle';marked:readonly number[]}|{gate:'mirror'};
/** Flips the sign of the listed basis states: a question to the hidden function. */
export function mark(s:Register,marked:readonly number[]):Register{need(marked.every(k=>Number.isInteger(k)&&k>=0&&k<2**s.n),'marked');const set=new Set(marked),f=(v:number,i:number)=>set.has(i)?-v:v;return {n:s.n,re:s.re.map(f),im:s.im.map(f)};}
/** Reflects every amplitude at the mean of all. */
export function mirror(s:Register):Register{const m=(v:readonly number[])=>2*v.reduce((a,b)=>a+b,0)/v.length,a=m(s.re),b=m(s.im);return {n:s.n,re:s.re.map(v=>a-v),im:s.im.map(v=>b-v)};}
export const act=(s:Register,q:Step):Register=>q.gate==='oracle'?mark(s,q.marked):q.gate==='mirror'?mirror(s):applyGate(s,GATES[q.gate],q.on,q.controls??[]);
export const run=(n:number,steps:readonly Step[],from=zeros(n))=>steps.reduce(act,from);
export const spreadOut=(n:number):Step[]=>Array.from({length:n},(_,on)=>({gate:'H',on}));
/** Arrow of one qubit in the Bloch ball; shorter than 1 if it is entangled with others. */
export function bloch(s:Register,q:number):[number,number,number]{need(q>=0&&q<s.n,'qubit');let x=0,y=0,z=0;for(let i=0;i<s.re.length;i++){if(i>>q&1)continue;const j=i|1<<q,a=s.re[i],b=s.im[i],c=s.re[j],d=s.im[j];x+=2*(a*c+b*d);y+=2*(a*d-b*c);z+=a*a+b*b-c*c-d*d;}return [x,y,z];}
export const same=(s:Register,t:Register)=>{let re=0,im=0;for(let i=0;i<s.re.length;i++){re+=s.re[i]*t.re[i]+s.im[i]*t.im[i];im+=s.re[i]*t.im[i]-s.im[i]*t.re[i];}return re*re+im*im;};
export const BELL:readonly Step[]=[{gate:'H',on:0},{gate:'X',on:1,controls:[0]}];
/** Chances for [00, 01, 10, 11] (qubit 1, qubit 0) when both halves of a pair are read along tilted directions (rad on the ball). */
export function readPair(a:number,b:number,pair=run(2,BELL)){return probabilities(applyGate(applyGate(pair,rotateY(-a),0),rotateY(-b),1));}
/** The game of Clauser, Horne, Shimony and Holt: win if a XOR b = x AND y. Angles for the questions 0 and 1. */
export function gameWin(A:readonly [number,number],B:readonly [number,number]){let w=0;for(const x of [0,1] as const)for(const y of [0,1] as const){const p=readPair(A[x],B[y]);w+=(x&y?p[1]+p[2]:p[0]+p[3])/4;}return w;}
export const BEST={A:[0,Math.PI/2],B:[Math.PI/4,-Math.PI/4]} as const satisfies Record<string,readonly [number,number]>;
/** Best result of fixed answers: all 16 agreements tried. */
export function classicalWin(){let best=0;for(let k=0;k<16;k++){let w=0;for(const x of [0,1])for(const y of [0,1])if(((k>>x&1)^(k>>(2+y)&1))===(x&y))w++;best=Math.max(best,w/4);}return best;}
/** Chance of reading only zeros after H – question – H: 1 for a constant function, 0 for a balanced one. */
export function deutschJozsa(n:number,ones:readonly number[]){const s=run(n,[...spreadOut(n),{gate:'oracle',marked:ones},...spreadOut(n)]);return {zeros:probabilities(s)[0],state:s};}
/** Questions that ordinary search needs in the worst case to be sure. */
export const classicalQuestions=(n:number)=>2**(n-1)+1;
/** State after k rounds of question and mirror. */
export const grover=(n:number,marked:readonly number[],rounds:number)=>{need(Number.isInteger(rounds)&&rounds>=0&&rounds<=200,'rounds');return run(n,[...spreadOut(n),...Array.from({length:rounds},():Step[]=>[{gate:'oracle',marked},{gate:'mirror'}]).flat()]);};
export const found=(n:number,marked:readonly number[],rounds:number)=>{const p=probabilities(grover(n,marked,rounds));return marked.reduce((s,k)=>s+p[k],0);};
export const bestRounds=(n:number,marked=1)=>{const t=Math.asin(Math.sqrt(marked/2**n));return Math.max(0,Math.round(Math.PI/(4*t)-.5));};
/** A turn by the angle in k equal parts, read after each: chance of 0 every time. */
export const watched=(angle:number,k:number)=>{need(Number.isInteger(k)&&k>=1,'parts');const p=probabilities(applyGate(zeros(1),rotateY(angle/k),0))[0];return p**k;};
export type {Gate};
