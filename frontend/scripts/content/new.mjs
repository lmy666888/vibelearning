// npm run new:lesson     -- --subject cs --topic compilers --id lexer-dfa [--title …] [--title-zh …] [--stage …] [--engine linalg|ode|probability|des] [--dry-run]
// npm run new:experiment -- (same options)
import {access,mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {ROOT,TAXONOMY,fail,options,read,toJson,withModules} from './lib.mjs';

const kind=process.argv[2]==='experiment'?'experiment':'lesson',exists=p=>access(ROOT+p).then(()=>true,()=>false);
try{
 const o=options(['subject','topic','id','title','title-zh','stage','engine','dry-run'],process.argv.slice(3));
 await withModules(async load=>{
  const {scaffold}=await load('/src/contentFactory/templates.ts'),made=scaffold({kind,...o},JSON.parse(await read(TAXONOMY)));
  const files=[];for(const f of made.files){if(await exists(f.path)){if(f.keep)continue;throw Error(`${f.path} already exists`);}files.push(f);}
  if(!o.dryRun){for(const f of files){await mkdir(dirname(ROOT+f.path),{recursive:true});await writeFile(ROOT+f.path,f.content,{flag:'wx'});}await writeFile(ROOT+TAXONOMY,toJson(made.taxonomy));}
  console.log(`${o.dryRun?'Would create':'Created'} a draft ${kind}:\n${files.map(f=>`  + ${f.path}`).join('\n')}\n  ~ ${TAXONOMY} (coming-soon)\n\nNext: replace every TODO(content), check the names in ${TAXONOMY}, then run\n  npm run publish:content -- --id ${o.id}\n  npm run validate:content`);
 });
}catch(e){fail(e.message);}
