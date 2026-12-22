import {useEffect,useState} from 'react';
import {useStore} from 'zustand';
import {accountStore} from '../account/state';
import {contentById,contentName} from '../catalog/taxonomy';
import {formatDuration} from '../learningTime/aggregate';
import {scopeOf} from '../learningTime/runtime';
import {useSay} from '../pages/ui';
import {previewImport,runImport,type ImportGroup,type ImportPreview,type ImportResult} from './importLocal';
import './review.css';

const keyOf=(g:ImportGroup)=>g.contentId??'other';
/** “Bring this browser's records into my account”: preview → choose → confirm → send. Hidden when there is nothing to import. */
export function ImportLocal(){
 const {say,lang}=useSay(),account=useStore(accountStore,s=>s.account),scope=scopeOf(account);
 const [preview,setPreview]=useState<ImportPreview|null>(null),[skip,setSkip]=useState<ReadonlySet<string>>(new Set()),[mine,setMine]=useState(false),[progress,setProgress]=useState<[number,number]|null>(null),[result,setResult]=useState<ImportResult|null>(null);
 useEffect(()=>{let alive=true;setPreview(null);setResult(null);setMine(false);setSkip(new Set());if(account)void previewImport(scope).then(p=>{if(alive)setPreview(p);}).catch(()=>{});return()=>{alive=false;};},[scope]);// eslint-disable-line react-hooks/exhaustive-deps
 if(!account||!preview||!preview.groups.length&&!result)return null;
 const chosen=preview.groups.filter(g=>!skip.has(keyOf(g))),date=(ms:number)=>new Date(ms).toLocaleDateString(lang);
 const name=(g:ImportGroup)=>{const c=g.contentId?contentById(g.contentId):undefined;return c?contentName(c)[lang]:say('Other study time','其他学习时长');};
 async function start(){
  setResult(null);setProgress([0,chosen.reduce((n,g)=>n+g.facts.length+g.segments.length,0)]);
  const r=await runImport(chosen,(a,b)=>setProgress([a,b]));setProgress(null);setResult(r);setMine(false);
  if(scopeOf(accountStore.getState().account)===scope)setPreview(await previewImport(scope).catch(()=>preview));
 }
 const outcome=result&&{done:say(`Imported ${result.sent} records. The copy in this browser is unchanged.`,`已导入 ${result.sent} 条记录。本浏览器中的原记录没有改动。`),
  partial:say(`Stopped after ${result.sent} of ${result.total} records (connection problem). Import again to continue; nothing is counted twice.`,`已导入 ${result.sent} / ${result.total} 条后中断（连接问题）。再次导入即可继续，不会重复计算。`),
  rejected:say(`The server refused some records after ${result.sent} of ${result.total}. The copy in this browser is unchanged.`,`导入 ${result.sent} / ${result.total} 条后，服务器拒绝了其余记录。本浏览器中的原记录没有改动。`),
  'signed-out':say('You are signed out. Nothing was sent.','你已退出登录，没有发送任何记录。'),'account-changed':say(`The account changed, so the import stopped after ${result.sent} records.`,`账号已切换，导入在 ${result.sent} 条后停止。`)}[result.status];
 return <section className="rv-import" aria-labelledby="rv-import-h" data-testid="import-local">
  <h2 id="rv-import-h">{say('Records from before you signed in','登录前的学习记录')}</h2>
  {preview.groups.length>0&&<details><summary>{say(`This browser has records for ${preview.groups.length} item${preview.groups.length===1?'':'s'} that are not in your account. See what they are`,`本浏览器有 ${preview.groups.length} 项内容的记录不在你的账号中，查看明细`)}</summary>
   <p>{say('Nothing is sent until you choose Import. If someone else also uses this browser, untick what is not yours.','点“导入”之前不会发送任何内容。如果别人也用过这个浏览器，请取消勾选不属于你的记录。')}</p>
   <fieldset disabled={!!progress}><legend>{say('Choose what to import','选择要导入的内容')}</legend>
    <ul>{preview.groups.map(g=>{const k=keyOf(g),answers=g.facts.filter(e=>e.eventType!=='step_completed').length,steps=g.facts.length-answers;return <li key={k}><label><input type="checkbox" checked={!skip.has(k)} onChange={e=>setSkip(old=>{const n=new Set(old);if(e.target.checked)n.delete(k);else n.add(k);return n;})}/><span><b>{name(g)}</b><small>{[answers&&say(`${answers} answer${answers===1?'':'s'} or check${answers===1?'':'s'}`,`${answers} 次作答或检查`),steps&&say(`${steps} step${steps===1?'':'s'}`,`${steps} 个步骤`),g.activeMs&&formatDuration(g.activeMs,lang),date(g.from)===date(g.to)?date(g.to):`${date(g.from)} – ${date(g.to)}`].filter(Boolean).join(' · ')}</small></span></label></li>;})}</ul>
   </fieldset>
   <p className="m6-note">{say('Sent: which item, right or wrong, number of tries, hints used, time and date. Not sent: your answers, code, drafts, lab notes and lesson positions; those stay in this browser.','会发送：哪项内容、对错、尝试次数、是否用提示、时长和日期。不会发送：答案内容、代码、草稿、实验记录和课程进度位置，它们只留在本浏览器。')}{preview.tooOld>0&&' '+say(`${preview.tooOld} records older than 59 days cannot be imported.`,`${preview.tooOld} 条超过 59 天的记录无法导入。`)}</p>
   <label className="rv-import-mine"><input type="checkbox" checked={mine} disabled={!!progress} onChange={e=>setMine(e.target.checked)}/>{say('These records are mine, and I agree to upload them to my account','这些记录是我的，我同意上传到我的账号')}</label>
   <div className="m6-actions"><button disabled={!mine||!chosen.length||!!progress} onClick={()=>void start()}>{progress?say(`Importing ${progress[0]} of ${progress[1]}…`,`正在导入 ${progress[0]} / ${progress[1]}…`):say('Import','导入')}</button></div>
  </details>}
  {outcome&&<p role="status" data-testid="import-result" data-status={result.status}>{outcome}</p>}
 </section>;
}
