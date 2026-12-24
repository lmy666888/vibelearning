/** The only way a number reaches the learner: three significant digits, a real minus sign, and its unit. */
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
const power=(n:number)=>(n<0?'⁻':'')+[...String(Math.abs(n))].map(d=>SUP[+d]).join('');
export interface FormatOptions {digits?:number;unit?:string;percent?:boolean}
export function formatValue(value:number,{digits=3,unit='',percent=false}:FormatOptions={}):string{
 if(!Number.isFinite(value))return '—';
 const x=percent?value*100:value,a=Math.abs(x);let text:string;
 if(a<1e-12)text='0';
 else if(a>=1e6||a<1e-3){const [m,e]=a.toExponential(digits-1).split('e');text=`${String(+m)} × 10${power(+e)}`;}
 else{const r=Number(a.toPrecision(digits));text=r>=10_000?r.toLocaleString('en-US',{maximumFractionDigits:0}):String(r);}
 const u=percent?'%':unit;
 return (x<0&&text!=='0'?'−':'')+text+(u?(/^[%°]/.test(u)?u:` ${u}`):'');
}
/** The same order every time, but the right answer is not always the first. Rising or falling numbers keep their order. */
export function shuffled<T extends {id:string;label:string}>(choices:readonly T[]):T[]{
 const n=choices.map(c=>Number(/\d+(\.\d+)?/.exec(c.label.replace(/,/g,''))?.[0]??NaN)),steps=n.slice(1).map((v,i)=>Math.sign(v-n[i]));
 if(steps.length&&steps.every(s=>s!==0&&s===steps[0]))return [...choices];
 let h=7;for(const c of choices.map(c=>c.id).sort().join())h=(h*31+c.charCodeAt(0))>>>0;
 const k=h%choices.length;return [...choices.slice(k),...choices.slice(0,k)];
}
