/** Full translations for lab workspaces. The shell and M6 pages import './core' instead (see there). */
import sources from './sources.json';
import {coreResources,register} from './core';
import physicsEN from './locales/en/physics.json';import physicsZH from './locales/zh-CN/physics.json';
import csEN from './locales/en/cs.json';import csZH from './locales/zh-CN/cs.json';
import judgeEN from './locales/en/judge.json';import judgeZH from './locales/zh-CN/judge.json';
import tutorEN from './locales/en/tutor.json';import tutorZH from './locales/zh-CN/tutor.json';
import mathEN from './locales/en/math.json';import mathZH from './locales/zh-CN/math.json';
import intelligenceEN from './locales/en/intelligence.json';import intelligenceZH from './locales/zh-CN/intelligence.json';
const labs={en:{intelligence:intelligenceEN,math:mathEN,physics:physicsEN,cs:csEN,judge:judgeEN,tutor:tutorEN},'zh-CN':{intelligence:intelligenceZH,math:mathZH,physics:physicsZH,cs:csZH,judge:judgeZH,tutor:tutorZH}};
export const resources={en:{...coreResources.en,...labs.en},'zh-CN':{...coreResources['zh-CN'],...labs['zh-CN']}};
register(labs,sources);
export * from './core';
