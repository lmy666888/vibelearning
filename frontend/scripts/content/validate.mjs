// npm run validate:content [-- --no-build]   Checks the catalog, every published lesson and experiment, the engine docs and chunk sizes.
import {readdir} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {build} from 'vite';
import {FRONTEND,ROOT,TAXONOMY,options,read,withModules} from './lib.mjs';

const problems=[],notes=[],bad=(where,list)=>list.forEach(m=>problems.push(`${where}: ${m}`));
const attempt=async(where,run)=>{try{return await run();}catch(e){problems.push(`${where}: ${e.message}`);}};
const skipBuild=options(['no-build']).noBuild===true;

/** Compressed size of every production chunk, without writing anything to disk. */
async function chunks(){
 const out=await build({root:FRONTEND,configFile:FRONTEND+'vite.config.ts',logLevel:'error',build:{write:false}}),all=[out].flat().flatMap(o=>o.output).filter(o=>o.type==='chunk');
 return all.map(c=>({file:c.fileName,modules:Object.keys(c.modules),imports:c.imports,isEntry:c.isEntry,size:gzipSync(c.code).length}));
}
async function engineFiles(){
 const out=[];for(const d of ['src/engines','src/interactive/engines'])for(const f of await readdir(FRONTEND+d))if(f.endsWith('.ts')&&!f.endsWith('.test.ts'))out.push(`${d}/${f}`);return out;
}

await withModules(async load=>{
 const [{loaderFiles,answerProblems},checks,budget,raw]=await Promise.all([load('/src/contentFactory/source.ts'),load('/src/contentFactory/checks.ts'),load('/src/contentFactory/budget.ts'),read(TAXONOMY).then(JSON.parse)]);
 // Importing the module runs the referential checks: subjects, topics, stages, prerequisites, cycles, runnable entries.
 const cat=await attempt('catalog',()=>load('/src/catalog/taxonomy.ts'));if(!cat)return;
 const {discovery,discoveryProblems}=await load('/src/catalog/discovery.ts');bad('discovery',discoveryProblems(discovery,cat.taxonomy));
 bad('catalog',checks.localizedProblems(raw));if(JSON.stringify(raw).includes(checks.TODO))problems.push(`catalog: contains ${checks.TODO}`);
 for(const c of cat.taxonomy.content)if(c.availability==='available'){bad(c.id,checks.localizedProblems(cat.contentName(c)));if(!cat.contentHref(c))problems.push(`${c.id}: available but has no page`);}

 const {lessonLoaders}=await load('/src/interactive/lessons/index.ts'),lessonFile=loaderFiles(await read('frontend/src/interactive/lessons/index.ts'));
 const {labLoaders}=await load('/src/lab/index.ts'),{labExperiment}=await load('/src/lab/engine/registry.ts'),labFile=loaderFiles(await read('frontend/src/lab/index.ts'));
 const listed=(player)=>cat.taxonomy.content.filter(c=>c.player===player).map(c=>c.id);
 for(const [table,player] of [[lessonLoaders,'lesson'],[labLoaders,'lab']])for(const id of Object.keys(table))if(!listed(player).includes(id))problems.push(`${id}: has a ${player} loader but no published catalog entry`);
 const todo=async(id,files)=>{for(const f of files)if((await read(f)).includes(checks.TODO))problems.push(`${id}: ${f} contains ${checks.TODO}`);};
 const docs=(await read('docs/curriculum/ENGINE_VALIDATION.md')),labDocs=docs+'\n'+await read('docs/m6/ENGINE_VALIDATION.md');

 for(const id of listed('lesson'))await attempt(id,async()=>{
  const path=`frontend/src/interactive/lessons/${lessonFile[id].slice(2)}.tsx`,lesson=await lessonLoaders[id]();
  if(lesson.id!==id)problems.push(`${id}: the lesson file has id "${lesson.id}"`);bad(id,checks.lessonProblems(lesson));const humanities=cat.subjectById(cat.contentById(id).subject).domain==='humanities';bad(id,answerProblems(await read(path),{file:path,allowData:humanities}));await todo(id,[path]);});
 for(const id of listed('lab'))await attempt(id,async()=>{
  const folder=labFile[id].split('/').slice(1,-1).join('/'),def=labExperiment(id);if(!def)throw Error('not in the experiment registry');await labLoaders[id]();
  bad(id,checks.experimentProblems(def));await todo(id,(await readdir(`${ROOT}frontend/src/lab/${folder}`)).map(f=>`frontend/src/lab/${folder}/${f}`));
  if(!labDocs.split('\n').some(l=>/^#{2,3} /.test(l)&&l.includes(`${folder}/`)))problems.push(`${id}: no validation section names ${folder}/`);});
 bad('ENGINE_VALIDATION.md',checks.undocumentedEngines(await engineFiles(),docs).map(f=>`no section for ${f}`));

 const drafts=cat.taxonomy.content.filter(c=>c.availability==='coming-soon');if(drafts.length)notes.push(`${drafts.length} draft or planned: ${drafts.map(c=>c.id).join(', ')}`);
 const available=cat.taxonomy.content.length-drafts.length;notes.push(`${available} available, ${cat.taxonomy.content.filter(c=>c.availability==='available'&&cat.reviewOf(c)==='pending').length} of them waiting for a person to review the text`);

 if(!skipBuild)await attempt('bundle',async()=>{
  const all=await chunks(),rows=[];
  for(const [player,files,dir,host] of [['lesson',lessonFile,'interactive/lessons','interactive/LessonRoute.tsx'],['lab',labFile,'lab','lab/bench/LabBench.tsx']])for(const id of listed(player)){
   const {bytes}=budget.addedSize(all,`src/${dir}/${files[id].slice(2)}.tsx`,`src/${host}`),kb=bytes/1024,max=checks.BUDGET_KB[player];rows.push(`  ${kb.toFixed(1).padStart(5)} / ${max} kB  ${id}`);
   if(kb>max)problems.push(`${id}: adds ${kb.toFixed(1)} kB of compressed JavaScript; the budget is ${max} kB`);}
  const early=budget.firstLoadModules(all).filter(m=>/\/src\/(engines|interactive\/(engines|lessons\/(?!index)|primitives)|lab\/(engine|experiments)|contentFactory)\//.test(m));bad('first load',early.map(m=>`${m.split('/src/')[1]} should load with its lesson, not at startup`));
  notes.push(`JavaScript each one adds to its shared player or bench (gzip):\n${rows.join('\n')}`);
 });
});
for(const n of notes)console.log(`· ${n}`);
if(problems.length){console.error(`\n✗ ${problems.length} content problem${problems.length>1?'s':''}\n${problems.map(p=>`  - ${p}`).join('\n')}`);process.exitCode=1;}else console.log('✓ Content is valid');
