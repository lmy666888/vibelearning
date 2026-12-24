// @vitest-environment jsdom
import {afterEach,describe,it,expect} from 'vitest';
import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {resources,i18n,l,t,languageMismatch,errorText} from './index';
import sources from './sources.json';
import {initialLanguage,LANGUAGE_KEY,useLanguageStore} from '../stores/languageStore';
import {createMemoryRouter,RouterProvider} from 'react-router';
import {SiteHeader} from '../unit/site/SiteHeader';
import {Workspace} from '../cs/components/CSWorkspace';
import {createPlayback} from '../cs/playback/store';
import {algorithms} from '../cs/algorithms/registry';
import {checkpoint} from '../cs/learning/checkpoints';
import manifest from '../../../shared/experiments.json';
import problems from '../../../shared/cs/problems.json';
import {GeneratedLanguageNotice} from './GeneratedLanguageNotice';
afterEach(()=>{cleanup();act(()=>useLanguageStore.getState().setLanguage('en'));localStorage.clear();});
const storage=(value:string|null)=>({getItem:()=>value});
describe('locale initialization',()=>{
 it.each([['zh-CN',['en-US'],'zh-CN'],['en',['zh-TW'],'en'],[null,['zh-HK'],'zh-CN'],[null,['en-GB'],'en'],[null,['fr-FR'],'en'],['xx',[],'en']] as const)('%s / %s => %s',(saved,browser,expected)=>expect(initialLanguage(storage(saved),browser)).toBe(expected));
 it('storage failures fall back to browser language',()=>expect(initialLanguage({getItem:()=>{throw Error();}},['zh'])).toBe('zh-CN'));
 it('explicit preference is persisted and reflected in document lang',()=>{act(()=>useLanguageStore.getState().setLanguage('zh-CN'));expect(localStorage.getItem(LANGUAGE_KEY)).toBe('zh-CN');expect(document.documentElement.lang).toBe('zh-CN');expect(initialLanguage(localStorage,['en'])).toBe('zh-CN');});
});
it('all namespaces have complete nonempty translations and identical interpolation parameters',()=>{
 expect(Object.keys(resources.en).sort()).toEqual(Object.keys(resources['zh-CN']).sort());
 for(const ns of Object.keys(resources.en) as (keyof typeof resources.en)[]){const a=resources.en[ns] as Record<string,string>,b=resources['zh-CN'][ns] as Record<string,string>;expect(Object.keys(a).sort(),ns).toEqual(Object.keys(b).sort());for(const key of Object.keys(a)){expect(b[key].trim(),ns+':'+key).not.toBe('');const vars=(s:string)=>[...s.matchAll(/\{\{(\w+)\}\}/g)].map(m=>m[1]).sort();expect(vars(a[key]),ns+':'+key).toEqual(vars(b[key]));expect(i18n.exists(ns+':'+key,{lng:'zh-CN',fallbackLng:false})).toBe(true);}}
});
it('every static component translation key exists without English fallback',()=>{
 const files=import.meta.glob('../**/*.{ts,tsx}',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
 for(const [file,code] of Object.entries(files).filter(([file])=>!file.includes('.test.'))){for(const m of code.matchAll(/\bt\(["']([a-z]+:[\w]+)["']/g))for(const lng of ['en','zh-CN'])expect(i18n.exists(m[1],{lng,fallbackLng:false})||(i18n.exists(m[1],{lng,fallbackLng:false,count:1})&&i18n.exists(m[1],{lng,fallbackLng:false,count:2})),file+' '+m[1]).toBe(true);}
 expect(i18n.exists('cs:deliberately_missing',{lng:'zh-CN',fallbackLng:false})).toBe(false);
});
it('aliases resolve to existing keys and never expose missing keys',()=>{for(const [source,key] of Object.entries(sources)){expect(source.trim()).not.toBe('');for(const lng of ['en','zh-CN'])expect(i18n.exists(key,{lng,fallbackLng:false}),key).toBe(true);}});
it('localizes all public scientific titles, presets, parameter labels and observable names',()=>{
 act(()=>useLanguageStore.getState().setLanguage('zh-CN'));
 const list=Array.isArray(manifest)?manifest:(manifest as {experiments:unknown[]}).experiments;
 function inspect(value:unknown){if(Array.isArray(value))value.forEach(inspect);else if(value&&typeof value==='object'){for(const [key,v]of Object.entries(value)){if(['title','label','description','objective','expected','reset_trace_label'].includes(key)&&typeof v==='string'&&/[a-zA-Z]{3}/.test(v)){expect(l(v),key+':'+v).not.toBe(v);}else inspect(v);}}}
 inspect(list);
});
it('all algorithm metadata, trace explanations and input-specific prediction questions are translated',()=>{
 act(()=>useLanguageStore.getState().setLanguage('zh-CN'));
 for(const d of algorithms){for(const text of [d.title,d.description,d.objective,d.constraints,...d.concepts,...d.invariants])expect(l(text),text).toMatch(/[\u4e00-\u9fff]/);const trace=d.generateTrace(d.defaultInput);for(const step of trace.steps)expect(l(step.explanation),step.explanation).toMatch(/[\u4e00-\u9fff]/);expect(l(checkpoint(trace).question)).toMatch(/[\u4e00-\u9fff]/);}
 for(const p of problems)for(const key of ['title','description','constraints'] as const)expect(l(p[key]),p[key]).toMatch(/[\u4e00-\u9fff]/);
});
it('interpolates values correctly without changing reference identifiers',()=>{act(()=>useLanguageStore.getState().setLanguage('zh-CN'));expect(l('Reverse n2.next: n3 → n1. The remaining list stays reachable through nextNode.')).toBe('反转 n2.next：n3 → n1。剩余链表仍可通过 nextNode 访问。');expect(l('Start inorder; recursive calls inspect both real and null child references.')).toContain('中序');expect(l('WRONG_ANSWER')).toBe('答案错误');expect(l('TIME_LIMIT_EXCEEDED')).toBe('超出时间限制');expect(t('tutor:observations',{count:2})).toBe('已完成 2 次观察');act(()=>useLanguageStore.getState().setLanguage('en'));expect(t('tutor:observations',{count:1})).toBe('1 observation completed');expect(t('tutor:observations',{count:2})).toBe('2 observations completed');});
it('global selector updates navigation and current snapshot without resetting input or source',()=>{
 const store=createPlayback();store.getState().seek(7);const trace=store.getState().trace;render(<RouterProvider router={createMemoryRouter([{path:'*',element:<><SiteHeader/><Workspace store={store}/></>}])}/>);expect(screen.getByRole('link',{name:'Catalog'})).toBeTruthy();fireEvent.change(screen.getByRole('combobox',{name:'Language'}),{target:{value:'zh-CN'}});expect(screen.getByRole('link',{name:'目录'})).toBeTruthy();expect(screen.getByRole('button',{name:'下一步'})).toBeTruthy();expect(store.getState().trace).toBe(trace);expect(store.getState().stepIndex).toBe(7);expect(document.querySelector('[aria-current="step"]')?.getAttribute('data-source-line')).toBe(String(trace.steps[7].sourceLine));
});
it('language mismatch is explicit and original generated text stays intact',()=>{
 act(()=>useLanguageStore.getState().setLanguage('zh-CN'));const text='The electric force follows the field for a positive charge.';render(<><GeneratedLanguageNotice text={text}/><p>{text}</p></>);expect(screen.getByRole('status').textContent).toContain('启发式');expect(screen.getByText(text)).toBeTruthy();expect(languageMismatch('F = qE', 'zh-CN')).toBe(false);expect(errorText('Unknown private error')).toContain('操作未完成');
});
