// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {it,expect,vi,afterEach} from 'vitest';
import {CodingPanel} from './CodingPanel';
import {CSCodeEditor} from './CSCodeEditor';
import {DRAFT_KEY,loadDraft,saveDraft} from './drafts';
import {validateResult,runCode,pause} from './client';
import type {SubmissionResult} from './contracts';
const complete=(mode:'run'|'submit'='run'):SubmissionResult=>({schemaVersion:1,submissionId:'a'.repeat(32),problemId:'reverse-linked-list',problemVersion:'1',mode,state:'COMPLETED',verdict:'ACCEPTED',passed:2,total:2,cases:mode==='submit'?[]:[{caseIndex:0,verdict:'ACCEPTED',input:[1,2],expected:[2,1],actual:[2,1],stdout:'hello',diagnostic:'',durationMs:2,memoryKb:1024}],diagnostic:'All cases passed.',durationMs:4});
function mockFetch(enabled=true){return vi.spyOn(globalThis,'fetch').mockImplementation(async(input,init)=>{
 const url=String(input);if(url.endsWith('/capabilities'))return new Response(JSON.stringify({schemaVersion:1,executionEnabled:enabled,language:'python3',status:enabled?'configured':'disabled',message:enabled?'Private test backend.':'Live execution is disabled.'}));
 if(url.endsWith('/run'))return new Response(JSON.stringify(complete()));
 if(url.endsWith('/submit'))return new Response(JSON.stringify(complete('submit')),{status:202});
 throw new Error('unexpected request');
 });}
afterEach(()=>{cleanup();localStorage.clear();vi.restoreAllMocks();});
it('fallback editor edits Python, supports shortcuts and adjusts height',()=>{
 const change=vi.fn(),run=vi.fn(),submit=vi.fn();render(<CSCodeEditor value="print(1)" onChange={change} onRun={run} onSubmit={submit} problemId="reverse-linked-list"/>);
 const input=screen.getByLabelText('Python source code');fireEvent.change(input,{target:{value:'print(2)'}});expect(change).toHaveBeenCalledWith('print(2)');fireEvent.keyDown(input,{key:'Enter',ctrlKey:true});expect(run).toHaveBeenCalled();fireEvent.keyDown(input,{key:'Enter',metaKey:true,shiftKey:true});expect(submit).toHaveBeenCalled();fireEvent.change(screen.getByLabelText('Python editor height'),{target:{value:'600'}});expect((input as HTMLTextAreaElement).style.height).toBe('600px');
});
it('disabled execution is honest and never posts source',async()=>{
 const fetch=mockFetch(false);render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await waitFor(()=>expect(screen.getByText('Live execution is disabled.')).toBeTruthy());expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(true);fireEvent.keyDown(screen.getByLabelText('Python source code'),{key:'Enter',ctrlKey:true});expect(fetch.mock.calls.every(([,init])=>init?.method!=='POST')).toBe(true);
});
it('run/submit show actual API results, preserve source and require starter reset confirmation',async()=>{
 const fetch=mockFetch();render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await waitFor(()=>expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(false));fireEvent.change(screen.getByLabelText('Python source code'),{target:{value:'class Solution:\n    pass # edited'}});fireEvent.change(screen.getByLabelText('Custom tests (JSON array of input arrays)'),{target:{value:'[[9,8]]'}});fireEvent.click(screen.getByRole('button',{name:'Run Code'}));await screen.findByRole('heading',{name:'ACCEPTED'});expect(screen.getByLabelText('Program stdout').textContent).toBe('hello');const post=fetch.mock.calls.find(([url])=>String(url).endsWith('/run'))!;expect(JSON.parse(String(post[1]?.body)).customTests).toEqual([[9,8]]);expect(JSON.parse(String(post[1]?.body)).sourceCode).toContain('edited');
 fireEvent.click(screen.getByRole('button',{name:'Submit solution'}));await screen.findByText('Hidden test inputs, expected output and raw diagnostics are not disclosed.');fireEvent.click(screen.getByRole('button',{name:'Load starter code'}));expect((screen.getByLabelText('Python source code') as HTMLTextAreaElement).value).toContain('edited');fireEvent.click(screen.getByRole('button',{name:'Keep my draft'}));expect(loadDraft('reverse-linked-list').source).toContain('edited');
});
it('problem drafts stay separate and survive remounts without overwrites',()=>{
 saveDraft('tree-preorder','preorder draft');saveDraft('tree-inorder','inorder draft');expect(loadDraft('tree-preorder').source).toBe('preorder draft');expect(loadDraft('tree-inorder').source).toBe('inorder draft');expect(localStorage.getItem(DRAFT_KEY)).not.toContain('sourceCode":"inorder draft","problemId');
});
it('storage failures retain an in-memory draft rather than overwriting another problem',()=>{
 const broken={getItem:()=>{throw Error('storage denied');},setItem:()=>{throw Error('storage denied');}};expect(()=>saveDraft('min-heap','important heap draft',broken)).toThrow();expect(loadDraft('min-heap',broken).source).toBe('important heap draft');
});
it('invalid custom tests never reach run API',async()=>{
 const fetch=mockFetch();render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await waitFor(()=>expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(false));fireEvent.change(screen.getByLabelText('Custom tests (JSON array of input arrays)'),{target:{value:'[true]'}});fireEvent.click(screen.getByRole('button',{name:'Run Code'}));expect(screen.getByRole('alert').textContent).toContain('Custom tests');expect(fetch.mock.calls.some(([url])=>String(url).endsWith('/run'))).toBe(false);
});
it.each(['WRONG_ANSWER','RUNTIME_ERROR','COMPILATION_ERROR','TIME_LIMIT_EXCEEDED','MEMORY_LIMIT_EXCEEDED','INTERNAL_ERROR'] as const)('renders %s without replacing it with success',async verdict=>{
 mockFetch();vi.mocked(fetch).mockImplementation(async input=>String(input).endsWith('/capabilities')?new Response(JSON.stringify({schemaVersion:1,executionEnabled:true,language:'python3',status:'configured',message:'Private test backend.'})):new Response(JSON.stringify({...complete(),verdict,passed:0,diagnostic:'Safe failure.'})));render(<CodingPanel id="reverse-linked-list" onVariantChange={()=>{}}/>);await waitFor(()=>expect(screen.getByRole('button',{name:'Run Code'}).hasAttribute('disabled')).toBe(false));fireEvent.click(screen.getByRole('button',{name:'Run Code'}));await screen.findByRole('heading',{name:verdict});
});
it('strict result validation rejects stale IDs, hidden detail, invalid metrics and false ACCEPTED',()=>{
 for(const d of [{...complete(),problemId:'min-heap'},{...complete('submit'),cases:complete().cases},{...complete(),durationMs:NaN},{...complete(),passed:0},{...complete(),cases:[{...complete().cases[0],durationMs:'bad'}]}])expect(()=>validateResult(d,'reverse-linked-list',d.mode as 'run'|'submit')).toThrow();
});
it('client maps unavailable service safely and uses only FastAPI endpoint',async()=>{
 const spy=vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify({detail:{code:'judge_disabled'}}),{status:503}));await expect(runCode('reverse-linked-list','pass',[],new AbortController().signal)).rejects.toThrow('disabled');expect(String(spy.mock.calls[0][0])).toBe('/api/v2/cs/run');
});
it('poll delay cancels promptly with no late completion',async()=>{
 const controller=new AbortController();const p=pause(10000,controller.signal);controller.abort();await expect(p).rejects.toThrow('Aborted');
});
it('polling refuses a response for a different submission identity',async()=>{
 const {pollSubmission}=await import('./client');vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify(complete('submit'))));await expect(pollSubmission('b'.repeat(32),'reverse-linked-list',new AbortController().signal)).rejects.toThrow('identity');
});
