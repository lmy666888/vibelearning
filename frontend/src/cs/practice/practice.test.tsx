// @vitest-environment jsdom
import {it,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {validPracticeResult,runPractice} from './runner';
import {loadPracticeDraft,savePracticeDraft,PRACTICE_DRAFT_KEY} from './drafts';
import {DRAFT_KEY} from '../judge/drafts';
import {practicePolicy} from './policy';
import {OfflinePhysicsTutor} from '../../local/LocalMvp';
import {createRuntime} from '../../experiments/runtime';
import {requestAI} from '../../experiments/client';
import {useLanguageStore} from '../../stores/languageStore';
afterEach(()=>{cleanup();localStorage.clear();vi.restoreAllMocks();act(()=>useLanguageStore.getState().setLanguage('en'));history.replaceState(null,'','/');});
it.each(['completed','syntax_error','runtime_error','output_limit','timeout','cancelled','load_error'])('bounded practice state %s remains separate from official verdict',status=>{
 expect(validPracticeResult({kind:'result',status,stdout:'[1]',stderr:''})).toBe(true);
 expect(validPracticeResult({kind:'result',status:'ACCEPTED',stdout:'[1]',stderr:''})).toBe(false);
});
it.each([{stdout:'x'.repeat(4097),stderr:''},{stdout:'é'.repeat(3000),stderr:''},{stdout:'[]',stderr:'x'.repeat(4097)},{stdout:{verdict:'ACCEPTED'},stderr:''}])('rejects oversized/non-string messages',row=>expect(validPracticeResult({kind:'result',status:'completed',...row})).toBe(false));
it('practice drafts persist separately and cannot replace original Solution drafts',()=>{
 localStorage.setItem(DRAFT_KEY,'original-unchanged');savePracticeDraft('reverse-linked-list','print("[]")');expect(loadPracticeDraft('reverse-linked-list').source).toBe('print("[]")');expect(localStorage.getItem(DRAFT_KEY)).toBe('original-unchanged');expect(loadPracticeDraft('tree-inorder').source).toContain('def solve(values)');
});
it('invalid practice storage is preserved without clobbering it',()=>{
 localStorage.setItem(PRACTICE_DRAFT_KEY,'{"unknown":"x"}');expect(loadPracticeDraft('min-heap').recovered).toBe(true);expect(()=>savePracticeDraft('min-heap','print("[]")')).toThrow();expect(localStorage.getItem(PRACTICE_DRAFT_KEY)).toBe('{"unknown":"x"}');
});
it('practice source/input bounds fail before any frame or network exists',async()=>{
 const fetch=vi.spyOn(globalThis,'fetch');await expect(runPractice('x'.repeat(20001),'[]',()=>{},new AbortController().signal)).rejects.toThrow();await expect(runPractice('print(1)','x'.repeat(2049),()=>{},new AbortController().signal)).rejects.toThrow();expect(document.querySelector('iframe')).toBeNull();expect(fetch).not.toHaveBeenCalled();
});
it('policy restricts scripts/network to static runtime assets and does not enable JS unsafe-eval',()=>{
 const p=practicePolicy('http://127.0.0.1:5173');expect(p).toContain("default-src 'none'");expect(p).toContain('connect-src http://127.0.0.1:5173/practice-runtime/;');expect(p).not.toContain("'unsafe-eval'");expect(p).not.toContain('connect-src *');
});
it('local demo blocks live model requests before fetch',async()=>{
 history.replaceState(null,'','/?demo=local');const fetch=vi.spyOn(globalThis,'fetch');await expect(requestAI('explain',{} as never,'hello','en',new AbortController().signal)).rejects.toThrow('Live AI is disabled');expect(fetch).not.toHaveBeenCalled();
});
it('offline physics uses deterministic negative-charge observables, identifies stale snapshots and localizes without model calls',()=>{
 const runtime=createRuntime('uniform-electric-field'),p=structuredClone(runtime.store.getState().parameters);p.charge=-2e-9;p.mass=1e-6;p.field={x:0,y:200};
 runtime.commit(p,runtime.context());const fetch=vi.spyOn(globalThis,'fetch');render(<OfflinePhysicsTutor runtime={runtime}/>);fireEvent.click(screen.getByRole('button',{name:'Capture verified snapshot'}));expect(screen.getByTestId('offline-physics-snapshot').textContent).toContain('-0.4');
 act(()=>{runtime.play();runtime.advance(.5);runtime.pause();});expect(screen.getByRole('status').textContent).toContain('experiment has changed');act(()=>useLanguageStore.getState().setLanguage('zh-CN'));expect(screen.getByRole('heading',{name:'离线实验学习指导'})).toBeTruthy();expect(fetch).not.toHaveBeenCalled();
});
it('local practice problem and feedback describe I/O instead of the legacy function contract',async()=>{
 history.replaceState(null,'','/?demo=local');const {CodingProblemDetails,JudgeGuide}=await import('../judge/CodingPanel');render(<><CodingProblemDetails id="reverse-linked-list"/><JudgeGuide/></>);
 expect(screen.getByText(/solve\(values\) → list/)).toBeTruthy();expect(screen.queryByText('Solution.reverseList(head)')).toBeNull();expect(screen.getByText(/It does not trace your Python/)).toBeTruthy();
});
