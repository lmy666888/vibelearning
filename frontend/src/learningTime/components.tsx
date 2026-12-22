import {useLayoutEffect,useRef,type ReactNode} from 'react';
import {subjectById} from '../catalog/taxonomy';
import {formatDuration,type HeatCell,type Streak} from './aggregate';
import './learningTime.css';

type Lang='en'|'zh-CN';
const say=(lang:Lang,en:string,zh:string)=>lang==='zh-CN'?zh:en;

export function StatTile({label,ms,lang,sub,testId}:{label:string;ms:number;lang:Lang;sub?:ReactNode;testId?:string}){
 return <div className="lt-stat" data-testid={testId} data-ms={Math.round(ms)}><span>{label}</span><strong>{formatDuration(ms,lang)}</strong>{sub&&<small>{sub}</small>}</div>;
}

/** Daily goal ring. Completion is shown by a check mark as well as by the filled ring. */
export function GoalRing({todayMs,goalMs,lang,size=112}:{todayMs:number;goalMs:number;lang:Lang;size?:number}){
 const ratio=Math.min(1,todayMs/goalMs),r=42,c=2*Math.PI*r,done=ratio>=1,mins=Math.floor(todayMs/60_000),goal=Math.round(goalMs/60_000);
 const label=say(lang,`Daily goal: ${mins} of ${goal} minutes (${Math.round(ratio*100)}%)`,`今日目标：已学 ${mins} / ${goal} 分钟（${Math.round(ratio*100)}%）`);
 return <figure className="lt-ring" data-done={done} data-ratio={ratio.toFixed(3)}>
  <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label}>
   <circle cx="50" cy="50" r={r} className="lt-ring-track"/>
   <circle cx="50" cy="50" r={r} className="lt-ring-value" strokeDasharray={c} strokeDashoffset={c*(1-ratio)} transform="rotate(-90 50 50)"/>
   <text x="50" y={done?46:50} textAnchor="middle" dominantBaseline="middle" className="lt-ring-main">{done?'✓':`${mins}/${goal}`}</text>
   <text x="50" y={done?64:66} textAnchor="middle" className="lt-ring-sub">{done?say(lang,'goal met','目标达成'):say(lang,'min','分钟')}</text>
  </svg>
 </figure>;
}

export function streakText(s:Streak,lang:Lang,minMinutes=5){
 switch(s.state){
  case 'active':return say(lang,'Today counts. Nice and steady.','今天已计入，保持节奏。');
  case 'pending-today':return say(lang,`${minMinutes} minutes today keeps it going.`,`今天学满 ${minMinutes} 分钟即可延续。`);
  case 'broken':return say(lang,`Welcome back! Your last run was ${s.previous} day${s.previous===1?'':'s'}. Start a new one with ${minMinutes} minutes.`,`欢迎回来！上次连续学习了 ${s.previous} 天。从 ${minMinutes} 分钟开始新的连续记录吧。`);
  default:return say(lang,`Study ${minMinutes} minutes on a day to start a streak.`,`一天学满 ${minMinutes} 分钟就能开始连续记录。`);
 }
}

/** Time per subject. Labels and values are text, so colour is never the only cue. */
export function SubjectBars({rows,lang,empty}:{rows:[string,number][];lang:Lang;empty:string}){
 if(!rows.length)return <p className="lt-empty">{empty}</p>;
 const max=Math.max(...rows.map(r=>r[1])),total=rows.reduce((s,r)=>s+r[1],0);
 return <ul className="lt-bars">{rows.map(([id,ms])=><li key={id}><span className="lt-bar-label">{subjectById(id)?.name[lang]??id}</span>
  <span className="lt-bar-track" aria-hidden="true"><span className="lt-bar" style={{width:`${Math.max(2,ms/max*100)}%`,background:`var(--subject-${id},var(--accent))`}}/></span>
  <span className="lt-bar-value">{formatDuration(ms,lang)} · {Math.round(ms/total*100)}%</span></li>)}</ul>;
}

const CELL=11,GAP=3,STEP=CELL+GAP,TOP=16,LEFT=26;
const inner=[0,5,7,9,11];
/** GitHub-style year view. Intensity is encoded twice: fill opacity and square size. */
export function Heatmap({weeks,lang,summary}:{weeks:HeatCell[][];lang:Lang;summary:string}){
 const width=LEFT+weeks.length*STEP,height=TOP+7*STEP,months=new Intl.DateTimeFormat(lang,{month:'short',timeZone:'UTC'});
 const monthLabels=weeks.flatMap((w,i)=>{const m=w[0].day.slice(5,7);return i===0||weeks[i-1][0].day.slice(5,7)!==m?[{i,label:months.format(new Date(w[0].day+'T00:00:00Z'))}]:[];}).filter((x,k,a)=>k===a.length-1||a[k+1].i-x.i>=3);
 const dayNames=lang==='zh-CN'?['一','','三','','五','','']:['Mon','','Wed','','Fri','',''];
 const recent=weeks.slice(-8),scroller=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{const el=scroller.current;if(el)el.scrollLeft=el.scrollWidth;},[weeks.length]);
 return <figure className="lt-heatmap">
  <div className="lt-heatmap-scroll" ref={scroller} tabIndex={0} role="group" aria-label={say(lang,'Learning activity, last 12 months','过去 12 个月的学习热力图')}>
   <svg width={width} height={height} role="img" aria-label={summary}>
    {monthLabels.map(m=><text key={m.i} x={LEFT+m.i*STEP} y={10} className="lt-axis">{m.label}</text>)}
    {dayNames.map((d,i)=>d&&<text key={i} x={0} y={TOP+i*STEP+9} className="lt-axis">{d}</text>)}
    {weeks.map((w,i)=>w.map((c,d)=>c.future?null:<g key={c.day} transform={`translate(${LEFT+i*STEP},${TOP+d*STEP})`} data-day={c.day} data-level={c.level}>
     <rect width={CELL} height={CELL} rx="2" className="lt-cell"/>
     {c.level>0&&<rect x={(CELL-inner[c.level])/2} y={(CELL-inner[c.level])/2} width={inner[c.level]} height={inner[c.level]} rx="1.5" className={`lt-cell-fill lt-l${c.level}`}/>}
     <title>{`${c.day} · ${formatDuration(c.ms,lang)}`}</title>
    </g>))}
   </svg>
  </div>
  <figcaption>{summary}<span className="lt-legend" aria-hidden="true">{say(lang,'Less','少')}{[0,1,2,3,4].map(l=><svg key={l} width={CELL} height={CELL}><rect width={CELL} height={CELL} rx="2" className="lt-cell"/>{l>0&&<rect x={(CELL-inner[l])/2} y={(CELL-inner[l])/2} width={inner[l]} height={inner[l]} rx="1.5" className={`lt-cell-fill lt-l${l}`}/>}</svg>)}{say(lang,'More','多')}</span></figcaption>
  <details className="lt-table"><summary>{say(lang,'Show the last 8 weeks as a table','以表格查看最近 8 周')}</summary>
   <table><thead><tr><th scope="col">{say(lang,'Week of','周起始')}</th>{(lang==='zh-CN'?['一','二','三','四','五','六','日']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']).map(d=><th key={d} scope="col">{d}</th>)}<th scope="col">{say(lang,'Total','合计')}</th></tr></thead>
    <tbody>{recent.map(w=><tr key={w[0].day}><th scope="row">{w[0].day}</th>{w.map(c=><td key={c.day}>{c.future?'':Math.floor(c.ms/60_000)}</td>)}<td>{formatDuration(w.reduce((s,c)=>s+c.ms,0),lang)}</td></tr>)}</tbody></table>
   <p className="lt-note">{say(lang,'Values are minutes.','数值单位为分钟。')}</p>
  </details>
 </figure>;
}
