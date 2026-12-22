/** Lab URL semantics without the curriculum data behind labMetadata, so the site header stays small. */
import type {LabId} from './labContracts';
/** Preserve historical URL semantics: missing/unknown lab query means Physics, retaining the URL itself. */
export function labFromSearch(search:string):LabId{const id=new URLSearchParams(search).get('lab');return id==='math'||id==='cs'||id==='ml'?id:'physics';}
export function labHref(current:string,next:LabId):string{const url=new URL(current,'http://local.invalid');url.searchParams.delete('context');if(next==='physics')url.searchParams.delete('lab');else url.searchParams.set('lab',next);return url.pathname+url.search+url.hash;}
