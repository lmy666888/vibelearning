/** Measures the matcher on questions it was not trained on. Run: node scripts/tutor/evaluate.mjs [--misses] */
import {read,withSite} from './lib.mjs';
const held=read('eval.txt'),split=a=>a,pct=(a,b)=>`${(100*a/b).toFixed(1)}%`;
export async function measure({units,load},pickLimits){
 const {localTutor,overlapMatcher}=await load('/src/unit/tutor.ts'),{loadMatcher}=await load('/src/unit/match.ts'),out=[];
 for(const name of ['words only','trained'])for(const lang of ['en','zh-CN']){const r={name,lang,n:0,good:0,direct:0,wrong:0,off:0,refused:0,misses:[]};
  for(const u of Object.values(units)){const trained=name==='trained'?await loadMatcher(u.id):null,m=trained??{matcher:overlapMatcher,limits:{sure:.42,margin:.06,maybe:.16}},t=localTutor(m.matcher,pickLimits??m.limits,()=>'state'),context={unitId:u.id,stepId:'',kind:'explore',locale:lang,facts:{}};
   const ask=q=>t.ask({question:q,context,faq:u.faq}),cases=[...u.faq.flatMap(f=>split(held[`${u.id}/${f.id}`]?.[lang]??[]).map(q=>[q,f.id])),...split(held['*/what-happened'][lang]).map(q=>[q,'what-happened'])];
   for(const [q,id] of cases){const a=await ask(q),got=a.kind==='answer'?(a.source==='state'?'what-happened':a.faqId):a.kind==='candidates'?a.items[0].id:'—';r.n++;if(got===id)r.good++;if(a.kind==='answer')got===id?r.direct++:r.wrong++;if(got!==id)r.misses.push(`${u.id}: ${q} → ${got} (${a.kind}), should be ${id}`);}
   for(const q of split(held.none[lang])){const a=await ask(q);r.off++;if(a.kind!=='answer')r.refused++;else r.misses.push(`${u.id}: off topic “${q}” → ${a.faqId??'state'}`);}
  }out.push(r);}
 return out;
}
if(import.meta.url===`file://${process.argv[1]}`)await withSite(async site=>{const rows=await measure(site);
 console.log('Test questions');for(const r of rows){console.log(`${r.name.padEnd(10)} ${r.lang.padEnd(5)} n=${r.n} accuracy ${pct(r.good,r.n)}  answered at once ${pct(r.direct,r.n)}  wrong answer ${pct(r.wrong,r.n)}  off-topic n=${r.off} refused ${pct(r.refused,r.off)}`);if(process.argv.includes('--misses')&&r.name==='trained')console.log(r.misses.map(m=>'   '+m).join('\n'));}});
