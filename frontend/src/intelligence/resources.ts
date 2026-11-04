import {resourceContentReview,validateContentReview,type ContentReview} from './contentReview';
import {knowledgeTopics,knowledgeTopic,concepts,type KnowledgeTopicId,type Concept} from './knowledge';
import {rules,type MisconceptionId} from './diagnosis';
import {stages,type Stage} from '../math/curriculum';
export type ResourceLanguage='en'|'zh-CN';
export interface LearningResource {review:ContentReview;id:string;provider:'youtube'|'bilibili';videoId:string;canonicalUrl:string;title:string;creator:string;language:ResourceLanguage;educationStages:readonly Stage[];topicIds:readonly KnowledgeTopicId[];conceptIds:readonly Concept[];misconceptionTags:readonly MisconceptionId[];humanReview:'pending'|'reviewed'|'rejected';instructionalReview:'metadata_topic_match'|'human_reviewed'|'unreviewed';sourceVerification:'primary_metadata_checked'|'unverified';verificationMethod:'primary_page_and_index';verifiedAt:string;sourceUrls:readonly string[];embedding:'youtube_official'|'external_only';playbackVerification:'not_tested'|'observed'|'blocked';reasonKey:string}
const common={review:resourceContentReview,humanReview:'pending',instructionalReview:'metadata_topic_match',sourceVerification:'primary_metadata_checked',verificationMethod:'primary_page_and_index',verifiedAt:'2026-10-29',playbackVerification:'not_tested'} as const;
/** Metadata manually checked against a finite set of primary pages/search indexes. No live search, scraping, subtitles or popularity fields. */
export const resources:readonly LearningResource[]=[
 {...common,id:'ka-shifts',provider:'youtube',videoId:'RttvubuBhAE',canonicalUrl:'https://www.youtube.com/watch?v=RttvubuBhAE',title:'Shifting functions introduction | Transformations of functions | Algebra 2 | Khan Academy',creator:'Khan Academy',language:'en',educationStages:['middle','high','undergraduate'],topicIds:['math-functions'],conceptIds:['function-translations'],misconceptionTags:['translation-sign'],sourceUrls:['https://www.youtube.com/watch?v=RttvubuBhAE','https://www.khanacademy.org/math/algebra2/x2ec2f6f830c9fb89:transformations/x2ec2f6f830c9fb89:shift/v/shifting-functions-intro'],embedding:'youtube_official',reasonKey:'intelligence:resource_translation'},
 {...common,id:'cn-transformations',provider:'bilibili',videoId:'BV1wz411v7dX',canonicalUrl:'https://www.bilibili.com/video/BV1wz411v7dX/',title:'直观动画+清晰讲述，帮你一次学懂函数图像变换，从此画函数图像笔下生风！',creator:'说题网伴读小书童',language:'zh-CN',educationStages:['high','undergraduate'],topicIds:['math-functions'],conceptIds:['function-translations'],misconceptionTags:['translation-sign'],sourceUrls:['https://www.bilibili.com/video/BV1wz411v7dX/'],embedding:'external_only',reasonKey:'intelligence:resource_translation'},
 {...common,id:'3b1b-derivative',provider:'youtube',videoId:'9vKqVkMQHKk',canonicalUrl:'https://www.youtube.com/watch?v=9vKqVkMQHKk',title:'The paradox of the derivative | Chapter 2, Essence of calculus',creator:'3Blue1Brown',language:'en',educationStages:['high','undergraduate'],topicIds:['math-derivatives'],conceptIds:['secant-derivative'],misconceptionTags:['finite-secant-exact'],sourceUrls:['https://www.youtube.com/watch?v=9vKqVkMQHKk','https://www.3blue1brown.com/lessons/derivatives/'],embedding:'youtube_official',reasonKey:'intelligence:resource_secant'},
 {...common,id:'3b1b-integration',provider:'youtube',videoId:'rfG8ce4nNh0',canonicalUrl:'https://www.youtube.com/watch?v=rfG8ce4nNh0',title:'Integration and the fundamental theorem of calculus | Chapter 8, Essence of calculus',creator:'3Blue1Brown',language:'en',educationStages:['high','undergraduate'],topicIds:['math-integrals'],conceptIds:['signed-area'],misconceptionTags:['signed-vs-geometric'],sourceUrls:['https://www.youtube.com/watch?v=rfG8ce4nNh0','https://www.3blue1brown.com/lessons/integration/'],embedding:'youtube_official',reasonKey:'intelligence:resource_area'},
 {...common,id:'ka-electric-field',provider:'youtube',videoId:'_4VC3IHbuW8',canonicalUrl:'https://www.youtube.com/watch?v=_4VC3IHbuW8',title:'Electric field definition | Electric charge, field, and potential | Physics | Khan Academy',creator:'Khan Academy Physics',language:'en',educationStages:['high','undergraduate'],topicIds:['uniform-electric-field'],conceptIds:['charge-direction'],misconceptionTags:['negative-charge-field'],sourceUrls:['https://www.youtube.com/watch?v=_4VC3IHbuW8'],embedding:'youtube_official',reasonKey:'intelligence:resource_charge'},
 {...common,id:'neetcode-reverse',provider:'youtube',videoId:'G0_I-ZF0S38',canonicalUrl:'https://www.youtube.com/watch?v=G0_I-ZF0S38',title:'Reverse Linked List - Iterative AND Recursive - Leetcode 206 - Python',creator:'NeetCode',language:'en',educationStages:['high','undergraduate'],topicIds:['reverse-linked-list'],conceptIds:['saved-successor'],misconceptionTags:['successor-before-reversal'],sourceUrls:['https://www.youtube.com/watch?v=G0_I-ZF0S38','https://neetcode.io/solutions/reverse-linked-list'],embedding:'youtube_official',reasonKey:'intelligence:resource_successor'}
];
export function canonicalURL(resource:Pick<LearningResource,'provider'|'videoId'|'canonicalUrl'>):string{
 const {provider,videoId,canonicalUrl}=resource;let expected:string;
 if(provider==='youtube'&&/^[A-Za-z0-9_-]{11}$/.test(videoId))expected=`https://www.youtube.com/watch?v=${videoId}`;
 else if(provider==='bilibili'&&/^BV[A-Za-z0-9]{10}$/.test(videoId))expected=`https://www.bilibili.com/video/${videoId}/`;
 else throw Error('invalid_video_provider_or_id');
 if(canonicalUrl!==expected)throw Error('invalid_canonical_url');const url=new URL(canonicalUrl);if(url.protocol!=='https:'||url.username||url.password||url.hash||url.port)throw Error('invalid_canonical_url');return expected;
}
export function embedURL(resource:LearningResource):string{
 canonicalURL(resource);const registered=resources.find(r=>r.id===resource.id);if(!registered||registered.videoId!==resource.videoId||registered.provider!==resource.provider||registered.canonicalUrl!==resource.canonicalUrl)throw Error('unregistered_embed');if(resource.provider!=='youtube'||resource.embedding!=='youtube_official'||resource.sourceVerification!=='primary_metadata_checked')throw Error('embedding_unavailable');
 return `https://www.youtube-nocookie.com/embed/${resource.videoId}?playsinline=1&rel=0`;
}
export function validateResources(catalog:readonly LearningResource[]){if(catalog.length>24||new Set(catalog.map(r=>r.id)).size!==catalog.length)throw Error('invalid_catalog');for(const r of catalog){canonicalURL(r);validateContentReview(r.review);if(r.humanReview==='reviewed'&&r.review.status!=='human_approved'||r.review.status==='human_approved'&&(r.humanReview!=='reviewed'||r.instructionalReview!=='human_reviewed')||/[<>\x00-\x1f]/.test(r.title+r.creator)||!r.sourceUrls.length||r.sourceUrls.some(value=>{try{const u=new URL(value);return u.protocol!=='https:'||!!u.username||!!u.password||!!u.port||!!u.hash||!['www.youtube.com','www.bilibili.com','www.khanacademy.org','www.3blue1brown.com','neetcode.io'].includes(u.hostname);}catch{return true;}}))throw Error('invalid_resource_review');if(!r.title.trim()||!r.creator.trim()||r.title.length>240||r.creator.length>100||!['en','zh-CN'].includes(r.language)||r.educationStages.some(s=>!stages.includes(s))||!r.topicIds.length||r.topicIds.some(id=>!knowledgeTopic(id).resourceIds.includes(r.id))||r.conceptIds.some(c=>!concepts.includes(c)||!r.topicIds.some(id=>knowledgeTopic(id).conceptIds.includes(c)))||r.misconceptionTags.some(id=>!rules.some(rule=>rule.id===id&&r.conceptIds.includes(rule.conceptId)))||!['pending','reviewed','rejected'].includes(r.humanReview)||!['metadata_topic_match','human_reviewed','unreviewed'].includes(r.instructionalReview)||!['primary_metadata_checked','unverified'].includes(r.sourceVerification)||!/^\d{4}-\d{2}-\d{2}$/.test(r.verifiedAt)||!r.sourceUrls.includes(r.canonicalUrl))throw Error('invalid_resource_reference');}}
validateResources(resources);
for(const topic of knowledgeTopics)if(topic.resourceIds.some(id=>!resources.some(r=>r.id===id&&r.topicIds.includes(topic.id))))throw Error('dangling_resource');
/** Shared eligibility policy used by recommendation, loop filtering and the reviewer inventory. */
export function isRecommendableResource(resource:LearningResource):boolean {
 return resource.sourceVerification==='primary_metadata_checked'&&resource.humanReview!=='rejected'
  &&resource.instructionalReview!=='unreviewed'&&resource.review.status!=='unreviewed';
}
export interface RecommendationInput {topicId:KnowledgeTopicId;conceptIds:readonly Concept[];misconceptionIds:readonly MisconceptionId[];language:ResourceLanguage;crossLanguageOptIn?:boolean;educationStage?:Stage|'unspecified'}
export interface Recommendation {resource:LearningResource;reasons:readonly ('concept'|'misconception'|'topic'|'language'|'stage'|'verified'|'reviewed_suitability')[];crossLanguage:boolean}
export interface LearningResourceProvider {recommend(input:RecommendationInput):Promise<readonly Recommendation[]>}
/** Lexicographic relevance; no composite quality, popularity or ability scores. Stage is a soft preference. */
export class CuratedResourceProvider implements LearningResourceProvider {
  constructor(private catalog:readonly LearningResource[]=resources){validateResources(catalog);}
  async recommend(input:RecommendationInput):Promise<readonly Recommendation[]> {
    const topic=knowledgeTopic(input.topicId);
    if (!['en','zh-CN'].includes(input.language)
      || input.conceptIds.some(c=>!topic.conceptIds.includes(c))
      || input.misconceptionIds.some(id=>!rules.some(r=>r.id===id&&input.conceptIds.includes(r.conceptId)&&topic.lessonIds.includes(r.lesson)))) {
      throw Error('invalid_recommendation_context');
    }
    const rows=this.catalog.filter(r=>isRecommendableResource(r)
      && (r.language===input.language||input.crossLanguageOptIn===true)
      && r.topicIds.includes(topic.id)&&r.conceptIds.some(c=>input.conceptIds.includes(c)))
      .map(resource=>{
        // Topic membership is the existing objective association, not a new educational equivalence.
        // Stage is an explicit soft preference; difficulty is unknown and is never invented.
        const flags=[resource.conceptIds.some(c=>input.conceptIds.includes(c)),resource.topicIds.includes(topic.id),
          resource.language===input.language,!!input.educationStage&&resource.educationStages.includes(input.educationStage as Stage),
          true,resource.review.status==='human_approved',resource.misconceptionTags.some(t=>input.misconceptionIds.includes(t))];
        const names=['concept','topic','language','stage','verified','reviewed_suitability','misconception'] as const;
        return {resource,flags,reasons:names.filter((_,i)=>flags[i]),crossLanguage:resource.language!==input.language};
      });
    rows.sort((a,b)=>{for(let i=0;i<a.flags.length;i++)if(a.flags[i]!==b.flags[i])return a.flags[i]?-1:1;return a.resource.id.localeCompare(b.resource.id);});
    return rows.slice(0,4).map(({resource,reasons,crossLanguage})=>({resource,reasons,crossLanguage}));
  }
}
