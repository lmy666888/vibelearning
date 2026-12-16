import {AppLink,useSay} from '../pages/ui';
import {reasonText} from './text';
import {DAY,TODAY} from './model';
import {conceptEntry,contentName,examAtFrom,reviewHref,useReview} from './useReview';
import {currentScope,readLog} from './evidence';
import {usePreferences} from '../settings/preferences';
import {contentHref} from '../catalog/taxonomy';
import './review.css';

/** Today's review items, compact. Used on the signed-in dashboard. */
export function ReviewSummary(){
 const {say,lang,loc}=useSay(),p=usePreferences(),view=useReview(examAtFrom(p));
 if(!view)return <p role="status">{say('Loading…','正在读取…')}</p>;
 const today=view.items.slice(0,TODAY);
 if(!today.length)return <p data-testid="dash-review-empty">{view.concepts.length?say('Nothing is due right now.','现在没有到期的复习。'):say('Answer a few questions in a lesson; items appear here when they are due.','在课程里答几道题，到期时会出现在这里。')}</p>;
 return <><ol className="today-review" data-testid="dash-review">{today.map(i=>{const c=conceptEntry(i.concept)!,href=reviewHref(c);return <li key={i.concept} data-testid="dash-review-item">
  {href?<AppLink to={href}>{loc(contentName(c))}</AppLink>:loc(contentName(c))}<span className="m6-meta">{reasonText(i.reasons[0],lang)}</span></li>;})}</ol>
  {view.items.length>TODAY&&<p className="m6-meta">{say(`${view.items.length-TODAY} more on the review page`,`复习页还有 ${view.items.length-TODAY} 项`)}</p>}</>;
}

/** Landing for a returning learner who is not signed in: continue + what is getting rusty, never guilt. */
export function ReturnPanel(){
 const {say,lang,loc}=useSay(),p=usePreferences(),view=useReview(examAtFrom(p));
 const log=readLog(currentScope());if(!log.length||!view)return null;
 const last=log[log.length-1],entry=conceptEntry(String((last.payload as {contentId?:unknown}).contentId??'')),href=entry?contentHref(entry):null;
 const away=view.now-last.occurredAt>=3*DAY,today=view.items.slice(0,TODAY);
 return <section className="rv-return" aria-labelledby="rv-return-title" data-testid="return-panel">
  <h2 id="rv-return-title">{away?say('Welcome back. Start with 5 minutes.','欢迎回来，从 5 分钟开始。'):say('Pick up where you left off','接着上次继续')}</h2>
  {entry&&href&&<p data-testid="continue-last">{say('Continue where you left off: ','继续上次：')}<AppLink to={href}>{loc(contentName(entry))}</AppLink></p>}
  {today.length>0&&<><h3>{say(`${today.length} thing${today.length===1?'':'s'} worth a quick review`,`${today.length} 个内容值得快速复习一下`)}</h3>
   <ol className="today-review" data-testid="return-review">{today.map(i=>{const c=conceptEntry(i.concept)!,to=reviewHref(c);return <li key={i.concept} data-testid="return-review-item">
    {to?<AppLink to={to}>{loc(contentName(c))}</AppLink>:loc(contentName(c))}<span className="m6-meta">{reasonText(i.reasons[0],lang)}</span></li>;})}</ol>
   <p><AppLink to="/review">{say('Open the review page','打开复习页')}</AppLink></p></>}
 </section>;
}
