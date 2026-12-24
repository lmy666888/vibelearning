import {useEffect,useMemo,useState} from 'react';
import {STATIC} from '../deployment';
import {subjectById} from '../catalog/taxonomy';
import {usePreferences,daysUntil} from '../settings/preferences';
import {TODAY,type ReviewItem} from '../review/model';
import {reasonText} from '../review/text';
import {conceptEntry,contentName,examAtFrom,reviewHref,useReview,type ReviewView} from '../review/useReview';
import {AppLink,Page,useSay} from './ui';
import '../review/review.css';

const SEEN='vibelearning.review-seen.v1';
/** Last recall the learner saw per concept (this tab), so a change can be shown as "+x%". */
function useSeen(view:ReviewView|null){
 const [before]=useState<Record<string,number>>(()=>{try{return JSON.parse(sessionStorage.getItem(SEEN)??'{}')??{};}catch{return {};}});
 useEffect(()=>{if(!view)return;try{sessionStorage.setItem(SEEN,JSON.stringify({...before,...Object.fromEntries(view.concepts.map(c=>[c.concept,c.recall]))}));}catch{/* private mode */}},[view,before]);
 return before;
}
export function MemoryBar({value,previous,label}:{value:number;previous?:number;label:string}){
 const {say}=useSay(),[shown,setShown]=useState(previous??value),pct=Math.round(value*100),delta=previous===undefined?0:Math.round(value*100)-Math.round(previous*100);
 useEffect(()=>{const t=requestAnimationFrame(()=>setShown(value));return()=>cancelAnimationFrame(t);},[value]);
 return <div className="rv-meter-row"><div className="rv-bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${pct}%`}>
  <span className="rv-bar-fill" style={{width:`${Math.round(shown*100)}%`}}/><span className="rv-bar-num">{pct}%</span></div>
  {delta!==0&&<span className="rv-delta" data-sign={delta>0?'up':'down'} data-testid="recall-delta">{delta>0?'+':''}{delta}%<span className="rv-sr">{say(' since you last looked',' 与上次查看相比')}</span></span>}
 </div>;
}
function Delta({now,before}:{now:number;before?:number}){const {say}=useSay();if(before===undefined)return null;const d=Math.round(now*100)-Math.round(before*100);if(!d)return null;
 return <span className="rv-delta rv-delta-inline" data-sign={d>0?'up':'down'} data-testid="recall-delta">{d>0?'+':''}{d}%<span className="rv-sr">{say(' since you last looked',' 与上次查看相比')}</span></span>;}
export function ReviewCard({item,previous,onSwap}:{item:ReviewItem;previous?:number;onSwap?:()=>void}){
 const {say,lang,loc}=useSay(),c=conceptEntry(item.concept);if(!c)return null;const href=reviewHref(c);
 return <li className="rv-item" data-testid="review-item" data-concept={item.concept}>
  <div className="rv-item-head"><h3>{href?<AppLink to={href}>{loc(contentName(c))}</AppLink>:loc(contentName(c))}</h3><span className="m6-meta">{loc(subjectById(c.subject)!.name)}</span></div>
  <ul className="rv-reasons" data-testid="review-reasons">{item.reasons.map(r=><li key={r.code} data-code={r.code}>{reasonText(r,lang)}</li>)}</ul>
  <MemoryBar value={item.recall} previous={previous} label={say('Estimated recall now','当前预计记忆保持率')}/>
  <div className="rv-actions">{href&&<AppLink to={href} className="rv-go">{c.player==='lesson'?say('Practise now','现在练习'):say('Open','打开')}</AppLink>}{onSwap&&<button onClick={onSwap}>{say('Show another','换一个')}</button>}</div>
 </li>;
}
/** Today's slice of the queue with "show another" swapping in the next candidate. */
export function useToday(items:ReviewItem[]){
 const [skipped,setSkipped]=useState<string[]>([]);
 const today=useMemo(()=>items.filter(i=>!skipped.includes(i.concept)).slice(0,TODAY),[items,skipped]);
 const spare=items.length-skipped.length>TODAY;
 return {today,swap:spare?(id:string)=>setSkipped(s=>[...s,id]):undefined,reset:()=>setSkipped([])};
}
export default function Review(){
 const {say,lang,loc}=useSay(),p=usePreferences(),examAt=examAtFrom(p),view=useReview(examAt),seen=useSeen(view),{today,swap}=useToday(view?.items??[]);
 const days=examAt&&p.examDate?daysUntil(p.examDate):null;
 const fmtDate=(ms:number)=>new Date(ms).toLocaleDateString(lang,{month:'short',day:'numeric'});
 return <Page title={say('Review','复习')} lead={say('Built from your own answers and experiment checks with an explainable model (knowledge tracing plus forgetting). It decides what to practise; it is not a grade.','根据你自己的答题和实验检查，用可解释的模型（知识追踪 + 遗忘曲线）生成。它只决定先练什么，不是成绩。')}>
  {new URLSearchParams(location.search).get('from')==='first'&&<p className="m6-first" role="status" data-testid="review-first">{say('This is where what you learned comes back, just before you would forget it. Below you see your two units and when to look at them again.','学过的内容会在快要忘记时回到这里。下面是你刚学的两个单元，以及什么时候再看一次。')}</p>}
  {!view?<div className="m6-loading"><p role="status">{say('Loading your review…','正在读取复习队列…')}</p></div>:<>
   <p className="m6-note" data-testid="review-source" data-source={view.source}>{view.source==='server'?say('From your account, so it follows you across devices.','来自你的账号，换设备也一样。')
    :view.note==='server_unavailable'?say('The server is unreachable right now, so this is computed on this device.','暂时连不上服务器，这是在本设备上算出的结果。')
    :STATIC?say('Computed on this device from your local practice.','根据本设备上的练习记录计算。'):say('Computed on this device from your local practice. Sign in to keep it across devices.','根据本设备上的练习记录计算。登录后可跨设备保留。')}</p>
   {days!==null&&days>=0&&<p className="m6-note" data-testid="review-exam">{say(`Ordered for your exam on ${p.examDate} (${days} day${days===1?'':'s'} away).`,`已按 ${p.examDate} 的考试排序（还有 ${days} 天）。`)} <AppLink to="/settings">{say('Change','修改')}</AppLink></p>}
   <section aria-labelledby="rv-today"><h2 id="rv-today">{say('Today','今日复习')}</h2>
    {today.length?<ol className="rv-list" data-testid="review-today">{today.map(i=><ReviewCard key={i.concept} item={i} previous={seen[i.concept]} onSwap={swap&&(()=>swap(i.concept))}/>)}</ol>
     :<p data-testid="review-empty">{view.concepts.length?say('Nothing is due right now. Everything you practised is still above the recall target.','现在没有需要复习的内容，你练过的都还记得不错。')
      :say('Nothing to review yet. Answer a few questions in a lesson or finish an experiment check, and items will appear here when they are due.','还没有可复习的内容。在课程里答几道题或完成一次实验检查，到期时会出现在这里。')}</p>}
   </section>
   {view.concepts.length>0&&<section aria-labelledby="rv-all"><h2 id="rv-all">{say('Everything you have practised','所有练过的内容')}</h2>
    <div className="rv-scroll" tabIndex={0} role="region" aria-label={say('All practised content','所有练过的内容')}><table className="rv-table" data-testid="review-concepts"><thead><tr><th>{say('Content','内容')}</th><th>{say('Mastery estimate','熟悉度估计')}</th><th>{say('Recall now','当前保持率')}</th><th>{say('Half-life','半衰期')}</th><th>{say('Answers','作答')}</th><th>{say('Last practised','上次练习')}</th></tr></thead>
     <tbody>{view.concepts.map(c=>{const e=conceptEntry(c.concept);return <tr key={c.concept}><th scope="row">{e?loc(contentName(e)):c.concept}</th><td>{Math.round(c.pKnown*100)}%</td><td>{Math.round(c.recall*100)}%<Delta now={c.recall} before={seen[c.concept]}/></td>
      <td>{c.halfLifeHours>=48?say(`${Math.round(c.halfLifeHours/24)} d`,`${Math.round(c.halfLifeHours/24)} 天`):say(`${Math.round(c.halfLifeHours)} h`,`${Math.round(c.halfLifeHours)} 小时`)}</td><td>{c.correct}/{c.attempts}</td><td>{c.lastAt?fmtDate(c.lastAt):'—'}</td></tr>;})}</tbody></table></div>
    <details className="rv-how"><summary>{say('How these numbers are made','这些数字怎么来的')}</summary>
     <p>{say('Mastery is a Bayesian knowledge-tracing estimate from your answers (slip 10%, guess 20%, learning 15% per attempt; hints count as weaker evidence). Recall now = mastery × ½^(time since practice ÷ half-life). The half-life starts at one day, doubles after a well-spaced correct answer and halves after a miss. Items appear when recall drops below 80%, mastery is below 70%, your last attempt missed, or an exam date makes it urgent.','熟悉度是根据作答用贝叶斯知识追踪估计的（失误 10%，猜对 20%，每次学会 15%；看过提示的作答算较弱的证据）。当前保持率 = 熟悉度 × ½^(距上次练习 ÷ 半衰期)。半衰期从 1 天开始，间隔足够的答对会翻倍，答错会减半。保持率低于 80%、熟悉度低于 70%、上次答错，或临近考试时，会进入复习队列。')}</p></details>
   </section>}
  </>}
 </Page>;
}
