// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest';
import {render,cleanup,act} from '@testing-library/react';
import {Profiler} from 'react';
import {LearningLoop} from './LearningLoop';
import {buildSnapshot,createExplanationProvider} from '../assistant/core';
import {evidence} from '../intelligence/evidence';
import {reassessment} from '../intelligence/reassessment';
import {journey} from '../learning/progress';
afterEach(()=>{cleanup();evidence.store.setState({events:[],loaded:false});reassessment.store.setState({sessions:[],loaded:false});});
it('measures commits from unrelated progress and cross-lesson evidence without changing scoring or adding a cache',async()=>{
 evidence.store.setState({events:[],loaded:true});reassessment.store.setState({sessions:[],loaded:true});
 const snapshot=buildSnapshot('math','math-derivatives','en','secant derivative',{});
 const answer=await createExplanationProvider(snapshot).respond(snapshot.request,new AbortController().signal);
 let commits=0;render(<Profiler id="learning-loop" onRender={()=>{commits++;}}><LearningLoop answer={answer} snapshot={snapshot} onPractice={()=>{}}/></Profiler>);
 const initial=commits;for(let i=0;i<5;i++)act(()=>journey.store.setState(s=>({epoch:s.epoch+1})));
 const progressCommits=commits-initial;expect(progressCommits).toBe(0);
 for(let i=0;i<5;i++)act(()=>evidence.record('cs','prediction','incorrect'));
 const unrelatedEvidenceCommits=commits-initial-progressCommits;expect(unrelatedEvidenceCommits).toBe(0);
 const beforeRelevant=commits;act(()=>evidence.record('mathDerivatives','comprehension','incorrect'));expect(commits).toBeGreaterThan(beforeRelevant);const beforeClear=commits;act(()=>evidence.reset());expect(commits).toBeGreaterThan(beforeClear);
 expect(evidence.store.getState().events.every(e=>e.lessonId==='cs')).toBe(true);
 console.info('M45_RENDER_MEASUREMENT '+JSON.stringify({initialCommits:initial,unrelatedJourneyUpdates:5,progressCommits,crossLessonEvidenceUpdates:5,unrelatedEvidenceCommits,scope:'React Profiler jsdom, diagnostic; no claim of runtime device improvement'}));
});
