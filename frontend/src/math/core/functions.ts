/** Platform-owned allowlist. No expression parser, runtime code or network. */
export const families=['constant','linear','quadratic','cubic','sin','cos','exp','log','absolute','reciprocal','removable','jump'] as const;
export type Family=typeof families[number];
export interface FunctionModel {family:Family;amplitude:number;scale:number;shift:number;offset:number}
export const functionParameters=[{key:'amplitude',min:-10,max:10,step:.25},{key:'scale',min:-5,max:5,step:.25},{key:'shift',min:-10,max:10,step:.25},{key:'offset',min:-10,max:10,step:.25}] as const;
export const defaultFunction:FunctionModel={family:'quadratic',amplitude:1,scale:1,shift:0,offset:0};
export function finite(value:unknown,min=-1e6,max=1e6):number{if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)throw Error('invalid_number');return value;}
export function validateFunction(value:unknown):FunctionModel{
 if(!value||typeof value!=='object')throw Error('invalid_model');const p=value as FunctionModel;
 if(Object.keys(p).sort().join()!=='amplitude,family,offset,scale,shift'||!families.includes(p.family))throw Error('invalid_model');
 if(p.scale!==0&&Math.abs(p.scale)<.05)throw Error('invalid_scale');
 return {family:p.family,amplitude:finite(p.amplitude,-10,10),scale:finite(p.scale,-5,5),shift:finite(p.shift,-10,10),offset:finite(p.offset,-10,10)};
}
const safe=(x:number):number|null=>Number.isFinite(x)?x:null;
export function baseValue(f:Family,u:number):number|null{
 switch(f){case 'constant':return 1;case 'linear':return u;case 'quadratic':return u*u;case 'cubic':return u*u*u;case 'sin':return Math.sin(u);case 'cos':return Math.cos(u);case 'exp':return safe(Math.exp(u));case 'log':return u>0?Math.log(u):null;case 'absolute':return Math.abs(u);case 'reciprocal':return u!==0?1/u:null;case 'removable':return u!==1?u+1:null;case 'jump':return u<0?-1:u>0?1:0;}
}
/** Validated model required; undefined domain/overflow is null, never a drawable NaN. */
export function valueAt(p:FunctionModel,x:number):number|null{finite(x);if(p.family==='removable'&&p.scale!==0&&x===p.shift+1/p.scale)return null;const v=baseValue(p.family,p.scale*(x-p.shift));return v===null?null:safe(p.amplitude*v+p.offset);}
export function derivativeAt(p:FunctionModel,x:number):number|null{
 if(valueAt(p,x)===null)return null;const u=p.scale*(x-p.shift),factor=p.amplitude*p.scale;if(factor===0)return 0;
 let d:number;switch(p.family){case 'constant':d=0;break;case 'linear':case 'removable':d=1;break;case 'quadratic':d=2*u;break;case 'cubic':d=3*u*u;break;case 'sin':d=Math.cos(u);break;case 'cos':d=-Math.sin(u);break;case 'exp':d=Math.exp(u);break;case 'log':d=1/u;break;case 'absolute':if(u===0)return null;d=Math.sign(u);break;case 'reciprocal':d=-1/(u*u);break;case 'jump':if(u===0)return null;d=0;}
 return safe(factor*d);
}
/** Includes derivative cusps; conservative splitting also when amplitude is zero. */
export function breaks(p:FunctionModel):number[]{return p.scale===0?[]:p.family==='removable'?[p.shift+1/p.scale]:['log','reciprocal','absolute','jump'].includes(p.family)?[p.shift]:[];}
export function continuousInterval(p:FunctionModel,a:number,b:number):boolean{
 finite(a);finite(b);const lo=Math.min(a,b),hi=Math.max(a,b);
 if(valueAt(p,lo)===null||valueAt(p,hi)===null)return false;
 return !breaks(p).some(x=>x>=lo&&x<=hi&&['log','reciprocal','removable','jump'].includes(p.family)&&!(p.family==='jump'&&p.amplitude===0));
}
export type Limit={kind:'finite';value:number}|{kind:'positive_infinity'|'negative_infinity'|'outside_domain'|'does_not_exist'};
const limit=(n:number):Limit=>Number.isFinite(n)?{kind:'finite',value:n}:{kind:n>0?'positive_infinity':'negative_infinity'};
export function oneSidedLimit(p:FunctionModel,a:number,side:-1|1):Limit{
 finite(a,-20,20);const u=p.scale*(a-p.shift),direction=Math.sign(p.scale)*side;
 if(p.scale===0){const v=valueAt(p,a);return v===null?{kind:'outside_domain'}:limit(v);}
 if(p.family==='removable'&&(u===1||a===p.shift+1/p.scale))return limit(2*p.amplitude+p.offset);
 if(p.family==='jump'&&u===0)return limit(p.amplitude*direction+p.offset);
 if(p.family==='reciprocal'&&u===0)return p.amplitude===0?limit(p.offset):limit(Math.sign(p.amplitude)*direction*Infinity);
 if(p.family==='log'&&u===0){if(direction<0)return {kind:'outside_domain'};return p.amplitude===0?limit(p.offset):limit(-Math.sign(p.amplitude)*Infinity);}
 const v=valueAt(p,a);return v===null?{kind:'outside_domain'}:limit(v);
}
export function limitAt(p:FunctionModel,a:number):{left:Limit;right:Limit;twoSided:Limit}{
 const left=oneSidedLimit(p,a,-1),right=oneSidedLimit(p,a,1);
 const equal=left.kind===right.kind&&(left.kind!=='finite'||right.kind==='finite'&&left.value===right.value);
 return {left,right,twoSided:equal&&left.kind!=='outside_domain'?left:{kind:'does_not_exist'}};
}
export interface Roots {values:number[];notIsolated:boolean;truncated:boolean}
/** Analytic root families, limited to requested viewport. Not a generic root finder. */
export function rootsIn(p:FunctionModel,lo:number,hi:number):Roots{
 finite(lo,-100,100);finite(hi,-100,100);if(lo>hi)throw Error('invalid_interval');let us:number[]=[];let notIsolated=false,truncated=false;
 if(p.scale===0||p.amplitude===0||p.family==='constant'){const ys=[lo,(lo+hi)/2,hi].map(x=>valueAt(p,x));return {values:[],notIsolated:ys.some(y=>y===0),truncated:false};}
 const r=-p.offset/p.amplitude;
 switch(p.family){case 'linear':us=[r];break;case 'quadratic':us=r<0?[]:[Math.sqrt(r),-Math.sqrt(r)];break;case 'cubic':us=[Math.cbrt(r)];break;case 'exp':us=r>0?[Math.log(r)]:[];break;case 'log':us=[Math.exp(r)];break;case 'absolute':us=r<0?[]:[r,-r];break;case 'reciprocal':us=r!==0?[1/r]:[];break;case 'removable':us=[r-1];break;case 'jump':notIsolated=r===-1||r===1;us=r===0?[0]:[];break;
 case 'sin':case 'cos':if(Math.abs(r)<=1){const anchors=p.family==='sin'?[Math.asin(r),Math.PI-Math.asin(r)]:[Math.acos(r),-Math.acos(r)];const low=Math.min(p.scale*(lo-p.shift),p.scale*(hi-p.shift)),high=Math.max(p.scale*(lo-p.shift),p.scale*(hi-p.shift));for(const anchor of anchors){for(let n=Math.ceil((low-anchor)/(2*Math.PI));n<=Math.floor((high-anchor)/(2*Math.PI));n++){if(us.length>=128){truncated=true;break;}us.push(anchor+2*Math.PI*n);}}}break;
 }
 const values=us.map(u=>p.shift+u/p.scale).filter(x=>Number.isFinite(x)&&x>=lo-1e-10&&x<=hi+1e-10&&valueAt(p,x)!==null).sort((a,b)=>a-b).filter((x,i,all)=>!i||Math.abs(x-all[i-1])>1e-9);
 return {values,notIsolated,truncated};
}
export function formula(p:FunctionModel):string{const base:Record<Family,string>={constant:'1',linear:'u',quadratic:'u²',cubic:'u³',sin:'sin(u)',cos:'cos(u)',exp:'exp(u)',log:'ln(u)',absolute:'|u|',reciprocal:'1/u',removable:'(u²−1)/(u−1), u≠1',jump:'sign(u), sign(0)=0'};return `f(x) = ${p.amplitude} · [${base[p.family]}] + ${p.offset}; u = ${p.scale} · (x − ${p.shift})`;}
