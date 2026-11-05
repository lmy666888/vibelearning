import {createStore} from 'zustand/vanilla';
import {LESSONS,type Lesson} from './contracts';
export {LESSONS,type Lesson} from './contracts';
export const PROGRESS_KEY='vibelearning.learning-progress.v1';
export interface LessonProgress {step:number;prediction:boolean;observed:boolean;practice:boolean;check:boolean;completed:boolean}
export interface Progress {version:2;mode:'guided'|'free';lessons:Record<Lesson,LessonProgress>}
const emptyLesson=():LessonProgress=>({step:0,prediction:false,observed:false,practice:false,check:false,completed:false});
export const emptyProgress=():Progress=>({version:2,mode:'free',lessons:{cs:emptyLesson(),physics:emptyLesson(),mathFunctions:emptyLesson(),mathDerivatives:emptyLesson(),mathIntegrals:emptyLesson()}});
const keys=(x:object,names:string[])=>Object.keys(x).sort().join()===names.sort().join();
/** Unknown/corrupt versions are preserved, never silently downgraded or overwritten. */
export function decodeProgress(raw:string|null):Progress {
 if(raw===null)return emptyProgress();if(raw.length>8192)throw Error('Invalid progress');
 const p=JSON.parse(raw);if(!p||!keys(p,['version','mode','lessons'])||![1,2].includes(p.version)||!['free','guided'].includes(p.mode)||!p.lessons||!keys(p.lessons,p.version===1?['cs','physics']:[...LESSONS]))throw Error('Unsupported progress');
 for(const id of (p.version===1?['cs','physics']:LESSONS)){const x=p.lessons[id];if(!x||!keys(x,['step','prediction','observed','practice','check','completed'])||!Number.isInteger(x.step)||x.step<0||x.step>6||['prediction','observed','practice','check','completed'].some(k=>typeof x[k]!=='boolean')||x.step>2&&!x.prediction||x.step>3&&!x.observed||x.step>4&&!(x.practice&&x.check)||x.completed&&!(x.prediction&&x.observed&&x.practice&&x.check))throw Error('Invalid lesson');}
 return p.version===1?{...emptyProgress(),mode:p.mode,lessons:{...emptyProgress().lessons,...p.lessons}}:p;
}
export function createJourney(storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>localStorage){
 const store=createStore(()=>({progress:emptyProgress(),loaded:false,blocked:false,saveError:false,epoch:0}));
 function save(progress:Progress){const s=store.getState();if(s.blocked)return;let saveError=false;try{storage().setItem(PROGRESS_KEY,JSON.stringify(progress));}catch{saveError=true;}store.setState({progress,saveError});}
 return {store,
 load(){if(store.getState().loaded)return;try{const raw=storage().getItem(PROGRESS_KEY),progress=decodeProgress(raw);store.setState({progress,loaded:true});if(raw!==null&&JSON.parse(raw).version===1)save(progress);}catch{store.setState({loaded:true,blocked:true});}},
 mode(mode:Progress['mode']){store.setState(s=>({epoch:s.epoch+1}));save({...store.getState().progress,mode});},
 update(id:Lesson,patch:Partial<LessonProgress>){const s=store.getState(),old=s.progress.lessons[id];if(patch.step!==undefined&&patch.step!==old.step)store.setState({epoch:s.epoch+1});save({...s.progress,lessons:{...s.progress.lessons,[id]:{...old,...patch}}});},
 reset(id?:Lesson){const s=store.getState();store.setState({epoch:s.epoch+1,blocked:false});save(id&&!s.blocked?{...s.progress,lessons:{...s.progress.lessons,[id]:emptyLesson()}}:emptyProgress());},
 ticket(id:Lesson){const s=store.getState();return s.progress.mode==='guided'&&!s.blocked&&s.progress.lessons[id].step===4?s.epoch:null;},
 practice(id:Lesson,ticket:number|null){const s=store.getState();if(ticket!==null&&ticket===s.epoch&&s.progress.mode==='guided'&&s.progress.lessons[id].step===4&&!s.blocked)this.update(id,{practice:true});}
 };
}
export const journey=createJourney();
