import {AppLink,useSay} from '../pages/ui';
import {usePreferences} from '../settings/preferences';
import {contentName} from '../catalog/taxonomy';
import {conceptEntry,examAtFrom,reviewHref,useReview} from './useReview';

/** After a review question is answered: straight to the next due item, without going back to the queue. */
export default function NextReview({current}:{current:string}){
 const {say,loc}=useSay(),p=usePreferences(),view=useReview(examAtFrom(p));
 if(!view)return null;
 const next=view.items.map(i=>conceptEntry(i.concept)).find(c=>c&&c.id!==current&&reviewHref(c));
 return <nav className="lp-next-review" style={{display:'grid'}} aria-label={say('Review queue','复习队列')} data-testid="next-review">
  {next?<><span>{say('Next in your review:','下一项复习：')}</span><AppLink to={reviewHref(next)!}><strong>{loc(contentName(next))} →</strong></AppLink></>:<span>{say('Nothing else is due right now.','现在没有其他到期的复习。')}</span>}
  <AppLink to="/review">{say('Back to the review page','回到复习页')}</AppLink></nav>;
}
