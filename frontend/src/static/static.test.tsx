// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {buildHeaders,FILE_FOLDERS,FORBIDDEN,siteOrigin,SITE_POLICY} from '../../static/pages';
import {headersFor,parseHeaders} from '../../static/preview';
import {practicePolicy,staticPracticePolicy} from '../cs/practice/policy';
import {comparePublicSample,parseOutput} from '../cs/practice/compare';
import {codingProblem} from '../cs/judge/catalog';
import * as analytics from '../analytics';
import * as staticAnalytics from '../analytics/index.static';
import {resources} from '../i18n';
import {staticTexts} from './texts';

const origin='https://demo.example.dev',at=(path:string)=>headersFor(parseHeaders(buildHeaders(origin)),path);
describe('Cloudflare Pages headers',()=>{
 it('gives the Python runtime exactly the policy the runner checks, and never two policies',()=>{
  for(const p of ['/practice-runtime/frame','/practice-runtime/worker.mjs','/practice-runtime/v0.29.3/pyodide.asm.wasm']){
   expect(at(p)['content-security-policy']).toBe(staticPracticePolicy(origin));expect(at(p)['access-control-allow-origin']).toBe('*');
   expect(at(p)['x-content-type-options']).toBe('nosniff');expect(at(p)['referrer-policy']).toBe('no-referrer');
  }
  // One difference from the full site's policy: the runtime's own folder in worker-src, for Firefox.
  expect(staticPracticePolicy(origin).replace(`worker-src blob: ${origin}/practice-runtime/`,'worker-src blob:')).toBe(practicePolicy(origin));
 });
 it('caches only versioned files for a year',()=>{
  const year='public, max-age=31536000, immutable';
  expect(at('/assets/index-abc.js')['cache-control']).toBe(year);expect(at('/practice-runtime/v0.29.3/pyodide.asm.wasm')['cache-control']).toBe(year);
  for(const p of ['/','/interactive/pl-stack-heap','/practice-runtime/frame.mjs'])expect(at(p)['cache-control']).toBe('no-cache');
 });
 it('protects every page and stays within the limits of Pages',()=>{
  expect(at('/me')['content-security-policy']).toBe(SITE_POLICY);expect(SITE_POLICY).toContain("script-src 'self';");expect(SITE_POLICY).not.toContain('/api');
  expect(at('/me')['strict-transport-security']).toBe('max-age=31536000');
  const lines=buildHeaders(origin).split('\n');expect(Math.max(...lines.map(l=>l.length))).toBeLessThan(2000);expect(lines.filter(l=>l.startsWith('/')).length).toBeLessThan(100);
 });
 it('accepts only a bare https origin',()=>{
  expect(siteOrigin('https://demo.example.dev/')).toBe(origin);expect(siteOrigin(undefined)).toBe('http://127.0.0.1:4175');
  for(const bad of ['http://demo.example.dev','https://demo.example.dev/path','https://u:p@demo.example.dev','nonsense'])expect(()=>siteOrigin(bad)).toThrow();
 });
 it('covers the file folders with 404 pages and recognises server code',()=>{
  expect(FILE_FOLDERS).toEqual(expect.arrayContaining(['assets','practice-runtime','licenses','api']));
  expect(FORBIDDEN.test('fetch("/api/health")')).toBe(true);expect(FORBIDDEN.test('fetch("/practice-runtime/frame.html")')).toBe(false);
 });
});
describe('sample comparison in the browser (same rules as backend/app/cs/practice.py)',()=>{
 it('accepts one flat bounded integer array only',()=>{
  expect(parseOutput(' [4, 3,\n2,1]\n')).toEqual([4,3,2,1]);expect(parseOutput('[]')).toEqual([]);
  for(const bad of ['','hello','[[1]]','[1.5]','[1e2]','[true]','[1000]','[-1000]','[1] [2]','["1"]','[01]',`[${Array(65).fill(1)}]`,'['+' '.repeat(4096)+']'])expect(parseOutput(bad),bad.slice(0,20)).toBeNull();
 });
 it('compares order, and any valid heap for min-heap',()=>{
  expect(comparePublicSample('reverse-linked-list',0,'[4,3,2,1]')).toBe('matches');expect(comparePublicSample('reverse-linked-list',0,'[1,2,3,4]')).toBe('different');
  expect(comparePublicSample('reverse-linked-list',1,'[]')).toBe('matches');expect(comparePublicSample('reverse-linked-list',0,'done')).toBe('format');
  const heap=[...codingInput()].sort((a,b)=>a-b);
  expect(comparePublicSample('min-heap',0,JSON.stringify(heap))).toBe('matches');expect(comparePublicSample('min-heap',0,JSON.stringify([...heap].reverse()))).toBe('different');expect(comparePublicSample('min-heap',0,'[1]')).toBe('different');
  expect(()=>comparePublicSample('min-heap',9,'[]')).toThrow();
 });
});
function codingInput(){return codingProblem('min-heap').examples[0].input as number[];}
describe('replacements used by the static build',()=>{
 it('keep the analytics interface and record nothing',()=>{
  expect(Object.keys(staticAnalytics).sort()).toEqual(Object.keys(analytics).sort());expect(staticAnalytics.track('lab_opened',{labId:'cs'})).toBe(false);
  const stop=staticAnalytics.installActivity();expect(staticAnalytics.activitySummary()).not.toBeNull();stop();expect(staticAnalytics.activitySummary()).toBeNull();
 });
 it('only reword texts that exist',()=>{
  for(const lang of ['en','zh-CN'] as const)for(const [ns,texts] of Object.entries(staticTexts[lang]))for(const key of Object.keys(texts))expect((resources[lang] as Record<string,Record<string,string>>)[ns],`${lang} ${ns}`).toHaveProperty([key]);
  expect(Object.keys(staticTexts.en.judge)).toEqual(Object.keys(staticTexts['zh-CN'].judge));
 });
});
describe('static mode',()=>{
 afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules();localStorage.clear();});
 async function load(){vi.resetModules();vi.stubEnv('VITE_DEPLOYMENT','static');const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);return fetcher;}
 it('has no accounts and never contacts a server',async()=>{
  const fetcher=await load(),{accountStore,accountRequest}=await import('../account/state'),{reportClientError}=await import('../services/telemetry');
  expect(accountStore.getState()).toMatchObject({state:'no-accounts',account:null});
  await expect(accountRequest('/auth/me')).rejects.toMatchObject({status:404,code:'no_backend'});reportClientError('runtime');
  expect(fetcher).not.toHaveBeenCalled();
 });
 it('files answers locally at once and turns them into a review queue',async()=>{
  const fetcher=await load(),{recordLearning,readLog,readOutbox}=await import('../review/evidence'),{localReview}=await import('../review/useReview');
  expect(recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:false,attempts:1,hintUsed:false})).toBe(true);
  expect(readLog('anonymous')).toHaveLength(1);expect(readOutbox('anonymous')).toHaveLength(0);
  expect(localReview('anonymous',Date.now()+86_400_000,null)).toMatchObject({source:'local',items:[{concept:'pl-stack-heap'}]});expect(fetcher).not.toHaveBeenCalled();
 });
 it('always uses the browser-only tools; the full site still asks for them by link',async()=>{
  await load();expect((await import('../local/mode')).localMvp()).toBe(true);
  vi.unstubAllEnvs();vi.resetModules();expect((await import('../local/mode')).localMvp()).toBe(false);
 });
});
