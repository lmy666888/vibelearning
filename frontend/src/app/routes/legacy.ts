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
