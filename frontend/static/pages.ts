/**
 * Cloudflare Pages output for `npm run build:static`: security headers, caching and 404 pages.
 *
 * There is deliberately no `_redirects` file. Pages ignores `/* /index.html 200` as an infinite loop; without a
 * top-level 404.html it already serves index.html for unknown paths. The nested 404.html files below turn that
 * off for folders that hold files, so a missing script is a 404 and not the app shell.
 */
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Plugin} from 'vite';
import {staticPracticePolicy} from '../src/cs/practice/policy.ts';

export const PREVIEW_ORIGIN='http://127.0.0.1:4175';
/** `api` has no files: a request to it must fail plainly instead of returning HTML with status 200. */
export const FILE_FOLDERS=['assets','practice-runtime','licenses','api'];
/** Same as deploy/nginx.conf, plus what the deploy/m48 template adds: Permissions-Policy, blob workers and the click-to-load video player. */
export const SITE_POLICY="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; frame-src 'self' https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
const IMMUTABLE='public, max-age=31536000, immutable';

export function siteOrigin(value:string|undefined){
 if(!value)return PREVIEW_ORIGIN;
 const u=new URL(value);if(u.pathname!=='/'||u.search||u.hash||u.username||u.protocol!=='https:'&&u.origin!==PREVIEW_ORIGIN)throw Error('STATIC_SITE_URL must be an https origin such as https://example.pages.dev');
 return u.origin;
}
/** Pages joins repeated headers with a comma, so a more specific rule first removes (`!`) what it replaces. */
export function buildHeaders(origin:string){
 const rule=(path:string,set:Record<string,string>,remove:string[]=[])=>[path,...remove.map(n=>`  ! ${n}`),...Object.entries(set).map(([k,v])=>`  ${k}: ${v}`)].join('\n');
 return [
  rule('/*',{'Content-Security-Policy':SITE_POLICY,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Strict-Transport-Security':'max-age=31536000','Cache-Control':'no-cache'}),
  rule('/assets/*',{'Cache-Control':IMMUTABLE},['Cache-Control']),
  rule('/practice-runtime/*',{'Content-Security-Policy':staticPracticePolicy(origin),'Access-Control-Allow-Origin':'*'},['Content-Security-Policy']),
  rule('/practice-runtime/v0.29.3/*',{'Cache-Control':IMMUTABLE},['Cache-Control']),
 ].join('\n\n')+'\n';
}
const NOT_FOUND='<!doctype html><html lang="en"><meta charset="utf-8"><title>Not found</title><p>Not found · 文件不存在</p></html>\n';

/** Server-only code must not reach the static bundle. `/api/` is also how the browser tests define a leak. */
export const FORBIDDEN=/\/api\/|posthog|generativelanguage|accounts\.google\.com/i;
export function leaks(folder:string){return readdirSync(join(folder,'assets')).filter(f=>f.endsWith('.js')&&FORBIDDEN.test(readFileSync(join(folder,'assets',f),'utf8')));}

export function staticSite(siteUrl:string|undefined):Plugin{
 const origin=siteOrigin(siteUrl);let out='dist-static';
 return {name:'static-site',apply:'build',enforce:'pre',
  configResolved(c){out=join(c.root,c.build.outDir);},
  async resolveId(source,importer){
   if(!importer||!/analytics$|^\.\/index$/.test(source))return null;
   const r=await this.resolve(source,importer,{skipSelf:true});
   return r&&/\/src\/analytics\/index\.ts$/.test(r.id)?r.id.replace(/index\.ts$/,'index.static.ts'):null;
  },
  closeBundle(){
   if(!existsSync(join(out,'index.html')))return;
   if(!existsSync(join(out,'practice-runtime/v0.29.3')))throw Error('The Pyodide folder changed: update the caching rule in static/pages.ts');
   writeFileSync(join(out,'_headers'),buildHeaders(origin));
   for(const f of FILE_FOLDERS){mkdirSync(join(out,f),{recursive:true});writeFileSync(join(out,f,'404.html'),NOT_FOUND);}
   const bad=leaks(out);if(bad.length)throw Error('Server-only code in the static bundle: '+bad.join(', '));
  }};
}
