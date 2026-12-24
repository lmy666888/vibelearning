/**
 * Opens every catalog entry on several devices, visits each step and records layout and wording problems.
 *   node scripts/ux/audit.mjs [--url http://127.0.0.1:4175] [--only id,id] [--subject cs] [--devices se-zh,desktop] [--workers 12] [--out ux-report]
 * Needs a running site (npm run build:static && npm run preview:static).
 */
import {mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {chromium,devices as pw,webkit} from '@playwright/test';
import {inspect,mark,unmark} from './checks.mjs';
import {hrefOf,walk} from './walk.mjs';

const {values:o}=parseArgs({options:{url:{type:'string',default:'http://127.0.0.1:4175'},only:{type:'string'},subject:{type:'string'},devices:{type:'string'},workers:{type:'string',default:'12'},out:{type:'string',default:'ux-report'},shots:{type:'boolean',default:true},gate:{type:'boolean',default:false}},allowNegative:true});
export const DEVICES={
 'se-zh':{engine:'webkit',use:{...pw['iPhone SE (3rd gen)'],viewport:{width:375,height:553}},locale:'zh-CN',touch:true,phone:true,contrast:true},
 'se-en':{engine:'webkit',use:{...pw['iPhone SE (3rd gen)'],viewport:{width:375,height:553}},locale:'en-US',touch:true,phone:true},
 'iphone15':{engine:'webkit',use:pw['iPhone 15'],locale:'zh-CN',touch:true,phone:true},
 'pixel7':{engine:'chromium',use:pw['Pixel 7'],locale:'zh-CN',touch:true,phone:true},
 'ipad':{engine:'webkit',use:pw['iPad (gen 7)'],locale:'zh-CN',touch:true},
 'desktop':{engine:'chromium',use:pw['Desktop Chrome'],locale:'zh-CN'},
};
const SEVERE=new Set(['text-overlap','text-graphic','overflow-x','off-screen','truncated','covered']);
const {content}=JSON.parse(readFileSync(new URL('../../../shared/catalog-taxonomy.json',import.meta.url),'utf8')),terms=JSON.parse(readFileSync(new URL('./terms.json',import.meta.url),'utf8')).terms;
const allowed=(t,id)=>(t.allow??[]).some(a=>a.endsWith('*')?id.startsWith(a.slice(0,-1)):a===id);
const list=content.filter(c=>c.availability==='available'&&(!o.only||o.only.split(',').includes(c.id))&&(!o.subject||o.subject.split(',').includes(c.subject)));
const names=(o.devices?.split(',')??Object.keys(DEVICES));
const queue=names.flatMap(d=>list.map(c=>({d,c}))),total=queue.length,results=[],failures=[],inventory={};
rmSync(o.out,{recursive:true,force:true});mkdirSync(`${o.out}/shots`,{recursive:true});
const browsers={};for(const e of new Set(names.map(d=>DEVICES[d].engine)))browsers[e]=await (e==='webkit'?webkit:chromium).launch();
const started=Date.now();let done=0;

async function run({d,c},again=false){
 const dev=DEVICES[d],{defaultBrowserType:_,...use}=dev.use,context=await browsers[dev.engine].newContext({...use,deviceScaleFactor:1,locale:dev.locale,reducedMotion:'reduce'}),page=await context.newPage(),found=[];page.setDefaultTimeout(20000);
 const args={touch:!!dev.touch,phone:!!dev.phone,contrast:!!dev.contrast,terms:terms.filter(t=>!allowed(t,c.id)).map(({id,pattern})=>({id,pattern}))},known=new Set();
 try{
  await page.goto(o.url+hrefOf(c));await page.evaluate(()=>document.fonts?.ready.then(()=>0));
  const info=await walk(page,c,async state=>{
   await page.evaluate(()=>scrollTo(0,0));let issues=await page.evaluate(inspect,args);
   await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));issues.push(...(await page.evaluate(inspect,{...args,contrast:false,terms:[]})).filter(i=>i.type==='covered'));await page.evaluate(()=>scrollTo(0,0));
   const fresh=issues.filter(i=>{const k=[i.type,i.sel,i.text.replace(/\d+/g,'#')].join('|');if(known.has(k))return false;known.add(k);return true;});if(!fresh.length)return;
   let shot=null;if(o.shots&&(d==='se-zh'||fresh.some(i=>SEVERE.has(i.type)&&!i.shell))){shot=`shots/${c.id}--${d}--${state}.jpg`;await page.evaluate(mark,fresh);await page.screenshot({path:`${o.out}/${shot}`,type:'jpeg',quality:45,fullPage:true,scale:'css'}).catch(()=>{shot=null;});await page.evaluate(unmark);}
   found.push(...fresh.map(i=>({content:c.id,subject:c.subject,player:c.player??'activity',device:d,state,shot,...i})));
  });
  if(d===names[0])inventory[c.id]=info;results.push(...found);
 }catch(e){if(!again){await context.close();return run({d,c},true);}results.push(...found);failures.push({content:c.id,device:d,error:String(e.message??e).split('\n')[0]});}
 await context.close();done++;if(done%100===0)console.log(`${done}/${total} ${Math.round((Date.now()-started)/1000)}s`);
}
await Promise.all(Array.from({length:+o.workers},async()=>{for(let j=queue.shift();j;j=queue.shift())await run(j);}));
for(const b of Object.values(browsers))await b.close();
writeFileSync(`${o.out}/issues.json`,JSON.stringify(results));writeFileSync(`${o.out}/walk.json`,JSON.stringify(inventory));
writeFileSync(`${o.out}/run.json`,JSON.stringify({url:o.url,devices:names,items:list.length,seconds:Math.round((Date.now()-started)/1000),failures},null,1));
const count={};for(const r of results)if(!r.shell)count[r.type]=(count[r.type]??0)+1;
console.log(JSON.stringify(count,null,1),`\n${list.length} items × ${names.length} devices, ${Math.round((Date.now()-started)/1000)} s, ${failures.length} failed to finish`);for(const f of failures.slice(0,20))console.log('FAILED',f.content,f.device,f.error);
if(o.gate&&(failures.length||results.length))process.exitCode=1;
