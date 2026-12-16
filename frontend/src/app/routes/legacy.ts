import {contentById,contentHref} from '../../catalog/taxonomy';

/**
 * Old query-parameter links → new routes. Returns null when the URL must be served as-is.
 * Lab/course/topic deep links (`/?lab=…&course=…`) stay canonical: their workspaces,
 * progress keys and E2E contracts read `location.search` directly.
 */
export function legacyRedirect(pathname:string,search:string):string|null{
 const p=new URLSearchParams(search);
 if(pathname==='/'&&p.get('view')==='my-learning')return '/me';
 return null;
}

/** `/interactive/:id` and `/experiment/:id` for existing activities resolve to their original URL. */
export function contentRedirect(kind:'interactive'|'experiment',id:string|undefined):{href:string}|{comingSoon:true;id:string}|{lesson:string}|{lab:string}|null{
 const c=id?contentById(id):undefined;
 if(!c||c.kind!==kind)return null;
 if(c.availability==='available'&&c.player==='lesson')return {lesson:c.id};
 if(c.availability==='available'&&c.player==='lab')return {lab:c.id};
 const href=contentHref(c);
 return href?{href}:{comingSoon:true,id:c.id};
}
