import {contentById,contentHref,taxonomy} from '../../catalog/taxonomy';
import {hasUnit} from '../../unit/units/ids';
/**
 * Old query-parameter links → new routes. Returns null when the URL must be served as-is.
 * Lab/course/topic deep links (`/?lab=…&course=…`) of activities that became units go to the unit; the others keep
 * their workspace. `open=lab` asks for the original page in any case.
 */
export function legacyRedirect(pathname:string,search:string):string|null{
 const p=new URLSearchParams(search);
 if(pathname==='/'&&p.get('view')==='my-learning')return '/me';
 if(pathname!=='/'||p.has('open'))return null;
 const id=p.get('course')??p.get('topic')??p.get('activity')??'';
 if(hasUnit(id)&&[...p.keys()].every(k=>['demo','lab','course','topic','activity'].includes(k)||k==='module'&&p.get(k)===id))return contentHref(contentById(id)!);
 // A bare lab link names a whole subject: its page in the catalog.
 if((p.has('lab')||p.has('demo'))&&[...p.keys()].every(k=>['demo','lab','tier'].includes(k))){const s=taxonomy.subjects.find(s=>s.legacyLab===p.get('lab'));return s?`/catalog/${s.id}`:'/catalog';}
 return null;
}
