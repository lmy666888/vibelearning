/** Linear box model of extra carbon (Gt) above the balance before industry: air, land, surface water, deep water. */
export class CarbonError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new CarbonError(code);};
export const PER_PPM=2.124,BEFORE=278;
export type Boxes=[number,number,number,number];
/** Shares per year that move between boxes: effective values, fitted to the mean response of published models. The sea gives much back because its chemistry buffers extra carbon. */
export const FLOW={airLand:.0386,landAir:.0581,airSea:.136,seaAir:2.05,seaDeep:.0859,deepSea:.0024} as const;
export function change([a,l,s,d]:Boxes,emission:number):Boxes{const land=FLOW.airLand*a-FLOW.landAir*l,sea=FLOW.airSea*a-FLOW.seaAir*s,deep=FLOW.seaDeep*s-FLOW.deepSea*d;return [emission-land-sea,land,sea-deep,deep];}
/** Runge–Kutta steps of a tenth of a year; emission in Gt per year as a function of the year. One entry per year. */
export function run(years:number,emission:(year:number)=>number,start:Boxes=[0,0,0,0]):Boxes[]{need(Number.isInteger(years)&&years>=0&&years<=5000&&start.every(Number.isFinite),'years');const out:Boxes[]=[[...start]],h=.1;let b:Boxes=[...start];const add=(x:Boxes,y:Boxes,k:number)=>x.map((v,i)=>v+k*y[i]) as Boxes;
 for(let y=0;y<years;y++){const e=emission(y);need(Number.isFinite(e),'emission');for(let i=0;i<10;i++){const p=change(b,e),q=change(add(b,p,h/2),e),r=change(add(b,q,h/2),e),s=change(add(b,r,h),e);b=b.map((v,j)=>v+h/6*(p[j]+2*q[j]+2*r[j]+s[j])) as Boxes;}out.push([...b]);}return out;}
/** Share of a single pulse still in the air after each year. */
export const pulse=(years:number)=>run(years,()=>0,[1,0,0,0]);
/** The same share in the mean of 16 models (Joos and others, 2013), for comparison. */
export const joos=(t:number)=>.2173+.2240*Math.exp(-t/394.4)+.2824*Math.exp(-t/36.54)+.2763*Math.exp(-t/4.304);
export const toPpm=(gt:number)=>BEFORE+gt/PER_PPM;
/** What each box holds in the end, as shares. */
export const forever=():Boxes=>{const l=FLOW.airLand/FLOW.landAir,s=FLOW.airSea/FLOW.seaAir,d=s*FLOW.seaDeep/FLOW.deepSea,t=1+l+s+d;return [1/t,l/t,s/t,d/t];};
