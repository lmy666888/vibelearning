import {useState} from 'react';
import {useSay} from '../../pages/ui';
import {Segmented} from '../ui';
export const REPORTS_KEY='vibelearning.unit-reports.v1';
type Kind='wrong'|'unclear'|'broken'|'other';
export interface UnitReport {unit:string;step:string;kind:Kind;note:string;at:number}
export function readReports():UnitReport[]{try{const v=JSON.parse(localStorage.getItem(REPORTS_KEY)??'[]') as unknown;return Array.isArray(v)?v.filter((r):r is UnitReport=>!!r&&typeof r.unit==='string'&&typeof r.step==='string'&&typeof r.note==='string'&&typeof r.at==='number'):[];}catch{return [];}}
/** Kept in this browser. Nothing is sent, and the page says so. */
export default function Report({unit,step}:{unit:string;step:string}){
 const {say}=useSay(),[kind,setKind]=useState<Kind>('wrong'),[note,setNote]=useState(''),[state,setState]=useState<'open'|'saved'|'failed'>('open');
 const save=()=>{try{localStorage.setItem(REPORTS_KEY,JSON.stringify([...readReports(),{unit,step,kind,note:note.trim().slice(0,500),at:Date.now()}].slice(-50)));setState('saved');}catch{setState('failed');}};
 if(state==='saved')return <p role="status">{say('Saved in this browser. It was not sent anywhere. You can save a copy from “My progress in this unit”.','已经记在这个浏览器里，没有发送给任何人。可以在“我在本单元的进度”里导出。')}</p>;
 return <form className="u-code" onSubmit={e=>{e.preventDefault();save();}}><Segmented label={say('What is wrong?','哪里有问题？')} options={[{id:'wrong',label:say('It is incorrect','内容不对')},{id:'unclear',label:say('Hard to follow','看不懂')},{id:'broken',label:say('It does not work','不能用')},{id:'other',label:say('Something else','其他')}]} value={kind} onPick={setKind}/>
  <label className="u-field-label" htmlFor="unit-report">{say('Details (optional)','补充说明（可以不写）')}</label><textarea id="unit-report" className="u-note" rows={3} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/>
  <p className="u-muted">{say('Kept in this browser only.','只保存在这个浏览器里。')}</p><div className="u-row"><button type="submit" className="u-button">{say('Save','保存')}</button></div>{state==='failed'&&<p role="alert">{say('This browser did not allow saving.','这个浏览器不允许保存。')}</p>}</form>;
}
