/** Sampled signals: Fourier transform, convolution, sampling, and first-order RC filters. */
export class SignalError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new SignalError(code);};
/** Radix-2 transform X[k] = Σ x[n] e^(−2πikn/N); the length must be a power of two. `inverse` includes the factor 1/N. */
export function fft(re:readonly number[],im:readonly number[]=re.map(()=>0),inverse=false):{re:number[];im:number[]}{
 const n=re.length;need(n>0&&n<=65536&&(n&(n-1))===0&&im.length===n,'length');const a=[...re],b=[...im];
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[a[i],a[j]]=[a[j],a[i]];[b[i],b[j]]=[b[j],b[i]];}}
 for(let len=2;len<=n;len*=2){const h=len/2,w=(inverse?2:-2)*Math.PI/len;for(let k=0;k<h;k++){const c=Math.cos(w*k),s=Math.sin(w*k);for(let i=k;i<n;i+=len){const x=a[i+h]*c-b[i+h]*s,y=a[i+h]*s+b[i+h]*c;a[i+h]=a[i]-x;b[i+h]=b[i]-y;a[i]+=x;b[i]+=y;}}}
 return inverse?{re:a.map(v=>v/n),im:b.map(v=>v/n)}:{re:a,im:b};
}
/** Amplitude of the sine at each frequency k/N·fs, for k from 0 to N/2. */
export function amplitudes(x:readonly number[]):number[]{const n=x.length,{re,im}=fft(x);return Array.from({length:n/2+1},(_,k)=>Math.hypot(re[k],im[k])/n*(k===0||k===n/2?1:2));}
/** y[n] = Σ x[k] h[n − k]; its length is the sum of both lengths minus one. */
export function convolve(x:readonly number[],h:readonly number[]):number[]{need(x.length>0&&h.length>0&&x.length*h.length<=4e6,'convolve');const y=Array(x.length+h.length-1).fill(0) as number[];for(let i=0;i<x.length;i++)if(x[i])for(let j=0;j<h.length;j++)y[i+j]+=x[i]*h[j];return y;}
/** The products added up for output n: input index, response index and product. */
export const overlap=(x:readonly number[],h:readonly number[],n:number)=>x.flatMap((v,k)=>n-k>=0&&n-k<h.length?[{k,j:n-k,product:v*h[n-k]}]:[]);
export type Wave='sine'|'square'|'triangle'|'sawtooth';
/** Amplitude b_k of sin(2πkt) in a wave of height 1 and period 1. */
export const harmonic=(w:Wave,k:number)=>w==='sine'?+(k===1):w==='sawtooth'?2/(Math.PI*k)*(k%2?1:-1):k%2===0?0:w==='square'?4/(Math.PI*k):8/(Math.PI*k)**2*(k%4===1?1:-1);
export function wave(w:Wave,t:number):number{const p=t-Math.floor(t);return w==='sine'?Math.sin(2*Math.PI*p):w==='square'?(p===0||p===.5?0:p<.5?1:-1):w==='triangle'?(p<.25?4*p:p<.75?2-4*p:4*p-4):p<.5?2*p:p===.5?0:2*p-2;}
/** Sum of the harmonics 1…top. */
export function partial(w:Wave,top:number,t:number){let s=0;for(let k=1;k<=top;k++){const b=harmonic(w,k);if(b)s+=b*Math.sin(2*Math.PI*k*t);}return s;}
/** Highest value of the partial sum of a square wave, found near the jump, where it lies. */
export function squarePeak(top:number){const n=Math.ceil(top/2);return partial('square',top,1/(4*n));}
/** Frequency from 0 to fs/2 that gives the same samples as f. */
export const alias=(f:number,fs:number)=>{need(fs>0,'rate');return Math.abs(f-fs*Math.round(f/fs));};
export type RcKind='low'|'high';
export const cutoff=(R:number,C:number)=>{need(R>0&&C>0,'rc');return 1/(2*Math.PI*R*C);};
/** Amplitude ratio and phase in degrees of `stages` equal RC filters that do not load each other. */
export function rc(kind:RcKind,f:number,fc:number,stages=1){need(f>=0&&fc>0&&stages>=1,'rc');const q=f/fc,g=(kind==='low'?1:q)/Math.hypot(1,q),phase=(kind==='low'?-Math.atan(q):Math.PI/2-Math.atan(q))*180/Math.PI;return {gain:g**stages,phase:phase*stages};}
export const decibel=(gain:number)=>20*Math.log10(gain);
/** Steady output at time t (s) of a wave of frequency f after the filters, from its harmonics. */
export function filtered(w:Wave,f:number,kind:RcKind,fc:number,t:number,stages=1,top=199){let s=0;for(let k=1;k<=top;k++){const b=harmonic(w,k);if(!b)continue;const r=rc(kind,k*f,fc,stages);s+=b*r.gain*Math.sin(2*Math.PI*k*f*t+r.phase*Math.PI/180);}return s;}
