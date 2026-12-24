import {taxonomy,type ContentEntry} from '../catalog/taxonomy';
import {labFromSearch} from '../platform/labMetadata';
import type {LearningContext} from './engine';
import {hasUnit} from '../unit/units/ids';

const byActivity=new Map<string,ContentEntry>(taxonomy.content.filter(c=>c.activityId).map(c=>[c.activityId!,c]));
const labSubject=new Map(taxonomy.subjects.filter(s=>s.legacyLab).map(s=>[s.legacyLab!,s.id]));
export const isLearningWorkspace=(pathname:string,search:string)=>pathname==='/'&&['lab','demo','context','experiment'].some(k=>new URLSearchParams(search).has(k));

/**
 * Route → what is being studied. Only lab workspaces, Lesson Player lessons and Lab Bench experiments count; the catalog, hubs, dashboards,
 * settings and the landing page never do. Legacy `/interactive/:id` aliases redirect to their workspace.
 */
const playerPath=/^\/(interactive|experiment)\/([a-z0-9-]{1,80})\/?$/;
export function contextFromLocation(pathname:string,search:string):LearningContext|null{
 const m=playerPath.exec(pathname),lesson=m?taxonomy.content.find(c=>c.id===m[2]&&c.kind===(m[1]==='interactive'?'interactive':'experiment')&&(!!c.player||hasUnit(c.id))&&c.availability==='available'):undefined;
 if(lesson)return {activityId:lesson.id,subjectId:lesson.subject,kind:lesson.kind};
 if(!isLearningWorkspace(pathname,search))return null;
 const p=new URLSearchParams(search),lab=labFromSearch(search),subject=labSubject.get(lab)!,id=p.get('course')??p.get('topic');
 const entry=id?byActivity.get(id):undefined;
 if(entry&&entry.subject===subject)return {activityId:entry.activityId!,subjectId:entry.subject,kind:entry.kind};
 return {activityId:null,subjectId:subject,kind:lab==='physics'?'experiment':'interactive'};
}
