// npm run publish:content -- --id lexer-dfa
import {writeFile} from 'node:fs/promises';
import {ROOT,TAXONOMY,fail,options,read,toJson,withModules} from './lib.mjs';

try{
 const {id}=options(['id']);if(typeof id!=='string')throw Error('--id is required');
 await withModules(async load=>{
  const f=await load('/src/contentFactory/templates.ts'),{TODO}=await load('/src/contentFactory/checks.ts');
  const t=JSON.parse(await read(TAXONOMY)),next=f.publishEntry(id,t),entry=t.content.find(c=>c.id===id),lab=entry.kind==='experiment',draft=f.scaffold({kind:lab?'experiment':'lesson',id,subject:entry.subject,topic:entry.topic},{...t,content:t.content.filter(c=>c.id!==id)});
  const open=[];for(const x of draft.files){const n=(await read(x.path)).split(TODO).length-1;if(n)open.push(`${x.path}: ${n}`);}
  if(open.length)throw Error(`"${id}" still has ${TODO} text:\n  ${open.join('\n  ')}`);
  const index=lab?'frontend/src/lab/index.ts':'frontend/src/interactive/lessons/index.ts',registry='frontend/src/lab/engine/registry.ts';
  const out=[[index,f.addLoader(await read(index),lab?'labLoaders':'lessonLoaders',(lab?f.labLoader:f.lessonLoader)(id))],...(lab?[[registry,f.addExperiment(await read(registry),id)]]:[]),[TAXONOMY,toJson(next)]];
  for(const [p,s] of out)await writeFile(ROOT+p,s);
  console.log(`Published "${id}" (content review: pending). Now run: npm run validate:content && npm test`);
 });
}catch(e){fail(e.message);}
