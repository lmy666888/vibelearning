// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest';
import {render,screen,waitFor,cleanup,fireEvent} from '@testing-library/react';
import {Suspense,Component,useState,type ReactNode} from 'react';
const {calls}=vi.hoisted(()=>({calls:vi.fn()}));
// Contract-only loader fixture. Primary browser journeys always use the actual engines.
vi.mock('./webWorkspaces',()=>({labs:[{id:'math'},{id:'physics'},{id:'cs'}],lab:(id:string)=>({id}),loadLabWorkspace:async(entry:{id:string})=>{calls(entry.id);if(entry.id==='cs')throw Error('workspace_load_failed');return {default:()=>{const [count,setCount]=useState(0);return <button onClick={()=>setCount(count+1)}>{entry.id} fixture {count}</button>;}};}}));
import {LabWorkspace} from './LabWorkspace';
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?<p role="alert">Local workspace failed; existing data is retained.</p>:this.props.children;}}
afterEach(()=>cleanup());
it('lazy loading stays stable on same-Lab rerender and switches only the selected workspace',async()=>{const view=render(<Suspense fallback={<p>Loading fixture</p>}><LabWorkspace id="math"/></Suspense>);const button=await screen.findByRole('button',{name:'math fixture 0'});fireEvent.click(button);view.rerender(<Suspense fallback={<p>Loading fixture</p>}><LabWorkspace id="math"/></Suspense>);expect(screen.getByRole('button',{name:'math fixture 1'})).toBeTruthy();view.rerender(<Suspense fallback={<p>Loading fixture</p>}><LabWorkspace id="physics"/></Suspense>);await screen.findByRole('button',{name:'physics fixture 0'});expect(calls.mock.calls.filter(([id])=>id==='math')).toHaveLength(1);});
it('rejected lazy modules are handled by an error boundary without clearing storage',async()=>{const spy=vi.spyOn(console,'error').mockImplementation(()=>{});localStorage.setItem('preserved-platform-sentinel','unchanged');render(<Boundary><Suspense fallback={<p>Loading fixture</p>}><LabWorkspace id="cs"/></Suspense></Boundary>);await waitFor(()=>expect(screen.getByRole('alert')).toBeTruthy());expect(localStorage.getItem('preserved-platform-sentinel')).toBe('unchanged');spy.mockRestore();});
