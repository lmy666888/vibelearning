import type {Language} from '../stores/languageStore';
import type {FaqEntry,Scalar,StepKind} from './contract';

/** What the current page tells the tutor. Built by `getAiContext()` from the step and its widgets; never contains typed text or an account. */
export interface AiContext {unitId:string;stepId:string;kind:StepKind;locale:Language;/** Only values the step lists in `aiContext.facts`. */facts:Record<string,Scalar>;lastAnswer?:{questionId:string;choiceId:string;correct:boolean}}
/** A widget that can be asked about offers this. */
export interface AiContextSource {getAiContext():Pick<AiContext,'facts'>;/** “What just happened?” in words, computed from its own state. */explainState?(locale:Language):string|null}
export type AnswerSource='lesson'|'state'|'ai';
export type TutorReply=
 |{kind:'answer';source:AnswerSource;text:string;faqId?:string}
 |{kind:'candidates';items:{id:string;question:string}[]} // not sure: ask back instead of guessing
 |{kind:'unknown'};
export interface TutorRequest {question:string;context:AiContext;faq:readonly FaqEntry[]}
export interface AiTutorProvider {readonly id:string;/** Whether a question leaves this device. */readonly remote:boolean;ask(request:TutorRequest,signal?:AbortSignal):Promise<TutorReply>}

/** Finds the FAQ entry closest to a question. U1.2 trains and compares models behind this interface. */
export interface FaqMatcher {score(question:string,locale:Language,entries:readonly FaqEntry[]):{id:string;score:number}[]}
export interface MatchLimits {/** At least this close to answer. */sure:number;/** And this far ahead of the runner-up. */margin:number;/** At least this close to offer as “did you mean”. */maybe:number}

const features=(text:string)=>{
 const clean=text.normalize('NFKC').toLowerCase(),out=new Map<string,number>(),add=(k:string)=>out.set(k,(out.get(k)??0)+1);
 for(const w of clean.match(/[a-z0-9]+/g)??[]){add(w);for(let i=0;i<w.length-2;i++)add('~'+w.slice(i,i+3));}
 for(const run of clean.match(/[\u3400-\u9fff]+/g)??[])for(let i=0;i<run.length;i++){add(run[i]);if(i+1<run.length)add(run.slice(i,i+2));}
 return out;
};
/** Shared words and character pairs, weighted by how rare they are in this unit. The baseline a trained model has to beat. */
export const overlapMatcher:FaqMatcher={score(question,locale,entries){
 const docs=entries.map(e=>[e.question[locale],...e.variants[locale]].map(features)),df=new Map<string,number>();
 docs.forEach(d=>new Set(d.flatMap(f=>[...f.keys()])).forEach(k=>df.set(k,(df.get(k)??0)+1)));
 const w=(k:string)=>Math.log(1+(entries.length+1)/((df.get(k)??0)+.5)),q=features(question),norm=(f:Map<string,number>)=>Math.sqrt([...f].reduce((s,[k,n])=>s+(n*w(k))**2,0))||1,nq=norm(q);
 return entries.map((e,i)=>({id:e.id,score:Math.max(0,...docs[i].map(f=>[...q].reduce((s,[k,n])=>s+n*(f.get(k)??0)*w(k)**2,0)/(nq*norm(f))))})).sort((a,b)=>b.score-a.score);
}};
export const fill=(text:string,facts:Record<string,Scalar>)=>text.replace(/\{([a-z0-9-]+)\}/g,(_,k:string)=>k in facts?String(facts[k]):'—');
const STATE_ID='what-happened',STATE:FaqEntry={id:STATE_ID,step:'',question:{en:'What just happened in this step?','zh-CN':'这一步发生了什么？'},variants:{en:['explain what is happening now','what am I looking at'],'zh-CN':['解释一下现在的情况','现在这一步在做什么']},answer:{en:'-','zh-CN':'-'}};

/** Layers 1 and 2: the unit's own questions, and an explanation computed from the page. Runs entirely in the browser. */
export function localTutor(matcher:FaqMatcher,limits:MatchLimits,explainState?:(locale:Language)=>string|null):AiTutorProvider{
 return {id:'local',remote:false,async ask({question,context,faq}){
  const {locale,facts}=context,now=explainState?.(locale)??null,entries=now?[...faq,STATE]:faq;if(!question.trim())return {kind:'unknown'};
  const ranked=matcher.score(question,locale,entries),[a,b]=ranked;
  if(a&&a.score>=limits.sure&&a.score-(b?.score??0)>=limits.margin){
   if(a.id===STATE_ID)return {kind:'answer',source:'state',text:now!};
   return {kind:'answer',source:'lesson',faqId:a.id,text:fill(faq.find(f=>f.id===a.id)!.answer[locale],facts)};
  }
  const items=ranked.filter(r=>r.score>=limits.maybe).slice(0,3).map(r=>({id:r.id,question:entries.find(e=>e.id===r.id)!.question[locale]}));
  return items.length?{kind:'candidates',items}:{kind:'unknown'};
 }};
}
/** Answers a question picked from the list: no matching involved. */
export function answerDirect(id:string,context:AiContext,faq:readonly FaqEntry[],explainState?:(locale:Language)=>string|null):TutorReply{
 if(id===STATE_ID){const text=explainState?.(context.locale);return text?{kind:'answer',source:'state',text}:{kind:'unknown'};}
 const f=faq.find(x=>x.id===id);return f?{kind:'answer',source:'lesson',faqId:id,text:fill(f.answer[context.locale],context.facts)}:{kind:'unknown'};
}
export {STATE_ID};
/** Stands in for layer 3 (a language model, M7.2) in tests. It says that it is a stand-in. */
export const mockTutor:AiTutorProvider={id:'mock',remote:false,async ask({question,context}){return {kind:'answer',source:'ai',text:context.locale==='zh-CN'?`（测试回答，没有调用大模型）你问的是：${question}`:`(Test reply, no model was called) You asked: ${question}`};}};
/** Local first; the remote provider is asked only when the local layers have no answer and the learner's build allows it. */
export function layered(local:AiTutorProvider,remote:AiTutorProvider|null):AiTutorProvider{return {id:'layered',remote:!!remote?.remote,async ask(r,signal){const first=await local.ask(r,signal);return first.kind==='answer'||!remote?first:remote.ask(r,signal);}};}
