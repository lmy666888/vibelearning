import fs from 'node:fs';import {createServer} from 'vite';
const lines=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8').split('\n').filter(l=>l&&!l.startsWith('#'));
/** Files of the form `id | en | en || zh | zh`. */
export function read(f){const out={};for(const l of lines(f)){const [left,right]=l.split('||'),[id,...en]=left.split('|').map(s=>s.trim());out[id]={en:en.filter(Boolean),'zh-CN':right.split('|').map(s=>s.trim()).filter(Boolean)};}return out;}
/** Runs `use` with the site's own modules, so that training and evaluation read the same questions and features as the page. */
export async function withSite(use){const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});try{const load=p=>server.ssrLoadModule(p),{unitLoaders}=await load('/src/unit/units/index.ts'),units={};for(const id of Object.keys(unitLoaders))units[id]=(await unitLoaders[id]()).unit;return await use({units,load});}finally{await server.close();}}
