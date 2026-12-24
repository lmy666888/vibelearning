/** Checks docs/ux/features.json and writes docs/ux/FEATURE_MAP.md. With --check it only checks (CI).
 *  A feature counts as covered when it has a place in the new structure; a component counts as covered when a feature names it. */
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const DOC='../docs/ux/',json=p=>JSON.parse(readFileSync(p,'utf8'));
export const PLACES={intro:'知识扫盲',predict:'先预测',visualize:'看它怎么运行',explore:'动手探索',explain:'讲解',practice:'练习',code:'写代码',lab:'做实验',posttest:'回测',recap:'小结和下一步',shell:'单元外壳',menu:'“⋯”菜单',tutor:'问一问',home:'首页',catalog:'目录',review:'复习',me:'我的',settings:'设置',about:'关于这些内容',dev:'开发者页面'};
export function check(){
 const {features,helpers}=json(DOC+'features.json'),{items}=json(DOC+'inventory.json'),out=[],ids=new Set(),named=new Set();
 const unitsOf=f=>f.units.flatMap(u=>{const [k,v]=u.split(':');return u==='site'?[]:items.filter(i=>k==='ui'?i.ui===v:k==='component'?i.component===v:k==='all').map(i=>i.id);});
 for(const f of features){
  if(ids.has(f.id))out.push(`${f.id}: listed twice`);ids.add(f.id);
  if(!f.place.length||f.place.some(p=>!PLACES[p]))out.push(`${f.id}: no valid place`);if(!f.component)out.push(`${f.id}: no component`);
  if(!f.units.includes('site')&&!unitsOf(f).length)out.push(`${f.id}: matches no unit`);
  for(const s of f.sources){named.add(s);if(!existsSync(s))out.push(`${f.id}: ${s} does not exist`);}
 }
 const covered=new Set(features.flatMap(unitsOf));for(const i of items)if(!covered.has(i.id))out.push(`${i.id}: no feature covers it`);
 // One lesson or one bench is content, not a feature of its own; the entries le-content and la-bench stand for them.
 const files=readdirSync('src',{recursive:true}).map(f=>`src/${String(f).replaceAll('\\','/')}`).filter(f=>f.endsWith('.tsx')&&!f.endsWith('.test.tsx')&&!/^src\/(unit|developer\/components)\/|^src\/interactive\/lessons\/|Bench\.tsx$/.test(f));
 for(const f of files)if(!named.has(f)&&!helpers[f])out.push(`${f}: not in any feature`);
 return {features,helpers,problems:out,unitsOf};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const {features,helpers,problems,unitsOf}=check();
 if(problems.length){console.error(problems.join('\n'));process.exit(1);}
 if(!process.argv.includes('--check')){
  const row=c=>`| ${c.join(' | ')} |`,cell=s=>s.replaceAll('|','\\|'),n=f=>f.units.includes('site')?'全站':`${unitsOf(f).length} 项`,gens=[...new Set(features.map(f=>f.generation))];
  writeFileSync(DOC+'FEATURE_MAP.md',`# 功能对照表\n\n由 \`node scripts/ux/features.mjs\` 从 [features.json](features.json) 生成，共 ${features.length} 项功能，每一项都有新位置。\n\n怎样保证没有遗漏：\n\n- 用 \`git log --all --diff-filter=DR\` 查过，历史上没有删除过任何功能的源文件，所以现有代码就是完整的清单。\n- 检查脚本要求：现有的每一个界面组件都写在某一项功能里，或者写在文末的“不是功能”里并说明原因；263 项内容每一项都至少对应一项功能。\n- 这份检查在 CI 里运行。以后新增组件但没有登记，检查就会失败。\n\n“放在哪里”是新位置，“组件”是负责显示它的新组件或适配器。旧组件的计算逻辑不改。\n\n${gens.map(g=>`## ${g}\n\n${[row(['功能','出现在','放在哪里','组件']),row(['---','---','---','---']),...features.filter(f=>f.generation===g).map(f=>row([f.name,n(f),f.place.map(p=>PLACES[p]).join('、'),f.component].map(cell)))].join('\n')}`).join('\n\n')}\n\n## 反过来看：每个位置装了什么\n\n${[row(['位置','项数','功能']),row(['---','---','---']),...Object.entries(PLACES).map(([k,v])=>{const l=features.filter(f=>f.place.includes(k));return row([v,l.length,l.map(f=>f.name.replace(/[（：，].*/,'')).join('、')].map(String).map(cell));})].join('\n')}\n\n## 不是功能的文件\n\n${[row(['文件','说明']),row(['---','---']),...Object.entries(helpers).map(([f,w])=>row([`\`${f}\``,w]))].join('\n')}\n`);
 }
 console.log(`${features.length} features, every one has a place`);
}
