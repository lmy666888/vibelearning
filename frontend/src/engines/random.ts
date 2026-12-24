/**
 * Seeded random numbers for simulations: xoshiro128** (Blackman & Vigna, public domain algorithm), seeded with SplitMix32.
 * The generator is four integers, so a run can be saved, resumed and replayed exactly. Never use it for security.
 */
export interface Rng {s:[number,number,number,number]}
export function createRng(seed:number):Rng{
 if(!Number.isSafeInteger(seed)||seed<0)throw Error('seed');
 let z=(seed^Math.floor(seed/2**32))>>>0;
 const next=()=>{z=(z+0x9e3779b9)>>>0;let t=z^(z>>>16);t=Math.imul(t,0x21f0aaad);t^=t>>>15;t=Math.imul(t,0x735a2d97);return (t^(t>>>15))>>>0;};
 return {s:[next(),next(),next(),next()]};
}
const rotl=(x:number,k:number)=>(x<<k)|(x>>>(32-k));
/** Next 32-bit integer. Advances `g`. */
export function nextUint32(g:Rng):number{
 const s=g.s,out=Math.imul(rotl(Math.imul(s[1],5),7),9)>>>0,t=s[1]<<9;
 s[2]^=s[0];s[3]^=s[1];s[1]^=s[2];s[0]^=s[3];s[2]^=t;s[3]=rotl(s[3],11);
 for(let i=0;i<4;i++)s[i]>>>=0;
 return out;
}
/** Uniform on [0, 1) with 53 random bits. */
export function uniform(g:Rng):number{const a=nextUint32(g)>>>5,b=nextUint32(g)>>>6;return (a*67108864+b)/9007199254740992;}
/** Uniform integer in [0, n), without modulo bias. */
export function integer(g:Rng,n:number):number{
 if(!Number.isInteger(n)||n<1||n>2**32)throw Error('range');const limit=2**32-2**32%n;let x=nextUint32(g);while(x>=limit)x=nextUint32(g);return x%n;
}
