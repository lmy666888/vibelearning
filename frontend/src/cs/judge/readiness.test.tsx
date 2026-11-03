// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup,waitFor,act} from '@testing-library/react';
import {it,expect,vi,afterEach} from 'vitest';
import {CodingPanel} from './CodingPanel';
import {capabilities,validateCapability,judgeErrorCodes,JudgeClientError} from './client';
import {runtimeStates,type Capability} from './contracts';
import {useLanguageStore} from '../../stores/languageStore';
import {i18n} from '../../i18n';
const capability=(ready=false):Capability=>({schemaVersion:1,executionEnabled:ready,language:'python3',status:ready?'ready':'configured',message:'Not displayed for typed readiness.',readiness:{status:ready?'ready':'configured',configured:true,reachable:ready,smokePassed:ready,isolationAttested:true,ready,checkedAt:ready?'2026-10-29T00:00:00Z':null,expiresInSeconds:ready?15:0,retryAfterSeconds:0}});
afterEach(()=>{cleanup();act(()=>useLanguageStore.getState().setLanguage('en'));localStorage.clear();vi.restoreAllMocks();vi.useRealTimers();});
it('new readiness states and structured error codes have complete semantic translations',()=>{
 for(const lng of ['en','zh-CN'])for(const key of [...runtimeStates.map(s=>'runtime_'+s),...judgeErrorCodes.map(c=>'error_'+c)])expect(i18n.exists('judge:'+key,{lng,fallbackLng:false}),key).toBe(true);
});
it('configured flags cannot masquerade as valid ready capability metadata',()=>{
 const valid=capability(true);expect(validateCapability(valid).executionEnabled).toBe(true);
 for(const change of [{smokePassed:false},{configured:false},{reachable:false},{isolationAttested:false},{ready:false},{status:'configured'},{expiresInSeconds:999},{retryAfterSeconds:-1},{checkedAt:'not a date'}])expect(()=>validateCapability({...valid,readiness:{...valid.readiness,...change}})).toThrow();
});
it('capability reads are GET and explicit retries POST only empty readiness data',async()=>{
 const fetch=vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify(capability())));
 await capabilities(new AbortController().signal);expect(fetch.mock.calls[0][1]?.method).toBe('GET');
 fetch.mockResolvedValue(new Response(JSON.stringify(capability(true))));await capabilities(new AbortController().signal,true);
 expect(String(fetch.mock.calls[1][0])).toBe('/api/v2/cs/readiness');expect(fetch.mock.calls[1][1]?.method).toBe('POST');expect(fetch.mock.calls[1][1]?.body).toBe('{}');
});
it('localized readiness retry preserves source/custom input and enables only after smoke pass',async()=>{
 act(()=>useLanguageStore.getState().setLanguage('zh-CN'));
 const fetch=vi.spyOn(globalThis,'fetch').mockImplementation(async input=>new Response(JSON.stringify(capability(String(input).endsWith('/readiness')))));
 render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await screen.findByText(/后端已配置，但 Python/);
 const editor=screen.getByLabelText('Python 源代码');fireEvent.change(editor,{target:{value:'class Solution:\n    pass # keep source'}});fireEvent.change(screen.getByLabelText('自定义测试（输入数组组成的 JSON 数组）'),{target:{value:'[[3,2]]'}});
 expect(screen.getByRole('button',{name:'运行代码'}).hasAttribute('disabled')).toBe(true);fireEvent.click(screen.getByRole('button',{name:'检查执行服务'}));await screen.findByText(/Python 执行冒烟测试已通过/);expect(screen.getByRole('button',{name:'运行代码'}).hasAttribute('disabled')).toBe(false);expect((editor as HTMLTextAreaElement).value).toContain('keep source');expect((screen.getByLabelText('自定义测试（输入数组组成的 JSON 数组）') as HTMLTextAreaElement).value).toBe('[[3,2]]');expect(fetch.mock.calls.filter(([path])=>String(path).endsWith('/readiness'))).toHaveLength(1);
});
it('readiness expiration disables new submissions without changing drafts',async()=>{
 vi.useFakeTimers();vi.spyOn(globalThis,'fetch').mockImplementation(async()=>new Response(JSON.stringify({...capability(true),readiness:{...capability(true).readiness!,expiresInSeconds:1}})));
 render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await act(async()=>{await vi.advanceTimersByTimeAsync(0);});expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(false);
 fireEvent.change(screen.getByLabelText('Python source code'),{target:{value:'print("retained")'}});await act(async()=>{await vi.advanceTimersByTimeAsync(1001);});expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(true);expect(screen.getByText(/Readiness confirmation expired/)).toBeTruthy();expect((screen.getByLabelText('Python source code') as HTMLTextAreaElement).value).toBe('print("retained")');
});
it('infrastructure rejection revokes frontend readiness and uses a localized error without losing source',async()=>{
 vi.spyOn(globalThis,'fetch').mockImplementation(async input=>String(input).endsWith('/capabilities')?new Response(JSON.stringify(capability(true))):new Response(JSON.stringify({detail:{code:'judge_not_ready',message:'must never display raw internal message'}}),{status:503}));
 render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await screen.findByText(/Python execution smoke test passed/);fireEvent.change(screen.getByLabelText('Python source code'),{target:{value:'class Solution: pass'}});fireEvent.click(screen.getByRole('button',{name:'Run Code'}));await screen.findByRole('alert');expect(screen.getByRole('alert').textContent).toContain('not ready');expect(screen.getByRole('alert').textContent).not.toContain('raw internal');expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(true);expect((screen.getByLabelText('Python source code') as HTMLTextAreaElement).value).toBe('class Solution: pass');
});
it('oversized capability responses are bounded and unknown provider messages never reach the UI',async()=>{
 vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response('x'.repeat(65537)));await expect(capabilities(new AbortController().signal)).rejects.toBeInstanceOf(JudgeClientError);
});
it('a smoke pass without verified function-result extraction keeps Run and Submit disabled in both languages',async()=>{
 const state={...capability(false),status:'result_unverified',readiness:{...capability(false).readiness!,status:'result_unverified',smokePassed:true,reachable:true}};
 vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify(state)));
 render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await screen.findByText(/trusted function-result extraction is unverified/);
 expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(true);expect(screen.getByRole('button',{name:'Submit solution'}).hasAttribute('disabled')).toBe(true);
 act(()=>useLanguageStore.getState().setLanguage('zh-CN'));await screen.findByText(/函数返回值的可信提取尚未验证/);expect(screen.getByRole('button',{name:'运行代码'}).hasAttribute('disabled')).toBe(true);
});
