// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {it,expect,afterEach,vi} from 'vitest';
import {algorithms} from '../algorithms/registry';
import {createPlayback} from '../playback/store';
import {Visualization} from '../renderers/Visualization';
import {CodeView,Inspectors} from './Inspectors';
import {Workspace} from './CSWorkspace';
import {DeterministicTutor} from './DeterministicTutor';
import {checkpoint} from '../learning/checkpoints';
afterEach(()=>{cleanup();localStorage.clear();vi.restoreAllMocks();vi.useRealTimers();});
it.each(algorithms.map(d=>[d.title,d] as const))('%s renders source, variables, objects and frames after arbitrary seeks',(_,d)=>{
 const trace=d.generateTrace(d.defaultInput);const renderStep=(i:number)=><><Visualization step={trace.steps[i]}/><CodeView definition={d} step={trace.steps[i]}/><Inspectors step={trace.steps[i]}/></>;const view=render(renderStep(0));
 for(const index of [trace.steps.length-1,2,Math.floor(trace.steps.length/2),0]){
  const s=trace.steps[index];view.rerender(renderStep(index));expect(view.container.querySelector('[aria-current="step"]')?.getAttribute('data-source-line')).toBe(String(s.sourceLine));
  for(const [key,value] of Object.entries(s.variables))expect(view.container.querySelector(`[data-variable="${key}"]`)?.textContent).toBe(value===null?'null':String(value));
  expect(view.container.querySelectorAll('[data-frame]')).toHaveLength(s.frames.length);
  const state=s.state;if(state.kind==='linked-list'){expect(view.container.querySelectorAll('[data-node-id]')).toHaveLength(state.nodes.length);for(const n of state.nodes)expect(view.container.querySelector(`[data-edge="${n.id}->${n.next??'null'}"]`)).toBeTruthy();expect(view.container.querySelector('[data-pointer="curr"]')?.textContent).toContain(state.curr??'null');}
  if(state.kind==='binary-tree'){expect(view.container.querySelectorAll('[data-node-id]')).toHaveLength(state.nodes.length);for(const n of state.nodes)for(const child of [n.left,n.right])if(child)expect(view.container.querySelector(`[data-edge="${n.id}->${child}"]`)).toBeTruthy();}
  if(state.kind==='binary-heap'){for(const [i,item] of state.items.entries()){expect(view.container.querySelector(`[data-array-id="${item.id}"]`)?.getAttribute('data-array-index')).toBe(String(i));expect(view.container.querySelector(`[data-node-id="${item.id}"]`)?.textContent).toContain(`index ${i}`);}}
 }
});
it('workspace rejects invalid input, pauses old playback and leaves its trace intact',()=>{
 const store=createPlayback();render(<Workspace store={store}/>);fireEvent.click(screen.getByRole('button',{name:'Play algorithm'}));const old=store.getState().trace;fireEvent.change(screen.getByLabelText('Input values (JSON array)'),{target:{value:'[true]'}});fireEvent.click(screen.getByRole('button',{name:'Apply input'}));expect(screen.getByRole('alert')).toBeTruthy();expect(store.getState().trace).toBe(old);expect(store.getState().status).toBe('paused');
 fireEvent.change(screen.getByLabelText('Input values (JSON array)'),{target:{value:'[-2,5]'}});fireEvent.click(screen.getByRole('button',{name:'Apply input'}));expect(store.getState().trace.result).toEqual([5,-2]);expect(store.getState().stepIndex).toBe(0);
});
it('tutor assesses predictions locally and never makes a model request',()=>{
 const fetch=vi.spyOn(globalThis,'fetch'),d=algorithms[0],trace=d.generateTrace(d.defaultInput),seek=vi.fn();render(<DeterministicTutor trace={trace} step={trace.steps[0]} seek={seek}/>);expect(screen.getByRole('button',{name:/Ask live AI/}).hasAttribute('disabled')).toBe(true);fireEvent.click(screen.getByRole('button',{name:'Go to prediction step'}));expect(seek).toHaveBeenCalledWith(checkpoint(trace).stepIndex);
 fireEvent.change(screen.getByLabelText(checkpoint(trace).question),{target:{value:'prev'}});fireEvent.click(screen.getByRole('button',{name:'Check prediction'}));expect(screen.getByRole('status').textContent).toContain('Try again');fireEvent.change(screen.getByLabelText(checkpoint(trace).question),{target:{value:'nextNode'}});fireEvent.click(screen.getByRole('button',{name:'Check prediction'}));expect(screen.getByRole('status').textContent).toContain('Correct');expect(fetch).not.toHaveBeenCalled();
});
it('unmount stops active playback with no late tick',()=>{
 vi.useFakeTimers();const store=createPlayback(),view=render(<Workspace store={store}/>);act(()=>store.getState().play());view.unmount();vi.advanceTimersByTime(7000);expect(store.getState().stepIndex).toBe(0);expect(store.getState().status).toBe('paused');expect(vi.getTimerCount()).toBe(0);
});
