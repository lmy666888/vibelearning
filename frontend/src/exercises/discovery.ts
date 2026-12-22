/** Deterministic original variants and metadata-only external candidates are separate authorities. */
import policy from '../../../shared/exercise-policy.json';
import type {LearningContext} from '../learningContext/context';
import type {NumericExercise} from '../math/practice';
export type ExerciseAuthority='original-automated-checked'|'original-human-reviewed'|'retrieved-unreviewed-candidate'|'retrieved-verified'|'ai-generated-unverified'|'ai-generated-verified';
export function verifiedSourceURL(raw:unknown):string{
 if(typeof raw!=='string'||raw.length>400)return invalid();
 try{const u=new URL(raw);if(u.href!==raw||u.protocol!=='https:'||u.hostname!=='openstax.org'||u.username||u.password||u.port||u.search||u.hash||!policy.sources.some(s=>s.url===raw))return invalid();return u.href;}catch{return invalid();}
}
function invalid():never{throw Error('INVALID_EXERCISE_SOURCE');}
export function originalVariants():NumericExercise[]{return [-2,-1,0,1,2].flatMap((a,i)=>[.5,.1,.01].map((h,j)=>({id:`secant-variant-${i}-${j}`,conceptId:'secant-derivative',difficulty:j===0?'foundation':'introductory',provenance:'original-formula-checked',humanReview:'pending',expected:2*a+h,tolerance:1e-6,prompt:{en:`For f(x)=x², a=${a}, h=${h}, calculate the secant slope [f(a+h)−f(a)]/h. Decimal or fraction.`, 'zh-CN':`对于 f(x)=x²、a=${a}、h=${h}，计算割线斜率 [f(a+h)−f(a)]/h。输入小数或分数。`},hint:{en:'Expand the difference of squares; h is nonzero.','zh-CN':'展开平方差，注意 h 非零。'},steps:{en:`[(a+h)²−a²]/h=2a+h=${2*a+h}. Tangent slope is 2a=${2*a}; they differ by h. This is an original deterministic variant, not retrieved or model-generated.`, 'zh-CN':`[(a+h)²−a²]/h=2a+h=${2*a+h}；切线斜率 2a=${2*a}，两者相差 h。这是原创确定性变式，非检索或模型生成。`}})));}
export function discover(context:LearningContext,challenge:'foundation'|'introductory',attempts:readonly {itemId:string|null;outcome:string}[],crossLanguage=false){
 const errors=attempts.filter(a=>a.outcome==='incorrect').length,seen=new Set(attempts.slice(-12).map(a=>a.itemId));
 const exercises=originalVariants().filter(e=>e.conceptId===context.conceptId).sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id))||Number(b.difficulty===challenge)-Number(a.difficulty===challenge)||a.id.localeCompare(b.id)).slice(0,policy.maxResults).map(e=>({exercise:e,authority:'original-automated-checked' as const,reason:seen.has(e.id)?'bounded_catalog_repeat':errors?'verified_error_practice':'concept_level_language_match'}));
 const sources=policy.sources.filter(s=>s.conceptId===context.conceptId&&(s.language===context.locale||crossLanguage)).map(s=>({...s,url:verifiedSourceURL(s.url)}));
 return {exercises,sources,external:'disabled' as const,errors,masteryAuthority:false as const};
}
