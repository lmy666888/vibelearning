import type {Language} from '../stores/languageStore';
import {overlapMatcher,STATE_ID,type FaqMatcher,type MatchLimits} from './tutor';

/** Pieces of a question: whole words and parts of words in English, single characters and short runs in Chinese. */
export function pieces(text:string,locale:Language):string[]{
 const clean=text.normalize('NFKC').toLowerCase().replace(/−/g,'-').replace(/n['’]t\b/g,' not').replace(/['’]s\b/g,' is'),out=new Set<string>(),words=clean.match(/[a-z0-9]+/g)??[];
 for(const w of words)out.add(w);
 if(locale==='en')words.forEach((w,i)=>{if(i)out.add(`${words[i-1]} ${w}`);if(w.length>3){const p=`^${w}$`;for(let k=0;k+4<=p.length;k++)out.add(`~${p.slice(k,k+4)}`);}});
 for(const run of clean.match(/[\u3400-\u9fff]+/g)??[])for(let i=0;i<run.length;i++)for(let n=1;n<=3&&i+n<=run.length;n++)out.add(run.slice(i,i+n));
 return [...out];
}
/** One language of one unit. `w` holds one signed byte per piece and answer, `idf` one byte per piece. */
export interface PackedModel {ids:string[];pieces:string;scale:number;idf:string;w:string;b:number[]}
export interface PackedUnit {en:PackedModel;'zh-CN':PackedModel}
const bytes=(s:string)=>Int8Array.from(atob(s),c=>c.charCodeAt(0));
const unpack=(m:PackedModel)=>({ids:m.ids,index:new Map(m.pieces.split('\n').map((p,i)=>[p,i])),idf:bytes(m.idf),w:bytes(m.w),scale:m.scale,b:m.b});
/** How the learned share and the shared words are weighed against each other. Chosen before the test was run. */
export const BLEND=.7;
/** How likely each answer is. `ids` ends with “none”: a question this unit does not answer. */
export function modelMatcher(data:PackedUnit):FaqMatcher{
 const models={en:unpack(data.en),'zh-CN':unpack(data['zh-CN'])};
 return {score(question,locale,entries){
  // A question may be typed in the other language than the page.
  const lang:Language=/[\u3400-\u9fff]/.test(question)?'zh-CN':/[a-z]{3,}.*[a-z]{2,}/i.test(question)?'en':locale,m=models[lang],n=m.ids.length,sum=[...m.b],x:[number,number][]=[];let size=0;
  const all=pieces(question,lang);let known=0;
  for(const p of all){const i=m.index.get(p);if(i===undefined)continue;known++;const v=m.idf[i]/16;x.push([i,v]);size+=v*v;}
  size=Math.sqrt(size)||1;for(const [i,v] of x)for(let k=0;k<n;k++)sum[k]+=v/size*m.w[i*n+k]*m.scale;
  const top=Math.max(...sum),e=sum.map(s=>Math.exp(s-top)),total=e.reduce((a,b)=>a+b,0),p=new Map(m.ids.map((id,k)=>[id,e[k]/total])),words=new Map(overlapMatcher.score(question,lang,entries).map(r=>[r.id,r.score]));
  return entries.map(({id})=>({id,score:known?BLEND*(p.get(id)??0)+(1-BLEND)*(words.get(id)??0):0})).sort((a,b)=>b.score-a.score);
 }};
}
const files=import.meta.glob<PackedUnit>('./match/*.json',{import:'default'});
export const LIMITS:MatchLimits={sure:.42,margin:.06,maybe:.16};
/** Small per-unit weights, fetched when the tutor is first opened. They run in the browser; nothing typed leaves it. */
export async function loadMatcher(unit:string):Promise<{matcher:FaqMatcher;limits:MatchLimits}>{
 const load=files[`./match/${unit}.json`];if(!load)throw Error('no_match_model');
 return {matcher:modelMatcher(await load()),limits:LIMITS};
}
export {STATE_ID};
