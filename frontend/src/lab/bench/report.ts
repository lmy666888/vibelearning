/** Lab report as Markdown. Pure: the caller decides how to save it. Table cells are escaped. */
export interface Report {
 title:string;date:string;hypothesis:string;steps:string[];
 table:{columns:string[];rows:(string|number)[][]};results:{label:string;value:string}[];
 checks:{label:string;passed:boolean;detail:string}[];conclusion:string;note:string;
}
const cell=(v:string|number)=>String(v).replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
const block=(t:string)=>t.trim()?t.trim():'_(empty)_';
export function reportMarkdown(r:Report,lang:'en'|'zh-CN'='en'):string{
 const h=lang==='zh-CN'?{hyp:'假设',steps:'步骤',data:'数据',res:'结果',checks:'检查',concl:'结论'}:{hyp:'Hypothesis',steps:'Steps',data:'Data',res:'Results',checks:'Checks',concl:'Conclusion'};
 const lines=[`# ${r.title}`,'',`_${r.date}_`,'',`## ${h.hyp}`,'',block(r.hypothesis),'',`## ${h.steps}`,'',...(r.steps.length?r.steps.map((s,i)=>`${i+1}. ${s}`):['_(none)_']),'',
  `## ${h.data}`,'',`| ${r.table.columns.map(cell).join(' | ')} |`,`|${r.table.columns.map(()=>' --- ').join('|')}|`,...r.table.rows.map(row=>`| ${row.map(cell).join(' | ')} |`),'',
  `## ${h.res}`,'',...r.results.map(x=>`- **${x.label}:** ${x.value}`),'',`## ${h.checks}`,'',...r.checks.map(c=>`- [${c.passed?'x':' '}] ${c.label} — ${c.detail}`),'',
  `## ${h.concl}`,'',block(r.conclusion),'','---','',`_${r.note}_`,''];
 return lines.join('\n');
}
export function downloadText(name:string,text:string,type='text/markdown'){
 const url=URL.createObjectURL(new Blob([text],{type:`${type};charset=utf-8`})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
