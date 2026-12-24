import {useMemo,type ReactNode} from 'react';
import {useStore} from 'zustand';
import copyData from '../../../../shared/catalog-copy.json';
import {accountStore} from '../../account/state';
import {contentHref,contentName,taxonomy,type ContentEntry,type Subject} from '../../catalog/taxonomy';
import {scopeOf} from '../../learningTime/runtime';
import type {Localized} from '../../platform/domain/contracts';
import {AppLink,useSay} from '../../pages/ui';
import {statuses} from '../player/progress';
import {FIRST_UNITS,unitCards} from '../units/ids';
import '../unit.css';

/** One plain sentence for each subject and topic. */
export const plain=copyData as unknown as {subjects:Record<string,Localized|undefined>;topics:Record<string,Localized|undefined>};
export function SitePage({title,lead,children}:{title:string;lead?:ReactNode;children:ReactNode}){
 return <main className="u-flow u-sitepage" id="demo-main" tabIndex={-1}><div className="u-column"><div className="u-intro"><h1>{title}</h1>{lead&&<p className="u-muted">{lead}</p>}</div>{children}</div></main>;
}
/** A unit in a list: name, what you will be able to do, time, difficulty, what is inside, and how far you are. Nothing else. */
export function UnitList({items,empty,ordered=false}:{items:readonly ContentEntry[];empty?:string;ordered?:boolean}){
 const {say,loc}=useSay(),scope=scopeOf(useStore(accountStore,s=>s.account)),status=useMemo(()=>statuses(scope),[scope]),List=ordered?'ol':'ul';
 if(!items.length)return <p className="u-muted" role="status">{empty??say('Nothing found.','没有找到。')}</p>;
 return <List className="u-subjects">{items.map(c=>{
  const card=unitCards[c.id],href=contentHref(c),s=status(c.id),tags=card?.tags??(c.kind==='experiment'?['experiment' as const]:[]);
  const facts=[...(card?[say(`${card.minutes} min`,`${card.minutes} 分钟`),{intro:say('Easy','入门'),core:say('Medium','进阶'),advanced:say('Hard','挑战')}[card.level]]:[]),...tags.map(t=>t==='code'?say('with code','可写代码'):say('with an experiment','有实验')),...(href&&c.contentReview!=='reviewed'?[say('text not reviewed yet','讲解未经审核')]:[])];
  const inside=<><b>{loc(contentName(c))}</b>{card&&<span>{loc(card.line)}</span>}<small>{href?facts.join(' · '):say('Coming soon','即将推出')}{href&&s!=='new'&&<em data-status={s}>{facts.length?' · ':''}{s==='done'?say('✓ Done','✓ 已学完'):say('In progress','学习中')}</em>}</small></>;
  return <li key={c.id} data-testid={`content-${c.id}`} data-availability={c.availability} data-subject={c.subject}>{href?<AppLink to={href}>{inside}</AppLink>:<div className="u-soon">{inside}</div>}</li>;})}</List>;
}
/** Every subject comes from the list of subjects; adding one there is enough for it to appear. */
export function SubjectList({subjects}:{subjects:readonly Subject[]}){
 const {say,loc}=useSay();
 return <ul className="u-subjects">{subjects.map(s=>{const n=taxonomy.content.filter(c=>c.subject===s.id&&c.availability==='available').length,line=plain.subjects[s.id];
  return <li key={s.id} data-subject={s.id}><AppLink to={`/catalog/${s.id}`}><b>{loc(s.name)}</b>{line&&<span>{loc(line)}</span>}<small>{n?say(`${n} unit${n===1?'':'s'}`,`${n} 个单元`):say('Coming soon','即将推出')}</small></AppLink></li>;})}</ul>;
}
export function DomainList({subjects=taxonomy.subjects}:{subjects?:readonly Subject[]}){
 const {loc}=useSay();
 return <>{taxonomy.domains.map(d=>{const own=subjects.filter(s=>s.domain===d.id);return own.length>0&&<section className="u-domain" key={d.id} aria-label={loc(d.name)}><h2>{loc(d.name)}</h2><SubjectList subjects={own}/></section>;})}</>;
}
/** The two units that show how everything works. Gone once both are finished. */
export function FirstUnits(){
 const {say}=useSay(),scope=scopeOf(useStore(accountStore,s=>s.account)),status=useMemo(()=>statuses(scope),[scope]),items=FIRST_UNITS.map(id=>taxonomy.content.find(c=>c.id===id)!);
 if(items.every(c=>status(c.id)==='done'))return null;
 return <section className="u-domain" aria-label={say('Start with these two','先学这两个')} data-testid="first-units"><h2>{say('Start with these two','先学这两个')}</h2><p className="u-muted">{say('After them you know how every unit here works.','学完这两个，这里的每个单元你就都会用了。')}</p><UnitList items={items} ordered/></section>;
}
/** Units opened so far, each leading to its own record, and the way to the settings. */
export function MyUnits(){
 const {say,loc}=useSay(),scope=scopeOf(useStore(accountStore,s=>s.account)),status=useMemo(()=>statuses(scope),[scope]),mine=taxonomy.content.filter(c=>unitCards[c.id]&&status(c.id)!=='new');
 return <section className="u-flow u-mine"><h2>{say('Your units','我的单元')}</h2><ul className="u-subjects">{mine.map(c=><li key={c.id}><AppLink to={`/me/unit/${c.id}`}><b>{loc(contentName(c))}</b><small>{status(c.id)==='done'?say('✓ Done','✓ 已学完'):say('In progress','学习中')}</small></AppLink></li>)}
  {!mine.length&&<li><AppLink to="/catalog"><b>{say('Nothing started yet','还没有开始学')}</b><span>{say('Pick something from the catalog.','去目录里挑一个吧。')}</span></AppLink></li>}
  <li><AppLink to="/settings"><b>{say('Settings','设置')}</b><span>{say('Language, theme, motion, tips','语言、主题、动效、小提示')}</span></AppLink></li></ul></section>;
}
