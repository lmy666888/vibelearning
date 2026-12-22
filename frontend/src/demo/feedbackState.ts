export interface Feedback {version:1;understanding:'clear'|'mixed'|'unclear';confusing:'none'|'graph'|'controls'|'explanation'|'practice';reuse:'yes'|'maybe'|'no';delivery:'local_only'}
export const FEEDBACK_KEY='vibelearning.demo.feedback.v1';
export function validFeedback(x:unknown):x is Feedback{
  if(!x||typeof x!=='object'||Object.getPrototypeOf(x)!==Object.prototype)return false;
  const d=x as Feedback;
  return Reflect.ownKeys(d).length===5&&Object.keys(d).sort().join()==='confusing,delivery,reuse,understanding,version'
    &&d.version===1&&d.delivery==='local_only'&&['clear','mixed','unclear'].includes(d.understanding)
    &&['none','graph','controls','explanation','practice'].includes(d.confusing)&&['yes','maybe','no'].includes(d.reuse);
}
export function saveFeedback(value:Feedback,storage:Pick<Storage,'getItem'|'setItem'>):'local_saved'|'blocked'|'save_failed'{
  if(!validFeedback(value))return 'blocked';
  try{const old=storage.getItem(FEEDBACK_KEY);if(old!==null&&(old.length>1024||!validFeedback(JSON.parse(old))))return 'blocked';
    storage.setItem(FEEDBACK_KEY,JSON.stringify(value));return 'local_saved';
  }catch{return 'save_failed';}
}
