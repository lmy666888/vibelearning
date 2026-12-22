import {useState,type PointerEvent} from 'react';
import {arr,checkShape,int,obj,oneOf,str} from './schema';
import {Figure,Invalid,Probe,sayer,useValid,useWidth,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Each tone has its own colour and its own shape, so states stay distinct without colour and at any cell size. */
export const TONES=['empty','full','inset','diamond','cross','ring'] as const;
export interface GridSpec {rows:number;cols:number;/** Row-major indices into `states`. */cells:number[];states:{label:string;tone:typeof TONES[number]}[];/** Short text in a cell, such as a distance. Only drawn when cells are large enough. */text?:{row:number;col:number;value:string}[];path?:[number,number][]}
const schema=obj({rows:int(1,128),cols:int(1,128),cells:arr(int(0,5),128*128,1),states:arr(obj({label:str(40),tone:oneOf(...TONES)}),6,1),text:arr(obj({row:int(0,127),col:int(0,127),value:str(6)}),1024),path:arr(arr(int(0,127),2,2),2000)},['rows','cols','cells','states']);
export const checkGrid=(s:GridSpec)=>checkShape('grid',schema,s,v=>[...(v.cells.length===v.rows*v.cols?[]:['$.cells: expected rows × cols values']),...(v.cells.every(c=>c<v.states.length)?[]:['$.cells: unknown state']),...(new Set(v.states.map(x=>x.tone)).size===v.states.length?[]:['$.states: tones repeat']),...([...(v.text??[]).map(t=>[t.row,t.col]),...(v.path??[])].every(([r,c])=>r<v.rows&&c<v.cols)?[]:['$: position outside the grid'])]);
export function summarizeGrid(s:GridSpec,lang:Lang){const say=sayer(lang),n=s.states.map(()=>0);for(const c of s.cells)n[c]++;
 return say(`${s.rows} × ${s.cols} grid: ${s.states.map((x,i)=>`${n[i]} ${x.label}`).join(', ')}.`,`${s.rows} × ${s.cols} 网格：${s.states.map((x,i)=>`${x.label} ${n[i]} 格`).join('，')}。`)+(s.path?.length?say(` A path of ${s.path.length} cells is drawn.`,`画出了一条经过 ${s.path.length} 格的路径。`):'');}
const r=(v:number)=>Math.round(v*10)/10;
/** One cell's outline, drawn in a square of side `a` at (x, y). */
export function cellPath(tone:typeof TONES[number],x:number,y:number,a:number){
 const box=(g:number)=>`M${r(x+g)},${r(y+g)}h${r(a-2*g)}v${r(a-2*g)}h${r(2*g-a)}z`,h=a/2;
 switch(tone){case 'empty':return '';case 'full':return box(a*.04);case 'inset':return box(a*.24);case 'diamond':return `M${r(x+h)},${r(y+a*.08)}L${r(x+a*.92)},${r(y+h)}L${r(x+h)},${r(y+a*.92)}L${r(x+a*.08)},${r(y+h)}z`;
  case 'cross':{const p=a*.18,w=a*.16;return `M${r(x+p)},${r(y+p+w)}l${r(w)},${r(-w)}L${r(x+h)},${r(y+h-w)}L${r(x+a-p-w)},${r(y+p)}l${r(w)},${r(w)}L${r(x+h+w)},${r(y+h)}L${r(x+a-p)},${r(y+a-p-w)}l${r(-w)},${r(w)}L${r(x+h)},${r(y+h+w)}L${r(x+p+w)},${r(y+a-p)}l${r(-w)},${r(-w)}L${r(x+h-w)},${r(y+h)}z`;}
  case 'ring':{const i=a*.28;return `${box(a*.06)}M${r(x+i)},${r(y+i)}v${r(a-2*i)}h${r(a-2*i)}v${r(2*i-a)}z`;}}
}
export function Grid({spec:raw,lang,label,onCell}:PrimitiveProps<GridSpec>&{/** Makes cells editable: pointer clicks, or the position sliders and a button. */onCell?:(row:number,col:number)=>void}){
 const {spec,error}=useValid(checkGrid,raw),{ref,width}=useWidth(480,640),[at,setAt]=useState<[number,number]|null>(null),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 const a=Math.min(44,(width-2)/spec.cols,520/spec.rows),W=a*spec.cols,H=a*spec.rows,text=summarizeGrid(spec,lang),[row,col]=at&&at[0]<spec.rows&&at[1]<spec.cols?at:[0,0];
 const where=(e:PointerEvent<SVGSVGElement>|React.MouseEvent<SVGSVGElement>):[number,number]|null=>{const b=e.currentTarget.getBoundingClientRect(),c=Math.floor((e.clientX-b.left)/b.width*spec.cols),q=Math.floor((e.clientY-b.top)/b.height*spec.rows);return c>=0&&c<spec.cols&&q>=0&&q<spec.rows?[q,c]:null;};
 const shapes=spec.states.map(()=>'');spec.cells.forEach((s,i)=>{shapes[s]+=cellPath(spec.states[s].tone,(i%spec.cols)*a,Math.floor(i/spec.cols)*a,a);});
 const own=spec.text?.find(t=>t.row===row&&t.col===col)?.value,reading=say(`Row ${row+1}, column ${col+1}: ${spec.states[spec.cells[row*spec.cols+col]].label}`,`第 ${row+1} 行第 ${col+1} 列：${spec.states[spec.cells[row*spec.cols+col]].label}`)+(own?` (${own})`:'');
 return <Figure label={label} summary={text} className="ip-cells"><div ref={ref}><svg viewBox={`-1 -1 ${W+2} ${H+2}`} width={W+2} height={H+2} role="img" aria-label={text} data-editable={!!onCell} onPointerMove={e=>setAt(where(e))} onClick={onCell?e=>{const c=where(e);if(c)onCell(...c);}:undefined}>
  <rect className="ip-cells-bg" width={W} height={H}/>{shapes.map((d,i)=>d&&<path key={i} data-tone={spec.states[i].tone} d={d}/>)}
  {a>=9&&<path className="ip-cells-lines" d={Array.from({length:spec.cols+1},(_,i)=>`M${r(i*a)},0V${r(H)}`).join('')+Array.from({length:spec.rows+1},(_,i)=>`M0,${r(i*a)}H${r(W)}`).join('')}/>}
  {!!spec.path?.length&&<path className="ip-cells-path" d={spec.path.map(([q,c],i)=>`${i?'L':'M'}${r((c+.5)*a)},${r((q+.5)*a)}`).join('')}/>}
  {a>=22&&spec.text?.map(t=><text key={`${t.row},${t.col}`} data-on={spec.states[spec.cells[t.row*spec.cols+t.col]].tone} x={(t.col+.5)*a} y={(t.row+.5)*a+4} textAnchor="middle">{t.value}</text>)}
  {at&&<rect className="ip-cells-cursor" x={col*a} y={row*a} width={a} height={a}/>}
 </svg></div>
 <ul className="ip-legend">{spec.states.map(s=><li key={s.tone}><svg width="16" height="16" className="ip-cells-key" aria-hidden="true"><rect className="ip-cells-bg" x=".5" y=".5" width="15" height="15"/><path data-tone={s.tone} d={cellPath(s.tone,0,0,16)}/></svg>{s.label}</li>)}</ul>
 <div className="ip-inspect"><Probe label={say('Row','行')} max={spec.rows-1} value={row} onChange={v=>setAt([v,col])} text={reading}/><Probe label={say('Column','列')} max={spec.cols-1} value={col} onChange={v=>setAt([row,v])} text={reading}/>{onCell&&<button onClick={()=>{setAt([row,col]);onCell(row,col);}}>{say('Change this cell','改变这一格')}</button>}<output>{at?reading:say('Move over the grid to read a cell.','在网格上移动可读取单元格。')}</output></div></Figure>;
}
