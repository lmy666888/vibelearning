import {punnett,type Genotype} from '../../engines/genetics';
import type {Lang} from '../player/types';
import {isZh} from './parts';

/** Punnett square as a real table: the copies of one parent across, those of the other down. */
export function PunnettSquare({lang,mother,father}:{lang:Lang;mother:Genotype;father:Genotype}){
 const zh=isZh(lang),q=punnett(mother,father),word=(g:Genotype)=>g==='aa'?(zh?'患病':'affected'):g==='Aa'?(zh?'携带者':'carrier'):(zh?'无此基因':'without it');
 return <div style={{overflowX:'auto'}} tabIndex={0} role="region" aria-label={zh?'庞氏方格':'Punnett square'}><table className="lp-table"><caption style={{textAlign:'left',fontWeight:600}}>{zh?`庞氏方格：母亲 ${mother}，父亲 ${father}`:`Punnett square: mother ${mother}, father ${father}`}</caption>
  <thead><tr><td/>{[...father].map((c,i)=><th key={i} scope="col">{zh?`父亲传下 ${c}`:`father gives ${c}`}</th>)}</tr></thead>
  <tbody>{[...mother].map((c,i)=><tr key={i}><th scope="row">{zh?`母亲传下 ${c}`:`mother gives ${c}`}</th>{[0,1].map(j=><td key={j}><b>{q[2*i+j]}</b> · {word(q[2*i+j])}</td>)}</tr>)}</tbody></table></div>;
}
