import type {Plugin} from 'vite';
import {practicePolicy} from './src/cs/practice/policy.ts';
export function practiceHeaders():Plugin {
 const configure=(server:{middlewares:{use:(fn:(req:any,res:any,next:()=>void)=>void)=>void}})=>{server.middlewares.use((req,res,next)=>{
  if(req.url?.startsWith('/practice-runtime/')){
   const host=String(req.headers.host??'');
   if(!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host)){res.statusCode=403;res.end();return;}
   res.setHeader('Content-Security-Policy',practicePolicy(`http://${host}`));
   res.setHeader('Access-Control-Allow-Origin','*'); // Public immutable assets; opaque frame origin, no credentials.
   res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  }next();
 });};
 return {name:'local-practice-policy',configureServer:configure,configurePreviewServer:configure};
}
