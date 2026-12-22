import type {Reason} from './model';
type Lang='en'|'zh-CN';
const s=(lang:Lang,en:string,zh:string)=>lang==='zh-CN'?zh:en;
const pct=(n:number)=>n<1?'<1%':`${n}%`;
/** Every queue item says why it is there, in numbers the learner can check against the model. */
export function reasonText(r:Reason,lang:Lang):string{
 switch(r.code){
  case 'forgetting':return r.days===0?s(lang,`Practised today; estimated recall ${pct(r.retention)}`,`今天练过，预计记忆保持率 ${pct(r.retention)}`)
   :s(lang,`${r.days} day${r.days===1?'':'s'} since you practised; estimated recall ${pct(r.retention)}`,`${r.days} 天没练，预计记忆保持率 ${pct(r.retention)}`);
  case 'recent_mistake':return s(lang,'Your last attempt missed; a quick retry helps it stick','上次没答对，趁热再练一次更容易记住');
  case 'low_mastery':return s(lang,`Mastery estimate ${r.mastery}% (aiming for 70%)`,`熟悉度估计 ${r.mastery}%（目标 70%）`);
  case 'exam':return s(lang,`Exam in ${r.daysToExam} day${r.daysToExam===1?'':'s'}; recall by then ≈ ${pct(r.retentionAtExam)}`,`距考试 ${r.daysToExam} 天，届时预计保持率约 ${pct(r.retentionAtExam)}`);
 }
}
