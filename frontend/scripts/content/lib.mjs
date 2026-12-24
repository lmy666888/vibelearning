import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

export const FRONTEND=fileURLToPath(new URL('../../',import.meta.url)),ROOT=fileURLToPath(new URL('../../../',import.meta.url));
export const TAXONOMY='shared/catalog-taxonomy.json';
export const read=path=>readFile(ROOT+path,'utf8');
export const toJson=x=>JSON.stringify(x,null,1)+'\n';

/** Loads the app's own TypeScript modules in Node, without a listening server. */
export async function withModules(run){
 const vite=await createServer({root:FRONTEND,configFile:FRONTEND+'vite.config.ts',appType:'custom',logLevel:'error',server:{middlewareMode:true,ws:false,hmr:false,watch:null},optimizeDeps:{noDiscovery:true,include:[]}});
 try{return await run(path=>vite.ssrLoadModule(path));}finally{await vite.close();}
}
export function fail(message){console.error(`✗ ${message}`);process.exitCode=1;}
/** `--key value` and `--flag` pairs; unknown names are rejected so a typo is not silently ignored. */
export function options(allowed,argv=process.argv.slice(2)){
 const out={};
 for(let i=0;i<argv.length;i++){const m=/^--([a-z-]+)$/.exec(argv[i]);if(!m||!allowed.includes(m[1]))throw Error(`unknown option ${argv[i]}; use ${allowed.map(a=>`--${a}`).join(' ')}`);
  out[m[1].replace(/-(.)/g,(_,c)=>c.toUpperCase())]=argv[i+1]===undefined||argv[i+1].startsWith('--')?true:argv[++i];}
 return out;
}
