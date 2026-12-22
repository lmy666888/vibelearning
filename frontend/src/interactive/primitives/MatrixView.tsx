import {arr,checkShape,int,num,obj,oneOf,str} from './schema';
import {Figure,fmt,Invalid,sayer,useValid,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Row and column indices are 0-based in the spec and shown 1-based. */
export interface MatrixViewSpec {name:string;matrix:number[][];/** Columns from here on are the right-hand side. */augment?:number;cells?:{row:number;col:number;role:'pivot'|'changed'}[];
 operation?:{kind:'swap';a:number;b:number}|{kind:'scale';row:number;by:number}|{kind:'add';row:number;from:number;by:number};eigen?:{value:string;vector:number[]|null}[]}
const schema=obj({name:str(20),matrix:arr(arr(num(),24,1),24,1),augment:int(1,23),cells:arr(obj({row:int(0,23),col:int(0,23),role:oneOf('pivot','changed')}),600),
 operation:obj({kind:oneOf('swap','scale','add'),a:int(0,23),b:int(0,23),row:int(0,23),from:int(0,23),by:num()},['kind']),eigen:arr(obj({value:str(40),vector:{type:['array','null'],items:num(),maxItems:24}}),24)},['name','matrix']);
export const checkMatrixView=(s:MatrixViewSpec)=>checkShape('matrix-view',schema,s,v=>{const m=v.matrix.length,n=v.matrix[0].length,op=v.operation,row=(i:number|undefined)=>i!==undefined&&i<m;return [
 ...(v.matrix.every(r=>r.length===n)?[]:['$.matrix: rows differ in length']),...(v.augment===undefined||v.augment<n?[]:['$.augment: outside the matrix']),...(v.cells?.every(c=>c.row<m&&c.col<n)??true?[]:['$.cells: outside the matrix']),
 ...(!op||(op.kind==='swap'?row(op.a)&&row(op.b)&&op.a!==op.b:op.kind==='scale'?row(op.row)&&op.by!==undefined&&op.by!==0:row(op.row)&&row(op.from)&&op.by!==undefined&&op.row!==op.from)?[]:['$.operation: rows or factor']),...(v.eigen?.every(e=>e.vector===null||e.vector.length===m)??true?[]:['$.eigen: vector length'])];});
export function operationText(op:NonNullable<MatrixViewSpec['operation']>){const R=(i:number)=>`R${i+1}`;return op.kind==='swap'?`${R(op.a)} ↔ ${R(op.b)}`:op.kind==='scale'?`${R(op.row)} ← ${fmt(op.by)} · ${R(op.row)}`:`${R(op.row)} ← ${R(op.row)} ${op.by<0?'−':'+'} ${fmt(Math.abs(op.by))} · ${R(op.from)}`;}
export function summarizeMatrix(s:MatrixViewSpec,lang:Lang){
 const say=sayer(lang),m=s.matrix.length,n=s.matrix[0].length,piv=s.cells?.filter(c=>c.role==='pivot')??[];
 return [say(`${s.name} is ${m} × ${n}${s.augment!==undefined?`, with the right-hand side from column ${s.augment+1}`:''}.`,`${s.name} 是 ${m} × ${n} 矩阵${s.augment!==undefined?`，从第 ${s.augment+1} 列起是右端项`:''}。`),
  ...(s.operation?[say(`Row operation: ${operationText(s.operation)}.`,`行变换：${operationText(s.operation)}。`)]:[]),...(piv.length?[say('Pivots: ','主元：')+piv.map(c=>say(`row ${c.row+1} column ${c.col+1}`,`第 ${c.row+1} 行第 ${c.col+1} 列`)).join(say(', ','、'))+say('.','。')]:[]),
  ...(s.eigen?.length?[say('Eigenvalues: ','特征值：')+s.eigen.map(e=>e.value).join(say(', ','、'))+say('.','。')]:[])].join(lang==='zh-CN'?'':' ');
}
export function MatrixView({spec:raw,lang,label}:PrimitiveProps<MatrixViewSpec>){
 const {spec,error}=useValid(checkMatrixView,raw),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 const role=new Map(spec.cells?.map(c=>[`${c.row},${c.col}`,c.role]));
 return <Figure label={label} summary={summarizeMatrix(spec,lang)} className="ip-matrix">
  {spec.operation&&<p className="ip-op">{operationText(spec.operation)}</p>}
  <div className="ip-matrix-row"><span className="ip-matrix-name" aria-hidden="true">{spec.name} =</span><div className="ip-scroll" tabIndex={0} role="region" aria-label={label}><table><caption className="ip-hidden">{spec.name}</caption><tbody>{spec.matrix.map((r,i)=><tr key={i}><th scope="row" className="ip-hidden-cell"><span className="ip-hidden">{say(`Row ${i+1}`,`第 ${i+1} 行`)}</span></th>{r.map((x,j)=>{const k=role.get(`${i},${j}`);return <td key={j} data-role={k} data-augment={j===spec.augment}>{fmt(x)}{k&&<span className="ip-hidden">{k==='pivot'?say(' pivot',' 主元'):say(' changed',' 已改变')}</span>}</td>;})}</tr>)}</tbody></table></div></div>
  {!!spec.cells?.length&&<p className="ip-key">{spec.cells.some(c=>c.role==='pivot')&&<span data-role="pivot">{say('boxed: pivot','方框：主元')}</span>}{spec.cells.some(c=>c.role==='changed')&&<span data-role="changed">{say('underlined: changed','下划线：已改变')}</span>}</p>}
  {!!spec.eigen?.length&&<dl className="ip-eigen">{spec.eigen.map((e,i)=><div key={i}><dt>λ{spec.eigen!.length>1&&<sub>{i+1}</sub>} = {e.value}</dt><dd>{e.vector?`v = (${e.vector.map(x=>fmt(x)).join(', ')})`:say('no real eigenvector','没有实特征向量')}</dd></div>)}</dl>}
 </Figure>;
}
