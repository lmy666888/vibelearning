import {useState} from 'react';
import {filterContent,taxonomy,type ContentEntry} from '../catalog/taxonomy';
import {usePreferences} from '../settings/preferences';
import {CardGrid} from './ContentCard';
import {AppLink,useSay} from './ui';

/** Non-modal 3-step guide; every step can be skipped. Anonymous results stay in localStorage. */
export function Onboarding(){
 const {say,loc}=useSay(),p=usePreferences(),[step,setStep]=useState(0);
 if(p.onboarded)return null;
 const next=()=>step<2?setStep(step+1):p.update({onboarded:true});
 // One way forward at a time: "Next" once something is chosen, "Skip" until then.
 const chosen=step===0?!!p.stage:step===1?p.interests.length>0:!!p.goal;
 const toggle=(id:string)=>p.update({interests:p.interests.includes(id)?p.interests.filter(x=>x!==id):[...p.interests,id]});
 return <section className="m6-onboarding" aria-label={say('Get started','开始使用')}>
  <p className="m6-meta">{say(`Step ${step+1} of 3`,`第 ${step+1} 步，共 3 步`)}</p>
  {step===0&&<><h2>{say('What level are you studying at?','你在哪个学段？')}</h2><div className="m6-chips">{taxonomy.stages.map(s=><button key={s.id} aria-pressed={p.stage===s.id} onClick={()=>{p.update({stage:s.id});setStep(1);}}>{loc(s.name)}</button>)}</div></>}
  {step===1&&<><h2>{say('What are you interested in?','你对哪些方向感兴趣？')}</h2><div className="m6-chips">{taxonomy.subjects.map(s=><button key={s.id} aria-pressed={p.interests.includes(s.id)} onClick={()=>toggle(s.id)}>{loc(s.name)}</button>)}</div></>}
  {step===2&&<><h2>{say('What is your goal?','你的目标是什么？')}</h2><div className="m6-chips"><button aria-pressed={p.goal==='daily'} onClick={()=>p.update({goal:'daily'})}>{say('Steady daily learning','日常学习')}</button><button aria-pressed={p.goal==='exam'} onClick={()=>p.update({goal:'exam'})}>{say('Preparing for an exam','备考')}</button></div>
   {p.goal==='exam'&&<label className="m6-inline">{say('Exam date','考试日期')}<input type="date" value={p.examDate??''} onChange={e=>p.update({examDate:e.target.value||null})}/></label>}</>}
  <div className="m6-actions">{chosen?<button className="m6-primary" onClick={next}>{step<2?say('Next','下一步'):say('Done','完成')}</button>:<button onClick={next}>{say('Skip this step','跳过此步')}</button>}<button onClick={()=>p.update({onboarded:true})}>{say('Skip guide','跳过引导')}</button></div>
 </section>;
}

/** Longest chain of prerequisites before a topic: 0 needs nothing first. */
const depth=(key:string):number=>{const t=taxonomy.topics.find(x=>`${x.subject}/${x.id}`===key);return Math.max(0,...(t?.prerequisites??[]).map(p=>1+depth(p)));};
/** Best match first; among equals, topics that need the least beforehand, guided lessons first, and one item per topic before a second. Chosen subjects take turns. */
export function personalized(stage:string|null,interests:readonly string[]):ContentEntry[]{
 const score=(c:ContentEntry)=>(interests.includes(c.subject)?2:0)+(stage&&c.stage===stage?1:0),need=new Map(taxonomy.topics.map(t=>[`${t.subject}/${t.id}`,depth(`${t.subject}/${t.id}`)])),before=(c:ContentEntry)=>need.get(`${c.subject}/${c.topic}`)??0;
 const sorted=filterContent({includeComingSoon:false}).filter(c=>score(c)>0).sort((a,b)=>score(b)-score(a)||before(a)-before(b)||Number(b.player==='lesson')-Number(a.player==='lesson'));
 const seen=new Set<string>(),first=sorted.filter(c=>{const k=`${c.subject}/${c.topic}`;if(seen.has(k))return false;seen.add(k);return true;}),best=sorted.length?score(sorted[0]):0;
 const ranked=[...first.filter(c=>score(c)===best),...sorted.filter(c=>score(c)===best&&!first.includes(c)),...sorted.filter(c=>score(c)<best)];
 // The chosen subjects take turns, so that a subject with many topics does not push out the others.
 const turns=new Map<string,number>(),turn=new Map(ranked.map(c=>{const n=turns.get(c.subject)??0;turns.set(c.subject,n+1);return [c,interests.includes(c.subject)?n:Infinity];}));
 return ranked.sort((a,b)=>turn.get(a)===turn.get(b)?0:turn.get(a)!-turn.get(b)!).slice(0,6);
}
/** Home section shown after onboarding; empty when the user skipped everything. */
export function ForYou(){
 const {say}=useSay(),p=usePreferences();
 if(!p.onboarded)return null;
 const items=personalized(p.stage,p.interests);
 return <section className="m6-foryou" aria-label={say('Picked for you','为你推荐')}>
  <div className="m6-row"><h2>{say('Picked for you','为你推荐')}</h2><AppLink to="/catalog">{say('Full catalog →','完整目录 →')}</AppLink></div>
  {items.length?<><p className="m6-note">{say('Matched to the level and interests you chose — not a judgement of your ability.','根据你选择的学段和兴趣匹配，不代表对你能力的判断。')}</p><CardGrid items={items}/></>:<p>{say('Choose interests in Settings to see suggestions here.','在设置中选择兴趣后，这里会显示推荐。')} <AppLink to="/settings">{say('Settings','设置')}</AppLink></p>}
 </section>;
}
