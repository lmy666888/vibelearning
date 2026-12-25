/** Writes the card of every unit (line, level, minutes) into shared/catalog-copy.json, so the catalog stays equal to the units. Run: node scripts/content/cards.mjs */
import {readFileSync,writeFileSync} from 'node:fs';
import {withSite} from '../tutor/lib.mjs';
const FILE='../shared/catalog-copy.json',copy=JSON.parse(readFileSync(FILE,'utf8')),before=Object.keys(copy.units).length;
await withSite(({units})=>{copy.units=Object.fromEntries(Object.values(units).map(u=>[u.id,{line:u.oneLiner,level:u.level,minutes:u.minutes,tags:copy.units[u.id]?.tags??(u.steps.some(s=>s.kind==='code')?['code']:[])}]));});
writeFileSync(FILE,JSON.stringify(copy,null,1)+'\n');console.log(`${before} → ${Object.keys(copy.units).length} cards`);
