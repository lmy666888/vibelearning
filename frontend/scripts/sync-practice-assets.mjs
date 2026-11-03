// Copy only core runtime assets; no CDN, package installation or Python execution.
import {copyFileSync,mkdirSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url), source=new URL('node_modules/pyodide/',root), target=new URL('public/practice-runtime/v0.29.3/',root);
if(JSON.parse(readFileSync(new URL('package.json',source),'utf8')).version!=='0.29.3')throw Error('Expected pinned Pyodide 0.29.3');
mkdirSync(target,{recursive:true});
for(const file of ['pyodide.mjs','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json','package.json','README.md'])copyFileSync(new URL(file,source),new URL(file,target));
console.log('Local practice core assets synchronized (Pyodide 0.29.3).');
