/** Trains the small matcher for each unit's questions. Run: node scripts/tutor/train.mjs. Reads extra.txt and seen.txt, never eval.txt except to refuse shared sentences. */
import fs from 'node:fs';import {read,withSite} from './lib.mjs';
const more=[read('extra.txt'),read('seen.txt')],extra=Object.fromEntries([...new Set(more.flatMap(Object.keys))].map(k=>[k,{en:more.flatMap(m=>m[k]?.en??[]),'zh-CN':more.flatMap(m=>m[k]?.['zh-CN']??[])}])),held=read('eval.txt'),norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,''),ROUNDS=400,RATE=4;
/** The answers hold words learners use as well. Unrelated questions count half, so that an unusual wording is not taken for one. */
const FROM_ANSWER=1,OFF_TOPIC=.5,sentences=(t,lang)=>t.replace(/\{[a-z0-9-]+\}/g,' ').split(lang==='en'?/(?<=[.!?:])\s+/:/(?<=[。！？：；])/).filter(x=>x.length>3);
export function fit(rows,classes,pieces,lang,DECAY=5e-4){
 const docs=rows.map(r=>({x:pieces(r.text,lang),y:classes.indexOf(r.id),n:r.n??1})),df=new Map();for(const d of docs)for(const p of d.x)df.set(p,(df.get(p)??0)+1);
 // Pieces seen once add size, not knowledge, unless they are short.
 const vocab=[...df.keys()].filter(p=>df.get(p)>1||!p.startsWith('~')&&p.length<=(lang==='en'?14:2)).sort(),at=new Map(vocab.map((p,i)=>[p,i])),K=classes.length,idf=vocab.map(p=>Math.max(1,Math.min(127,Math.round(16*Math.log(1+docs.length/df.get(p)))))),w=new Float64Array(vocab.length*K),b=new Float64Array(K);
 const xs=docs.map(d=>{const v=d.x.filter(p=>at.has(p)).map(p=>[at.get(p),idf[at.get(p)]/16]),s=Math.sqrt(v.reduce((a,[,q])=>a+q*q,0))||1;return v.map(([i,q])=>[i,q/s]);});
 const count=classes.map((_,k)=>docs.filter(d=>d.y===k).length),weight=docs.map(d=>1/Math.sqrt(count[d.y])*d.n),total=weight.reduce((a,c)=>a+c,0);
 for(let t=0;t<ROUNDS;t++){const g=new Float64Array(w.length),gb=new Float64Array(K);
  xs.forEach((x,j)=>{const z=[...b];for(const [i,v] of x)for(let k=0;k<K;k++)z[k]+=v*w[i*K+k];const m=Math.max(...z),e=z.map(q=>Math.exp(q-m)),s=e.reduce((a,c)=>a+c,0);for(let k=0;k<K;k++){const d=(e[k]/s-(k===docs[j].y?1:0))*weight[j]/total;gb[k]+=d;for(const [i,v] of x)g[i*K+k]+=d*v;}});
  const r=RATE*10*(1-t/ROUNDS*.8);for(let i=0;i<w.length;i++)w[i]-=r*(g[i]+DECAY*w[i]);for(let k=0;k<K;k++)b[k]-=r*.1*gb[k];}
 const scale=Math.max(...w.map(Math.abs))/127,b64=a=>Buffer.from(Int8Array.from(a).buffer).toString('base64');
 return {ids:classes,pieces:vocab.join('\n'),scale:Number(scale.toPrecision(5)),idf:b64(idf),w:b64(Array.from(w,v=>Math.round(v/scale))),b:Array.from(b,v=>Number(v.toFixed(4)))};
}
export function rowsFor(unit,units,lang){
 const rows=[],state={en:['What just happened in this step?','explain what is happening now','what am I looking at'],'zh-CN':['这一步发生了什么？','解释一下现在的情况','现在这一步在做什么']};
 for(const f of unit.faq)for(const text of [f.question[lang],...f.variants[lang],...(extra[`${unit.id}/${f.id}`]?.[lang]??[])])rows.push({text,id:f.id});
 for(const f of unit.faq)for(const text of sentences(f.answer[lang],lang))rows.push({text,id:f.id,n:FROM_ANSWER});
 for(const text of [...state[lang],...extra['*/what-happened'][lang]])rows.push({text,id:'what-happened'});
 for(const text of extra.none[lang])rows.push({text,id:'none',n:OFF_TOPIC});
 return rows;
}
if(import.meta.url===`file://${process.argv[1]}`)await withSite(async({units,load})=>{
 const {pieces}=await load('/src/unit/match.ts'),kept=new Set(Object.values(held).flatMap(v=>[...v.en,...v['zh-CN']]).map(norm)),dir=new URL('../../src/unit/match/',import.meta.url);fs.mkdirSync(dir,{recursive:true});
 for(const u of Object.values(units)){const out={};for(const lang of ['en','zh-CN']){const rows=rowsFor(u,units,lang),shared=rows.filter(r=>kept.has(norm(r.text)));if(shared.length)console.warn(`${u.id} ${lang}: also in the evaluation, left out of training: ${shared.map(r=>r.text).join(' / ')}`);
   out[lang]=fit(rows.filter(r=>!kept.has(norm(r.text))),[...u.faq.map(f=>f.id),'what-happened','none'],pieces,lang);}
  const s=JSON.stringify(out);fs.writeFileSync(new URL(`${u.id}.json`,dir),s+'\n');console.log(u.id,(s.length/1024).toFixed(0)+' KB');}
});
