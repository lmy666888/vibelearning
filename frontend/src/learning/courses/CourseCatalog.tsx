import {plannedMLCourses} from '../../platform/extensionCurriculum';
import {useEffect} from 'react';
import {journey} from '../progress';
import {useLocale} from '../../i18n';
import {useStore} from 'zustand';
import {courses,courseHref} from './catalog';
import {courseProgress} from './progress';
import type {LearningContext} from '../../learningContext/context';
import './courses.css';
export function CourseCatalog({lab}:{lab:LearningContext['lab']}){const legacy=useStore(journey.store,s=>s.progress);useEffect(()=>{journey.load();courseProgress.load();},[]);const locale=useLocale(),data=useStore(courseProgress.store,s=>s.data),rows=courses.filter(c=>c.lab===lab);if(!rows.length)return null;return <details className="course-catalog"><summary>{locale==='zh-CN'?'选择学习课程':'Select a learning course'} · {rows.length}</summary>{[...new Set(rows.map(c=>c.category[locale]))].map(category=><section key={category}><h2>{category}</h2><div className="course-cards">{rows.filter(c=>c.category[locale]===category).map(c=><article className="course-card" key={c.id}><a href={courseHref(c)} aria-current={new URLSearchParams(location.search).get('course')===c.id?'page':undefined}>{c.name[locale]}</a><p>{c.objectives[0][locale]}</p><p>{locale==='zh-CN'?'七阶段 · 本地形成性课程':'Seven stages · local formative course'} · {(c.legacyLesson?legacy.lessons[c.legacyLesson].completed:data.courses[c.id]?.completed)?(locale==='zh-CN'?'已完成':'Completed'):(locale==='zh-CN'?'可学习':'Available')}</p><p>{locale==='zh-CN'?'先修':'Prerequisites'}: {c.prerequisites.join(', ')||(locale==='zh-CN'?'无强制先修':'None required')}</p></article>)}</div></section>)}{lab==='ml'&&<section><h2>{locale==='zh-CN'?'规划课程（尚不可学习）':'Planned courses (not available)'}</h2><div className="course-cards">{plannedMLCourses.map(c=><article key={c.id} className="course-card"><span aria-disabled="true">{c.name[locale]} · {locale==='zh-CN'?'未实现':'Not implemented'}</span></article>)}</div></section>}</details>;}
