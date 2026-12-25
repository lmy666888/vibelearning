/** Looks for banned words (terms.json) in every text a learner can see, in both languages.
 *  New interface: none allowed. Old interface: the number may only go down (docs/ux/copy-baseline.json).
 *   node scripts/ux/copy.mjs [--update]   (--update lowers the old numbers after a batch; it refuses to raise them) */
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const BASE='../docs/ux/copy-baseline.json',json=p=>JSON.parse(readFileSync(p,'utf8')),walk=d=>readdirSync(d,{recursive:true}).map(f=>`${d}/${String(f).replaceAll('\\','/')}`);
const NEW=/^src\/(unit|developer\/components)\/|catalog-copy\.json$/;
/** Texts of a source file: quoted strings and JSX text with a Chinese character or a space, so ids and class names do not count. */
export function texts(source,file){
 if(file.endsWith('.json')){const out=[];(function go(v){if(typeof v==='string')out.push(v);else if(v&&typeof v==='object')Object.values(v).forEach(go);})(JSON.parse(source));return out;}
 const code=source.replace(/\/\*[\s\S]*?\*\/|(?<![:'"`\\])\/\/[^\n]*/g,'');
 return [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|>([^<>{}\n]+)</g)].map(m=>m[1]??m[2]??m[3]??m[4]).map(t=>t.replace(/\$\{[^}]*\}/g,' ')).filter(t=>!/^\\n?import |\bimport json|^\.\/[\w \/-]+\.json$/.test(t)).filter(t=>/[\u4e00-\u9fff]/.test(t)||/\S\s+\S/.test(t)&&!/^[a-z-]+(?: [a-z][\w-]*)*$/.test(t));
}
/** Texts of a unit in a file named after it may use a word its subject needs, as in terms.json. */
const unit=f=>/^src\/unit\/lessons\/([a-z0-9-]+)\.tsx?$/.exec(f)?.[1]??'';
export function scan(files,terms=json('scripts/ux/terms.json').terms){
 const hits=[];for(const f of files)for(const t of texts(readFileSync(f,'utf8'),f))for(const {id,pattern,allow=[]} of terms)if(!allow.some(a=>new RegExp(`^${a.replace('*','.*')}$`).test(unit(f)))&&new RegExp(pattern,'i').test(t))hits.push({file:f,term:id,text:t.slice(0,90)});return hits;
}
export function run(){
 const files=[...walk('src').filter(f=>/\.(tsx?|json)$/.test(f)&&!/\.test\.|\/generated\/|src\/static\/api|src\/unit\/match\//.test(f)),'../shared/catalog-copy.json'],hits=scan(files),fresh=hits.filter(h=>NEW.test(h.file)),old={};
 for(const h of hits)if(!NEW.test(h.file))old[h.term]=(old[h.term]??0)+1;
 const base=existsSync(BASE)?json(BASE):null,risen=base?Object.entries(old).filter(([k,n])=>n>(base[k]??0)).map(([k,n])=>`${k}: ${base[k]??0} → ${n}`):[];
 return {fresh,old,base,risen};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const {fresh,old,base,risen}=run(),sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
 for(const h of fresh)console.error(`${h.file}: "${h.text}" (${h.term})`);for(const r of risen)console.error(`old interface: ${r}`);
 if(fresh.length||risen.length)process.exit(1);
 if(process.argv.includes('--update')||!base)writeFileSync(BASE,JSON.stringify(Object.fromEntries(Object.entries(old).sort()),null,1)+'\n');
 console.log(`new interface: 0 · old interface: ${sum(old)}${base?` (baseline ${sum(base)})`:''}`);
}
