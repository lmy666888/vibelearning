import {useState,type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import '../../design/tokens.css';
import '../../styles.css';
import type {Lang} from '../player/types';
import {StateMachine} from './StateMachine';
import {ParamSim} from './ParamSim';
import {CodeStepper} from './CodeStepper';
import {ConceptMap} from './ConceptMap';
import {Plot2D} from './Plot2D';
import {Field2D} from './Field2D';
import {MatrixView} from './MatrixView';
import {Waveform} from './Waveform';
import {Grid} from './Grid';
import {Sequence} from './Sequence';
import {Lanes} from './Lanes';
import {Network} from './Network';
import {Balls3D} from './Balls3D';
import * as D from './demoSpecs';

/** Developer page (`/gallery.html` on the dev server): every STEM primitive with engine-computed data. Not part of the build. */
function Card({title,children}:{title:string;children:ReactNode}){return <section aria-label={title} data-testid={title} style={{padding:'var(--sp-4)',border:'1px solid var(--border)',borderRadius:'var(--r-lg)',background:'var(--surface)',minWidth:0}}><h2 style={{marginTop:0,fontSize:'var(--fs-lg)'}}>{title}</h2>{children}</section>;}
function Gallery({lang}:{lang:Lang}){
 const [bit,setBit]=useState(3),[k,setK]=useState(1),[c,setC]=useState(.2),[step,setStep]=useState(3),[sel,setSel]=useState<string|null>('cs/operating-systems'),[row,setRow]=useState(3),[cells,setCells]=useState(D.GLIDER),e=D.elimination(row);
 return <main style={{maxWidth:1200,margin:'0 auto',padding:'var(--sp-4)',display:'grid',gap:'var(--sp-4)',gridTemplateColumns:'repeat(auto-fit,minmax(min(480px,100%),1fr))',fontFamily:'var(--font-sans)'}}>
  <h1 style={{gridColumn:'1/-1',margin:0,fontSize:'var(--fs-xl)'}}>Visual primitives</h1>
  <Card title="StateMachine"><StateMachine lang={lang} label="Binary numbers divisible by 3" spec={D.divisibleBy3('11010',bit,lang)}/><div className="ip-buttons ip-fig"><button onClick={()=>setBit(b=>(b+1)%6)}>Read next</button></div></Card>
  <Card title="ParamSim"><ParamSim lang={lang} label="Damped oscillator" spec={D.oscillator(k,c,lang)} onChange={(id,v)=>(id==='k'?setK:setC)(v)} onReset={()=>{setK(1);setC(.2);}}/></Card>
  <Card title="CodeStepper"><CodeStepper lang={lang} label="Euclid’s algorithm" spec={D.gcdTrace(48,18,step,lang)} onStep={setStep}/></Card>
  <Card title="Plot2D"><Plot2D lang={lang} label="Pendulum phase portrait" spec={D.pendulum(lang)}/></Card>
  <Card title="Plot2D log"><Plot2D lang={lang} label="Convergence" spec={D.convergence(lang)}/></Card>
  <Card title="Plot2D bars"><Plot2D lang={lang} label="Histogram" spec={D.sampleHistogram(4000,lang)}/></Card>
  <Card title="Field2D"><Field2D lang={lang} label="Dipole" spec={D.dipole(lang)}/></Card>
  <Card title="MatrixView"><MatrixView lang={lang} label="Row reduction" spec={e.spec}/><div className="ip-buttons ip-fig"><button onClick={()=>setRow(r=>(r+1)%(e.steps+1))}>Next operation</button></div><MatrixView lang={lang} label="Eigenvectors" spec={D.eigenDemo()}/></Card>
  <Card title="Waveform"><Waveform lang={lang} label="RC response" spec={D.rcResponse(lang)}/></Card>
  <Card title="Waveform frequency"><Waveform lang={lang} label="Spectrum" spec={D.squareSpectrum(lang)}/></Card>
  <Card title="Grid"><Grid lang={lang} label="Game of Life" spec={D.lifeSpec(cells,lang)} onCell={(r,q)=>setCells(x=>x.map((v,i)=>i===r*24+q?1-v:v))}/><div className="ip-buttons ip-fig"><button onClick={()=>setCells(x=>D.life(x))}>Next generation</button></div></Card>
  <Card title="Grid path"><Grid lang={lang} label="Shortest path" spec={D.maze(lang)}/></Card>
  <Card title="Sequence"><Sequence lang={lang} label="Selective repeat" spec={D.lossyWindow(lang)}/></Card>
  <Card title="Lanes"><Lanes lang={lang} label="Round robin" spec={D.gantt(lang)}/></Card>
  <Card title="Balls3D"><Balls3D lang={lang} label="Water" spec={D.water(lang)}/></Card>
  <Card title="Network"><Network lang={lang} label="Shortest paths from A" spec={D.routes(lang)}/></Card>
  <div style={{gridColumn:'1/-1',minWidth:0}}><Card title="ConceptMap"><ConceptMap lang={lang} label="Computer science topics" spec={D.subjectMap('cs',sel,lang)} onSelect={setSel}/></Card></div>
 </main>;
}
const q=new URLSearchParams(location.search),lang:Lang=q.get('lang')==='zh-CN'?'zh-CN':'en';
document.documentElement.lang=lang;document.documentElement.dataset.theme=q.get('theme')==='light'?'light':'dark';
createRoot(document.getElementById('root')!).render(<Gallery lang={lang}/>);
