import {contentById,contentHref} from '../../catalog/taxonomy';
import {hasUnit} from '../../unit/units/ids';

/** `/interactive/:id` and `/experiment/:id` for existing activities resolve to their original URL. */
export function contentRedirect(kind:'interactive'|'experiment',id:string|undefined):{href:string}|{comingSoon:true;id:string}|{lesson:string}|{lab:string}|{unit:string}|null{
 const c=id?contentById(id):undefined;
 if(!c||c.kind!==kind)return null;
 if(c.availability==='available'&&hasUnit(c.id))return {unit:c.id};
 if(c.availability==='available'&&c.player==='lesson')return {lesson:c.id};
 if(c.availability==='available'&&c.player==='lab')return {lab:c.id};
 const href=contentHref(c);
 return href?{href}:{comingSoon:true,id:c.id};
}
