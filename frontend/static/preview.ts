/**
 * Serves dist-static the way Cloudflare Pages does: the `_headers` file, `.html` stripping, nested 404.html and the
 * index.html fallback. Compared with `wrangler pages dev` on 2026-12-22 (docs/m7/04_STATIC_DEPLOY.md).
 */
import {createServer} from 'node:http';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {dirname,extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PREVIEW_ORIGIN} from './pages.ts';

interface Rule {match:RegExp;ops:{name:string;value:string|null}[]}
export function parseHeaders(text:string):Rule[]{
 const rules:Rule[]=[];
 for(const raw of text.split('\n')){const line=raw.trim();if(!line||line.startsWith('#'))continue;
  if(line.startsWith('/')){rules.push({match:new RegExp('^'+line.split('*').map(p=>p.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$'),ops:[]});continue;}
  const at=line.indexOf(':');rules.at(-1)!.ops.push(line.startsWith('! ')?{name:line.slice(2).trim().toLowerCase(),value:null}:{name:line.slice(0,at).trim().toLowerCase(),value:line.slice(at+1).trim()});}
 return rules;
}
export function headersFor(rules:readonly Rule[],path:string):Record<string,string>{
 const out:Record<string,string>={};
 for(const r of rules)if(r.match.test(path))for(const {name,value} of r.ops)if(value===null)delete out[name];else out[name]=out[name]?`${out[name]}, ${value}`:value;
 return out;
}
const file=(p:string)=>existsSync(p)&&statSync(p).isFile();
export function locate(root:string,path:string):{status:number;file?:string;location?:string}{
 const clean=normalize(path),at=join(root,clean);
 if(clean==='/_headers')return {status:404};
 if(clean.endsWith('/index.html')&&file(at))return {status:308,location:clean.slice(0,-10)};
 if(clean.endsWith('.html')&&file(at))return {status:308,location:clean.slice(0,-5)};
 for(const f of clean.endsWith('/')?[at+'index.html']:[at,at+'.html'])if(file(f))return {status:200,file:f};
 for(let d=dirname(clean);;d=dirname(d)){if(file(join(root,d,'404.html')))return {status:404,file:join(root,d,'404.html')};if(d==='/')break;}
 return {status:200,file:join(root,'index.html')};
}
const TYPES:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.zip':'application/zip'};

const argv=(globalThis as unknown as {process:{argv:string[]}}).process.argv;
if(argv[1]===fileURLToPath(import.meta.url)){
 const root=fileURLToPath(new URL('../dist-static',import.meta.url)),rules=parseHeaders(readFileSync(join(root,'_headers'),'utf8'));
 if(!readFileSync(join(root,'_headers'),'utf8').includes(PREVIEW_ORIGIN+'/practice-runtime/'))console.warn('This build is for another address, so Python practice will not run here. Rebuild without STATIC_SITE_URL.');
 createServer((req,res)=>{
  let path:string;try{path=decodeURIComponent(new URL(req.url??'/',PREVIEW_ORIGIN).pathname);}catch{res.writeHead(400).end();return;}
  const hit=locate(root,path),headers={'access-control-allow-origin':'*',...headersFor(rules,path),...(hit.status===404?{'cache-control':'no-store'}:{})};
  if(hit.location)res.writeHead(308,{...headers,location:hit.location}).end();
  else if(!hit.file)res.writeHead(hit.status,headers).end();
  else{const body=readFileSync(hit.file);res.writeHead(hit.status,{...headers,'content-type':TYPES[extname(hit.file)]??'application/octet-stream','content-length':body.length});res.end(req.method==='HEAD'?undefined:body);}
 }).listen(Number(new URL(PREVIEW_ORIGIN).port),'127.0.0.1',()=>console.log('Static preview: '+PREVIEW_ORIGIN));
}
