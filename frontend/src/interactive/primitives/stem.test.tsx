// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import type {ReactElement} from 'react';
import {SpecError} from './schema';
import {fmt,position,ticks,valueAt} from './kit';
import * as D from './demoSpecs';
import {checkStateMachine,layoutMachine,StateMachine,summarizeMachine} from './StateMachine';
import {checkParamSim,ParamSim,summarizeSim} from './ParamSim';
import {checkCodeStepper,CodeStepper,summarizeCode} from './CodeStepper';
import {checkConceptMap,ConceptMap,depths,layoutMap,summarizeMap} from './ConceptMap';
import {checkPlot2D,Plot2D,summarizePlot} from './Plot2D';
import {checkField2D,Field2D,summarizeField} from './Field2D';
import {checkMatrixView,MatrixView,operationText,summarizeMatrix} from './MatrixView';
import {checkWaveform,summarizeWaveform,Waveform} from './Waveform';
import {checkSequence,Sequence,summarizeSequence} from './Sequence';
import {checkLanes,Lanes,summarizeLanes} from './Lanes';
import {checkNetwork,Network,ring,summarizeNetwork} from './Network';
import {Balls3D,checkBalls3D,frame,summarizeBalls,turn} from './Balls3D';
import {cellPath,checkGrid,Grid,summarizeGrid,TONES} from './Grid';

beforeEach(()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
const caption=(el:ReactElement)=>{const {container}=render(el);return container.querySelector('figure>figcaption')!.textContent!;};
/** Every primitive: a valid engine-made spec, its component, and edits that must be refused. */
const cases=[
 {name:'StateMachine',spec:D.divisibleBy3('110',2,'en'),check:checkStateMachine,Comp:StateMachine,sum:summarizeMachine,bad:[{start:'x'},{current:['x']},{taken:99},{transitions:[{from:'r0',to:'x',label:'0'}]},{extra:1}]},
 {name:'CodeStepper',spec:D.gcdTrace(48,18,2,'en'),check:checkCodeStepper,Comp:CodeStepper,sum:summarizeCode,bad:[{current:1999},{lines:['x']},{steps:[]}]},
 {name:'ConceptMap',spec:D.subjectMap('cs','cs/compilers','en'),check:checkConceptMap,Comp:ConceptMap,sum:summarizeMap,bad:[{selected:'x'},{edges:[{from:'cs/algorithms',to:'x',kind:'related'}]},{nodes:[]}]},
 {name:'Plot2D',spec:D.pendulum('en'),check:checkPlot2D,Comp:Plot2D,sum:summarizePlot,bad:[{x:{label:'x',min:1,max:1}},{y:{label:'y',min:0,max:1,scale:'log'}},{series:[],arrows:[],markers:[]},{series:Array(5).fill(D.pendulum('en').series[0])}]},
 {name:'Field2D',spec:D.dipole('en'),check:checkField2D,Comp:Field2D,sum:summarizeField,bad:[{nx:10},{scale:'rainbow'},{values:Array(72*48).fill(NaN)}]},
 {name:'MatrixView',spec:D.elimination(3).spec,check:checkMatrixView,Comp:MatrixView,sum:summarizeMatrix,bad:[{matrix:[[1,2],[3]]},{augment:9},{operation:{kind:'swap',a:1,b:1}},{operation:{kind:'scale',row:0,by:0}},{cells:[{row:9,col:0,role:'pivot'}]}]},
 {name:'Waveform',spec:D.rcResponse('en'),check:checkWaveform,Comp:Waveform,sum:summarizeWaveform,bad:[{domain:'frequency'},{axis:{label:'t',start:0,step:0}},{signals:[]}]},
 {name:'Grid',spec:D.maze('en'),check:checkGrid,Comp:Grid,sum:summarizeGrid,bad:[{cols:9},{states:[{label:'a',tone:'empty'}]},{path:[[99,0]]}]},
 {name:'Sequence',spec:D.lossyWindow('en'),check:checkSequence,Comp:Sequence,sum:summarizeSequence,bad:[{actors:[{id:'sender',label:'S'}]},{messages:[{from:'sender',to:'x',sent:0,received:1,label:''}]},{messages:[{from:'sender',to:'receiver',sent:2,received:1,label:''}]}]},
 {name:'Lanes',spec:D.gantt('en'),check:checkLanes,Comp:Lanes,sum:summarizeLanes,bad:[{axis:{label:'t',min:1,max:1}},{spans:[{lane:'x',from:0,to:1,label:'',slot:0}]},{spans:[{lane:'A',from:3,to:3,label:'',slot:0}]},{spans:[{lane:'A',from:0,to:1,label:'',slot:7}]}]},
 {name:'Network',spec:D.routes('en'),check:checkNetwork,Comp:Network,sum:summarizeNetwork,bad:[{nodes:[]},{edges:[{from:'A',to:'x',state:'hot'}]},{edges:[{from:'A',to:'A',state:'hot'}]}]},
 {name:'Balls3D',spec:D.water('en'),check:checkBalls3D,Comp:Balls3D,sum:summarizeBalls,bad:[{balls:[]},{sticks:[[0,9]]},{key:[]},{sticks:[[1,1]]}]},
] as unknown as {name:string;spec:object;check:(s:object)=>object;Comp:(p:{spec:object;lang:'en'|'zh-CN';label:string})=>ReactElement;sum:(s:object,l:'en'|'zh-CN')=>string;bad:object[]}[];

describe.each(cases)('$name',({spec,check,Comp,sum,bad})=>{
 it('accepts an engine-made spec that is plain JSON',()=>{expect(check(spec)).toBe(spec);const text=JSON.stringify(spec);expect(text).not.toContain('undefined');expect(JSON.stringify(check(JSON.parse(text) as object))).toBe(text);});
 it('draws nothing for a spec that breaks its rules, and says so',()=>{for(const b of bad){const broken={...spec,...b};expect(()=>check(broken),JSON.stringify(b).slice(0,80)).toThrow(SpecError);const {container}=render(<Comp spec={broken} lang="en" label="x"/>);expect(within(container).getByRole('alert')).toBeTruthy();expect(container.querySelector('figure')).toBeNull();cleanup();}});
 it('has a text summary in both languages, shown as the caption',()=>{for(const lang of ['en','zh-CN'] as const){expect(caption(<Comp spec={spec} lang={lang} label="x"/>)).toBe(sum(spec,lang));cleanup();}expect(sum(spec,'zh-CN')).toMatch(/[\u4e00-\u9fff]/);expect(sum(spec,'en')).not.toMatch(/undefined|NaN|null/);});
});

describe('numbers and axes',()=>{
 it('formats with a real minus sign and powers of ten',()=>{expect([0,-1.5,3.14159,1e-9,-2.5e7,.001,99999,NaN].map(x=>fmt(x))).toEqual(['0','−1.5','3.142','1×10⁻⁹','−2.5×10⁷','0.001','100000','—']);});
 it('ticks are round and inside the range; log ticks are decades',()=>{expect(ticks({label:'',min:0,max:30})).toEqual([0,10,20,30]);expect(ticks({label:'',min:-.31,max:.29})).toEqual([-.2,0,.2]);expect(ticks({label:'',min:.01,max:100,scale:'log'})).toEqual([.01,.1,1,10,100]);});
 it('position and valueAt are inverse on both scales',()=>{for(const a of [{label:'',min:-2,max:5},{label:'',min:.1,max:1e4,scale:'log' as const}])for(const p of [0,.3,1])expect(position(a,valueAt(a,p))).toBeCloseTo(p,12);});
});
describe('what the drawings say',()=>{
 it('StateMachine: 110₂ = 6 ends in the accepting state; parallel arrows are merged; states keep apart',()=>{
  expect(D.divisibleBy3('110',3,'en').current).toEqual(['r0']);expect(summarizeMachine(D.divisibleBy3('110',3,'en'),'en')).toContain('Now in r0 (accepting). Last move: r0 to r0 on 0. Input finished.');
  const spec={...D.divisibleBy3('1',0,'en'),states:Array.from({length:16},(_,i)=>({id:`r${i}`,label:`${i}`,accepting:false}))},p=[...layoutMachine(spec).pos.values()];for(const a of p)for(const b of p)if(a!==b)expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeGreaterThan(56);
 });
 it('Sequence: counts losses and draws only what was sent by `until`',()=>{const s=D.lossyWindow('en');expect(summarizeSequence(s,'en')).toContain('1 lost');const {container}=render(<Sequence spec={{...s,until:0}} lang="en" label="x"/>);expect(container.querySelectorAll('.ip-seq-msg')).toHaveLength(1);});
 it('Lanes: the round-robin chart covers all nine ticks once',()=>{const s=D.gantt('en');expect(s.spans.reduce((n,x)=>n+x.to-x.from,0)).toBe(9);expect(summarizeLanes(s,'en')).toContain('A: A 0–2');});
 it('Balls3D: turning keeps distances, and the frame holds every ball in any view',()=>{const s=D.water('en'),f=frame(s),l=(p:number[])=>Math.hypot(...p);for(const view of [{yaw:0,pitch:0},{yaw:70,pitch:-40},{yaw:-155,pitch:88}])for(const b of s.balls){const q=turn([b.at[0]-f.centre[0],b.at[1]-f.centre[1],b.at[2]-f.centre[2]],view);expect(l(q)).toBeCloseTo(l(b.at.map((v,i)=>v-f.centre[i])),12);expect(Math.max(Math.abs(q[0]),Math.abs(q[1]))+b.r).toBeLessThanOrEqual(f.reach+1e-9);}expect(turn([0,0,1],{yaw:90,pitch:0})[0]).toBeCloseTo(1,12);});
 it('Network: highlighted links are the shortest-path tree; ring positions stay in range',()=>{expect(summarizeNetwork(D.routes('en'),'en')).toContain('Highlighted: A–B, B–C, C–D, D–E.');for(const p of Object.values(ring([...'ABCDEFG'])))expect(p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100).toBe(true);});
 it('ParamSim: sliders report changes and the readout is the exact damped period',()=>{
  const change=vi.fn(),spec=D.oscillator(1,.2,'en');render(<ParamSim spec={spec} lang="en" label="x" onChange={change}/>);fireEvent.change(screen.getByRole('slider',{name:/Damping/}),{target:{value:'0.5'}});expect(change).toHaveBeenCalledWith('c',.5);
  expect(spec.readouts[0].value).toBeCloseTo(2*Math.PI/Math.sqrt(.99),12);expect(summarizeSim(D.oscillator(1,.2,'zh-CN'),'zh-CN')).toContain('阻尼 c = 0.2 kg/s');
  expect(()=>checkParamSim({...spec,params:[{...spec.params[0],value:99}]})).toThrow(SpecError);
  const at=spec.plot.series[0].points;for(const [t,x] of at)expect(Math.abs(x!-Math.exp(-.1*t)*(Math.cos(Math.sqrt(.99)*t)+.1/Math.sqrt(.99)*Math.sin(Math.sqrt(.99)*t)))).toBeLessThan(1e-6);
 });
 it('CodeStepper: marks the running line and the changed variable, and steps',()=>{
  const step=vi.fn(),spec=D.gcdTrace(48,18,2,'en');render(<CodeStepper spec={spec} lang="en" label="x" onStep={step}/>);
  expect(document.querySelector('.ip-code-lines [aria-current=step]')!.textContent).toBe('    const r = a % b;');expect(document.querySelector('[data-changed=true]')!.textContent).toBe('r12 changed');fireEvent.click(screen.getByRole('button',{name:'Next ›'}));expect(step).toHaveBeenCalledWith(3);
  expect(D.gcdTrace(48,18,999,'en').steps.at(-1)!.output).toBe('6');
 });
 it('ConceptMap: every arrow points right, cycles are refused, selecting toggles',()=>{
  const spec=D.subjectMap('cs',null,'en'),{pos}=layoutMap(spec);for(const e of spec.edges)expect(pos.get(e.from)!.x).toBeLessThan(pos.get(e.to)!.x);expect(new Set([...pos.values()].map(p=>`${p.x},${p.y}`)).size).toBe(spec.nodes.length);
  expect(depths({...spec,edges:[...spec.edges,{from:'cs/consistency',to:'cs/data-structures',kind:'prerequisite'}]})).toBeNull();
  const pick=vi.fn();render(<ConceptMap spec={{...spec,selected:'cs/compilers'}} lang="en" label="x" onSelect={pick}/>);const b=screen.getByRole('button',{name:/Compilers/});expect(b.getAttribute('aria-pressed')).toBe('true');fireEvent.click(b);expect(pick).toHaveBeenCalledWith(null);
  expect(document.querySelector('[data-node="cs/data-structures"]')!.getAttribute('data-role')).toBe('before');expect(document.querySelector('[data-node="cs/compiler-optimization"]')!.getAttribute('data-role')).toBe('after');
 });
 it('Plot2D: reading by keyboard reports given samples only; null breaks the line; bars and logs draw',()=>{
  const spec={x:{label:'x',min:0,max:4},y:{label:'y',min:0,max:4},series:[{id:'a',label:'A',kind:'line' as const,points:[[0,1],[1,2],[2,null],[3,3]] as [number,number|null][]}]};render(<Plot2D spec={spec} lang="en" label="x"/>);
  expect(document.querySelector('path.ip-line')!.getAttribute('d')!.match(/M/g)).toHaveLength(2);fireEvent.change(screen.getByRole('slider'),{target:{value:'60'}});expect(document.querySelector('.ip-inspect output')!.textContent).toBe('A: (1, 2)');
  cleanup();render(<Plot2D spec={D.sampleHistogram(1000,'en')} lang="en" label="x"/>);expect(document.querySelectorAll('.ip-bars rect').length).toBeGreaterThan(30);cleanup();render(<Plot2D spec={D.convergence('en')} lang="en" label="x"/>);expect(screen.getAllByRole('listitem')).toHaveLength(3);
 });
 it('Field2D: brightness has a fixed scale from 0 to 1',()=>{const f=(v:number)=>({x:{label:'x',min:0,max:2},y:{label:'y',min:0,max:2},nx:2,ny:2,values:[v,v,v,v],quantity:{label:'B'},scale:'light' as const});expect(checkField2D(f(1)).nx).toBe(2);expect(()=>checkField2D(f(1.2))).toThrow('brightness');const {container}=render(<Field2D spec={f(1)} lang="en" label="b"/>);expect([...container.querySelectorAll('.ip-colorbar span')].map(x=>x.textContent)).toEqual(['0','1']);});
 it('Field2D: the probe reads the cell it points at, with y upward',()=>{const spec={x:{label:'x',min:0,max:2},y:{label:'y',min:0,max:2},nx:2,ny:2,values:[1,2,3,4],quantity:{label:'T',unit:'K'},scale:'sequential' as const};render(<Field2D spec={spec} lang="en" label="x"/>);fireEvent.change(screen.getByRole('slider',{name:/along y/}),{target:{value:'1'}});expect(document.querySelector('.ip-inspect output')!.textContent).toBe('x 0.5, y 1.5: 3 K');expect(summarizeField(spec,'en')).toBe('T runs from 1 K at (0.5, 0.5) to 4 K at (1.5, 1.5).');});
 it('MatrixView: names the row operation and the pivot',()=>{expect(operationText({kind:'add',row:1,from:0,by:-2/3})).toBe('R2 ← R2 − 0.6667 · R1');expect(operationText({kind:'swap',a:0,b:1})).toBe('R1 ↔ R2');render(<MatrixView spec={D.elimination(1).spec} lang="en" label="x"/>);expect(document.querySelector('td[data-role=pivot]')!.textContent).toBe('−3 pivot');cleanup();render(<MatrixView spec={D.eigenDemo()} lang="en" label="x"/>);expect(screen.getByText('v = (0.7071, 0.7071)')).toBeTruthy();});
 it('Waveform: counts edges, and the RC curve matches the exact charging law',()=>{const s=D.rcResponse('en');expect(summarizeWaveform(s,'en')).toContain('Switch: 5 rising edges');const v=s.signals[1].samples;for(let i=0;i<=40;i++)expect(Math.abs(v[i]-5*(1-Math.exp(-i/20)))).toBeLessThan(1e-6);});
 it('Grid: every tone has its own shape; cells change by keyboard; the maze path is a shortest one',()=>{
  expect(new Set(TONES.map(t=>cellPath(t,0,0,10))).size).toBe(TONES.length);const cell=vi.fn();render(<Grid spec={D.lifeSpec(D.GLIDER,'en')} lang="en" label="x" onCell={cell}/>);fireEvent.change(screen.getByRole('slider',{name:'Row'}),{target:{value:'2'}});fireEvent.change(screen.getByRole('slider',{name:'Column'}),{target:{value:'3'}});expect(document.querySelector('.ip-inspect output')!.textContent).toBe('Row 3, column 4: alive');fireEvent.click(screen.getByRole('button',{name:'Change this cell'}));expect(cell).toHaveBeenCalledWith(2,3);
  let c=D.GLIDER;for(let i=0;i<4;i++)c=D.life(c);expect(c.flatMap((x,i)=>x?[i-25]:[])).toEqual(D.GLIDER.flatMap((x,i)=>x?[i]:[]));
  const m=D.maze('en');expect(m.path!.length-1).toBe(Number(m.text!.find(t=>t.row===3&&t.col===7)!.value)+1);
 });
});
