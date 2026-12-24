import {hasUnit} from '../unit/units/ids';
/** Page chunks and their prefetch. One table, so the first page starts downloading before React renders and links can warm the next page. */
export const pageLoaders={
 home:()=>import('./ProductApp'),catalog:()=>import('../pages/Catalog'),subject:()=>import('../pages/Subject'),topic:()=>import('../pages/Topic'),hubs:()=>import('../pages/Hubs'),
 review:()=>import('../pages/Review'),me:()=>import('../pages/MyLearning'),settings:()=>import('../pages/Settings'),unitProgress:()=>import('../unit/player/UnitProgress'),
};
/** The original workspaces behind `/?lab=…`. */
export const workspaceLoader=()=>import('./Workspace');
const lab=()=>import('../lab/LabRoute'),lesson=()=>import('../interactive/LessonRoute');
/** Chunks a path needs. Unknown ids are harmless: the page itself decides what to show. */
export function chunksFor(pathname:string,search=''):(()=>Promise<unknown>)[]{
 const [,page,id]=pathname.split('/');
 if(id&&(page==='interactive'||page==='experiment')&&hasUnit(id))return [pageLoaders.hubs,()=>import('../unit/player/UnitRoute'),()=>import('../unit/units').then(m=>m.unitLoaders[id]())];
 const {home,catalog,subject,topic,hubs,review,me,settings}=pageLoaders;
 if(!page)return ['lab','demo','context','experiment'].some(k=>new URLSearchParams(search).has(k))?[home,workspaceLoader]:[home];
 if(page==='catalog')return [pathname.split('/')[3]?topic:id?subject:catalog];
 if(page==='experiment')return id?[hubs,lab,()=>import('../lab').then(m=>Object.hasOwn(m.labLoaders,id)?m.labLoaders[id]():null)]:[hubs];
 if(page==='interactive')return id?[hubs,lesson,()=>import('../interactive/lessons').then(m=>Object.hasOwn(m.lessonLoaders,id)?m.lessonLoaders[id]():null)]:[hubs];
 return page==='review'?[review]:page==='me'?[me]:page==='settings'?[settings]:[];
}
/** Best effort: a failed prefetch is retried, and reported, by the page's own lazy import. */
export function prefetch(href:string){
 try{const u=new URL(href,location.href);if(u.origin!==location.origin)return;for(const load of chunksFor(u.pathname,u.search))void load().catch(()=>{});}catch{/* not a URL we can warm */}
}
