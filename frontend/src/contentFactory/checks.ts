import type {LessonDef} from '../interactive/player/types';
import type {AnyExperiment} from '../lab/engine/types';

/** Marks text a person still has to write. Content that contains it cannot be published. */
export const TODO='TODO(content)';
/** Added gzip JavaScript a learner downloads for one lesson or experiment, beyond the page that hosts it. */
export const BUDGET_KB={lesson:25,lab:40} as const;

const isLocalized=(v:object)=>'en' in v||'zh-CN' in v;
/** Text outside code spans that still has words in it. */
const prose=(s:string)=>/[a-z]{3,} [a-z]{2,}/i.test(s.replace(/`[^`]*`/g,''));
/** Every bilingual string below `value` has both languages, and prose is really translated. */
export function localizedProblems(value:unknown,path='$',seen=new Set<unknown>()):string[]{
 if(!value||typeof value!=='object'||seen.has(value))return [];seen.add(value);
 if(isLocalized(value)){const v=value as Record<string,unknown>,out:string[]=[];
  for(const k of ['en','zh-CN'])if(typeof v[k]!=='string'||!(v[k] as string).trim())out.push(`${path}: missing ${k} text`);
  if(!out.length&&v.en===v['zh-CN']&&prose(v.en as string))out.push(`${path}: the Chinese text is the English text`);
  if(!out.length&&!/[㐀-鿿]/.test(v['zh-CN'] as string)&&prose(v['zh-CN'] as string))out.push(`${path}: the zh-CN text has no Chinese in it`);
  return [...new Set(out)];}
 return Object.entries(value).flatMap(([k,v])=>localizedProblems(v,`${path}.${k}`,seen));
}

export function lessonProblems(l:LessonDef):string[]{
 const out=localizedProblems(l),ids=new Set<string>(),asks=(k:string)=>l.steps.some(s=>s.kind===k&&s.question);
 if(l.steps[0]?.kind!=='predict')out.push('the first step must be a prediction');
 if(l.steps.at(-1)?.kind!=='summary')out.push('the last step must be a summary');
 if(!asks('predict'))out.push('no prediction question');
 if(!asks('practice'))out.push('no practice variation with a question');
 for(const s of l.steps){
  if(ids.has(s.id)||!/^[a-z0-9-]{1,80}$/.test(s.id))out.push(`${s.id}: step id is repeated or malformed`);ids.add(s.id);
  const q=s.question;if(!q)continue;const choices=new Set(q.choices.map(c=>c.id));
  if(choices.size<2||choices.size!==q.choices.length)out.push(`${s.id}: choices repeat or there are fewer than two`);
  if(!choices.has(q.answer))out.push(`${s.id}: the answer is not one of the choices`);
  for(const c of choices)if(c!==q.answer&&!q.wrong[c])out.push(`${s.id}: no feedback for the wrong choice "${c}"`);
  for(const c of Object.keys(q.wrong))if(c===q.answer||!choices.has(c))out.push(`${s.id}: feedback for "${c}", which is not a wrong choice`);
 }
 return out;
}

export function experimentProblems(d:AnyExperiment,seed=1):string[]{
 const out=localizedProblems({title:d.title,objectives:d.objectives,safetyRules:d.safetyRules,apparatus:d.apparatus,instruments:d.instruments,checks:d.checks.map(c=>c.label)});
 if(!d.objectives.length)out.push('no objectives');if(!d.checks.length)out.push('no checks');
 const first=JSON.stringify(d.init(seed)),state=d.init(seed);
 if(first!==JSON.stringify(state))out.push('the same seed gives a different start state');
 if(JSON.stringify(JSON.parse(first))!==first)out.push('the start state does not survive JSON');
 for(const c of d.checks){const r=c.check(state);out.push(...localizedProblems(r.detail,`$.checks.${c.id}`));if(r.passed)out.push(`check "${c.id}" passes before anything was done`);}
 const seen=d.observe(state);for(const i of d.instruments)if(!(i.observable in seen))out.push(`instrument "${i.id}" reads "${i.observable}", which is not observed`);
 return out;
}

/** Every engine file needs its own heading in the validation document, naming the file in code quotes. */
export function undocumentedEngines(files:readonly string[],doc:string):string[]{
 const heads=doc.split('\n').filter(l=>/^#{2,3} /.test(l));return files.filter(f=>!heads.some(h=>h.includes(`\`${f}\``)));
}
