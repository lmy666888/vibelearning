/** Teaching models for security: textbook RSA and Diffie–Hellman with tiny numbers, SHA-256 and HMAC, a toy stack frame, and access-control checks. Never use any of this to protect real data. */
export class SecurityError extends Error {}
export function gcdExtended(a:number,b:number):[number,number,number]{if(!b)return [a,1,0];const [g,x,y]=gcdExtended(b,a%b);return [g,y,x-Math.floor(a/b)*y];}
export function inverseMod(a:number,m:number):number{const [g,x]=gcdExtended(((a%m)+m)%m,m);if(g!==1)throw new SecurityError('not_invertible');return ((x%m)+m)%m;}
export interface PowStep {bit:0|1;value:number}
/** Square and multiply, for moduli small enough that products stay exact. */
export function powMod(base:number,exponent:number,m:number):{value:number;steps:PowStep[]}{if(!(Number.isInteger(m)&&m>1&&m<2**26&&Number.isInteger(exponent)&&exponent>=0))throw new SecurityError('range');let value=1;const b=((base%m)+m)%m,steps:PowStep[]=[];for(const c of exponent.toString(2)){value=value*value%m;if(c==='1')value=value*b%m;steps.push({bit:c==='1'?1:0,value});}return {value,steps};}
export const isPrime=(n:number)=>{if(!Number.isInteger(n)||n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;};
export interface RsaKey {p:number;q:number;n:number;phi:number;e:number;d:number}
export function rsaKey(p:number,q:number,e:number):RsaKey{if(!isPrime(p)||!isPrime(q)||p===q)throw new SecurityError('primes');const phi=(p-1)*(q-1);return {p,q,n:p*q,phi,e,d:inverseMod(e,phi)};}
/** Shared keys needed so that each pair of `people` has its own. */
export const pairKeys=(people:number)=>people*(people-1)/2;
/** Trial division; `tries` is how many divisors were tested. */
export function factor(n:number):{p:number;q:number;tries:number}{let tries=0;for(let p=2;p*p<=n;p++){tries++;if(n%p===0)return {p,q:n/p,tries};}throw new SecurityError('prime');}

const K:number[]=[],H0:number[]=[];
{const frac=(x:number)=>Math.floor((x-Math.floor(x))*2**32)>>>0;for(let n=2;K.length<64;n++)if(isPrime(n)){if(H0.length<8)H0.push(frac(Math.sqrt(n)));K.push(frac(Math.cbrt(n)));}}
const rotr=(x:number,n:number)=>(x>>>n)|(x<<(32-n));
export function sha256(data:Uint8Array):Uint8Array{
 const size=((data.length+72)>>6)<<6,m=new Uint8Array(size),view=new DataView(m.buffer);m.set(data);m[data.length]=0x80;view.setUint32(size-8,Math.floor(data.length/2**29));view.setUint32(size-4,data.length*8>>>0);const h=[...H0],w=new Int32Array(64);
 for(let o=0;o<size;o+=64){for(let i=0;i<16;i++)w[i]=view.getInt32(o+4*i);for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(rotr(x,7)^rotr(x,18)^x>>>3)+w[i-7]+(rotr(y,17)^rotr(y,19)^y>>>10)|0;}
  let [a,b,c,d,e,f,g,k]=h;for(let i=0;i<64;i++){const t=k+(rotr(e,6)^rotr(e,11)^rotr(e,25))+(e&f^~e&g)+K[i]+w[i]|0,u=(rotr(a,2)^rotr(a,13)^rotr(a,22))+(a&b^a&c^b&c)|0;k=g;g=f;f=e;e=d+t|0;d=c;c=b;b=a;a=t+u|0;}
  [a,b,c,d,e,f,g,k].forEach((x,i)=>{h[i]=h[i]+x>>>0;});}
 const out=new Uint8Array(32),v=new DataView(out.buffer);h.forEach((x,i)=>v.setUint32(4*i,x));return out;
}
export const utf8=(s:string)=>new TextEncoder().encode(s);
export const hex=(b:Uint8Array)=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
export const differingBits=(a:Uint8Array,b:Uint8Array)=>a.reduce((s,x,i)=>{let v=x^b[i];while(v){s+=v&1;v>>=1;}return s;},0);
export function hmac(key:Uint8Array,data:Uint8Array):Uint8Array{const k=new Uint8Array(64);k.set(key.length>64?sha256(key):key);const wrap=(x:number,d:Uint8Array)=>{const m=new Uint8Array(64+d.length);m.set(k.map(b=>b^x));m.set(d,64);return sha256(m);};return wrap(0x5c,wrap(0x36,data));}

/** A simplified call frame, low addresses first. One cell stands for one word; there is no real address or machine code here. */
export type Guard='none'|'bounds check'|'canary';
export interface Frame {cells:{name:'buffer'|'canary'|'saved frame'|'return address';index:number;written:boolean}[];/** What happens when the function returns. */outcome:'returns normally'|'input rejected'|'stopped: canary changed'|'returns to a wrong address'|'caller’s frame damaged'}
export function copyInput(length:number,capacity:number,guard:Guard):Frame{
 if(![length,capacity].every(x=>Number.isInteger(x)&&x>=0)||capacity<1||capacity>32)throw new SecurityError('range');
 const names:Frame['cells'][number]['name'][]=[...Array<'buffer'>(capacity).fill('buffer'),...(guard==='canary'?['canary' as const]:[]),'saved frame','return address'],rejected=guard==='bounds check'&&length>capacity,cells=names.map((name,index)=>({name,index,written:!rejected&&index<length})),hit=(n:string)=>cells.some(c=>c.name===n&&c.written);
 return {cells,outcome:rejected?'input rejected':hit('canary')?'stopped: canary changed':hit('return address')?'returns to a wrong address':hit('saved frame')?'caller’s frame damaged':'returns normally'};
}

export type Right='read'|'write'|'append';
/** Rights per role and object, plus roles per user. */
export interface Policy {roles:Record<string,Record<string,readonly Right[]>>;users:Record<string,readonly string[]>}
export const allowed=(p:Policy,user:string,right:Right,object:string)=>(p.users[user]??[]).some(r=>p.roles[r]?.[object]?.includes(right)??false);
/** Grants a user holds but never used: candidates for removal under least privilege. */
export function unusedRights(p:Policy,user:string,used:readonly {right:Right;object:string}[]){return [...new Set((p.users[user]??[]).flatMap(r=>Object.entries(p.roles[r]).flatMap(([o,rs])=>rs.map(x=>`${x} ${o}`))))].filter(x=>!used.some(u=>`${u.right} ${u.object}`===x)).sort();}
/** A service with its own rights acts for a user. `ambient`: it checks only its own rights (the confused deputy). `caller`: it also checks the user’s. */
export const deputy=(p:Policy,service:string,user:string,right:Right,object:string,mode:'ambient'|'caller')=>allowed(p,service,right,object)&&(mode==='ambient'||allowed(p,user,right,object));
