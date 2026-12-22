import {useState} from 'react';
import {useLocale} from '../i18n/core';
import {track,meaningfulInteraction} from '../analytics';
import {saveFeedback,type Feedback as FeedbackData} from './feedbackState';
export function Feedback(){
  const zh=useLocale()==='zh-CN',say=(en:string,cn:string)=>zh?cn:en;
  const [understanding,setUnderstanding]=useState<FeedbackData['understanding']>('mixed'),[confusing,setConfusing]=useState<FeedbackData['confusing']>('none'),[reuse,setReuse]=useState<FeedbackData['reuse']>('maybe');
  const [status,setStatus]=useState('not_sent');
  return <details className="demo-feedback" id="demo-feedback"><summary>{say('Optional product feedback','可选产品反馈')}</summary>
    <p>{say('Fixed choices only. Saved on this browser, never sent to a server. Please do not enter personal information.','仅固定选项，只保存在本浏览器，不发送服务器，无需填写个人信息。')}</p>
    <form onSubmit={e=>{e.preventDefault();meaningfulInteraction();let result:ReturnType<typeof saveFeedback>='save_failed';try{result=saveFeedback({version:1,understanding,confusing,reuse,delivery:'local_only'},localStorage);}catch{/* denied storage */}setStatus(result);if(result==='local_saved')track('feedback_submitted',{destination:'local_only'});}}>
      <label>{say('Was the lesson understandable?','课程是否容易理解？')}<select value={understanding} onChange={e=>{setUnderstanding(e.target.value as typeof understanding);setStatus('not_sent');}}>{(['clear','mixed','unclear'] as const).map((v,i)=><option key={v} value={v}>{say(['Clear','Partly','Unclear'][i],['容易理解','部分理解','难以理解'][i])}</option>)}</select></label>
      <label>{say('Which part was confusing?','哪部分令人困惑？')}<select value={confusing} onChange={e=>{setConfusing(e.target.value as typeof confusing);setStatus('not_sent');}}>{(['none','graph','controls','explanation','practice'] as const).map((v,i)=><option key={v} value={v}>{say(['None','Graph','Controls','Explanation','Practice'][i],['无','图像','控件','讲解','练习'][i])}</option>)}</select></label>
      <label>{say('Would you use this again?','你愿意再次使用吗？')}<select value={reuse} onChange={e=>{setReuse(e.target.value as typeof reuse);setStatus('not_sent');}}>{(['yes','maybe','no'] as const).map((v,i)=><option key={v} value={v}>{say(['Yes','Maybe','No'][i],['愿意','可能','不愿意'][i])}</option>)}</select></label>
      <button type="submit">{say('Save feedback locally','本地保存反馈')}</button>
      <p role="status">{status==='local_saved'?say('Saved locally · Not sent. No server received this feedback.','已在本地保存 · 未发送；服务器未收到反馈。'):status==='not_sent'?say('Not sent.','未发送。'):say('Could not save. Existing data preserved; not sent.','保存失败，保留原数据；未发送。')}</p>
    </form>
  </details>;
}
