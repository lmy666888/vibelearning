import {useState,type ReactNode} from 'react';
import './workspace.css';
export function SynchronizedWorkspace({playback,visual,explanation,locale}:{playback:ReactNode;visual:ReactNode;explanation:ReactNode;locale:'en'|'zh-CN'}){
 const [panel,setPanel]=useState('visual'),[focus,setFocus]=useState(false),zh=locale==='zh-CN';
 return <div className={`synchronized-workspace ${focus?'workspace-focus':''} workspace-panel-${panel}`}><div className="workspace-playback" data-testid="shared-playback">{playback}<div className="workspace-view-controls"><button type="button" aria-pressed={focus} onClick={()=>setFocus(!focus)}>{zh?'专注／双栏':'Focus / split'}</button><nav aria-label={zh?'学习面板':'Learning panels'}>{['visual','explanation'].map(p=><button type="button" key={p} aria-pressed={panel===p} onClick={()=>setPanel(p)}>{p==='visual'?(zh?'可视化':'Visualization'):(zh?'当前执行说明':'Current explanation')}</button>)}</nav></div></div><div className="workspace-panes"><div className="workspace-visual">{visual}</div><div className="workspace-explanation">{explanation}</div></div></div>;
}
